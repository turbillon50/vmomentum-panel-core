'use client'
// INTEGRACIONES (T13) — health-check REAL de 6 servicios conectados. Cada tarjeta
// golpea el servicio en vivo (Clerk, Neon, Vercel, Mercado Pago, GitHub, Resend) y
// muestra verde (ok) / rojo (error) / gris (no_configurado) con latencia y detalle.
// Botón para re-verificar. Mobile-first, estilo obsidian.

import { useEffect, useState, useCallback } from 'react'
import { Card, SectionTitle, Skeleton, btnGhost, api } from './kit'

type Estado = 'ok' | 'error' | 'no_configurado'
type IntegCard = { servicio: string; estado: Estado; latenciaMs: number; detalle: string; lastCheck: string }

const COLOR: Record<Estado, string> = { ok: 'var(--ok)', error: 'var(--err)', no_configurado: 'var(--text2)' }
const TXT: Record<Estado, string> = { ok: 'Operativo', error: 'Con fallas', no_configurado: 'Sin configurar' }
function hora(d: string) { try { return new Date(d).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) } catch { return '—' } }

export default function Integraciones({ notify }: { notify: (m: string) => void }) {
  const [cards, setCards] = useState<IntegCard[] | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    setBusy(true)
    api('/api/admin/integraciones', 'GET')
      .then((r) => setCards(r.cards))
      .catch((e) => { notify(e.message); setCards([]) })
      .finally(() => setBusy(false))
  }, [notify])

  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const resumen = cards
    ? `${cards.filter((c) => c.estado === 'ok').length} operativos · ${cards.filter((c) => c.estado === 'error').length} con fallas · ${cards.filter((c) => c.estado === 'no_configurado').length} sin configurar`
    : 'Estado real de los servicios conectados. Cada check consulta el servicio en vivo.'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 1000 }}>
      <Card>
        <SectionTitle
          title="Integraciones"
          sub={resumen}
          right={<button onClick={load} disabled={busy} style={{ ...btnGhost, opacity: busy ? 0.6 : 1 }}>{busy ? 'Verificando…' : '↻ Re-verificar'}</button>}
        />
      </Card>

      {cards == null ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 14 }}>
          {Array.from({ length: 6 }).map((_, i) => <Card key={i}><Skeleton rows={2} h={26} /></Card>)}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 14 }}>
          {cards.map((c) => (
            <Card key={c.servicio}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: COLOR[c.estado], flex: 'none', boxShadow: c.estado === 'ok' ? `0 0 0 3px color-mix(in srgb, ${COLOR[c.estado]} 22%, transparent)` : 'none' }} />
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>{c.servicio}</div>
                <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 600, color: COLOR[c.estado] }}>{TXT[c.estado]}</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 10, minHeight: 30, wordBreak: 'break-word' }}>{c.detalle}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, borderTop: '1px solid var(--border)', paddingTop: 8, fontSize: 10.5, color: 'var(--text2)', fontFamily: "'JetBrains Mono',monospace" }}>
                <span style={{ color: c.estado === 'ok' ? 'var(--accent)' : 'var(--text2)' }}>{c.estado === 'no_configurado' ? '— ms' : `${c.latenciaMs} ms`}</span>
                <span style={{ marginLeft: 'auto' }}>{hora(c.lastCheck)}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
