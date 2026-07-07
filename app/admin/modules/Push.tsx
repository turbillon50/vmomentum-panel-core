'use client'
// PUSH REAL — panel Enviar Notificación con segmentación (todos | rango | rama).
// Datos reales de push_subscriptions. Envío web-push VAPID vía /api/admin/push.

import { useEffect, useState } from 'react'
import { Card, SectionTitle, Field, Input, Textarea, Select, btnPrimary, Empty, Chip, api } from './kit'

type Stats = { total: number; porRango: Record<string, number>; vapidReady: boolean }

export default function Push({ notify, preview }: { notify: (m: string) => void; preview: boolean }) {
  const [stats, setStats] = useState<Stats | null>(null)
  const [titulo, setTitulo] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [url, setUrl] = useState('')
  const [segmento, setSegmento] = useState<'todos' | 'rango' | 'rama'>('todos')
  const [valor, setValor] = useState('')
  const [sending, setSending] = useState(false)

  const load = () => api('/api/admin/push', 'GET').then(setStats).catch(() => setStats({ total: 0, porRango: {}, vapidReady: false }))
  useEffect(() => { load() }, [])

  const rangos = stats ? Object.keys(stats.porRango) : []

  const enviar = async () => {
    if (!titulo.trim() || !mensaje.trim()) return notify('Título y mensaje requeridos')
    setSending(true)
    try {
      const r = await api('/api/admin/push', 'POST', { titulo, mensaje, url: url || undefined, segmento, valor: valor || undefined })
      notify(r.enviados > 0 ? `Enviado a ${r.enviados} dispositivo(s)` : (r.nota || 'Sin suscriptores en el segmento'))
      setTitulo(''); setMensaje(''); setUrl(''); load()
    } catch (e: any) { notify(e.message) } finally { setSending(false) }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 900 }}>
      {/* Estado de suscriptores */}
      <Card>
        <SectionTitle title="Suscriptores push" sub="Dispositivos que activaron las notificaciones desde la app del socio." right={
          <Chip tone={stats?.vapidReady ? 'ok' : 'muted'}>{stats?.vapidReady ? 'VAPID activo' : 'VAPID no configurado'}</Chip>
        } />
        <div style={{ display: 'flex', gap: 24, alignItems: 'baseline', flexWrap: 'wrap' }}>
          <div><div style={{ fontSize: 30, fontWeight: 500 }}>{stats ? stats.total : '—'}</div><div style={{ fontSize: 11.5, color: 'var(--text2)' }}>Suscriptores</div></div>
          {rangos.length > 0 && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              {rangos.map((r) => <Chip key={r}>{r}: {stats!.porRango[r]}</Chip>)}
            </div>
          )}
        </div>
        {stats && stats.total === 0 && (
          <div style={{ marginTop: 12, fontSize: 12.5, color: 'var(--text2)' }}>
            Aún no hay dispositivos suscritos. Cuando un socio active las notificaciones en la app, aparecerá aquí y podrás segmentarlo por rango o rama.
          </div>
        )}
      </Card>

      {/* Enviar notificación */}
      <Card>
        <SectionTitle title="Enviar notificación" sub="Se entrega en tiempo real a los dispositivos suscritos del segmento elegido." />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Field label="Título"><Input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ej. Cierre de periodo" /></Field>
          <Field label="Mensaje"><Textarea value={mensaje} onChange={(e) => setMensaje(e.target.value)} placeholder="Escribe el mensaje que verá el socio…" /></Field>
          <Field label="Abrir al tocar (URL opcional)"><Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="/avisos" /></Field>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 160 }}>
              <Field label="Segmento">
                <Select value={segmento} onChange={(e) => { setSegmento(e.target.value as any); setValor('') }}>
                  <option value="todos">Todos los suscriptores</option>
                  <option value="rango">Por rango</option>
                  <option value="rama">Por rama (código de referido)</option>
                </Select>
              </Field>
            </div>
            {segmento === 'rango' && (
              <div style={{ flex: 1, minWidth: 160 }}>
                <Field label="Rango">
                  <Select value={valor} onChange={(e) => setValor(e.target.value)}>
                    <option value="">Elige un rango…</option>
                    {rangos.filter((r) => r !== 'sin rango').map((r) => <option key={r} value={r}>{r}</option>)}
                  </Select>
                </Field>
              </div>
            )}
            {segmento === 'rama' && (
              <div style={{ flex: 1, minWidth: 160 }}>
                <Field label="Código de referido raíz"><Input value={valor} onChange={(e) => setValor(e.target.value)} placeholder="SSANTE01" /></Field>
              </div>
            )}
          </div>
          <div>
            <button onClick={enviar} disabled={sending} style={{ ...btnPrimary, opacity: sending ? 0.6 : 1 }}>{sending ? 'Enviando…' : 'Enviar notificación'}</button>
            {preview && <span style={{ marginLeft: 10, fontSize: 11.5, color: 'var(--text2)' }}>(modo preview: no envía)</span>}
          </div>
        </div>
      </Card>

      {(!stats || !stats.vapidReady) && (
        <Card><Empty title="Configura VAPID para enviar" desc="El servidor necesita VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY y VAPID_SUBJECT en las variables de entorno para poder entregar notificaciones." /></Card>
      )}
    </div>
  )
}
