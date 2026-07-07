'use client'
// CONTENIDO — CRUD de noticias/avisos (feed), accesos rápidos, biblioteca y
// eventos (calendario). Todo real en Neon; lo consume la vista socio en /avisos.

import { useEffect, useState } from 'react'
import { Card, SectionTitle, Field, Input, Textarea, Select, Toggle, btnPrimary, btnGhost, Empty, Chip, Modal, api } from './kit'
import type { NewsRow, LinkRow, LibraryRow, EventRow } from '@/lib/admin-t2'

type Data = { news: NewsRow[]; links: LinkRow[]; library: LibraryRow[]; events: EventRow[] }
type Tab = 'news' | 'link' | 'library' | 'event'
const TABS: [Tab, string][] = [['news', 'Noticias y avisos'], ['link', 'Accesos rápidos'], ['library', 'Biblioteca'], ['event', 'Calendario']]

export default function Contenido({ notify }: { notify: (m: string) => void }) {
  const [data, setData] = useState<Data | null>(null)
  const [tab, setTab] = useState<Tab>('news')
  const [edit, setEdit] = useState<{ kind: Tab; row: any } | null>(null)
  const [busy, setBusy] = useState(false)

  const load = () => api('/api/admin/contenido', 'GET').then(setData).catch(() => setData({ news: [], links: [], library: [], events: [] }))
  useEffect(() => { load() }, [])

  const save = async () => {
    const { kind, row } = edit!
    setBusy(true)
    try {
      if (row.id) await api('/api/admin/contenido', 'PATCH', { kind, ...row })
      else await api('/api/admin/contenido', 'POST', { kind, ...row })
      // Push al publicar (reutiliza la infraestructura existente /api/admin/push).
      // No bloquea el guardado: si el push falla, sólo avisa.
      if (kind === 'news' && row.enviarPush && row.publicado !== false) {
        try {
          const r = await api('/api/admin/push', 'POST', {
            titulo: row.titulo,
            mensaje: (row.cuerpo || '').slice(0, 140),
            url: '/noticias',
            segmento: 'todos',
          })
          notify(r?.nota ? `Guardado · ${r.nota}` : `Guardado · push a ${r?.enviados ?? 0} dispositivos`)
        } catch (e: any) { notify(`Guardado · push no enviado: ${e.message}`) }
      } else {
        notify('Guardado')
      }
      setEdit(null); load()
    } catch (e: any) { notify(e.message) } finally { setBusy(false) }
  }
  const del = async (kind: Tab, id: string) => {
    if (!confirm('¿Eliminar este elemento?')) return
    try { await api('/api/admin/contenido', 'DELETE', { kind, id }); notify('Eliminado'); load() } catch (e: any) { notify(e.message) }
  }
  const quickToggle = async (kind: Tab, row: any, field: string) => {
    try { await api('/api/admin/contenido', 'PATCH', { kind, id: row.id, [field]: !row[field] }); load() } catch (e: any) { notify(e.message) }
  }

  const newRow = (kind: Tab): any => ({
    news: { titulo: '', cuerpo: '', imagenUrl: '', tipo: 'noticia', publicado: true, enviarPush: false },
    link: { titulo: '', url: '', icono: 'link', orden: 0, activo: true },
    library: { titulo: '', descripcion: '', url: '', categoria: 'General', tipo: 'documento', orden: 0, activo: true },
    event: { titulo: '', descripcion: '', fecha: '', zoomUrl: '', activo: true },
  }[kind])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 1000 }}>
      {/* Tabs */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {TABS.map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} className="mstr-tap"
            style={{ padding: '7px 14px', borderRadius: 10, border: '1px solid var(--border)', background: tab === k ? 'var(--accent)' : 'transparent', color: tab === k ? 'var(--btn-fg)' : 'var(--text2)', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>
            {label} {data ? `(${(data as any)[k === 'news' ? 'news' : k === 'link' ? 'links' : k === 'library' ? 'library' : 'events'].length})` : ''}
          </button>
        ))}
      </div>

      <Card pad={0}>
        <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center' }}>
          <div style={{ fontSize: 13.5, fontWeight: 500 }}>{TABS.find(([k]) => k === tab)![1]}</div>
          <button onClick={() => setEdit({ kind: tab, row: newRow(tab) })} style={{ ...btnPrimary, marginLeft: 'auto', padding: '7px 14px' }}>+ Nuevo</button>
        </div>

        {data == null ? <Empty title="Cargando…" /> : (
          <>
            {tab === 'news' && (data.news.length === 0 ? <Empty title="Sin noticias" desc="Publica noticias o avisos; aparecen en el feed del socio." /> :
              data.news.map((n) => (
                <Row key={n.id} onEdit={() => setEdit({ kind: 'news', row: { ...n, fecha: undefined } })} onDel={() => del('news', n.id)}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <Chip tone={n.tipo === 'aviso' ? 'accent' : 'muted'}>{n.tipo}</Chip>
                    <span style={{ fontWeight: 500 }}>{n.titulo}</span>
                    <Chip tone={n.publicado ? 'ok' : 'muted'}>{n.publicado ? 'publicado' : 'borrador'}</Chip>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{n.cuerpo}</div>
                </Row>
              )))}

            {tab === 'link' && (data.links.length === 0 ? <Empty title="Sin accesos rápidos" desc="Agrega accesos como Oficina Virtual, Inscripción, Tienda, Soporte, Zoom." /> :
              data.links.map((l) => (
                <Row key={l.id} onEdit={() => setEdit({ kind: 'link', row: l })} onDel={() => del('link', l.id)}
                  right={<Toggle on={l.activo} onClick={() => quickToggle('link', l, 'activo')} />}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span style={{ fontWeight: 500 }}>{l.titulo}</span><Chip>#{l.orden}</Chip>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>{l.url}</div>
                </Row>
              )))}

            {tab === 'library' && (data.library.length === 0 ? <Empty title="Biblioteca vacía" desc="Sube documentos o tutoriales por categoría para los socios." /> :
              data.library.map((d) => (
                <Row key={d.id} onEdit={() => setEdit({ kind: 'library', row: d })} onDel={() => del('library', d.id)}
                  right={<Toggle on={d.activo} onClick={() => quickToggle('library', d, 'activo')} />}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <Chip>{d.categoria}</Chip><Chip tone="muted">{d.tipo}</Chip><span style={{ fontWeight: 500 }}>{d.titulo}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>{d.url}</div>
                </Row>
              )))}

            {tab === 'event' && (data.events.length === 0 ? <Empty title="Sin eventos" desc="Programa eventos con fecha y link de Zoom opcional; salen en el calendario del socio." /> :
              data.events.map((ev) => (
                <Row key={ev.id} onEdit={() => setEdit({ kind: 'event', row: { ...ev, fecha: ev.fecha?.slice(0, 16) } })} onDel={() => del('event', ev.id)}
                  right={<Toggle on={ev.activo} onClick={() => quickToggle('event', ev, 'activo')} />}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 500 }}>{ev.titulo}</span>
                    <Chip tone="accent">{fmtFecha(ev.fecha)}</Chip>
                    {ev.zoomUrl && <Chip tone="ok">Zoom</Chip>}
                  </div>
                  {ev.descripcion && <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>{ev.descripcion}</div>}
                </Row>
              )))}
          </>
        )}
      </Card>

      {edit && (
        <Modal title={edit.row.id ? 'Editar' : 'Nuevo'} onClose={() => setEdit(null)} wide>
          {edit.kind === 'news' && <>
            <Field label="Título"><Input value={edit.row.titulo} onChange={(e) => set(edit, setEdit, 'titulo', e.target.value)} /></Field>
            <Field label="Cuerpo"><Textarea value={edit.row.cuerpo} onChange={(e) => set(edit, setEdit, 'cuerpo', e.target.value)} /></Field>
            <Field label="Imagen (URL opcional)"><Input value={edit.row.imagenUrl || ''} onChange={(e) => set(edit, setEdit, 'imagenUrl', e.target.value)} /></Field>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
              <div style={{ flex: 1 }}><Field label="Categoría"><Select value={edit.row.tipo} onChange={(e) => set(edit, setEdit, 'tipo', e.target.value)}><option value="noticia">Noticia</option><option value="aviso">Aviso</option><option value="promocion">Promoción</option></Select></Field></div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 8 }}><Toggle on={edit.row.publicado !== false} onClick={() => set(edit, setEdit, 'publicado', !(edit.row.publicado !== false))} /><span style={{ fontSize: 13 }}>Publicado</span></label>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, opacity: edit.row.publicado !== false ? 1 : 0.5 }}>
              <Toggle on={!!edit.row.enviarPush} onClick={() => set(edit, setEdit, 'enviarPush', !edit.row.enviarPush)} />
              <span style={{ fontSize: 13 }}>Enviar push a todos al guardar</span>
            </label>
          </>}
          {edit.kind === 'link' && <>
            <Field label="Título"><Input value={edit.row.titulo} onChange={(e) => set(edit, setEdit, 'titulo', e.target.value)} placeholder="Oficina Virtual" /></Field>
            <Field label="URL"><Input value={edit.row.url} onChange={(e) => set(edit, setEdit, 'url', e.target.value)} placeholder="https://…" /></Field>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1 }}><Field label="Icono"><Input value={edit.row.icono} onChange={(e) => set(edit, setEdit, 'icono', e.target.value)} placeholder="link / store / user" /></Field></div>
              <div style={{ flex: 1 }}><Field label="Orden"><Input type="number" value={String(edit.row.orden ?? 0)} onChange={(e) => set(edit, setEdit, 'orden', Number(e.target.value))} /></Field></div>
            </div>
          </>}
          {edit.kind === 'library' && <>
            <Field label="Título"><Input value={edit.row.titulo} onChange={(e) => set(edit, setEdit, 'titulo', e.target.value)} /></Field>
            <Field label="Descripción"><Textarea value={edit.row.descripcion || ''} onChange={(e) => set(edit, setEdit, 'descripcion', e.target.value)} /></Field>
            <Field label="URL del documento"><Input value={edit.row.url} onChange={(e) => set(edit, setEdit, 'url', e.target.value)} /></Field>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1 }}><Field label="Categoría"><Input value={edit.row.categoria} onChange={(e) => set(edit, setEdit, 'categoria', e.target.value)} /></Field></div>
              <div style={{ flex: 1 }}><Field label="Tipo"><Select value={edit.row.tipo} onChange={(e) => set(edit, setEdit, 'tipo', e.target.value)}><option value="documento">Documento</option><option value="tutorial">Tutorial</option><option value="video">Video</option></Select></Field></div>
            </div>
          </>}
          {edit.kind === 'event' && <>
            <Field label="Título"><Input value={edit.row.titulo} onChange={(e) => set(edit, setEdit, 'titulo', e.target.value)} /></Field>
            <Field label="Descripción"><Textarea value={edit.row.descripcion || ''} onChange={(e) => set(edit, setEdit, 'descripcion', e.target.value)} /></Field>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1 }}><Field label="Fecha y hora"><Input type="datetime-local" value={edit.row.fecha || ''} onChange={(e) => set(edit, setEdit, 'fecha', e.target.value)} /></Field></div>
              <div style={{ flex: 1 }}><Field label="Link Zoom (opcional)"><Input value={edit.row.zoomUrl || ''} onChange={(e) => set(edit, setEdit, 'zoomUrl', e.target.value)} /></Field></div>
            </div>
          </>}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
            <button onClick={() => setEdit(null)} style={btnGhost}>Cancelar</button>
            <button onClick={save} disabled={busy} style={{ ...btnPrimary, opacity: busy ? 0.6 : 1 }}>{busy ? 'Guardando…' : 'Guardar'}</button>
          </div>
        </Modal>
      )}
    </div>
  )
}

function set(edit: any, setEdit: any, k: string, v: any) { setEdit({ ...edit, row: { ...edit.row, [k]: v } }) }
function fmtFecha(iso: string) { try { return new Date(iso).toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) } catch { return iso } }

function Row({ children, right, onEdit, onDel }: { children: React.ReactNode; right?: React.ReactNode; onEdit: () => void; onDel: () => void }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 18px', borderBottom: '1px solid var(--border)' }}>
      <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
      {right}
      <button onClick={onEdit} style={{ background: 'transparent', border: '1px solid var(--border)', borderRadius: 8, padding: '5px 12px', fontSize: 12, cursor: 'pointer', color: 'var(--text)' }}>Editar</button>
      <button onClick={onDel} style={{ background: 'transparent', border: '1px solid var(--border)', borderRadius: 8, padding: '5px 12px', fontSize: 12, cursor: 'pointer', color: 'var(--err)' }}>Borrar</button>
    </div>
  )
}
