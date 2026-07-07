'use client'
// EQUIPO Y ROLES — gestión de staff con acceso al panel (sólo developer/owner).
// Lista los usuarios Clerk con rol admin, permite asignar/quitar rol, y define
// una matriz de permisos por módulo (staff_permissions) para el rol staff/owner.

import { useEffect, useMemo, useState } from 'react'
import { Card, Select, Empty, Chip, Toggle, api } from './kit'

type Staff = { id: string; nombre: string; email: string; role: string; bootstrap: boolean; self: boolean }
type Permiso = { role: string; modulo: string; puedeVer: boolean; puedeEditar: boolean }
type Data = { staff: Staff[]; permisos: Permiso[]; canManageRoles: boolean; isDev: boolean }

// Módulos gestionables por la matriz (keys de nav; se omiten salud/prompts/perfil/modulos).
const MODULOS: [string, string][] = [
  ['contenido', 'Contenido'], ['precios', 'Precios y Catálogo'], ['analytics', 'Analytics'],
  ['usuarios', 'Usuarios'], ['arbol', 'Árbol'], ['clientes', 'Clientes'], ['mensajes', 'Mensajería'],
  ['trabajadores', 'Trabajadores'], ['social', 'Redes Sociales'], ['push', 'Notificaciones'], ['canvas', 'Canvas'],
]
const ROLE_LABEL: Record<string, string> = { developer: 'Developer', owner: 'Owner', staff: 'Staff' }

export default function Equipo({ notify }: { notify: (m: string) => void }) {
  const [data, setData] = useState<Data | null>(null)
  const [rolMatriz, setRolMatriz] = useState<'staff' | 'owner'>('staff')

  const load = () => api('/api/admin/equipo', 'GET').then(setData).catch((e) => { notify(e.message); setData({ staff: [], permisos: [], canManageRoles: false, isDev: false }) })
  useEffect(() => { load() }, [])

  const permMap = useMemo(() => {
    const m = new Map<string, Permiso>()
    for (const p of data?.permisos || []) m.set(`${p.role}:${p.modulo}`, p)
    return m
  }, [data])

  const cambiarRol = async (s: Staff, role: string) => {
    try { await api('/api/admin/equipo', 'POST', { userId: s.id, role }); notify(role === 'none' ? 'Rol removido' : `Rol → ${ROLE_LABEL[role] || role}`); load() }
    catch (e: any) { notify(e.message) }
  }
  const setPerm = async (modulo: string, campo: 'puedeVer' | 'puedeEditar', valor: boolean) => {
    const key = `${rolMatriz}:${modulo}`
    const cur = permMap.get(key) || { role: rolMatriz, modulo, puedeVer: true, puedeEditar: false }
    const next = { ...cur, [campo]: valor }
    // Si quita "ver", también apaga "editar".
    if (campo === 'puedeVer' && !valor) next.puedeEditar = false
    setData((d) => d ? { ...d, permisos: [...d.permisos.filter((p) => !(p.role === rolMatriz && p.modulo === modulo)), next] } : d)
    try { await api('/api/admin/equipo', 'PATCH', next) } catch (e: any) { notify(e.message); load() }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 1000 }}>
      {/* Miembros */}
      <Card pad={0}>
        <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center' }}>
          <div><div style={{ fontSize: 13.5, fontWeight: 500 }}>Miembros con acceso admin</div><div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>Roles reales de Clerk. Sólo developer u owner pueden cambiarlos.</div></div>
          <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text2)' }}>{data ? data.staff.length : '—'}</span>
        </div>
        {data == null ? <Empty title="Cargando…" /> : data.staff.length === 0 ? (
          <Empty title="Sin miembros con rol admin" desc="Cuando un usuario canjee una llave de acceso (owner/staff/developer), aparecerá aquí y podrás gestionar su rol." />
        ) : data.staff.map((s) => {
          const locked = (s.bootstrap || s.role === 'developer') && !data.isDev
          return (
            <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 18px', borderBottom: '1px solid var(--border)', flexWrap: 'wrap' }}>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 13.5, fontWeight: 500 }}>{s.nombre}{s.self && <span style={{ fontSize: 11, color: 'var(--text2)', fontWeight: 400 }}> · tú</span>}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text2)' }}>{s.email}</div>
              </div>
              {s.bootstrap && <Chip tone="ok">bootstrap</Chip>}
              {locked || s.self ? (
                <Chip tone="accent">{ROLE_LABEL[s.role] || s.role}</Chip>
              ) : (
                <Select value={s.role} onChange={(e) => cambiarRol(s, e.target.value)} style={{ width: 'auto', minWidth: 130 }}>
                  <option value="staff">Staff</option>
                  <option value="owner">Owner</option>
                  {data.isDev && <option value="developer">Developer</option>}
                  <option value="none">Quitar acceso</option>
                </Select>
              )}
            </div>
          )
        })}
      </Card>

      {/* Matriz de permisos */}
      <Card pad={0}>
        <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div><div style={{ fontSize: 13.5, fontWeight: 500 }}>Matriz de permisos</div><div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>Qué puede ver y editar cada rol por módulo. El developer siempre tiene acceso total.</div></div>
          <div style={{ marginLeft: 'auto' }}>
            <Select value={rolMatriz} onChange={(e) => setRolMatriz(e.target.value as any)} style={{ width: 'auto', minWidth: 120 }}>
              <option value="staff">Rol: Staff</option>
              <option value="owner">Rol: Owner</option>
            </Select>
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 460, fontSize: 13 }}>
            <thead><tr style={{ textAlign: 'left', color: 'var(--text2)', fontSize: 11.5 }}>
              <th style={{ padding: '8px 18px', fontWeight: 500, borderBottom: '1px solid var(--border)' }}>Módulo</th>
              <th style={{ padding: '8px 18px', fontWeight: 500, borderBottom: '1px solid var(--border)', textAlign: 'center' }}>Ver</th>
              <th style={{ padding: '8px 18px', fontWeight: 500, borderBottom: '1px solid var(--border)', textAlign: 'center' }}>Editar</th>
            </tr></thead>
            <tbody>
              {MODULOS.map(([k, label]) => {
                const p = permMap.get(`${rolMatriz}:${k}`) || { puedeVer: rolMatriz === 'owner', puedeEditar: false }
                return (
                  <tr key={k} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '9px 18px', fontWeight: 500 }}>{label}</td>
                    <td style={{ padding: '9px 18px', textAlign: 'center' }}><div style={{ display: 'inline-flex' }}><Toggle on={p.puedeVer} onClick={() => setPerm(k, 'puedeVer', !p.puedeVer)} /></div></td>
                    <td style={{ padding: '9px 18px', textAlign: 'center' }}><div style={{ display: 'inline-flex', opacity: p.puedeVer ? 1 : 0.4, pointerEvents: p.puedeVer ? 'auto' : 'none' }}><Toggle on={p.puedeEditar} onClick={() => setPerm(k, 'puedeEditar', !p.puedeEditar)} /></div></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div style={{ padding: '12px 18px', fontSize: 11.5, color: 'var(--text2)', borderTop: '1px solid var(--border)' }}>
          Los permisos se guardan al instante en <span style={{ fontFamily: "'JetBrains Mono',monospace" }}>staff_permissions</span>.
        </div>
      </Card>
    </div>
  )
}
