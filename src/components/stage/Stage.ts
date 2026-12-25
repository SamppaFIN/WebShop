import * as THREE from "three"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js"
import { lightAt } from "@/lib/light"
import type { StageMode } from "@/store/stageStore"
import type { Product } from "@/types"

const FOV = 26
const ROW_RADIUS = 6.4
const ROW_STEP = 0.36
const ROW_SPACING = 2.35
const ROW_VISIBLE = 3
const PLINTH_HEIGHT = 0.36
const YAW = -0.35
const RETRY_DELAY = 5000
/** Jos ruudunpäivitys kestää keskimäärin tätä kauemmin, kuvaa kevennetään */
const SLOW_FRAME = 0.034
/** Tätä hitaampi piirto kevyimmälläkin laadulla jumittaisi sivun: vaihdetaan kuvaan */
const HOPELESS_FRAME = 0.12
const SAMPLE_SECONDS = 0.8

interface Item {
  product: Product
  index: number
  root: THREE.Group
  /** Pyörivä osa: malli ilman jalustaa */
  body: THREE.Group
  plinth: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>
  requested: boolean
  loaded: boolean
  /** 0–1, kuinka paljon esineestä näkyy */
  presence: number
  lampHeight: number | null
  hop: number
  hopVelocity: number
}

interface Pose {
  x: number
  z: number
  scale: number
  plinth: number
  presence: number
}

export interface StageCallbacks {
  onFocus: (id: string) => void
  onOpen: (id: string) => void
  onTooSlow: () => void
}

const HIDDEN: Pose = { x: 0, z: -4, scale: 0.6, plinth: 0, presence: 0 }

/** Kehysnopeudesta riippumaton lähestyminen */
const approach = (from: number, to: number, rate: number, dt: number) => from + (to - from) * (1 - Math.exp(-rate * dt))

function glowTexture(): THREE.Texture {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext("2d")!
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  gradient.addColorStop(0, "rgba(255,255,255,1)")
  gradient.addColorStop(0.25, "rgba(255,255,255,.35)")
  gradient.addColorStop(1, "rgba(255,255,255,0)")
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(canvas)
}

/** Pehmeä valohuone heijastuksia varten */
function studioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const room = new THREE.Scene()
  room.background = new THREE.Color(0.42, 0.43, 0.46)
  const panel = (x: number, y: number, z: number, w: number, h: number, power: number) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide })
    )
    mesh.position.set(x, y, z)
    mesh.lookAt(0, 0, 0)
    room.add(mesh)
  }
  panel(-5, 4, 3, 4, 5, 7)
  panel(6, 2, 2, 2, 6, 3)
  panel(0, 7, 0, 8, 8, 2.2)
  panel(0, -5, 0, 12, 12, 0.6)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const texture = pmrem.fromScene(room, 0.03).texture
  pmrem.dispose()
  return texture
}

export class Stage {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60)
  private loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  private raycaster = new THREE.Raycaster()
  private items: Item[]
  private emissive: THREE.MeshStandardMaterial[] = []
  private halos: THREE.Sprite[] = []

  private sun = new THREE.DirectionalLight()
  private ambient = new THREE.HemisphereLight()
  private lamps = [new THREE.PointLight(), new THREE.PointLight()]
  private ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial())

  private mode: StageMode = "off"
  private ids: string[] = []
  private focusId: string | null = null

  private hour = 13
  private targetHour = 13
  /** Kohta rivissä. Liukuu kohti kokonaislukua. */
  private position = 0
  private targetPosition = 0
  private spin = YAW
  private spinVelocity = 0
  private distance = 9
  private offset = new THREE.Vector2()
  private pointer = new THREE.Vector2()
  private drag: { x: number; startX: number; startY: number; position: number; moved: boolean; time: number; velocity: number } | null = null

  private frame = 0
  private last = 0
  private disposed = false
  private pixelRatios = [Math.min(window.devicePixelRatio, 2), 1, 0.6].filter((ratio, i, all) => i === 0 || ratio < all[0])
  private sample = { frames: 0, time: 0 }
  private disposers: (() => void)[] = []

  constructor(
    private canvas: HTMLCanvasElement,
    products: Product[],
    private assetUrl: (path: string) => string,
    private callbacks: StageCallbacks,
    private calm: boolean
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true })
    this.renderer.setPixelRatio(this.pixelRatios[0])
    this.renderer.toneMapping = THREE.NeutralToneMapping
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap
    this.scene.environment = studioEnvironment(this.renderer)

    this.sun.castShadow = true
    this.sun.shadow.mapSize.set(2048, 2048)
    this.sun.shadow.radius = 5
    this.sun.shadow.bias = -0.001
    this.sun.shadow.normalBias = 0.06
    Object.assign(this.sun.shadow.camera, { left: -5, right: 5, top: 4, bottom: -4, near: 1, far: 30 })
    this.ground.rotation.x = -Math.PI / 2
    this.ground.receiveShadow = true
    // Lattia ottaa vastaan vain varjot eikä saa leikata valaisimen hehkua
    this.ground.material.depthWrite = false
    this.ground.renderOrder = -1
    for (const lamp of this.lamps) {
      lamp.color.set("#ffb366")
      lamp.decay = 1.6
      lamp.distance = 9
    }
    this.scene.add(this.sun, this.sun.target, this.ambient, this.ground, ...this.lamps)

    const plinthGeometry = new THREE.CylinderGeometry(0.86, 0.86, 1, 160)
    plinthGeometry.translate(0, 0.5, 0)
    this.items = products.map((product, index) => {
      const root = new THREE.Group()
      const body = new THREE.Group()
      const plinth = new THREE.Mesh(plinthGeometry, new THREE.MeshStandardMaterial({ color: product.aura, roughness: 1, envMapIntensity: 0.5 }))
      plinth.castShadow = plinth.receiveShadow = true
      plinth.scale.y = 0.001
      root.add(plinth, body)
      root.visible = false
      root.position.z = HIDDEN.z
      this.scene.add(root)
      return { product, index, root, body, plinth, requested: false, loaded: false, presence: 0, lampHeight: null, hop: 0, hopVelocity: 0 }
    })

    this.listen()
    this.resize()
    this.frame = requestAnimationFrame(this.tick)
  }

  show(mode: StageMode, ids: string[], focusId: string | null) {
    const index = Math.max(0, focusId ? ids.indexOf(focusId) : 0)
    const sameSet = ids.length === this.ids.length && ids.every((id, i) => id === this.ids[i])
    if (sameSet && this.wraps) {
      // Lyhintä tietä renkaan ympäri
      const n = ids.length
      const delta = ((((index - this.targetPosition) % n) + n + n / 2) % n) - n / 2
      this.targetPosition += delta
    } else {
      this.targetPosition = index
      if (!sameSet) this.position = index
    }
    if (focusId !== this.focusId || mode !== this.mode) this.spinVelocity = 0
    this.mode = mode
    this.ids = ids
    this.focusId = focusId
    this.canvas.style.touchAction = mode === "row" || mode === "product" ? "pan-y" : "auto"
    this.canvas.style.pointerEvents = mode === "row" || mode === "product" ? "auto" : "none"
    this.wake()
  }

  setHour(hour: number, immediate = false) {
    // Keskiyön yli kuljetaan lyhintä tietä, jotta valo ei käväise päivässä
    if (hour - this.hour > 12) this.hour += 24
    else if (this.hour - hour > 12) this.hour -= 24
    this.targetHour = hour
    if (immediate) this.hour = hour
    this.wake()
  }

  /** Esine hypähtää, kun se lisätään koriin */
  hop(id: string) {
    const item = this.items.find((i) => i.product.id === id)
    if (item && !this.calm) item.hopVelocity = 3.4
  }

  dispose() {
    this.disposed = true
    cancelAnimationFrame(this.frame)
    this.disposers.forEach((d) => d())
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose()
        for (const m of [o.material].flat()) m.dispose()
      }
    })
    this.renderer.dispose()
  }

  private get wraps() {
    return this.ids.length > ROW_VISIBLE * 2
  }

  // ─── Syöte ──────────────────────────────────────────────────

  private listen() {
    const on = <K extends keyof WindowEventMap>(target: Window | HTMLElement, type: K, fn: (e: WindowEventMap[K]) => void) => {
      target.addEventListener(type, fn as EventListener, { passive: true })
      this.disposers.push(() => target.removeEventListener(type, fn as EventListener))
    }
    on(window, "resize", this.resize)
    on(window, "pointermove", this.onPointerMove)
    on(window, "pointerup", this.onPointerUp)
    on(window, "pointercancel", () => (this.drag = null))
    on(this.canvas, "pointerdown", (e) => {
      if (e.button !== 0) return
      this.drag = { x: e.clientX, startX: e.clientX, startY: e.clientY, position: this.position, moved: false, time: e.timeStamp, velocity: 0 }
    })
    let wheel = 0
    let locked = 0
    on(this.canvas, "wheel", (e) => {
      if (this.mode !== "row") return
      if (e.timeStamp < locked) return
      wheel += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      if (Math.abs(wheel) < 40) return
      locked = e.timeStamp + 220
      this.step(Math.sign(wheel))
      wheel = 0
    })
  }

  private onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === "mouse") this.pointer.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
    const drag = this.drag
    if (!drag) return
    const dx = e.clientX - drag.x
    const dt = Math.max(1, e.timeStamp - drag.time)
    if (Math.abs(e.clientX - drag.startX) > 6) drag.moved = true
    drag.velocity = dx / dt
    drag.x = e.clientX
    drag.time = e.timeStamp
    if (this.mode === "product") {
      this.spin += dx * 0.009
    } else if (this.mode === "row") {
      this.targetPosition = drag.position - (e.clientX - drag.startX) / this.pixelsPerItem()
      this.position = this.targetPosition
    }
    this.wake()
  }

  private onPointerUp = (e: PointerEvent) => {
    const drag = this.drag
    this.drag = null
    if (!drag) return
    if (this.mode === "product") {
      this.spinVelocity = drag.moved ? THREE.MathUtils.clamp(drag.velocity * 9, -9, 9) : 0
      return
    }
    if (this.mode !== "row") return
    if (drag.moved) {
      this.focusAt(Math.round(this.position - THREE.MathUtils.clamp(drag.velocity, -2, 2) * 0.55))
    } else if (Math.abs(e.clientY - drag.startY) < 8) {
      const item = this.pick(e.clientX, e.clientY)
      if (!item) return
      if (item.product.id === this.focusId) this.callbacks.onOpen(item.product.id)
      else this.callbacks.onFocus(item.product.id)
    }
  }

  private pixelsPerItem() {
    return Math.min(420, window.innerWidth * 0.55)
  }

  private step(direction: number) {
    this.focusAt(Math.round(this.targetPosition) + direction)
  }

  private focusAt(position: number) {
    const n = this.ids.length
    if (n === 0) return
    const target = this.wraps ? position : THREE.MathUtils.clamp(position, 0, n - 1)
    this.targetPosition = target
    this.callbacks.onFocus(this.ids[((target % n) + n) % n])
  }

  private pick(x: number, y: number): Item | undefined {
    const ndc = new THREE.Vector2((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1)
    this.raycaster.setFromCamera(ndc, this.camera)
    const visible = this.items.filter((i) => i.root.visible)
    const hit = this.raycaster.intersectObjects(visible.map((i) => i.root), true)[0]
    return visible.find((item) => {
      let node: THREE.Object3D | null = hit?.object ?? null
      while (node && node !== item.root) node = node.parent
      return node === item.root
    })
  }

  private resize = () => {
    const { innerWidth: w, innerHeight: h } = window
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.wake()
  }

  // ─── Mallit ─────────────────────────────────────────────────

  private load(item: Item) {
    if (item.requested) return
    item.requested = true
    this.loader.load(
      this.assetUrl(item.product.model),
      ({ scene }) => {
        scene.traverse((node) => {
          if (node instanceof THREE.Mesh) this.prepare(node, item)
        })
        item.body.add(scene)
        item.loaded = true
        this.wake()
      },
      undefined,
      // Verkkokatkon jälkeen yritetään uudelleen, mutta ei joka ruudunpäivityksellä
      () => window.setTimeout(() => (item.requested = false), RETRY_DELAY)
    )
  }

  private prepare(mesh: THREE.Mesh, item: Item) {
    const kind = (mesh.material as THREE.MeshStandardMaterial).name
    mesh.castShadow = kind !== "glass" && kind !== "water" && kind !== "glow"
    mesh.receiveShadow = kind === "solid"

    if (kind === "glass" || kind === "water") {
      mesh.material = new THREE.MeshPhysicalMaterial({
        color: kind === "glass" ? "#f2fbff" : "#9fd3e6",
        transparent: true,
        opacity: kind === "glass" ? 0.22 : 0.42,
        roughness: 0.02,
        envMapIntensity: 2.4,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
      return
    }
    if (kind === "glow" || kind === "paper") {
      const material = new THREE.MeshStandardMaterial({
        color: kind === "paper" ? "#fff4e2" : "#ffe2b8",
        emissive: kind === "paper" ? "#ffcf96" : "#ffa843",
        roughness: 0.8,
      })
      material.userData.paper = kind === "paper"
      mesh.material = material
      this.emissive.push(material)

      mesh.geometry.computeBoundingBox()
      const center = mesh.geometry.boundingBox!.getCenter(new THREE.Vector3())
      mesh.updateWorldMatrix(true, false)
      const local = mesh.localToWorld(center)
      item.lampHeight = kind === "paper" ? 0.6 : local.y
      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTexture(),
          color: "#ff9d42",
          transparent: true,
          depthWrite: false,
          // Lisää valoa myös sivun taustan päälle: kankaan läpinäkyvyys ei muutu
          blending: THREE.CustomBlending,
          blendSrc: THREE.SrcAlphaFactor,
          blendDst: THREE.OneFactor,
          blendSrcAlpha: THREE.ZeroFactor,
          blendDstAlpha: THREE.OneFactor,
        })
      )
      halo.position.set(0, item.lampHeight, 0)
      halo.scale.setScalar(kind === "paper" ? 4.2 : 3)
      this.halos.push(halo)
      item.body.add(halo)
    }
  }

  // ─── Asettelu ───────────────────────────────────────────────

  private poseOf(item: Item): Pose {
    const slot = this.ids.indexOf(item.product.id)
    if (slot < 0 || this.mode === "off") return HIDDEN

    if (this.mode === "cart") {
      const n = this.ids.length
      const perRow = Math.min(n, 3)
      const row = Math.floor(slot / perRow)
      const inRow = Math.min(perRow, n - row * perRow)
      const column = (slot % perRow) - (inRow - 1) / 2
      return { x: column * 1.45 + (row % 2) * 0.3, z: -row * 1.5, scale: 0.78, plinth: 0.14 + row * 0.42, presence: row < 3 ? 1 : 0 }
    }

    const n = this.ids.length
    let d = slot - this.position
    if (this.wraps) d = ((((d + n / 2) % n) + n) % n) - n / 2
    const near = Math.min(1, Math.abs(d))

    if (this.mode === "row") {
      const angle = d * ROW_STEP
      const variation = 0.12 + ((item.index * 7) % 5) * 0.16
      return {
        x: d * ROW_SPACING,
        z: (Math.cos(angle) - 1) * ROW_RADIUS - near * 1.1,
        scale: THREE.MathUtils.lerp(1.22, 0.86, near),
        plinth: THREE.MathUtils.lerp(PLINTH_HEIGHT, variation, near),
        presence: THREE.MathUtils.clamp(ROW_VISIBLE + 0.5 - Math.abs(d), 0, 1),
      }
    }
    // product ja list: vain esillä oleva esine
    if (item.product.id !== this.focusId || (this.mode === "list" && this.portrait)) return HIDDEN
    return { x: 0, z: 0, scale: this.mode === "product" && !this.portrait ? 1.4 : 1.15, plinth: 0.18, presence: 1 }
  }

  /** Pystyasennossa esine on tekstin yläpuolella, muuten sen vieressä */
  private get portrait() {
    return this.camera.aspect < 0.85
  }

  private wake() {
    if (!this.frame) {
      this.last = 0
      this.frame = requestAnimationFrame(this.tick)
    }
  }

  /** Heikolla laitteella sulava liike on tärkeämpi kuin tarkkuus */
  private adaptQuality(elapsed: number) {
    // Välilehden vaihto tai mallin lataus voi tehdä yksittäisen pitkän tauon
    if (elapsed <= 0 || elapsed > 1) return
    this.sample.frames++
    this.sample.time += elapsed
    if (this.sample.time < SAMPLE_SECONDS) return
    const average = this.sample.time / this.sample.frames
    if (average > HOPELESS_FRAME && this.pixelRatios.length === 1) this.callbacks.onTooSlow()
    else if (average > SLOW_FRAME && this.pixelRatios.length > 1) {
      this.pixelRatios.shift()
      this.renderer.setPixelRatio(this.pixelRatios[0])
      this.sun.shadow.mapSize.set(1024, 1024)
      this.sun.shadow.map?.dispose()
      this.sun.shadow.map = null
    }
    this.sample = { frames: 0, time: 0 }
  }

  private tick = (time: number) => {
    this.adaptQuality(this.last ? (time - this.last) / 1000 : 0)
    if (this.disposed) return
    const dt = this.last ? Math.min(0.05, (time - this.last) / 1000) : 0.016
    this.last = time
    const rate = this.calm ? 60 : 1
    this.hour = approach(this.hour, this.targetHour, 5 * rate, dt)
    if (!this.drag) this.position = approach(this.position, this.targetPosition, 6 * rate, dt)

    this.updateItems(dt, time, rate)
    this.updateLight()
    this.updateCamera(dt, rate)
    this.renderer.render(this.scene, this.camera)

    const anyVisible = this.items.some((i) => i.root.visible)
    this.frame = this.mode === "off" && !anyVisible ? 0 : requestAnimationFrame(this.tick)
  }

  private updateItems(dt: number, time: number, rate: number) {
    if (this.mode === "product" && !this.drag) {
      this.spinVelocity = approach(this.spinVelocity, this.calm ? 0 : 0.22, 1.6, dt)
      this.spin += this.spinVelocity * dt
    } else if (this.mode !== "product") {
      const rest = Math.round((this.spin - YAW) / (Math.PI * 2)) * Math.PI * 2 + YAW
      this.spin = approach(this.spin, rest, 5 * rate, dt)
    }

    for (const item of this.items) {
      const pose = this.poseOf(item)
      if (pose.presence > 0) this.load(item)
      const { root, body, plinth } = item

      // Uusi esine nousee omalle paikalleen eikä lennä tilan poikki
      if (!root.visible && pose.presence > 0) {
        root.position.set(pose.x, 0, pose.z)
        root.scale.setScalar(pose.scale * 0.8)
        plinth.scale.y = 0.001
      }
      const target = item.loaded ? pose.presence : 0
      item.presence = approach(item.presence, target, 7 * rate, dt)
      root.visible = item.presence > 0.01
      if (!root.visible) continue

      const speed = this.mode === "row" && this.wraps ? 60 : 7 * rate
      root.position.x = approach(root.position.x, pose.x, speed, dt)
      root.position.z = approach(root.position.z, pose.z, speed, dt)
      root.scale.setScalar(approach(root.scale.x, pose.scale * (0.55 + 0.45 * item.presence), 9 * rate, dt))
      root.position.y = (item.presence - 1) * 1.1
      plinth.scale.y = Math.max(0.001, approach(plinth.scale.y, pose.plinth, 7 * rate, dt))
      item.hop = Math.max(0, item.hop + item.hopVelocity * dt)
      item.hopVelocity = item.hop > 0 ? item.hopVelocity - 15 * dt : 0
      body.position.y = plinth.scale.y + item.hop + (item.product.id === "riippuvalaisin-kuu" ? 0.28 : 0)

      const focused = item.product.id === this.focusId
      const sway = this.calm || !focused || this.mode === "product" ? 0 : Math.sin(time * 0.0005) * 0.22
      body.rotation.y = focused ? this.spin + sway : approach(body.rotation.y, YAW, 4 * rate, dt)
    }
  }

  private updateLight() {
    const { night, warm, azimuth, elevation } = lightAt(this.hour)
    const day = 1 - night

    const height = 0.3 + elevation * 0.42
    this.sun.position.set(Math.sin(azimuth) * 12 * Math.cos(height), Math.sin(height) * 12 + 1, Math.cos(azimuth) * 7 + 2)
    this.sun.color.set("#fff6ea").lerp(new THREE.Color("#ff8a4a"), warm * 0.75).lerp(new THREE.Color("#8fa8ff"), night)
    this.sun.intensity = 3.6 * day + 0.8 * night

    this.ambient.color.set("#ffffff").lerp(new THREE.Color("#5566c8"), night)
    this.ambient.groundColor.set(this.items.find((i) => i.product.id === this.focusId)?.product.aura ?? "#cccccc").lerp(new THREE.Color("#0b1030"), night)
    this.ambient.intensity = 0.55 * day + 0.8 * night
    this.scene.environmentIntensity = 0.6 * day + 0.3 * night - warm * 0.12 * day

    const groundMaterial = this.ground.material
    groundMaterial.color.set("#2a1a2e").lerp(new THREE.Color("#02030c"), night)
    groundMaterial.opacity = 0.3 * day + 0.42 * night

    const lit = 0.12 + 0.88 * Math.max(night, warm * 0.55)
    for (const material of this.emissive) material.emissiveIntensity = lit * (material.userData.paper ? 1.15 : 3.2)
    for (const halo of this.halos) halo.material.opacity = 0.75 * Math.max(0, lit - 0.15)

    // Kaksi lähintä palavaa valaisinta valaisee ympäristöään
    const glowing = this.items
      .filter((i) => i.root.visible && i.lampHeight !== null)
      .sort((a, b) => a.root.position.lengthSq() - b.root.position.lengthSq())
    this.lamps.forEach((lamp, i) => {
      const item = glowing[i]
      lamp.intensity = item ? 7 * Math.max(0, lit - 0.12) * item.presence : 0
      if (item) lamp.position.set(item.root.position.x, item.root.position.y + (item.body.position.y + item.lampHeight! * 0.9) * item.root.scale.x, item.root.position.z + 0.1)
    })
  }

  private updateCamera(dt: number, rate: number) {
    const { portrait } = this
    const { innerWidth: w, innerHeight: h } = window
    // Yläpalkki, tekstit ja telakka vievät vakiomäärän pikseleitä, joten matalalla ruudulla katsotaan kauempaa
    const reserved = this.mode !== "row" ? 190 : portrait ? 380 : 260
    const sceneHeight = this.mode === "cart" ? 3.2 : portrait ? 1.75 : 2.65
    const spread = this.mode === "cart" ? Math.min(3, Math.max(1, this.ids.length)) * 1.4 + 0.2 : 2.25
    const share = portrait || this.mode === "row" ? 1 : 0.42
    const visible = Math.max(sceneHeight / Math.max(0.2, 1 - reserved / h), spread / (this.camera.aspect * share))
    this.distance = approach(this.distance, visible / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2))), 5 * rate, dt)

    const offset = new THREE.Vector2(0, 0.02 + 40 / h)
    if (this.mode === "product") offset.set(portrait ? 0 : 0.2, portrait ? 0.17 : 0)
    if (this.mode === "list") offset.set(-0.24, 0)
    if (this.mode === "cart") offset.set(portrait ? 0 : -0.25, portrait ? 0.24 : 0.23)
    this.offset.lerp(offset, 1 - Math.exp(-5 * rate * dt))

    const sway = this.calm ? 0 : 1
    this.camera.position.x = approach(this.camera.position.x, this.pointer.x * 0.35 * sway, 3, dt)
    this.camera.position.y = approach(this.camera.position.y, 1.75 - this.pointer.y * 0.18 * sway, 3, dt)
    this.camera.position.z = this.distance
    this.camera.lookAt(0, 0.98, 0)
    this.camera.setViewOffset(w, h, this.offset.x * w, this.offset.y * h, w, h)
  }
}
