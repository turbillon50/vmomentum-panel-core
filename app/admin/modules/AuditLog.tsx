'use client'
// AUDIT LOG (T5) — registro filtrable de acciones administrativas. Read-only:
// lo alimentan las APIs admin vía lib/audit.ts. Filtros por módulo, actor y rango
// de fechas. El detalle nunca contiene valores sensibles.

import { useEffect, useState, useCallback } from 'react'
import { Card, SectionTitle, Field, Input, Select, Empty, Chip, Skeleton, btnGhost, api } from './kit'

type Evento = { id: string; actorEmail: string; actorRole: string; accion: string; modulo: string; detalle: any; createdAt: string }

function fmt(d: string) { try { return new Date(d).toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) } catch { return '—' } }
function resumeDetalle(d: any): string {
  if (!d || typeof d !== 'object') return '—'
  return Object.entries(d).map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`).join(' · ')
}

export default function AuditLog({ notify }: { notify: (m: string) => void }) {
  const [eventos, setEventos] = useState<Evento[] | null>(null)
  const [modulos, setModulos] = useState<string[]>([])
  const [fModulo, setFModulo] = useState('')
  const [fActor, setFActor] = useState('')
  const [fDesde, setFDesde] = useState('')
  const [fHasta, setFHasta] = useState('')

  const load = useCallback(() => {
    const p = new URLSearchParams()
    if (fModulo) p.set('modulo', fModulo)
    if (fActor) p.set('actor', fActor)
    if (fDesde) p.set('desde', fDesde)
    if (fHasta) p.set('hasta', fHasta)
    setEventos(null)
    api(`/api/admin/audit?${p.toString()}`, 'GET')
      .then((r) => { setEventos(r.eventos); if (r.modulos?.length) setModulos(r.modulos) })
      .catch((e) => { notify(e.message); setEventos([]) })
  }, [fModulo, fActor, fDesde, fHasta, notify])

  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const limpiar = () => { setFModulo(''); setFActor(''); setFDesde(''); setFHasta('') }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 1100 }}>
      <Card>
        <SectionTitle title="Audit Log" sub="Cada acción administrativa (crear, editar, borrar, revelar, enviar…) queda registrada aquí. Inmutable y filtrable." />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 10, alignItems: 'flex-end' }}>
          <Field label="Módulo">
            <Select value={fModulo} onChange={(e) => setFModulo(e.target.value)}>
              <option value="">Todos</option>
              {modulos.map((m) => <option key={m} value={m}>{m}</option>)}
            </Select>
          </Field>
          <Field label="Actor (email)"><Input value={fActor} onChange={(e) => setFActor(e.target.value)} placeholder="correo…" /></Field>
          <Field label="Desde"><Input type="date" value={fDesde} onChange={(e) => setFDesde(e.target.value)} /></Field>
          <Field label="Hasta"><Input type="date" value={fHasta} onChange={(e) => setFHasta(e.target.value)} /></Field>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button onClick={load} style={{ ...btnGhost, background: 'var(--accent)', color: 'var(--btn-fg)', border: 'none' }}>Aplicar filtros</button>
          <button onClick={limpiar} style={{ ...btnGhost }}>Limpiar</button>
        </div>
      </Card>

      {eventos == null ? (
        <Card><Skeleton rows={6} h={34} /></Card>
      ) : eventos.length === 0 ? (
        <Card pad={0}><Empty title="Sin eventos" desc="No hay acciones registradas para estos filtros todavía. Cuando el admin cree, edite o revele algo, aparecerá aquí." /></Card>
      ) : (
        <Card pad={0}>
          <div style={{ padding: '12px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center' }}>
            <div style={{ fontSize: 13, fontWeight: 500 }}>Eventos</div>
            <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text2)' }}>{eventos.length}{eventos.length === 200 ? '+ (máx.)' : ''}</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, minWidth: 720 }}>
              <thead><tr style={{ textAlign: 'left', color: 'var(--text2)' }}>
                {['Fecha', 'Actor', 'Rol', 'Módulo', 'Acción', 'Detalle'].map((h) => <th key={h} style={{ padding: '9px 16px', fontWeight: 500, borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }}>{h}</th>)}
              </tr></thead>
              <tbody>
                {eventos.map((e) => (
                  <tr key={e.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '9px 16px', whiteSpace: 'nowrap', color: 'var(--text2)' }}>{fmt(e.createdAt)}</td>
                    <td style={{ padding: '9px 16px', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>{e.actorEmail}</td>
                    <td style={{ padding: '9px 16px' }}><Chip>{e.actorRole}</Chip></td>
                    <td style={{ padding: '9px 16px', fontFamily: "'JetBrains Mono',monospace" }}>{e.modulo}</td>
                    <td style={{ padding: '9px 16px', fontWeight: 500 }}>{e.accion}</td>
                    <td style={{ padding: '9px 16px', color: 'var(--text2)', maxWidth: 320, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={resumeDetalle(e.detalle)}>{resumeDetalle(e.detalle)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
