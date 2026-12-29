"use client"

import { useEffect, useRef } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Search } from "lucide-react"
import { isQuestion } from "@/lib/rag/assistant"
import { cn, isPath } from "@/lib/utils"
import { useAssistantStore } from "@/store/assistantStore"

const suggestions = ["lahja alle 50 €", "iltavalo", "jotain sinistä", "saunaan"]
const questions = ["mikä on halvin valaisin?", "mitä voi pestä koneessa?"]
const productQuestions = ["miten tätä hoidetaan?", "onko tätä varastossa?"]

/**
 * Etusivulla ja luettelossa haku vaikuttaa kirjoittaessa, muualla se vie etusivulle.
 * Kysymykseen vastataan paikan päällä, eikä se rajaa esineitä.
 */
export function DockSearch() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const search = params.get("search") ?? ""
  const inputRef = useRef<HTMLInputElement>(null)
  const { question, ask, close } = useAssistantStore()
  // Vastaus on samassa kohdassa kuin ehdotukset
  const answering = question !== null
  const productId = pathname.match(/^\/products\/([^/]+)/)?.[1]
  const live = isPath(pathname, "/") || isPath(pathname, "/products")

  // Pitää kentän ajan tasalla, kun hakusana muuttuu linkin tai selaimen takaisin-painikkeen kautta
  useEffect(() => {
    const input = inputRef.current
    if (input && document.activeElement !== input) input.value = search
  }, [search])

  const update = (value: string) => {
    if (!live) return
    const query = new URLSearchParams(params)
    if (value && !isQuestion(value)) query.set("search", value)
    else query.delete("search")
    window.history.replaceState(null, "", query.size > 0 ? `?${query}` : window.location.pathname)
  }

  const submit = (value: string) => {
    inputRef.current?.blur()
    if (isQuestion(value)) {
      update(value)
      void ask(value.trim(), productId)
      return
    }
    close()
    if (live) update(value)
    else if (value.trim()) router.push(`/?search=${encodeURIComponent(value)}`)
  }

  return (
    <form
      role="search"
      className="group flex min-w-0 flex-1 items-center"
      onSubmit={(e) => {
        e.preventDefault()
        submit(inputRef.current?.value ?? "")
      }}
    >
      <Search className="ml-4 size-5 shrink-0" aria-hidden />
      <input
        ref={inputRef}
        type="search"
        aria-label="Etsi tai kysy"
        placeholder="Etsi tai kysy"
        autoComplete="off"
        defaultValue={search}
        onChange={(e) => update(e.target.value)}
        className="h-12 w-full min-w-0 bg-transparent px-3 text-base outline-none placeholder:text-background/75"
      />
      <div className={cn("absolute inset-x-0 bottom-full hidden flex-wrap justify-center gap-2 pb-3", !answering && "group-focus-within:flex")}>
        {[...suggestions, ...(productId ? productQuestions : questions)].map((text) => (
          <button
            key={text}
            type="button"
            // Painallus ei saa viedä kohdistusta kentästä, muuten ehdotukset katoavat ennen napsautusta
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => {
              if (inputRef.current) inputRef.current.value = text
              submit(text)
            }}
            className="h-10 cursor-pointer rounded-full bg-card px-4 text-card-foreground hover:bg-secondary"
          >
            {text}
          </button>
        ))}
      </div>
    </form>
  )
}
