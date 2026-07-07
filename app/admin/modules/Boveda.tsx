'use client'
// BÓVEDA (T5) — gestor de secretos del negocio. El valor SIEMPRE oculto: sólo
// se descifra al pulsar "Revelar" (con confirmación, y queda en el Audit Log).
// CRUD completo, agrupado por categoría. Cero valores en claro en la lista.

import { useEffect, useState } from 'react'
import { Card, SectionTitle, Field, Input, Select, Modal, btnPrimary, btnGhost, Empty, Chip, api } from './kit'

type Secret = { id: string; nombre: string; categoria: string; hint: string | null; createdBy: string; createdAt: string; updatedAt: string }
type Form = { id?: string; nombre: string; categoria: string; valor: string; hint: string }

const CATEGORIAS = ['API keys', 'Passwords', 'Tokens', 'Webhooks', 'General']
const EMPTY: Form = { nombre: '', categoria: 'API keys', valor: '', hint: '' }

function fmt(d: string) { try { return new Date(d).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }) } catch { return '—' } }

export default function Boveda({ notify }: { notify: (m: string) => void }) {
  const [secrets, setSecrets] = useState<Secret[] | null>(null)
  const [keyReady, setKeyReady] = useState(true)
  const [form, setForm] = useState<Form | null>(null)
  const [saving, setSaving] = useState(false)
  const [revealId, setRevealId] = useState<string | null>(null)     // pendiente de confirmar
  const [revealed, setRevealed] = useState<Record<string, string>>({}) // id → valor visible
  const [busyReveal, setBusyReveal] = useState<string | null>(null)
  const [delId, setDelId] = useState<Secret | null>(null)

  const load = () => api('/api/admin/secrets', 'GET')
    .then((r) => { setSecrets(r.secrets); setKeyReady(r.keyReady !== false) })
    .catch(() => setSecrets([]))
  useEffect(() => { load() }, [])

  const save = async () => {
    if (!form) return
    if (!form.nombre.trim()) return notify('El nombre es obligatorio')
    if (!form.id && !form.valor.trim()) return notify('El valor es obligatorio')
    setSaving(true)
    try {
      if (form.id) await api('/api/admin/secrets', 'PATCH', { id: form.id, nombre: form.nombre, categoria: form.categoria, valor: form.valor || undefined, hint: form.hint || undefined })
      else await api('/api/admin/secrets', 'POST', { nombre: form.nombre, categoria: form.categoria, valor: form.valor, hint: form.hint || undefined })
      notify(form.id ? 'Secreto actualizado' : 'Secreto guardado (cifrado)')
      setForm(null); load()
    } catch (e: any) { notify(e.message) } finally { setSaving(false) }
  }

  const doReveal = async (id: string) => {
    setBusyReveal(id); setRevealId(null)
    try { const r = await api('/api/admin/secrets/reveal', 'POST', { id, confirm: true }); setRevealed((s) => ({ ...s, [id]: r.valor })); notify('Revelado · registrado en Audit') }
    catch (e: any) { notify(e.message) } finally { setBusyReveal(null) }
  }
  const hide = (id: string) => setRevealed((s) => { const n = { ...s }; delete n[id]; return n })

  const doDelete = async () => {
    if (!delId) return
    try { await api('/api/admin/secrets', 'DELETE', { id: delId.id }); notify('Secreto borrado'); setDelId(null); load() }
    catch (e: any) { notify(e.message) }
  }

  // Agrupa por categoría para la lista.
  const grupos = (secrets || []).reduce((acc, s) => { (acc[s.categoria] ||= []).push(s); return acc }, {} as Record<string, Secret[]>)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 1000 }}>
      {!keyReady && (
        <Card style={{ borderColor: 'var(--err)' }}>
          <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 3 }}>Clave maestra no configurada</div>
          <div style={{ fontSize: 12.5, color: 'var(--text2)' }}>Falta <code>SECRETS_MASTER_KEY</code> en el servidor. Sin ella no se pueden cifrar ni revelar secretos. Configúrala en las variables de entorno de Vercel.</div>
        </Card>
      )}

      <Card>
        <SectionTitle
          title="Bóveda de secretos"
          sub="API keys, passwords y tokens del negocio. El valor viaja cifrado (AES-256-GCM) y sólo se muestra al revelar — cada revelación queda auditada."
          right={<button onClick={() => setForm({ ...EMPTY })} style={{ ...btnPrimary }} disabled={!keyReady}>+ Nuevo secreto</button>}
        />
      </Card>

      {secrets == null ? (
        <Card><Skeleton rows={3} /></Card>
      ) : secrets.length === 0 ? (
        <Card pad={0}><Empty title="Bóveda vacía" desc="Aún no has guardado ningún secreto. Crea el primero para tener tus API keys y tokens cifrados en un solo lugar." /></Card>
      ) : (
        Object.entries(grupos).map(([cat, items]) => (
          <Card key={cat} pad={0}>
            <div style={{ padding: '12px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{cat}</div>
              <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text2)' }}>{items.length}</span>
            </div>
            {items.map((s) => (
              <div key={s.id} style={{ padding: '13px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 500, fontFamily: "'JetBrains Mono',monospace" }}>{s.nombre}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text2)', marginTop: 3, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <span>Actualizado {fmt(s.updatedAt)}</span>
                    {revealed[s.id] === undefined && <span style={{ fontFamily: "'JetBrains Mono',monospace" }}>{s.hint || '••••••••'}</span>}
                  </div>
                  {revealed[s.id] !== undefined && (
                    <div className="mstr-tap" style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg)', border: '1px dashed var(--border)', borderRadius: 10, padding: '9px 12px', flexWrap: 'wrap' }}>
                      <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 13, wordBreak: 'break-all' }}>{revealed[s.id]}</span>
                      <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
                        <button onClick={() => { navigator.clipboard?.writeText(revealed[s.id]); notify('Copiado') }} style={{ ...btnGhost, padding: '5px 10px', fontSize: 12 }}>Copiar</button>
                        <button onClick={() => hide(s.id)} style={{ ...btnGhost, padding: '5px 10px', fontSize: 12 }}>Ocultar</button>
                      </div>
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {revealed[s.id] === undefined && (
                    <button onClick={() => setRevealId(s.id)} disabled={busyReveal === s.id} className="mstr-tap"
                      style={{ ...btnGhost, padding: '7px 12px', fontSize: 12.5, opacity: busyReveal === s.id ? 0.6 : 1 }}>{busyReveal === s.id ? 'Revelando…' : 'Revelar'}</button>
                  )}
                  <button onClick={() => setForm({ id: s.id, nombre: s.nombre, categoria: s.categoria, valor: '', hint: s.hint || '' })} className="mstr-tap" style={{ ...btnGhost, padding: '7px 12px', fontSize: 12.5 }}>Editar</button>
                  <button onClick={() => setDelId(s)} className="mstr-tap" style={{ ...btnGhost, padding: '7px 12px', fontSize: 12.5, color: 'var(--err)' }}>Borrar</button>
                </div>
              </div>
            ))}
          </Card>
        ))
      )}

      {/* Crear / editar */}
      {form && (
        <Modal title={form.id ? 'Editar secreto' : 'Nuevo secreto'} onClose={() => setForm(null)}>
          <Field label="Nombre"><Input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} placeholder="STRIPE_SECRET_KEY" /></Field>
          <Field label="Categoría">
            <Select value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })}>
              {CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </Field>
          <Field label={form.id ? 'Valor (deja en blanco para no cambiarlo)' : 'Valor'}>
            <Input type="password" value={form.valor} onChange={(e) => setForm({ ...form, valor: e.target.value })} placeholder="sk_live_…" autoComplete="new-password" />
          </Field>
          <Field label="Pista (opcional, NO sensible)"><Input value={form.hint} onChange={(e) => setForm({ ...form, hint: e.target.value })} placeholder="Se autogenera si lo dejas vacío" /></Field>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
            <button onClick={() => setForm(null)} style={{ ...btnGhost }}>Cancelar</button>
            <button onClick={save} disabled={saving} style={{ ...btnPrimary, opacity: saving ? 0.6 : 1 }}>{saving ? 'Guardando…' : 'Guardar cifrado'}</button>
          </div>
        </Modal>
      )}

      {/* Confirmar revelación */}
      {revealId && (
        <Modal title="Revelar secreto" onClose={() => setRevealId(null)}>
          <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>Vas a mostrar el valor en claro. Esta acción queda <b style={{ color: 'var(--text)' }}>registrada en el Audit Log</b> (quién y cuándo). ¿Continuar?</div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button onClick={() => setRevealId(null)} style={{ ...btnGhost }}>Cancelar</button>
            <button onClick={() => doReveal(revealId)} style={{ ...btnPrimary }}>Revelar y registrar</button>
          </div>
        </Modal>
      )}

      {/* Confirmar borrado */}
      {delId && (
        <Modal title="Borrar secreto" onClose={() => setDelId(null)}>
          <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>Se eliminará <b style={{ color: 'var(--text)', fontFamily: "'JetBrains Mono',monospace" }}>{delId.nombre}</b> de la bóveda. Esta acción no se puede deshacer.</div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button onClick={() => setDelId(null)} style={{ ...btnGhost }}>Cancelar</button>
            <button onClick={doDelete} style={{ ...btnPrimary, background: 'var(--err)' }}>Borrar definitivamente</button>
          </div>
        </Modal>
      )}
    </div>
  )
}

// Skeleton de carga reutilizable.
function Skeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} style={{ height: 44, borderRadius: 10, background: 'var(--hover)', animation: 'mstrPulse 1.2s ease-in-out infinite' }} />
      ))}
    </div>
  )
}
