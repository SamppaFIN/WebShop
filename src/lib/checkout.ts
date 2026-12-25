import { z } from "zod"

export const contactSchema = z.object({
  email: z.email("Kirjoita sähköposti muodossa nimi@esimerkki.fi"),
  fullName: z.string().trim().min(2, "Kirjoita etu- ja sukunimi"),
  phone: z.string().trim().regex(/^\+?[\d\s-]{6,16}$/, "Kirjoita puhelinnumero, esimerkiksi 040 123 4567"),
  addressLine1: z.string().trim().min(3, "Kirjoita katuosoite"),
  postalCode: z.string().trim().regex(/^\d{5}$/, "Postinumerossa on viisi numeroa"),
  city: z.string().trim().min(2, "Kirjoita postitoimipaikka"),
})

export type ContactDetails = z.infer<typeof contactSchema>
export type ContactErrors = Partial<Record<keyof ContactDetails, string>>

export function validateContact(
  form: FormData
): { data: ContactDetails; errors: null } | { data: null; errors: ContactErrors } {
  const result = contactSchema.safeParse(Object.fromEntries(form))
  if (result.success) return { data: result.data, errors: null }

  const errors: ContactErrors = {}
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof ContactDetails
    errors[field] ??= issue.message
  }
  return { data: null, errors }
}
