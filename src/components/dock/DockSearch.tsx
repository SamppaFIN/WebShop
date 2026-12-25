"use client"

import { useEffect, useRef } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Search } from "lucide-react"
import { isPath } from "@/lib/utils"

const suggestions = ["lahja alle 50 €", "iltavalo", "jotain sinistä", "saunaan"]

/** Etusivulla ja luettelossa haku vaikuttaa kirjoittaessa, muualla se vie etusivulle */
export function DockSearch() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const search = params.get("search") ?? ""
  const inputRef = useRef<HTMLInputElement>(null)
  const live = isPath(pathname, "/") || isPath(pathname, "/products")

  // Pitää kentän ajan tasalla, kun hakusana muuttuu linkin tai selaimen takaisin-painikkeen kautta
  useEffect(() => {
    const input = inputRef.current
    if (input && document.activeElement !== input) input.value = search
  }, [search])

  const update = (value: string) => {
    if (!live) return
    const query = new URLSearchParams(params)
    if (value) query.set("search", value)
    else query.delete("search")
    window.history.replaceState(null, "", query.size > 0 ? `?${query}` : window.location.pathname)
  }

  const submit = (value: string) => {
    inputRef.current?.blur()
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
        aria-label="Mitä etsit?"
        placeholder="Mitä etsit?"
        autoComplete="off"
        defaultValue={search}
        onChange={(e) => update(e.target.value)}
        className="h-12 w-full min-w-0 bg-transparent px-3 text-base outline-none placeholder:text-background/75"
      />
      <div className="absolute inset-x-0 bottom-full hidden flex-wrap justify-center gap-2 pb-3 group-focus-within:flex">
        {suggestions.map((text) => (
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
