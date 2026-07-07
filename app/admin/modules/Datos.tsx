'use client'
// BASE DE DATOS (T5) — explorador read-only de la BD real. SOLO developer.
// Lista tablas con conteo real; al abrir una, muestra las primeras 50 filas con
// sus columnas y una búsqueda simple. Nunca escribe: sólo SELECT.

import { useEffect, useState } from 'react'
import { Card, SectionTitle, Input, Empty, Chip, Skeleton, btnGhost, api } from './kit'

type Tabla = { name: string; rows: number }
type Vista = { table: string; columns: { name: string; type: string }[]; rows: Record<string, any>[]; total: number; truncated: boolean }

function cell(v: any): string {
  if (v === null || v === undefined) return '—'
  if (typeof v === 'object') return JSON.stringify(v)
  return String(v)
}

export default function Datos({ notify }: { notify: (m: string) => void }) {
  const [tablas, setTablas] = useState<Tabla[] | null>(null)
  const [sel, setSel] = useState<string | null>(null)
  const [vista, setVista] = useState<Vista | null>(null)
  const [loadingVista, setLoadingVista] = useState(false)
  const [q, setQ] = useState('')

  useEffect(() => { api('/api/admin/db', 'GET').then((r) => setTablas(r.tables)).catch(() => setTablas([])) }, [])

  const abrir = (name: string, query = '') => {
    setSel(name); setVista(null); setLoadingVista(true)
    const qs = query ? `&q=${encodeURIComponent(query)}` : ''
    api(`/api/admin/db?table=${encodeURIComponent(name)}${qs}`, 'GET')
      .then((r) => setVista(r)).catch((e) => notify(e.message)).finally(() => setLoadingVista(false))
  }
  const volver = () => { setSel(null); setVista(null); setQ('') }

  // ── Vista de una tabla ──
  if (sel) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 1100 }}>
        <Card>
          <SectionTitle
            title={sel}
            sub={vista ? `${vista.total} filas en total${vista.truncated ? ' · mostrando las primeras 50' : ''}` : 'Cargando…'}
            right={<button onClick={volver} style={{ ...btnGhost }}>← Tablas</button>}
          />
          <div style={{ display: 'flex', gap: 8 }}>
            <Input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') abrir(sel, q) }} placeholder="Buscar en cualquier columna…" />
            <button onClick={() => abrir(sel, q)} style={{ ...btnGhost, whiteSpace: 'nowrap' }}>Buscar</button>
          </div>
        </Card>

        {loadingVista ? (
          <Card><Skeleton rows={5} h={32} /></Card>
        ) : !vista || vista.rows.length === 0 ? (
          <Card pad={0}><Empty title="Sin filas" desc={q ? 'La búsqueda no arrojó resultados en esta tabla.' : 'Esta tabla está vacía en la base de datos.'} /></Card>
        ) : (
          <Card pad={0}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, minWidth: Math.max(560, vista.columns.length * 130) }}>
                <thead><tr style={{ textAlign: 'left', color: 'var(--text2)' }}>
                  {vista.columns.map((c) => (
                    <th key={c.name} style={{ padding: '9px 14px', fontWeight: 500, borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }}>
                      {c.name}<span style={{ marginLeft: 6, fontSize: 10, color: 'var(--text2)', fontWeight: 400 }}>{c.type}</span>
                    </th>
                  ))}
                </tr></thead>
                <tbody>
                  {vista.rows.map((row, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                      {vista.columns.map((c) => {
                        const val = cell(row[c.name])
                        return <td key={c.name} style={{ padding: '8px 14px', maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: "'JetBrains Mono',monospace", color: row[c.name] == null ? 'var(--text2)' : 'var(--text)' }} title={val}>{val}</td>
                      })}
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

  // ── Lista de tablas ──
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 900 }}>
      <Card>
        <SectionTitle title="Explorador de base de datos" sub="Solo lectura (SELECT). Haz clic en una tabla para ver sus primeras 50 filas. Herramienta de developer." />
      </Card>
      {tablas == null ? (
        <Card><Skeleton rows={5} h={38} /></Card>
      ) : tablas.length === 0 ? (
        <Card pad={0}><Empty title="Sin tablas" desc="No se pudo leer el catálogo de la base de datos o no hay tablas en el esquema public." /></Card>
      ) : (
        <Card pad={0}>
          {tablas.map((t) => (
            <button key={t.name} onClick={() => abrir(t.name)} className="mstr-hoverable mstr-tap"
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '12px 18px', borderBottom: '1px solid var(--border)', background: 'transparent', border: 'none', borderBottomStyle: 'solid', cursor: 'pointer', color: 'var(--text)', textAlign: 'left' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--text2)" strokeWidth="1.8"><path d="M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6" /></svg>
              <span style={{ fontSize: 13.5, fontWeight: 500, fontFamily: "'JetBrains Mono',monospace" }}>{t.name}</span>
              <span style={{ marginLeft: 'auto' }}>{t.rows < 0 ? <Chip tone="err">error</Chip> : <Chip>{t.rows} filas</Chip>}</span>
            </button>
          ))}
        </Card>
      )}
    </div>
  )
}
