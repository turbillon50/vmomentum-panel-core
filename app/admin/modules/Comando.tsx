'use client'
// CENTRO DE COMANDO — dashboard ejecutivo. Agrega lo ya construido con datos
// REALES de Neon: KPIs del día, últimos pedidos, últimas altas, accesos
// rápidos a módulos y el feed reciente del audit log. Empty-state honesto.

import { useEffect, useState } from 'react'
import { Card, SectionTitle, Empty, Chip, api } from './kit'
import type { ComandoData } from '@/lib/admin-comando'

const money = (n: number) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(n || 0)

function fechaCorta(iso: string) {
  try { return new Date(iso).toLocaleDateString('es-MX', { day: '2-digit', month: 'short' }) } catch { return '—' }
}
function haceRato(iso: string) {
  try {
    const diff = Date.now() - new Date(iso).getTime()
    const m = Math.floor(diff / 60000)
    if (m < 1) return 'ahora'
    if (m < 60) return `hace ${m} min`
    const h = Math.floor(m / 60)
    if (h < 24) return `hace ${h} h`
    return fechaCorta(iso)
  } catch { return '—' }
}

const ACCION_LABEL: Record<string, string> = {
  'llave.generada': 'Llave generada',
  'modulo.encendido': 'Módulo encendido',
  'modulo.apagado': 'Módulo apagado',
  'prompt.creado': 'Solicitud creada',
  'prompt.aprobado': 'Solicitud aprobada',
  'prompt.rechazado': 'Solicitud rechazada',
  'whitelabel.guardado': 'White-label actualizado',
}

// Accesos rápidos a los módulos ya construidos.
const QUICK: { key: string; label: string; icon: string }[] = [
  { key: 'precios', label: 'Catálogo', icon: 'M20.6 13.4L12 22l-9-9V4h9l8.6 8.6a2 2 0 0 1 0 2.8zM7.5 9a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1z' },
  { key: 'usuarios', label: 'Usuarios', icon: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z' },
  { key: 'contenido', label: 'Contenido', icon: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5' },
  { key: 'push', label: 'Notificaciones', icon: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0' },
  { key: 'arbol', label: 'Genealogía', icon: 'M12 3a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM5 16a2.5 2.5 0 1 0 0 5M19 16a2.5 2.5 0 1 0 0 5M12 8v4M12 12H5v4M12 12h7v4' },
  { key: 'whitelabel', label: 'White-Label', icon: 'M4 6h16M4 12h16M4 18h16' },
]

function QIcon({ d }: { d: string }) {
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
}

export default function Comando({ notify, onNav }: { notify: (m: string) => void; onNav: (k: string) => void }) {
  const [data, setData] = useState<ComandoData | null>(null)
  useEffect(() => {
    api('/api/admin/comando', 'GET').then(setData).catch(() => { setData(null); notify('No se pudo cargar el Centro de Comando') })
  }, [notify])

  const k = data?.kpis
  const kpis: { label: string; value: string; sub: string }[] = [
    { label: 'Ventas de hoy', value: money(k?.ventasHoy ?? 0), sub: `${k?.pedidosHoy ?? 0} pedidos hoy` },
    { label: 'Pedidos de hoy', value: String(k?.pedidosHoy ?? 0), sub: `${k?.totalPedidos ?? 0} en total` },
    { label: 'Altas de hoy', value: String(k?.usuariosNuevosHoy ?? 0), sub: `${k?.totalUsuarios ?? 0} usuarios` },
    { label: 'Push suscritos', value: String(k?.pushSuscritos ?? 0), sub: 'dispositivos' },
  ]

  const th: React.CSSProperties = { textAlign: 'left', padding: '9px 14px', fontSize: 11, fontWeight: 500, color: 'var(--text2)', borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }
  const td: React.CSSProperties = { padding: '10px 14px', fontSize: 12.5, borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 1180 }}>
      {/* KPIs del día */}
      <div className="mstr-kpis" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
        {kpis.map((kp, i) => (
          <div key={i} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '15px 16px' }}>
            <div style={{ fontSize: 11.5, color: 'var(--text2)', fontWeight: 500 }}>{kp.label}</div>
            <div style={{ fontSize: 24, fontWeight: 500, marginTop: 3, letterSpacing: '-0.01em' }}>{kp.value}</div>
            <div style={{ fontSize: 11.5, color: 'var(--text2)', marginTop: 2 }}>{kp.sub}</div>
          </div>
        ))}
      </div>

      {!data?.ok && (
        <Card>
          <Empty title="Sin conexión a la base de datos" desc="El Centro de Comando muestra métricas en vivo de Neon. Cuando la conexión esté disponible verás ventas, pedidos, altas y actividad reciente aquí." />
        </Card>
      )}

      {/* Accesos rápidos */}
      <Card>
        <SectionTitle title="Accesos rápidos" sub="Salta directo al módulo que necesitas operar." />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(140px,1fr))', gap: 10 }}>
          {QUICK.map((q) => (
            <button key={q.key} className="mstr-hoverable mstr-tap" onClick={() => onNav(q.key)}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 10, cursor: 'pointer', color: 'var(--text)', fontSize: 13, fontWeight: 500, textAlign: 'left' }}>
              <span style={{ color: 'var(--text2)', flex: 'none' }}><QIcon d={q.icon} /></span>{q.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Últimos pedidos + Últimas altas */}
      <div className="mstr-salud-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Card pad={0}>
          <div style={{ padding: '13px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center' }}>
            <div style={{ fontSize: 13, fontWeight: 500 }}>Últimos pedidos</div>
            <button onClick={() => onNav('facturacion')} style={{ marginLeft: 'auto', background: 'transparent', border: 'none', color: 'var(--text2)', fontSize: 11.5, cursor: 'pointer' }}>ver todo →</button>
          </div>
          {data && data.ultimosPedidos.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr><th style={th}>Cliente</th><th style={th}>Total</th><th style={th}>Estado</th><th style={th}>Fecha</th></tr></thead>
                <tbody>
                  {data.ultimosPedidos.map((p) => (
                    <tr key={p.id}>
                      <td style={{ ...td, maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.usuario}</td>
                      <td style={{ ...td, fontWeight: 500 }}>{money(p.total)}</td>
                      <td style={td}><Chip tone="muted">{p.estado}</Chip></td>
                      <td style={{ ...td, color: 'var(--text2)' }}>{fechaCorta(p.fecha)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty title="Sin pedidos todavía" desc="Cuando entre el primer pedido, aparecerá aquí." />}
        </Card>

        <Card pad={0}>
          <div style={{ padding: '13px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center' }}>
            <div style={{ fontSize: 13, fontWeight: 500 }}>Últimas altas</div>
            <button onClick={() => onNav('usuarios')} style={{ marginLeft: 'auto', background: 'transparent', border: 'none', color: 'var(--text2)', fontSize: 11.5, cursor: 'pointer' }}>ver todo →</button>
          </div>
          {data && data.ultimasAltas.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr><th style={th}>Nombre</th><th style={th}>Rango</th><th style={th}>Fecha</th></tr></thead>
                <tbody>
                  {data.ultimasAltas.map((u) => (
                    <tr key={u.id}>
                      <td style={{ ...td, maxWidth: 170 }}>
                        <div style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.nombre}</div>
                        <div style={{ fontSize: 11, color: 'var(--text2)', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.email}</div>
                      </td>
                      <td style={td}><Chip tone="muted">{u.rango}</Chip></td>
                      <td style={{ ...td, color: 'var(--text2)' }}>{fechaCorta(u.fecha)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty title="Sin altas todavía" desc="Los usuarios nuevos aparecerán aquí en orden de registro." />}
        </Card>
      </div>

      {/* Feed del audit log */}
      <Card pad={0}>
        <div style={{ padding: '13px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center' }}>
          <div style={{ fontSize: 13, fontWeight: 500 }}>Actividad reciente</div>
          <button onClick={() => onNav('audit')} style={{ marginLeft: 'auto', background: 'transparent', border: 'none', color: 'var(--text2)', fontSize: 11.5, cursor: 'pointer' }}>audit log →</button>
        </div>
        {data && data.audit.length > 0 ? (
          data.audit.map((a) => (
            <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 16px', borderBottom: '1px solid var(--border)' }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--ok)', flex: 'none' }} />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 12.5, fontWeight: 500 }}>{ACCION_LABEL[a.action] || a.action}</div>
                {a.detail && <div style={{ fontSize: 11.5, color: 'var(--text2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.detail}</div>}
              </div>
              <div style={{ textAlign: 'right', flex: 'none' }}>
                <div style={{ fontSize: 11, color: 'var(--text2)' }}>{haceRato(a.fecha)}</div>
                {a.actor && <div style={{ fontSize: 10.5, color: 'var(--text2)', maxWidth: 130, overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.actor}</div>}
              </div>
            </div>
          ))
        ) : <Empty title="Sin actividad registrada aún" desc="Cada acción del panel (llaves, módulos, solicitudes, white-label) queda registrada aquí en cuanto ocurra." />}
      </Card>
    </div>
  )
}
