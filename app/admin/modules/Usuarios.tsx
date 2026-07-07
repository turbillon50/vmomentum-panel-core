'use client'
// USUARIOS — lista los users reales de Neon con su rol/rango, y genera+asigna
// llaves de acceso (reusa admin_invites) sin salir de la pantalla.

import { useEffect, useState } from 'react'
import { Card, SectionTitle, Field, Select, btnPrimary, btnGhost, Empty, Chip, api } from './kit'
import type { UsuarioRow, InviteRow } from '@/lib/admin-t2'

export default function Usuarios({ notify }: { notify: (m: string) => void }) {
  const [usuarios, setUsuarios] = useState<UsuarioRow[] | null>(null)
  const [invites, setInvites] = useState<InviteRow[]>([])
  const [role, setRole] = useState('owner')
  const [lastKey, setLastKey] = useState<string | null>(null)
  const [gen, setGen] = useState(false)

  const load = () => api('/api/admin/usuarios', 'GET').then((r) => { setUsuarios(r.usuarios); setInvites(r.invites || []) }).catch(() => setUsuarios([]))
  useEffect(() => { load() }, [])

  const generar = async () => {
    setGen(true)
    try { const r = await api('/api/admin/usuarios', 'POST', { role }); setLastKey(r.code); notify('Llave generada'); load() }
    catch (e: any) { notify(e.message) } finally { setGen(false) }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 1000 }}>
      {/* Generar llave */}
      <Card>
        <SectionTitle title="Generar llave de acceso" sub="Un solo uso, sin expiración. Compártela para dar de alta a un owner, staff o developer en /admin/canjear." />
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ minWidth: 160 }}><Field label="Rol destino">
            <Select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="owner">Owner</option><option value="staff">Staff</option><option value="developer">Developer</option>
            </Select></Field></div>
          <button onClick={generar} disabled={gen} style={{ ...btnPrimary, opacity: gen ? 0.6 : 1 }}>{gen ? 'Generando…' : 'Generar llave'}</button>
        </div>
        {lastKey && (
          <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 10, background: 'var(--bg)', border: '1px dashed var(--border)', borderRadius: 10, padding: '11px 14px' }}>
            <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 14, fontWeight: 500 }}>{lastKey}</span>
            <button onClick={() => { navigator.clipboard?.writeText(lastKey); notify('Copiada') }} style={{ ...btnGhost, marginLeft: 'auto', padding: '6px 12px', fontSize: 12 }}>Copiar</button>
          </div>
        )}
      </Card>

      {/* Usuarios reales */}
      <Card pad={0}>
        <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center' }}>
          <div style={{ fontSize: 13.5, fontWeight: 500 }}>Usuarios registrados</div>
          <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text2)' }}>{usuarios?.length ?? '—'} en Neon</span>
        </div>
        {usuarios == null ? <Empty title="Cargando…" /> : usuarios.length === 0 ? (
          <Empty title="Sin usuarios todavía" desc="Cuando alguien se registre en la app, aparecerá aquí con su rol y rango reales." />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 560, fontSize: 13 }}>
              <thead><tr style={{ textAlign: 'left', color: 'var(--text2)', fontSize: 11.5 }}>
                {['Nombre', 'Email', 'Rol', 'Rango', 'Ref.', 'Puntos'].map((h) => <th key={h} style={{ padding: '8px 18px', fontWeight: 500, borderBottom: '1px solid var(--border)' }}>{h}</th>)}
              </tr></thead>
              <tbody>
                {usuarios.map((u) => (
                  <tr key={u.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '10px 18px', fontWeight: 500 }}>{u.nombre}</td>
                    <td style={{ padding: '10px 18px', color: 'var(--text2)' }}>{u.email}</td>
                    <td style={{ padding: '10px 18px' }}><Chip tone="accent">{u.rol}</Chip></td>
                    <td style={{ padding: '10px 18px' }}>{u.rango}</td>
                    <td style={{ padding: '10px 18px', fontFamily: "'JetBrains Mono',monospace", fontSize: 12 }}>{u.referralCode}</td>
                    <td style={{ padding: '10px 18px' }}>{u.puntosAcumulados}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Llaves emitidas */}
      {invites.length > 0 && (
        <Card pad={0}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', fontSize: 13.5, fontWeight: 500 }}>Llaves emitidas</div>
          {invites.map((k) => (
            <div key={k.code} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 13 }}>{k.code}</span>
              <Chip>{k.role}</Chip>
              <Chip tone={k.redeemed ? 'ok' : 'muted'}>{k.redeemed ? 'canjeada' : 'disponible'}</Chip>
            </div>
          ))}
        </Card>
      )}
    </div>
  )
}
