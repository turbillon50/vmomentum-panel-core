// Admin Maestro (Forge) — entrada server. Gate de acceso por rol Clerk.
// - Sin rol admin → a canjear una llave.
// - Owner/staff sin onboarding → al wizard de bienvenida.
// - Con rol → shell Forge con datos reales de Neon.

import { redirect } from "next/navigation"
import { getAdminContext } from "@/lib/admin-auth"
import { getMaestroData, getBusinessSignals } from "@/lib/admin-maestro"
import AdminMaestroClient from "./AdminMaestroClient"

export const dynamic = "force-dynamic"
export const metadata = { title: "Forge · Admin Ssante" }

export default async function AdminPage() {
  const ctx = await getAdminContext()
  if (!ctx.role) redirect("/admin/canjear")
  if (!ctx.onboarded) redirect("/admin/bienvenida")

  const [data, signals] = await Promise.all([getMaestroData(), getBusinessSignals()])
  return <AdminMaestroClient data={data} role={ctx.role} nombre={ctx.nombre} email={ctx.email} signals={signals} preview={ctx.preview} />
}
