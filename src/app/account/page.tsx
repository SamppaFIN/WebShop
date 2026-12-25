"use client"

import { useState } from "react"
import Link from "next/link"
import { ContactFields } from "@/components/checkout/ContactFields"
import { StageScene } from "@/components/stage/StageScene"
import { Button, buttonVariants } from "@/components/ui/button"
import { validateContact, type ContactErrors } from "@/lib/checkout"
import { useHydrated } from "@/lib/useHydrated"
import { useAccountStore } from "@/store/accountStore"
import { cn } from "@/lib/utils"

export default function AccountPage() {
  const hydrated = useHydrated()
  const { user, saveUser, signOut } = useAccountStore()
  const [errors, setErrors] = useState<ContactErrors>({})
  const [saved, setSaved] = useState(false)

  if (!hydrated) return <div className="min-h-[70vh]" aria-busy="true" />

  if (!user) {
    return (
      <div className="page-x page-top min-h-[70vh]">
        <StageScene mode="off" />
        <h1 className="text-4xl md:text-5xl">Oma tili</h1>
        <p className="mt-4 text-lg">Kirjaudu, niin kassa täyttää yhteystietosi valmiiksi.</p>
        <Link href="/login" className={cn(buttonVariants({ size: "lg", className: "mt-6" }))}>
          Kirjaudu
        </Link>
      </div>
    )
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const { data, errors: contactErrors } = validateContact(new FormData(event.currentTarget))
    setErrors(contactErrors ?? {})
    setSaved(contactErrors === null)
    if (!data) return
    const { email, ...address } = data
    saveUser({ email, fullName: address.fullName, address })
  }

  return (
    <div className="page-x page-top min-h-[70vh]">
      <StageScene mode="off" />
      <div className="max-w-3xl rounded-[2rem] bg-card p-5 text-card-foreground md:p-10">
        <h1 className="text-4xl md:text-5xl">Oma tili</h1>
        <p className="mt-3 text-lg text-muted-foreground">Kassa täyttää nämä tiedot puolestasi.</p>
        <form onSubmit={handleSubmit} onChange={() => setSaved(false)} noValidate className="mt-8">
          <ContactFields user={user} errors={errors} />
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Button type="submit" size="lg">
              Tallenna tiedot
            </Button>
            <p role="status" className="text-success">
              {saved && "Tiedot tallennettu"}
            </p>
          </div>
        </form>
        <div className="mt-12 flex flex-wrap gap-3 border-t pt-6">
          <Link href="/orders" className={cn(buttonVariants({ variant: "outline" }))}>
            Omat tilaukset
          </Link>
          <Button variant="ghost" onClick={signOut}>
            Kirjaudu ulos
          </Button>
        </div>
      </div>
    </div>
  )
}
