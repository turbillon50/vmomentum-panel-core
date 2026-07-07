'use client'
// DEPLOYS — estado read-only de Vercel. Todo el trabajo con el VERCEL_TOKEN
// ocurre en el server (/api/admin/deploys); aquí solo pintamos el resultado.
// Sin token → tarjeta que explica cómo conectarlo. Con token → últimos deploys.

import { useEffect, useState } from 'react'
import { Card, SectionTitle, Empty, Chip, api } from './kit'
import type { DeploysResult } from '@/lib/admin-ops'

function fecha(iso: string) {
  try { return new Date(iso).toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) } catch { return '—' }
}
function estadoTone(e: string): 'ok' | 'muted' | 'accent' {
  if (e === 'READY') return 'ok'
  if (e === 'ERROR' || e === 'CANCELED') return 'accent'
  return 'muted'
}

export default function Deploys({ notify }: { notify: (m: string) => void }) {
  const [data, setData] = useState<DeploysResult | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api('/api/admin/deploys', 'GET')
      .then(setData)
      .catch(() => { setData({ connected: false, proyecto: null, deploys: [] }); notify('No se pudo consultar Vercel') })
      .finally(() => setLoading(false))
  }, [notify])

  const th: React.CSSProperties = { textAlign: 'left', padding: '9px 14px', fontSize: 11, fontWeight: 500, color: 'var(--text2)', borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }
  const td: React.CSSProperties = { padding: '11px 14px', fontSize: 12.5, borderBottom: '1px solid var(--border)', verticalAlign: 'top' }

  if (loading) return <Card><Empty title="Consultando Vercel…" /></Card>

  // Sin token → guía de conexión.
  if (!data?.connected) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 760 }}>
        <Card>
          <SectionTitle title="Vercel no está conectado" sub="Este módulo muestra el estado de los últimos despliegues en modo solo lectura." />
          <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.7 }}>
            Para verlos, agrega un token de Vercel a las variables de entorno del proyecto. El token vive
            <b style={{ color: 'var(--text)' }}> solo en el servidor</b> — nunca se expone en el navegador.
          </div>
          <div style={{ marginTop: 14, background: 'var(--bg)', border: '1px dashed var(--border)', borderRadius: 10, padding: '14px 16px' }}>
            <div style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--text2)', marginBottom: 8 }}>PASOS</div>
            <ol style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text)', lineHeight: 1.8 }}>
              <li>Genera un token en <span style={{ fontFamily: "'JetBrains Mono',monospace" }}>vercel.com/account/tokens</span>.</li>
              <li>En el proyecto de Vercel → Settings → Environment Variables, crea <span style={{ fontFamily: "'JetBrains Mono',monospace" }}>VERCEL_TOKEN</span>.</li>
              <li>(Opcional) <span style={{ fontFamily: "'JetBrains Mono',monospace" }}>VERCEL_PROJECT_NAME</span> y <span style={{ fontFamily: "'JetBrains Mono',monospace" }}>VERCEL_TEAM_ID</span> si el nombre del proyecto difiere.</li>
              <li>Redeploy. Al recargar esta pantalla verás los últimos 5 despliegues.</li>
            </ol>
          </div>
          {data?.error && <div style={{ marginTop: 12, fontSize: 12, color: 'var(--err)' }}>Detalle: {data.error}</div>}
        </Card>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 1000 }}>
      <Card pad={0}>
        <div style={{ padding: '13px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ fontSize: 13, fontWeight: 500 }}>Últimos despliegues</div>
          <Chip tone="ok">conectado</Chip>
          <span style={{ marginLeft: 'auto', fontSize: 11.5, color: 'var(--text2)', fontFamily: "'JetBrains Mono',monospace" }}>{data.proyecto}</span>
        </div>
        {data.deploys.length === 0 ? (
          <Empty title="Sin despliegues" desc="Vercel respondió pero no hay despliegues para este proyecto todavía." />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr><th style={th}>Estado</th><th style={th}>Commit</th><th style={th}>Rama</th><th style={th}>Autor</th><th style={th}>Fecha</th></tr></thead>
              <tbody>
                {data.deploys.map((d) => (
                  <tr key={d.id}>
                    <td style={td}><Chip tone={estadoTone(d.estado)}>{d.estado}</Chip></td>
                    <td style={{ ...td, maxWidth: 280 }}>
                      <div style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.commit}</div>
                      {d.sha && <div style={{ fontSize: 11, color: 'var(--text2)', fontFamily: "'JetBrains Mono',monospace" }}>{d.sha}</div>}
                    </td>
                    <td style={{ ...td, fontFamily: "'JetBrains Mono',monospace", fontSize: 11.5 }}>{d.branch}</td>
                    <td style={td}>{d.autor}</td>
                    <td style={{ ...td, color: 'var(--text2)', whiteSpace: 'nowrap' }}>{fecha(d.fecha)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <div style={{ fontSize: 11.5, color: 'var(--text2)' }}>Solo lectura. Los despliegues se disparan desde GitHub/Vercel, no desde aquí.</div>
    </div>
  )
}
