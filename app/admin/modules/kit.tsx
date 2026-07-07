'use client'
// Kit de UI Forge para los módulos T2/T3. Monocromo estricto, hereda los CSS
// vars del shell (.mstr): --surface --border --text --text2 --accent --btn-fg
// --hover --err --ok. Todo inline, sin librerías de iconos. Candado móvil vía
// clases .mstr-* que ya viven en el CSS del shell.

import { CSSProperties, ReactNode, useState } from 'react'

export const card: CSSProperties = { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10 }
export const inputStyle: CSSProperties = { width: '100%', padding: '9px 12px', border: '1px solid var(--border)', borderRadius: 10, background: 'var(--bg)', color: 'var(--text)', fontSize: 13.5 }
export const btnPrimary: CSSProperties = { background: 'var(--accent)', color: 'var(--btn-fg)', border: 'none', borderRadius: 10, fontWeight: 500, cursor: 'pointer', padding: '9px 16px', fontSize: 13 }
export const btnGhost: CSSProperties = { background: 'transparent', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: 10, cursor: 'pointer', padding: '8px 14px', fontSize: 13 }

export function Card({ children, style, pad = 18 }: { children: ReactNode; style?: CSSProperties; pad?: number }) {
  return <div style={{ ...card, padding: pad, ...style }}>{children}</div>
}

export function SectionTitle({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: sub ? 12 : 8, flexWrap: 'wrap' }}>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 13.5, fontWeight: 500 }}>{title}</div>
        {sub && <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>{sub}</div>}
      </div>
      {right && <div style={{ marginLeft: 'auto' }}>{right}</div>}
    </div>
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label style={{ display: 'block' }}>
      <span style={{ display: 'block', fontSize: 11.5, fontWeight: 500, color: 'var(--text2)', marginBottom: 5 }}>{label}</span>
      {children}
    </label>
  )
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={'mstr-inp ' + (props.className || '')} style={{ ...inputStyle, ...(props.style || {}) }} />
}
export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={'mstr-inp ' + (props.className || '')} style={{ ...inputStyle, resize: 'vertical', minHeight: 72, ...(props.style || {}) }} />
}
export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={'mstr-inp ' + (props.className || '')} style={{ ...inputStyle, cursor: 'pointer', ...(props.style || {}) }} />
}

export function Toggle({ on, onClick, title }: { on: boolean; onClick: () => void; title?: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} title={title}
      style={{ width: 44, height: 26, borderRadius: 13, border: '1px solid var(--border)', background: on ? 'var(--accent)' : 'var(--surface)', position: 'relative', cursor: 'pointer', flex: 'none', transition: 'background .18s' }}>
      <span style={{ position: 'absolute', top: 2, left: on ? 20 : 2, width: 20, height: 20, borderRadius: '50%', background: on ? 'var(--btn-fg)' : 'var(--text2)', transition: 'left .18s' }} />
    </button>
  )
}

export function Empty({ title, desc }: { title: string; desc?: string }) {
  return (
    <div style={{ padding: '34px 18px', textAlign: 'center' }}>
      <div style={{ fontSize: 13.5, fontWeight: 500, marginBottom: 4 }}>{title}</div>
      {desc && <div style={{ fontSize: 12.5, color: 'var(--text2)', maxWidth: 440, margin: '0 auto', lineHeight: 1.55 }}>{desc}</div>}
    </div>
  )
}

export function Chip({ children, tone = 'muted' }: { children: ReactNode; tone?: 'muted' | 'ok' | 'accent' | 'err' }) {
  const map: Record<string, CSSProperties> = {
    muted: { color: 'var(--text2)', background: 'var(--hover)' },
    ok: { color: 'var(--ok)', background: 'rgba(107,114,128,0.14)' },
    accent: { color: 'var(--btn-fg)', background: 'var(--accent)' },
    err: { color: 'var(--err)', background: 'rgba(107,114,128,0.18)' },
  }
  return <span style={{ fontSize: 10.5, fontWeight: 500, padding: '1px 8px', borderRadius: 10, ...map[tone] }}>{children}</span>
}

// Skeleton de carga (barras que pulsan). Reutiliza la animación mstrPulse del shell.
export function Skeleton({ rows = 3, h = 44 }: { rows?: number; h?: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} style={{ height: h, borderRadius: 10, background: 'var(--hover)', animation: 'mstrPulse 1.2s ease-in-out infinite' }} />
      ))}
    </div>
  )
}

// Modal simple centrado (para formularios de crear/editar).
export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(10,10,18,0.5)', zIndex: 300, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', paddingTop: '8vh', backdropFilter: 'blur(2px)', overflowY: 'auto' }}>
      <div onClick={(e) => e.stopPropagation()} className="mstr-cmdwrap" style={{ width: wide ? 640 : 480, maxWidth: '92vw', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, boxShadow: 'var(--shadow-el)', animation: 'mstrFadeUp 0.15s ease', marginBottom: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', padding: '13px 18px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: 14, fontWeight: 500 }}>{title}</div>
          <button onClick={onClose} style={{ marginLeft: 'auto', background: 'transparent', border: '1px solid var(--border)', borderRadius: 8, width: 28, height: 28, cursor: 'pointer', color: 'var(--text2)' }}>✕</button>
        </div>
        <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>{children}</div>
      </div>
    </div>
  )
}

// fetch helper con manejo de error homogéneo.
export async function api(url: string, method: string, body?: any) {
  const r = await fetch(url, { method, headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j?.error || 'Error de red')
  return j
}

export function useReload() {
  const [n, setN] = useState(0)
  return [n, () => setN((x) => x + 1)] as const
}
