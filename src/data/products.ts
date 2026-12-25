import type { Category, Product } from "@/types"

export const categories: Category[] = [
  { slug: "keittio", name: "Keittiö", description: "Keramiikkaa, lasia ja puuta ruoanlaittoon ja kattaukseen.", coverId: "teekannu-aamu" },
  { slug: "valaistus", name: "Valaistus", description: "Valoa pöydälle, kattoon ja pimeisiin iltoihin.", coverId: "riippuvalaisin-kuu" },
  { slug: "koti", name: "Koti", description: "Huonekaluja, tekstiilejä ja säilytystä jokaiseen huoneeseen.", coverId: "jakkara-kolmijalka" },
  { slug: "tyopiste", name: "Työpiste", description: "Järjestystä työpöydälle kotona ja toimistolla.", coverId: "kirjatuet-kulma" },
  { slug: "sauna", name: "Sauna ja kylpy", description: "Löylyyn, pesulle ja saunan jälkeiseen hetkeen.", coverId: "palasaippuat-koivu" },
]

type ProductSeed = Omit<Product, "imageUrl" | "images" | "available" | "createdAt"> & { added: string }

const seeds: ProductSeed[] = [
  // ─── Keittiö ───────────────────────────────────────────────
  {
    id: "usva-muki",
    title: "Usva-muki",
    description:
      "Kivitavaramuki, jonka sininen lasite elää valon mukana. Pohja on jätetty lasittamatta, joten saven karheus tuntuu käteen. Korva on mitoitettu koko käden otteelle.",
    price: 18.9,
    category: "keittio",
    inventoryCount: 64,
    tags: ["muki", "kuppi", "kahvi", "tee", "keramiikka", "sininen", "astia", "lahja"],
    specs: { Materiaali: "Kivitavara", Tilavuus: "3,5 dl", Korkeus: "9,5 cm", Hoito: "Konepesu, mikro" },
    added: "2026-12-14",
  },
  {
    id: "kulhosarja-kolme",
    title: "Kolme-kulhosarja",
    description:
      "Kolme sisäkkäin pinottavaa kulhoa: iso salaatille, keskikokoinen taikinalle ja pieni kastikkeelle. Vievät kaapista yhden kulhon verran tilaa.",
    price: 54,
    category: "keittio",
    inventoryCount: 21,
    tags: ["kulho", "salaatti", "leivonta", "tarjoilu", "keramiikka", "astia", "tupaantuliaislahja"],
    specs: { Materiaali: "Kivitavara", Halkaisijat: "14, 19 ja 24 cm", Sisältö: "3 kulhoa", Hoito: "Konepesu" },
    added: "2026-10-02",
  },
  {
    id: "leikkuulauta-tammi",
    title: "Tammileikkuulauta",
    description:
      "Yhdestä tammilankusta tehty leikkuulauta, jolla voi myös tarjoilla. Nahkalenkistä lauta ripustetaan kuivumaan.",
    price: 42,
    category: "keittio",
    inventoryCount: 33,
    tags: ["leikkuulauta", "puu", "tammi", "tarjoilu", "ruoanlaitto", "tupaantuliaislahja"],
    specs: { Materiaali: "Öljytty tammi, nahka", Mitat: "38 × 24 × 2 cm", Hoito: "Käsinpesu, öljyä 2 kertaa vuodessa" },
    added: "2026-09-10",
  },
  {
    id: "vesikarahvi-kaste",
    title: "Kaste-vesikarahvi ja lasi",
    description:
      "Kapeakaulainen karahvi, joka kaatuu siististi lasiin eikä pöydälle. Mukana tuleva juomalasi mahtuu yöpöydälle karahvin viereen.",
    price: 39.5,
    category: "keittio",
    inventoryCount: 18,
    tags: ["karahvi", "kannu", "lasi", "vesi", "juoma", "kattaus"],
    specs: { Materiaali: "Borosilikaattilasi", Tilavuus: "1 l ja 2,5 dl", Korkeus: "26 cm", Hoito: "Konepesu" },
    added: "2026-11-05",
  },
  {
    id: "maustemyllyt-pari",
    title: "Maustemyllyt, pari",
    description:
      "Tumma mylly pippurille, vaalea suolalle. Keraaminen terä säädetään kannen nupista karkeasta hienoon, eikä se ruostu suolasta.",
    price: 58,
    category: "keittio",
    inventoryCount: 26,
    tags: ["mylly", "pippuri", "suola", "mauste", "puu", "ruoanlaitto", "lahja"],
    specs: { Materiaali: "Pyökki, teräs, keraaminen terä", Korkeus: "18 cm", Sisältö: "2 myllyä", Hoito: "Pyyhi kuivalla liinalla" },
    added: "2026-10-21",
  },
  {
    id: "teekannu-aamu",
    title: "Aamu-teekannu",
    description:
      "Pyöreä kannu, joka pitää teen lämpimänä toiseen kupilliseen asti. Messinkisangan puukahva pysyy viileänä, ja kannun sisällä on irrotettava siivilä.",
    price: 74,
    category: "keittio",
    inventoryCount: 12,
    tags: ["teekannu", "kannu", "tee", "keramiikka", "valkoinen", "astia", "lahja"],
    specs: { Materiaali: "Kivitavara, messinki, puu", Tilavuus: "1,1 l", Korkeus: "23 cm sangan kanssa", Hoito: "Käsinpesu" },
    added: "2026-12-08",
  },
  // ─── Valaistus ─────────────────────────────────────────────
  {
    id: "poytavalaisin-tatti",
    title: "Tatti-pöytävalaisin",
    description:
      "Matala, leveälierinen valaisin, joka heittää valon pöydälle eikä silmiin. Maalattu teräs, kolmiportainen himmennin johdossa.",
    price: 139,
    category: "valaistus",
    inventoryCount: 9,
    tags: ["valaisin", "lamppu", "pöytälamppu", "punainen", "olohuone", "yöpöytä"],
    specs: { Materiaali: "Pulverimaalattu teräs", Mitat: "Ø 34 cm, korkeus 32 cm", Polttimo: "E27, enintään 9 W LED", Johto: "1,8 m" },
    added: "2026-12-16",
  },
  {
    id: "riippuvalaisin-kuu",
    title: "Kuu-riippuvalaisin",
    description:
      "Riisipaperinen varjostin, joka levittää valon tasaisesti koko huoneeseen. Toimitetaan litteänä ja taittuu muotoonsa minuutissa.",
    price: 69,
    category: "valaistus",
    inventoryCount: 40,
    tags: ["valaisin", "lamppu", "kattolamppu", "kattovalaisin", "paperi", "makuuhuone"],
    specs: { Materiaali: "Riisipaperi, teräslanka", Mitat: "Ø 50 cm", Polttimo: "E27, enintään 12 W LED", Johto: "2 m, kattokuppi mukana" },
    added: "2026-09-24",
  },
  {
    id: "tyovalaisin-nivel",
    title: "Nivel-työvalaisin",
    description:
      "Kahdesta kohdasta taittuva varsi pysyy siinä asennossa, johon sen jätät. Kapea keila valaisee kirjan mutta jättää muun huoneen hämäräksi.",
    price: 119,
    category: "valaistus",
    inventoryCount: 15,
    tags: ["valaisin", "lamppu", "työlamppu", "lukuvalo", "työpöytä", "etätyö"],
    specs: { Materiaali: "Maalattu teräs, messinki", Mitat: "Korkeus 48 cm, varsi 2 × 30 cm", Polttimo: "E14, enintään 7 W LED", Johto: "2 m" },
    added: "2026-11-18",
  },
  {
    id: "kynttilanjalat-messinki",
    title: "Messinkiset kynttilänjalat",
    description:
      "Kolme eri korkuista jalkaa tavallisille kruunukynttilöille. Lakkaamaton messinki tummuu käytössä ja kirkastuu kiillottamalla.",
    price: 48,
    category: "valaistus",
    inventoryCount: 4,
    tags: ["kynttilä", "kynttilänjalka", "messinki", "kattaus", "juhla", "lahja"],
    specs: { Materiaali: "Massiivimessinki", Korkeudet: "10, 14 ja 19 cm", Sisältö: "3 jalkaa, ei kynttilöitä", Hoito: "Messinginkiillote" },
    added: "2026-12-01",
  },
  // ─── Koti ──────────────────────────────────────────────────
  {
    id: "maljakko-ruoko",
    title: "Ruoko-maljakko",
    description:
      "Uurrettu maljakko, jonka kapea suu pitää kolmekin oksaa pystyssä. Syvänvihreä lasite kerääntyy uriin ja saa pinnan näyttämään veistetyltä.",
    price: 46,
    category: "koti",
    inventoryCount: 17,
    tags: ["maljakko", "kukka", "keramiikka", "vihreä", "koriste", "lahja"],
    specs: { Materiaali: "Kivitavara", Mitat: "Ø 17 cm, korkeus 21 cm", Vesitiivis: "Kyllä", Hoito: "Käsinpesu" },
    added: "2026-12-11",
  },
  {
    id: "seinakello-hetki",
    title: "Hetki-seinäkello",
    description:
      "Äänetön seinäkello, jonka näkee lukea huoneen toiselta puolelta. Tammikehys, liukuva sekuntiviisari, ei tikitystä.",
    price: 65,
    category: "koti",
    inventoryCount: 23,
    tags: ["kello", "seinä", "tammi", "puu", "äänetön", "keittiö"],
    specs: { Materiaali: "Tammi, alumiini, lasi", Mitat: "Ø 30 cm, syvyys 4 cm", Virta: "1 × AA, ei mukana" },
    added: "2026-10-14",
  },
  {
    id: "koristetyyny-raita",
    title: "Raita-koristetyyny",
    description:
      "Tiivis puuvillakangas ja kudotut raidat, jotka eivät haalistu pesussa. Päällinen lähtee irti vetoketjusta, sisätyyny kuuluu hintaan.",
    price: 36,
    category: "koti",
    inventoryCount: 52,
    tags: ["tyyny", "sohva", "tekstiili", "raita", "sininen", "puuvilla"],
    specs: { Materiaali: "Puuvilla, täyte kierrätyspolyesteriä", Mitat: "50 × 50 cm", Hoito: "Konepesu 40 °C" },
    added: "2026-08-28",
  },
  {
    id: "ruukku-savi",
    title: "Saviruukku ja aluslautanen",
    description:
      "Hengittävä saviruukku viherkasveille. Pohjassa on reikä ja alla lautanen, joten ylimääräinen vesi ei jää juurille. Kasvi ei kuulu hintaan.",
    price: 28,
    category: "koti",
    inventoryCount: 38,
    tags: ["ruukku", "kasvi", "viherkasvi", "savi", "terrakotta", "parveke"],
    specs: { Materiaali: "Poltettu savi", Mitat: "Ø 18 cm, korkeus 17 cm", Hoito: "Pakkaselta suojattuna" },
    added: "2026-09-03",
  },
  {
    id: "sailytyskori-punos",
    title: "Punos-säilytyskori",
    description:
      "Köydestä ommeltu kori pyykille, leluille tai lankakerille. Nahkakahvat kestävät täyden korin kantamisen, ja kori litistyy tyhjänä kaappiin.",
    price: 44,
    category: "koti",
    inventoryCount: 0,
    tags: ["kori", "säilytys", "pyykki", "lelut", "köysi", "eteinen"],
    specs: { Materiaali: "Puuvilla- ja juuttiköysi, nahka", Mitat: "Ø 40 cm, korkeus 38 cm", Hoito: "Pyyhi kostealla liinalla" },
    added: "2026-11-26",
  },
  {
    id: "jakkara-kolmijalka",
    title: "Kolmijalka-jakkara",
    description:
      "Kolme jalkaa seisoo tukevasti epätasaisellakin lattialla. Istuin on loivasti koverrettu, ja jakkara käy yhtä hyvin yöpöydäksi.",
    price: 98,
    category: "koti",
    inventoryCount: 11,
    tags: ["jakkara", "tuoli", "huonekalu", "saarni", "puu", "yöpöytä"],
    specs: { Materiaali: "Vahattu saarni", Mitat: "Ø 34 cm, korkeus 45 cm", Kantavuus: "120 kg", Kokoaminen: "Jalat kierretään paikoilleen" },
    added: "2026-10-30",
  },
  // ─── Työpiste ──────────────────────────────────────────────
  {
    id: "nayttokoroke-taso",
    title: "Taso-näyttökoroke",
    description:
      "Nostaa näytön silmien korkeudelle ja vapauttaa tilan näppäimistölle. Kantaa kaksi näyttöä. Kuvan näppäimistö, muki ja kasvi eivät kuulu hintaan.",
    price: 72,
    category: "tyopiste",
    inventoryCount: 19,
    tags: ["näyttö", "koroke", "työpöytä", "etätyö", "ergonomia", "tammi", "puu"],
    specs: { Materiaali: "Tammiviilu, maalattu teräs", Mitat: "90 × 26 × 12 cm", Kantavuus: "25 kg" },
    added: "2026-11-12",
  },
  {
    id: "poytalokerikko",
    title: "Pöytälokerikko",
    description:
      "Neljä lokeroa kynille, lapuille ja puhelimelle. Etureuna on matalampi, joten tavarat näkee ja ne saa kiinni istualtaan. Myydään ilman sisältöä.",
    price: 34,
    category: "tyopiste",
    inventoryCount: 45,
    tags: ["lokerikko", "järjestys", "kynä", "säilytys", "työpöytä", "etätyö", "vihreä"],
    specs: { Materiaali: "Kierrätetty ABS-muovi", Mitat: "28 × 15 × 9 cm", Hoito: "Pyyhi kostealla liinalla" },
    added: "2026-09-17",
  },
  {
    id: "muistikirjat-kolme",
    title: "Muistikirjat, 3 kpl",
    description:
      "Kolme kangaskantista muistikirjaa: ruudutettu, viivoitettu ja tyhjä. Sivut aukeavat litteiksi, eikä mustekynä näy läpi.",
    price: 27,
    category: "tyopiste",
    inventoryCount: 80,
    tags: ["muistikirja", "vihko", "paperi", "kirjoittaminen", "koulu", "lahja"],
    specs: { Koko: "A5, 144 sivua", Paperi: "100 g/m²", Sisältö: "3 kirjaa, ei kynää" },
    added: "2026-08-20",
  },
  {
    id: "kirjatuet-kulma",
    title: "Kulma-kirjatuet",
    description:
      "Pari teräksisiä kirjatukia, jotka liukuvat kirjojen alle ja pysyvät paikallaan niiden painolla. Kirjat eivät kuulu hintaan.",
    price: 24,
    category: "tyopiste",
    inventoryCount: 57,
    tags: ["kirja", "kirjatuki", "hylly", "järjestys", "keltainen", "teräs"],
    specs: { Materiaali: "Pulverimaalattu teräs", Mitat: "15 × 12 × 17 cm", Sisältö: "2 tukea" },
    added: "2026-10-07",
  },
  // ─── Sauna ja kylpy ────────────────────────────────────────
  {
    id: "saunakiulu-ja-kauha",
    title: "Saunakiulu ja kauha",
    description:
      "Lepästä kimpitekniikalla tehty kiulu ja pitkävartinen löylykauha. Kuparivanteet kiristävät kimmet, kun puu turpoaa vedestä.",
    price: 89,
    category: "sauna",
    inventoryCount: 14,
    tags: ["sauna", "kiulu", "kauha", "löyly", "puu", "kupari", "mökki", "lahja"],
    specs: { Materiaali: "Leppä, kupari", Tilavuus: "5 l", "Kauhan pituus": "42 cm", Hoito: "Tyhjennä ja kuivata käytön jälkeen" },
    added: "2026-11-14",
  },
  {
    id: "pyyhesetti-laine",
    title: "Laine-pyyhesetti",
    description:
      "Neljä paksua kylpypyyhettä kolmessa sävyssä. Pitkälankainen puuvilla imee heti ensimmäisestä käytöstä ja pysyy pehmeänä.",
    price: 79,
    category: "sauna",
    inventoryCount: 30,
    tags: ["pyyhe", "kylpypyyhe", "kylpyhuone", "sauna", "tekstiili", "puuvilla"],
    specs: { Materiaali: "Luomupuuvilla, 600 g/m²", Koko: "70 × 140 cm", Sisältö: "4 pyyhettä", Hoito: "Konepesu 60 °C" },
    added: "2026-11-30",
  },
  {
    id: "palasaippuat-koivu",
    title: "Koivu-palasaippuat ja teline",
    description:
      "Kaksi palasaippuaa: koivunlehti ja kaura. Rimoitettu teline päästää veden läpi, joten saippua kuivuu käyttöjen välissä ja kestää pidempään.",
    price: 22,
    category: "sauna",
    inventoryCount: 6,
    tags: ["saippua", "koivu", "kylpyhuone", "sauna", "pesu", "lahja"],
    specs: { Ainekset: "Rypsiöljy, koivunlehti, kaura", Paino: "2 × 110 g", Teline: "Lämpökäsitelty saarni, 14 × 9 cm" },
    added: "2026-10-25",
  },
  {
    id: "tuoksukynttila-metsa",
    title: "Metsä-tuoksukynttilä",
    description:
      "Kuusenhavua, sammalta ja vähän savua. Soijavaha palaa tasaisesti noin 45 tuntia, ja puukansi sammuttaa liekin ilman käryä.",
    price: 29,
    category: "sauna",
    inventoryCount: 41,
    tags: ["kynttilä", "tuoksu", "kuusi", "metsä", "rentoutus", "lahja"],
    specs: { Materiaali: "Soijavaha, puuvillalanka, keramiikka", Paloaika: "Noin 45 h", Mitat: "Ø 9 cm, korkeus 9 cm" },
    added: "2026-12-04",
  },
]

export const products: Product[] = seeds.map(({ added, ...seed }) => ({
  ...seed,
  imageUrl: `/products/${seed.id}-1.webp`,
  images: [`/products/${seed.id}-1.webp`, `/products/${seed.id}-2.webp`],
  available: seed.inventoryCount > 0,
  createdAt: `${added}T09:00:00.000Z`,
}))
