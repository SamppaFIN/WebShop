import { FormField } from "@/components/ui/form-field"
import type { ContactErrors } from "@/lib/checkout"
import type { User } from "@/types"

export function ContactFields({ user, errors }: { user: User | null; errors: ContactErrors }) {
  const address = user?.address
  return (
    <div className="grid gap-4 sm:grid-cols-6">
      <FormField className="sm:col-span-6" name="email" label="Sähköposti" type="email" autoComplete="email" defaultValue={user?.email} error={errors.email} />
      <FormField className="sm:col-span-3" name="fullName" label="Nimi" autoComplete="name" defaultValue={user?.fullName} error={errors.fullName} />
      <FormField className="sm:col-span-3" name="phone" label="Puhelin" type="tel" autoComplete="tel" defaultValue={address?.phone} error={errors.phone} />
      <FormField className="sm:col-span-6" name="addressLine1" label="Katuosoite" autoComplete="street-address" defaultValue={address?.addressLine1} error={errors.addressLine1} />
      <FormField className="sm:col-span-2" name="postalCode" label="Postinumero" inputMode="numeric" autoComplete="postal-code" defaultValue={address?.postalCode} error={errors.postalCode} />
      <FormField className="sm:col-span-4" name="city" label="Postitoimipaikka" autoComplete="address-level2" defaultValue={address?.city} error={errors.city} />
    </div>
  )
}
