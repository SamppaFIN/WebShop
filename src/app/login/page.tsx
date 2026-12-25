"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { StageScene } from "@/components/stage/StageScene"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { contactSchema } from "@/lib/checkout"
import { useAccountStore } from "@/store/accountStore"

const loginSchema = contactSchema.pick({ email: true, fullName: true })

export default function LoginPage() {
  const router = useRouter()
  const saveUser = useAccountStore((s) => s.saveUser)
  const [errors, setErrors] = useState<{ email?: string[]; fullName?: string[] }>({})

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const result = loginSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)))
    if (!result.success) {
      setErrors(result.error.flatten().fieldErrors)
      return
    }
    saveUser({ ...result.data, address: null })
    router.push("/account")
  }

  return (
    <div className="page-x page-top min-h-[70vh]">
      <StageScene mode="off" />
      <div className="max-w-xl rounded-[2rem] bg-card p-5 text-card-foreground md:p-10">
        <h1 className="text-4xl md:text-5xl">Kirjaudu demotilille</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Kassa täyttää yhteystietosi valmiiksi, kun olet kirjautunut. Tiedot jäävät vain tähän selaimeen, joten salasanaa ei tarvita. Voit
          ostaa myös kirjautumatta.
        </p>
        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-4">
          <FormField name="fullName" label="Nimi" autoComplete="name" error={errors.fullName?.[0]} />
          <FormField name="email" label="Sähköposti" type="email" autoComplete="email" error={errors.email?.[0]} />
          <Button type="submit" size="lg" className="w-full">
            Kirjaudu
          </Button>
        </form>
      </div>
    </div>
  )
}
