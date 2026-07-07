'use client'
// ANALYTICS — dashboard con datos REALES de Neon (pedidos PAGADO, users,
// pedido_items). Cero números inventados: sin datos → empty-state elegante.
// Ventas por día, usuarios nuevos, productos top, conversión registro→compra.

import { useEffect, useState } from 'react'
import { Card, SectionTitle, Empty, Chip, api } from './kit'
import { LineChart, BarChart, HBars } from './charts'
import type { AnalyticsData } from '@/lib/admin-t6'

const money = (n: number) => '$' + Math.round(n).toLocaleString('es-MX')
const RANGOS: { v: number; label: string }[] = [
  { v: 7, label: '7 días' }, { v: 30, label: '30 días' }, { v: 90, label: '90 días' },
]

function KpiCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '14px 16px' }}>
      <div style={{ fontSize: 11.5, color: 'var(--text2)', fontWeight: 500 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 500, marginTop: 3 }}>{value}</div>
      {sub && <div style={{ fontSize: 11.5, color: 'var(--text2)', marginTop: 2 }}>{sub}</div>}
    </div>
  )
}

function SkelBlock({ h = 190 }: { h?: number }) {
  return <div style={{ height: h, borderRadius: 10, background: 'var(--hover)', animation: 'mstrPulse 1.2s ease-in-out infinite' }} />
}

export default function Analytics({ notify }: { notify: (m: string) => void }) {
  const [rango, setRango] = useState(30)
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    setLoading(true)
    api(`/api/admin/analytics?rango=${rango}`, 'GET')
      .then((r) => { if (alive) setData(r) })
      .catch((e) => { if (alive) { notify(e.message); setData(null) } })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [rango, notify])

  const rangeSel = (
    <div style={{ display: 'flex', gap: 4, border: '1px solid var(--border)', borderRadius: 10, padding: 3, background: 'var(--surface)' }}>
      {RANGOS.map((r) => (
        <button key={r.v} onClick={() => setRango(r.v)} className="mstr-tap"
          style={{ padding: '5px 12px', fontSize: 12.5, fontWeight: 500, borderRadius: 8, border: 'none', cursor: 'pointer',
            background: rango === r.v ? 'var(--accent)' : 'transparent', color: rango === r.v ? 'var(--btn-fg)' : 'var(--text2)' }}>
          {r.label}
        </button>
      ))}
    </div>
  )

  const k = data?.kpis
  const ventasSerie = (data?.serie || []).map((s) => ({ label: s.label, value: s.ventas }))
  const pedidosSerie = (data?.serie || []).map((s) => ({ label: s.label, value: s.pedidos }))
  const nuevosSerie = (data?.serie || []).map((s) => ({ label: s.label, value: s.nuevos }))
  const hayRegistros = nuevosSerie.some((s) => s.value > 0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 1100 }}>
      <Card>
        <SectionTitle title="Panorama del negocio" sub="KPIs y tendencias con datos reales de la base de datos." right={rangeSel} />
        {loading ? (
          <div className="mstr-kpis" style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 12 }}>
            {Array.from({ length: 5 }).map((_, i) => <SkelBlock key={i} h={78} />)}
          </div>
        ) : !data || !data.hasData ? (
          <Empty title="Aún no hay actividad en este rango"
            desc="Cuando entren ventas pagadas o se registren usuarios, aquí verás ingresos, pedidos, altas, ticket promedio y conversión. Nada se inventa: los números salen directo de Neon." />
        ) : (
          <div className="mstr-kpis" style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 12 }}>
            <KpiCard label="Ventas (pagadas)" value={money(k!.ventasTotal)} sub={`${data.rango} días`} />
            <KpiCard label="Pedidos pagados" value={String(k!.pedidosPagados)} />
            <KpiCard label="Ticket promedio" value={money(k!.ticketPromedio)} />
            <KpiCard label="Usuarios nuevos" value={String(k!.usuariosNuevos)} sub={`${k!.usuariosTotal} en total`} />
            <KpiCard label="Conversión" value={`${k!.conversion.toFixed(1)}%`} sub="registro → compra" />
          </div>
        )}
      </Card>

      {loading ? (
        <Card><SectionTitle title="Ventas en el tiempo" /><SkelBlock /></Card>
      ) : data && data.hasData ? (
        <>
          <Card>
            <SectionTitle title="Ventas en el tiempo" sub="Ingresos por día de pedidos pagados" right={<Chip tone="ok">{money(k!.ventasTotal)}</Chip>} />
            {k!.ventasTotal > 0
              ? <LineChart data={ventasSerie} />
              : <Empty title="Sin ventas pagadas en el rango" desc="Los registros de usuarios sí se están contabilizando abajo." />}
          </Card>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))', gap: 16 }}>
            <Card>
              <SectionTitle title="Pedidos por día" sub="Volumen de compras pagadas" />
              {k!.pedidosPagados > 0 ? <BarChart data={pedidosSerie} /> : <Empty title="Sin pedidos en el rango" />}
            </Card>
            <Card>
              <SectionTitle title="Usuarios nuevos por día" sub="Altas en el periodo" />
              {hayRegistros ? <BarChart data={nuevosSerie} /> : <Empty title="Sin altas en el rango" />}
            </Card>
          </div>

          <Card>
            <SectionTitle title="Productos top" sub="Por ingresos generados en el rango" />
            {data.topProductos.length > 0 ? (
              <HBars data={data.topProductos.map((p) => ({ label: p.nombre, value: p.ingresos, sub: `${p.unidades} u.` }))} />
            ) : <Empty title="Sin ventas de productos todavía" />}
          </Card>
        </>
      ) : null}
    </div>
  )
}
