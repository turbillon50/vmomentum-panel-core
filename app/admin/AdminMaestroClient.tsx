'use client'

// Admin Maestro (Forge) — shell + Salud + Prompts + Config de módulos.
// Recreación fiel de design/admin-maestro-clerk/vforge-admin.dc.html
// (identidad Forge: monocromo estricto, Inter 300/400/500, radios 10px, sin
// sombras en tarjetas, iconos SVG stroke inline). Adaptado a Ssante:
// single-tenant, acceso por rol, datos REALES de Neon, empty-state honesto.
// Candado móvil: sidebar → drawer <768px, tap 44px, inputs 16px, fixed inset:0
// para llenar el viewport por encima del app-shell móvil del sitio público.

import { useState, useEffect, useCallback, CSSProperties } from 'react'
import { useRouter } from 'next/navigation'
import type { MaestroData, ModuleRow, PromptRow } from '@/lib/admin-maestro'
import type { AdminRole } from '@/lib/admin-auth'
import Push from './modules/Push'
import Contenido from './modules/Contenido'
import Precios from './modules/Precios'
import Usuarios from './modules/Usuarios'
import Arbol from './modules/Arbol'
import Comisiones from './modules/Comisiones'
import Canvas from './modules/Canvas'
import Boveda from './modules/Boveda'
import Datos from './modules/Datos'
import AuditLog from './modules/AuditLog'
import Integraciones from './modules/Integraciones'
import Perfil from './modules/Perfil'
import Analytics from './modules/Analytics'
import Facturacion from './modules/Facturacion'
import Gastos from './modules/Gastos'
import Sucursales from './modules/Sucursales'
import Clientes from './modules/Clientes'
import Mensajeria from './modules/Mensajeria'
import Equipo from './modules/Equipo'
import Trabajadores from './modules/Trabajadores'
import Social from './modules/Social'
import Comando from './modules/Comando'
import Deploys from './modules/Deploys'
import Developers from './modules/Developers'
import WhiteLabel from './modules/WhiteLabel'
import ControlEntrega from './modules/ControlEntrega'

type Screen =
  | 'salud' | 'prompts' | 'devs' | 'deploys' | 'contenido' | 'c4'
  | 'precios' | 'sucursales' | 'finanzas' | 'facturacion' | 'analytics'
  | 'clientes' | 'mensajes' | 'equipo' | 'trabajadores' | 'social'
  | 'whitelabel' | 'push' | 'integraciones' | 'datos' | 'boveda' | 'legal'
  | 'modulos' | 'audit' | 'perfil' | 'usuarios' | 'arbol' | 'canvas' | 'comisiones'
  | 'control'

type NavItem = { key: Screen; label: string; icon: string; group: string; built?: boolean }

const NAV: NavItem[] = [
  { key: 'salud', label: 'Salud', icon: 'M3 12h4l3-8 4 16 3-8h4', group: 'OPERACIÓN', built: true },
  { key: 'control', label: 'Control de Entrega', icon: 'M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 7.7l5.4-.8zM9.2 12l2 2 3.6-3.6', group: 'OPERACIÓN', built: true },
  { key: 'c4', label: 'Centro de Comando', icon: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM12 2v3M12 19v3M2 12h3M19 12h3', group: 'OPERACIÓN', built: true },
  { key: 'devs', label: 'Developers', icon: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z', group: 'OPERACIÓN', built: true },
  { key: 'prompts', label: 'Prompts', icon: 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11', group: 'OPERACIÓN', built: true },
  { key: 'deploys', label: 'Deploys', icon: 'M22 12A10 10 0 1 1 12 2M22 2l-9 9M22 8V2h-6', group: 'OPERACIÓN', built: true },
  { key: 'contenido', label: 'Contenido', icon: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5', group: 'OPERACIÓN', built: true },
  { key: 'precios', label: 'Precios y Catálogo', icon: 'M20.6 13.4L12 22l-9-9V4h9l8.6 8.6a2 2 0 0 1 0 2.8zM7.5 9a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1z', group: 'NEGOCIO', built: true },
  { key: 'sucursales', label: 'Sucursales', icon: 'M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11zM14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0z', group: 'NEGOCIO', built: true },
  { key: 'finanzas', label: 'Gastos y Pasivos', icon: 'M12 2v20M17 6H9.5a3 3 0 0 0 0 6h5a3 3 0 0 1 0 6H6', group: 'NEGOCIO', built: true },
  { key: 'facturacion', label: 'Facturación', icon: 'M2 6h20v13H2zM2 10h20', group: 'NEGOCIO', built: true },
  { key: 'analytics', label: 'Analytics', icon: 'M6 20V10M12 20V4M18 20v-6', group: 'NEGOCIO', built: true },
  { key: 'usuarios', label: 'Usuarios', icon: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M22 11h-6', group: 'PERSONAS', built: true },
  { key: 'arbol', label: 'Árbol (Genealogía)', icon: 'M12 3a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM5 16a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM19 16a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM12 8v4M12 12H5v4M12 12h7v4', group: 'PERSONAS', built: true },
  { key: 'comisiones', label: 'Comisiones', icon: 'M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6', group: 'PERSONAS', built: true },
  { key: 'clientes', label: 'Clientes', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', group: 'PERSONAS', built: true },
  { key: 'mensajes', label: 'Mensajería', icon: 'M22 12h-6l-2 3h-4l-2-3H2M5 5h14l3 7v7H2v-7l3-7z', group: 'PERSONAS', built: true },
  { key: 'equipo', label: 'Equipo y Roles', icon: 'M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75', group: 'PERSONAS', built: true },
  { key: 'trabajadores', label: 'Trabajadores', icon: 'M9 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM3 21a6 6 0 0 1 12 0M17 11h6M20 8v6', group: 'PERSONAS', built: true },
  { key: 'social', label: 'Redes Sociales', icon: 'M6 9.5a2.5 2.5 0 1 0 0.01 0M18 2.5a2.5 2.5 0 1 0 0.01 0M18 16.5a2.5 2.5 0 1 0 0.01 0M8.2 10.8L15.8 6.2M8.2 13.2l7.6 4.6', group: 'PERSONAS', built: true },
  { key: 'whitelabel', label: 'White-Label', icon: 'M4 6h16M4 12h16M4 18h16M14 6a1.8 1.8 0 1 0 0.01 0M8 12a1.8 1.8 0 1 0 0.01 0M17 18a1.8 1.8 0 1 0 0.01 0', group: 'PLATAFORMA' },
  { key: 'clientes', label: 'Clientes', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', group: 'PERSONAS' },
  { key: 'mensajes', label: 'Mensajería', icon: 'M22 12h-6l-2 3h-4l-2-3H2M5 5h14l3 7v7H2v-7l3-7z', group: 'PERSONAS' },
  { key: 'equipo', label: 'Equipo y Roles', icon: 'M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75', group: 'PERSONAS' },
  { key: 'trabajadores', label: 'Trabajadores', icon: 'M9 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM3 21a6 6 0 0 1 12 0M17 11h6M20 8v6', group: 'PERSONAS' },
  { key: 'social', label: 'Redes Sociales', icon: 'M6 9.5a2.5 2.5 0 1 0 0.01 0M18 2.5a2.5 2.5 0 1 0 0.01 0M18 16.5a2.5 2.5 0 1 0 0.01 0M8.2 10.8L15.8 6.2M8.2 13.2l7.6 4.6', group: 'PERSONAS' },
  { key: 'whitelabel', label: 'White-Label', icon: 'M4 6h16M4 12h16M4 18h16M14 6a1.8 1.8 0 1 0 0.01 0M8 12a1.8 1.8 0 1 0 0.01 0M17 18a1.8 1.8 0 1 0 0.01 0', group: 'PLATAFORMA', built: true },
  { key: 'push', label: 'Notificaciones', icon: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0', group: 'PLATAFORMA', built: true },
  { key: 'canvas', label: 'Canvas', icon: 'M12 19l7-7 3 3-7 7-3-3zM18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5zM2 2l7.586 7.586M11 13a2 2 0 1 0 0-.01', group: 'PLATAFORMA', built: true },
  { key: 'integraciones', label: 'Integraciones', icon: 'M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4', group: 'PLATAFORMA' },
  { key: 'datos', label: 'Base de Datos', icon: 'M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3zM4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6', group: 'PLATAFORMA' },
  { key: 'boveda', label: 'Bóveda', icon: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', group: 'PLATAFORMA' },
  { key: 'legal', label: 'Legal y Garantías', icon: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zM14 2v6h6M9 13h6M9 17h6', group: 'PLATAFORMA' },
  { key: 'modulos', label: 'Config · Módulos', icon: 'M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z', group: 'PLATAFORMA', built: true },
  { key: 'audit', label: 'Audit Log', icon: 'M8 6h13M8 12h13M8 18h13M3 6h0.01M3 12h0.01M3 18h0.01', group: 'PLATAFORMA' },
  { key: 'perfil', label: 'Mi Perfil', icon: 'M2 4h20v16H2zM8 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5 16a3.5 3 0 0 1 6 0M14 9h6M14 13h6', group: 'PLATAFORMA' },
]

const GROUP_ORDER = ['OPERACIÓN', 'NEGOCIO', 'PERSONAS', 'PLATAFORMA']

// Módulos con UI real (no placeholder): unión T5+T6.
const BUILT_SCREENS: Screen[] = ['push', 'contenido', 'precios', 'usuarios', 'arbol', 'canvas', 'boveda', 'datos', 'audit', 'integraciones', 'perfil', 'analytics', 'facturacion', 'finanzas', 'sucursales', 'clientes', 'mensajes', 'equipo', 'trabajadores', 'social', 'modulos', 'salud', 'prompts', 'c4', 'deploys', 'devs', 'whitelabel', 'comisiones', 'control']

const META: Record<Screen, [string, string, string]> = {
  salud: ['Home de Salud', 'Estado general · producción', 'Aquí ves el pulso de la app. El score combina uptime, errores, performance y SSL. Cuando el monitor de salud registre verificaciones para Ssante, el diagnóstico aparecerá automáticamente.'],
  prompts: ['Sistema de Prompts', 'Cambios en lenguaje natural, bajo aprobación del developer', 'Describe el cambio que quieres. Queda en la cola como pendiente; nada se aplica hasta que el developer lo apruebe. Al aprobar se guarda un snapshot para poder revertir.'],
  devs: ['Developers', 'Información técnica del proyecto', 'Página técnica de solo lectura: versiones del stack (Next, Prisma, Node), health checks reales, qué variables de entorno están presentes (solo nombres, jamás valores) y enlaces al repo, Vercel y Neon.'],
  deploys: ['Deploys', 'Estado de Vercel (solo lectura)', 'Muestra los últimos despliegues del proyecto en Vercel (estado, commit, rama, autor, fecha). El token vive solo en el servidor; si no está configurado, te explica cómo conectarlo.'],
  contenido: ['Contenido Dinámico', 'Feed, accesos, biblioteca y calendario', 'Publica noticias/avisos, accesos rápidos, documentos y eventos. Todo se guarda en Neon y lo consume la vista del socio en /avisos.'],
  c4: ['Centro de Comando', 'Dashboard ejecutivo · datos reales', 'Tu tablero del día: ventas, pedidos y altas de hoy, dispositivos con push, últimos pedidos y altas, accesos rápidos a cada módulo y el feed de actividad reciente del panel. Todo en vivo desde Neon.'],
  precios: ['Precios y Catálogo', 'Productos reales de la tienda', 'CRUD del catálogo real: crea, edita precio/nombre/descripción/imagen, activa o desactiva. Los cambios impactan directo la tienda pública.'],
  sucursales: ['Sucursales', 'Multisucursal', 'Da de alta tus puntos de venta con dirección, teléfono y horario. Actívalos o desactívalos sin borrarlos. El módulo se enciende desde Config · Módulos.'],
  finanzas: ['Gastos y Pasivos', 'Control financiero', 'Registra egresos y pasivos fijos (recurrentes). Ve el resumen del mes y el total por categoría. Todo se guarda en Neon.'],
  facturacion: ['Facturación', 'Facturas emitidas', 'Registra y controla tus facturas emitidas, expórtalas a CSV. El timbrado automático SAT/PAC (CFDI 4.0) llega en la fase 2.'],
  analytics: ['Analytics', 'KPIs del negocio', 'Ventas, pedidos, altas de usuarios, ticket promedio, conversión registro→compra y productos top. Datos 100% reales de la base; sin actividad, empty-state honesto.'],
  clientes: ['Clientes (CRM)', 'Directorio de clientes', 'Disponible en una próxima tanda.'],
  mensajes: ['Mensajería', 'Bandeja unificada', 'Disponible en una próxima tanda.'],
  equipo: ['Equipo y Roles', 'Miembros, roles y permisos', 'Disponible en una próxima tanda.'],
  trabajadores: ['Trabajadores', 'Alta de personal', 'Disponible en una próxima tanda.'],
  social: ['Redes Sociales', 'Cuentas y publicaciones', 'Disponible en una próxima tanda.'],
  sucursales: ['Sucursales', 'Multisucursal', 'Módulo apagado para Ssante. El developer puede habilitarlo desde Config · Módulos.'],
  finanzas: ['Gastos y Pasivos', 'Control financiero', 'Disponible en una próxima tanda.'],
  facturacion: ['Facturación del Servicio', 'Tu suscripción a Forge', 'Disponible en una próxima tanda.'],
  analytics: ['Analytics', 'KPIs del negocio', 'Disponible en una próxima tanda.'],
  clientes: ['Clientes', 'Compradores reales, separados del socio MLM', 'Lista de compradores (usuarios con pedidos) con su total gastado, número de pedidos y última compra. Distingue clientes de socios MLM y abre el historial de compras de cada quien.'],
  mensajes: ['Mensajería', 'Envío por push y correo, con bitácora', 'Manda notificaciones push (VAPID) o correos (Resend) a los socios, segmentando por rango o rama. Cada envío queda registrado con sus resultados en la bitácora.'],
  equipo: ['Equipo y Roles', 'Miembros, roles y permisos', 'Gestiona quién tiene acceso al panel: asigna o quita el rol staff en Clerk y define la matriz de permisos por módulo. Sólo developer y owner pueden gestionar.'],
  trabajadores: ['Trabajadores', 'Registro operativo de personal', 'Da de alta a tu personal (nombre, puesto, contacto y sucursal). Es un registro operativo, no nómina — la nómina llega en una fase posterior.'],
  social: ['Redes Sociales', 'Links oficiales del footer público', 'Edita los links de Facebook, Instagram, TikTok, YouTube y WhatsApp. Los canales activos alimentan el footer del sitio público y se cuenta cada click.'],
  whitelabel: ['White-Label', 'Apariencia de la app', 'Disponible en una próxima tanda.'],
  sucursales: ['Sucursales', 'Multisucursal', 'Aquí administrarás varias sucursales o puntos de venta: alta de cada sede, su inventario y sus responsables. Ssante opera como una sola sede hoy; se habilita cuando el negocio crezca a multisucursal.'],
  finanzas: ['Gastos y Pasivos', 'Control financiero', 'Registrarás gastos, pasivos y flujo para ver la utilidad real del negocio (ingresos por pedidos menos egresos). Reportes por periodo y categoría.'],
  facturacion: ['Facturación del Servicio', 'Tu suscripción a Forge', 'Verás el estado de tu suscripción a la plataforma Forge: plan, próximos cobros e historial de pagos. Sin acción requerida hoy.'],
  analytics: ['Analytics', 'KPIs del negocio', 'Gráficas de tendencia del negocio: ventas por periodo, crecimiento de la red, productos más vendidos y conversión. El Centro de Comando ya adelanta los KPIs del día.'],
  clientes: ['Clientes (CRM)', 'Directorio de clientes', 'Directorio de clientes con su historial de compras, notas y seguimiento. Ligado a los pedidos reales para ver el valor de cada cliente.'],
  mensajes: ['Mensajería', 'Bandeja unificada', 'Bandeja para conversar con clientes y socios desde el panel, con historial por persona. Se apoyará en el canal de comunicación usuario↔admin.'],
  equipo: ['Equipo y Roles', 'Miembros, roles y permisos', 'Administrarás a tu equipo interno: invitar miembros, asignar roles y definir qué módulos puede ver cada quien. Complementa las llaves de acceso actuales.'],
  trabajadores: ['Trabajadores', 'Alta de personal', 'Alta y expediente del personal operativo (datos, puesto, estatus). Distinto del equipo con acceso al panel.'],
  social: ['Redes Sociales', 'Cuentas y publicaciones', 'Conectarás las redes de la marca para programar y publicar contenido, y ver métricas básicas de alcance desde un solo lugar.'],
  whitelabel: ['White-Label', 'Apariencia del sitio público', 'Personaliza la marca sin tocar código: nombre, logo, color primario y de acento, y los textos del hero de la home. Con preview en vivo antes de guardar; el sitio público aplica tus cambios al instante.'],
  push: ['Notificaciones', 'Push real con segmentación', 'Envía notificaciones push (web-push VAPID) a los dispositivos suscritos. Segmenta por todos, por rango o por rama.'],
  integraciones: ['Integraciones', 'Servicios conectados', 'Conectarás y verás el estado de servicios externos (Mercado Pago, Resend, WhatsApp, etc.) con conexión y prueba desde un solo lugar. Developers ya muestra qué llaves están presentes.'],
  datos: ['Base de Datos', 'Conexiones y explorador', 'Explorador de solo lectura de la base: tablas, conteos y últimas filas, para consultar datos sin salir del panel. Con controles de acceso estrictos.'],
  boveda: ['Bóveda', 'API keys y secretos', 'Guardarás secretos y llaves cifrados (AES-256) con registro de acceso. Nada de secretos en texto plano; se revelan solo bajo permiso.'],
  legal: ['Legal y Garantías', 'Términos y privacidad', 'Editarás los textos legales del sitio (términos, privacidad, reembolsos) y las garantías, versionados. Hoy ya viven en /legal del sitio público.'],
  modulos: ['Configuración · Módulos y Llaves', 'Solo developer', 'Enciende o apaga módulos del panel y genera llaves de acceso para dar de alta al owner o al staff.'],
  audit: ['Audit Log', 'Registro inmutable', 'Bitácora completa y filtrable de todo lo que pasa en el panel (llaves, módulos, solicitudes, white-label). El registro YA se está capturando: el Centro de Comando muestra las entradas más recientes.'],
  perfil: ['Mi Perfil', 'Tu cuenta en Forge', 'Editarás tu nombre, correo y preferencias de la cuenta, y cerrarás sesión. Tu rol y accesos los administra el developer.'],
  usuarios: ['Usuarios', 'Registrados reales de Neon', 'Lista los usuarios reales con su rol y rango. Genera y asigna llaves de acceso (owner/staff/developer) sin salir de aquí.'],
  arbol: ['Árbol de Genealogía', 'Red MLM sobre referidos', 'Vista de árbol completa construida desde el campo de referido de cada usuario. Cada socio verá sólo su rama en su vista futura.'],
  comisiones: ['Comisiones MLM', 'Motor de compensación · datos reales', 'Configura el plan por niveles, calcula PV/GV sobre las ventas reales, asigna rangos, cierra el periodo (congela un snapshot idempotente) y genera las órdenes de pago. Todo se guarda en Neon y cada acción queda en el Audit Log.'],
  canvas: ['Canvas', 'Visualizador + Constructor', 'Visualiza cada pantalla de la app pública en escritorio y celular (capturas reales), y arma contenido con bloques de texto, imagen y botón sin tocar código.'],
  control: ['Control de Entrega', 'Sello de Calidad · 100 puntos', 'Checklist maestro que se corre ANTES de mostrar la app a un cliente: 100 puntos de calidad en 16 categorías (estados vacíos, errores, responsive, PWA, accesibilidad, seguridad, performance, SEO, legal, entrega…). Marca cada punto como OK, N/A o pendiente; el % de avance es el estándar V·Momentum.'],
}

// ── Iconos SVG stroke inline (estilo Forge) ────────────────────────────
function Icon({ d, size = 16, sw = 1.8, stroke = 'currentColor' }: { d: string; size?: number; sw?: number; stroke?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none' }}>
      <path d={d} />
    </svg>
  )
}

const CSS = `
.mstr{--bg:#F9FAFC;--surface:#FFFFFF;--border:#E2E5ED;--text:#1F2937;--text2:#6B7280;--accent:#000000;--btn-fg:#FFFFFF;--ok:#374151;--warn:#6B7280;--err:#000000;--hover:rgba(31,41,55,0.06);--accent-soft:rgba(0,0,0,0.05);--shadow:none;--shadow-el:0 12px 32px rgba(0,0,0,0.08);font-family:Inter,system-ui,sans-serif;}
.mstr[data-theme="dark"]{--ok:#D1D5DB;--warn:#9CA3AF;--err:#FFFFFF;--accent:#FFFFFF;--btn-fg:#0C0D13;--bg:#0C0D13;--surface:#141518;--border:#2A2C33;--text:#E5E7EB;--text2:#9CA3AF;--hover:rgba(229,231,235,0.07);--accent-soft:rgba(255,255,255,0.1);--shadow:none;--shadow-el:0 12px 32px rgba(0,0,0,0.5);}
.mstr *{box-sizing:border-box;}
.mstr ::selection{background:rgba(0,0,0,0.12);}
.mstr input,.mstr select,.mstr textarea,.mstr button{font-family:Inter,system-ui,sans-serif;}
.mstr input:focus,.mstr select:focus,.mstr textarea:focus{outline:2px solid rgba(107,114,128,0.5);outline-offset:0;}
.mstr button{font-weight:400;}
@keyframes mstrPulse{0%,100%{opacity:1;}50%{opacity:0.45;}}
@keyframes mstrFadeUp{from{opacity:0;transform:translateY(6px);}to{opacity:1;transform:translateY(0);}}
@keyframes mstrSpin{to{transform:rotate(360deg);}}
.mstr ::-webkit-scrollbar{width:10px;height:10px;}
.mstr ::-webkit-scrollbar-thumb{background:rgba(120,120,140,0.3);border-radius:5px;border:2px solid transparent;background-clip:content-box;}
.mstr ::-webkit-scrollbar-track{background:transparent;}
.mstr-hamb{display:none;}
.mstr-backdrop{display:none;}
.mstr-navbtn:hover,.mstr-hoverable:hover{background:var(--hover);}
.mstr-cmdbtn:hover{background:var(--accent-soft);}
@media (max-width:767px){
  .mstr-sidebar{position:fixed !important;top:0;left:0;bottom:0;z-index:200;width:280px;max-width:86vw;transform:translateX(-100%);transition:transform .22s ease;box-shadow:var(--shadow-el);}
  .mstr-sidebar[data-open="true"]{transform:translateX(0);}
  .mstr-hamb{display:flex !important;}
  .mstr-backdrop[data-open="true"]{display:block !important;}
  .mstr-hierpath{display:none !important;}
  .mstr-estable-txt{display:none;}
  .mstr-content{padding:16px 14px 40px !important;}
  .mstr-header{padding:0 14px !important;}
  .mstr-salud-grid{grid-template-columns:1fr !important;}
  .mstr-kpis{grid-template-columns:repeat(2,1fr) !important;}
  .mstr-inp{font-size:16px !important;}
  .mstr-tap{min-height:44px;}
  .mstr-cmdwrap{width:92vw !important;}
  .mstr-promptrow-actions{flex-wrap:wrap;}
  .mstr-promptbar{flex-direction:column;}
  .mstr-promptbar>button{width:100%;}
  .mstr-wl-grid{grid-template-columns:1fr !important;}
  .mstr-wl-grid>div:last-child{position:static !important;}
}
`

const ROLE_LABEL: Record<AdminRole, string> = { developer: 'Developer', owner: 'Owner', staff: 'Staff' }

export default function AdminMaestroClient({ data, role, nombre, email = '', signals, preview = false }: {
  data: MaestroData
  role: AdminRole
  nombre: string
  email?: string
  signals: { usuarios: number; pedidos: number; productos: number } | null
  preview?: boolean
}) {
  const router = useRouter()
  const isDev = role === 'developer'
  const [screen, setScreen] = useState<Screen>('salud')
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [helpOpen, setHelpOpen] = useState(false)
  const [cmdOpen, setCmdOpen] = useState(false)
  const [cmdQuery, setCmdQuery] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [workspace, setWorkspace] = useState('Producción')
  const [modules, setModules] = useState<ModuleRow[]>(data.modules)
  const [promptStates, setPromptStates] = useState<Record<string, PromptRow['estado']>>(
    Object.fromEntries(data.prompts.map((p) => [p.id, p.estado]))
  )
  const [promptDraft, setPromptDraft] = useState('')

  const isDark = theme === 'dark'
  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.clearTimeout((showToast as any)._t)
    ;(showToast as any)._t = window.setTimeout(() => setToast(null), 2400)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); setCmdOpen((v) => !v); setCmdQuery('') }
      if (e.key === 'Escape') { setCmdOpen(false); setHelpOpen(false); setDrawerOpen(false) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const enabled = (k: Screen) => {
    if (k === 'salud' || k === 'prompts' || k === 'perfil') return true
    const m = modules.find((x) => x.modulo === k)
    return m ? m.habilitado : false
  }

  const visibleNav = NAV.filter((n) => {
    if (n.key === 'modulos') return isDev
    if (isDev) return true
    return enabled(n.key)
  })

  const go = (k: Screen) => { setScreen(k); setHelpOpen(false); setCmdOpen(false); setDrawerOpen(false) }
  const meta = META[screen]
  const pendingCount = data.prompts.filter((p) => promptStates[p.id] === 'pendiente').length

  const OK = 'var(--ok)', WARN = 'var(--warn)', ERR = 'var(--err)', T2 = 'var(--text2)'
  const okBg = 'rgba(107,114,128,0.14)', warnBg = 'rgba(107,114,128,0.1)', errBg = 'rgba(107,114,128,0.18)'
  const sevMap: Record<string, [string, string, string]> = {
    ok: [OK, okBg, 'OK'], warn: [WARN, warnBg, 'Advertencia'], err: [ERR, errBg, 'Crítico'], none: [T2, 'var(--hover)', '—'],
  }

  const hierPath = `${data.tenant.nombre} / ${workspace} / Global / ${data.tenant.dominioApp}`

  // ── Command palette ──
  const q = cmdQuery.trim().toLowerCase()
  const navCmds = visibleNav.map((n) => ({ label: n.label, hint: n.built ? 'Ir a pantalla' : 'Próxima tanda', onSelect: () => go(n.key) }))
  const actionCmds = [
    { label: 'Cambiar tema claro/oscuro', hint: 'Apariencia', onSelect: () => { setTheme((t) => (t === 'light' ? 'dark' : 'light')); setCmdOpen(false) } },
    { label: 'Ir a Salud', hint: 'Operación', onSelect: () => go('salud') },
    { label: 'Ir a Prompts', hint: 'Operación', onSelect: () => go('prompts') },
  ]
  const filt = (arr: any[]) => (q ? arr.filter((c) => c.label.toLowerCase().includes(q)) : arr)
  const cmdGroups: { name: string; items: any[] }[] = []
  const g1 = filt(navCmds), g2 = filt(actionCmds)
  if (g1.length) cmdGroups.push({ name: 'IR A', items: g1 })
  if (g2.length) cmdGroups.push({ name: 'ACCIONES', items: g2 })

  const card: CSSProperties = { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, boxShadow: 'var(--shadow)' }
  const btnPrimary: CSSProperties = { background: 'var(--accent)', color: 'var(--btn-fg)', border: 'none', borderRadius: 10, fontWeight: 500, cursor: 'pointer' }
  const btnGhost: CSSProperties = { background: 'transparent', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: 10, cursor: 'pointer' }

  // ── Mutaciones reales ──
  async function post(url: string, body: any) {
    const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
    return r.ok ? r.json().catch(() => ({})) : Promise.reject(await r.json().catch(() => ({ error: 'Error' })))
  }

  const submitPrompt = async () => {
    const t = promptDraft.trim()
    if (!t) return
    try { await post('/api/admin/prompts', { texto: t }); setPromptDraft(''); showToast('Cambio enviado a la cola'); router.refresh() }
    catch (e: any) { showToast(e?.error || 'No se pudo enviar') }
  }
  const resolvePrompt = async (id: string, action: 'approve' | 'reject') => {
    setPromptStates((s) => ({ ...s, [id]: action === 'approve' ? 'aprobado' : 'rechazado' }))
    try { await post('/api/admin/prompts/action', { id, action, motivo: action === 'reject' ? 'Rechazado por el developer' : undefined }); showToast(action === 'approve' ? 'Aprobado · snapshot guardado' : 'Rechazado'); router.refresh() }
    catch (e: any) { showToast(e?.error || 'No se pudo resolver') }
  }
  const toggleModule = async (modulo: string, habilitado: boolean) => {
    setModules((ms) => ms.map((m) => (m.modulo === modulo ? { ...m, habilitado } : m)))
    try { await post('/api/admin/modules', { modulo, habilitado }); showToast(`${modulo} ${habilitado ? 'encendido' : 'apagado'}`) }
    catch (e: any) { showToast(e?.error || 'No se pudo cambiar'); setModules((ms) => ms.map((m) => (m.modulo === modulo ? { ...m, habilitado: !habilitado } : m))) }
  }

  const userInitials = (nombre || 'U').split(' ').map((s) => s[0]).slice(0, 2).join('').toUpperCase()

  return (
    <div className="mstr" data-theme={theme} style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', background: 'var(--bg)', color: 'var(--text)', fontSize: 14, lineHeight: 1.5, overflow: 'hidden' }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500&family=JetBrains+Mono:wght@400;500&display=swap" />

      <div className="mstr-backdrop" data-open={drawerOpen} onClick={() => setDrawerOpen(false)}
        style={{ position: 'fixed', inset: 0, background: 'rgba(10,10,18,0.45)', zIndex: 190 }} />

      {/* ============ SIDEBAR ============ */}
      <aside className="mstr-sidebar" data-open={drawerOpen}
        style={{ width: 236, flex: 'none', display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--border)', background: 'var(--bg)' }}>
        <div style={{ padding: '16px 16px 10px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <svg width="15" height="13" viewBox="0 0 16 14" style={{ flex: 'none' }}><path d="M0 0h16L8 14z" fill="var(--text)" /></svg>
          <div style={{ fontWeight: 300, fontSize: 16, letterSpacing: '0.24em', paddingLeft: 2 }}>Forge</div>
          <div style={{ marginLeft: 'auto', fontSize: 9.5, fontWeight: 400, color: 'var(--text2)', border: '1px solid var(--border)', borderRadius: 10, padding: '1px 8px', letterSpacing: '0.08em' }}>{ROLE_LABEL[role].toUpperCase()}</div>
        </div>

        {/* TENANT (single-tenant: Ssante fijo) */}
        <div style={{ padding: '0 12px 4px', fontSize: 9.5, fontWeight: 400, letterSpacing: '0.1em', color: 'var(--text2)' }}>TENANT</div>
        <div style={{ padding: '0 12px 10px' }}>
          <div className="mstr-tap" style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 9, padding: '8px 10px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text)' }}>
            <div style={{ width: 22, height: 22, borderRadius: 10, background: '#111111', color: '#fff', fontSize: 11, fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{data.tenant.initial}</div>
            <div style={{ fontSize: 13, fontWeight: 500 }}>{data.tenant.nombre}</div>
            <div style={{ marginLeft: 'auto', fontSize: 10.5, color: 'var(--text2)' }}>{data.tenant.dominioApp}</div>
          </div>
        </div>

        {/* Jerarquía WORKSPACE (simplificada a Producción/Staging/Desarrollo) */}
        <div style={{ padding: '0 12px 12px', display: 'flex', flexDirection: 'column', gap: 5 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 66, flex: 'none', fontSize: 9.5, fontWeight: 400, letterSpacing: '0.1em', color: 'var(--text2)' }}>WORKSPACE</span>
            <select value={workspace} onChange={(e) => { setWorkspace(e.target.value); showToast('Workspace → ' + e.target.value) }}
              style={{ flex: 1, minWidth: 0, padding: '4px 6px', border: '1px solid var(--border)', borderRadius: 10, background: 'var(--surface)', color: 'var(--text)', fontSize: 11.5, cursor: 'pointer' }}>
              {['Producción', 'Staging', 'Desarrollo'].map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        </div>

        {/* Buscar ⌘K */}
        <button className="mstr-hoverable mstr-tap" onClick={() => { setCmdOpen(true); setCmdQuery(''); setDrawerOpen(false) }}
          style={{ margin: '0 12px 12px', display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 10, cursor: 'pointer', color: 'var(--text2)', fontSize: 13 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
          Buscar…
          <span style={{ marginLeft: 'auto', fontFamily: "'JetBrains Mono',Menlo,monospace", fontSize: 11, border: '1px solid var(--border)', borderRadius: 10, padding: '0 5px', background: 'var(--surface)' }}>⌘K</span>
        </button>

        {/* Nav agrupada (filtrada por rol + módulos) */}
        <nav style={{ flex: 1, overflowY: 'auto', padding: '0 12px 12px', display: 'flex', flexDirection: 'column', gap: 1 }}>
          {GROUP_ORDER.map((g) => {
            const items = visibleNav.filter((n) => n.group === g)
            if (!items.length) return null
            return (
              <div key={g}>
                <div style={{ fontSize: 10, fontWeight: 500, letterSpacing: '0.07em', color: 'var(--text2)', padding: '11px 10px 3px' }}>{g}</div>
                {items.map((n) => {
                  const active = screen === n.key
                  const badge = n.key === 'prompts' && pendingCount > 0
                  const off = isDev && n.key !== 'modulos' && n.key !== 'salud' && n.key !== 'prompts' && n.key !== 'perfil' && !enabled(n.key)
                  return (
                    <button key={n.key} className="mstr-navbtn mstr-tap" onClick={() => go(n.key)}
                      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 10px', background: active ? 'var(--accent-soft)' : 'transparent', border: 'none', borderRadius: 10, cursor: 'pointer', color: active ? 'var(--accent)' : 'var(--text2)', fontSize: 13, fontWeight: active ? 500 : 400, textAlign: 'left', width: '100%', opacity: off ? 0.5 : 1 }}>
                      <Icon d={n.icon} />
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{n.label}</span>
                      {badge && <span style={{ marginLeft: 'auto', fontSize: 10.5, fontWeight: 500, background: 'var(--accent)', color: 'var(--btn-fg)', borderRadius: 10, padding: '0 5px', minWidth: 16, textAlign: 'center' }}>{pendingCount}</span>}
                      {off && !badge && <span style={{ marginLeft: 'auto', fontSize: 9.5, color: 'var(--text2)', border: '1px solid var(--border)', borderRadius: 10, padding: '0 5px' }}>off</span>}
                    </button>
                  )
                })}
              </div>
            )
          })}
        </nav>

        {/* Footer usuario + tema */}
        <div style={{ borderTop: '1px solid var(--border)', padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 9 }}>
          <div style={{ width: 26, height: 26, borderRadius: '50%', background: '#111111', color: '#fff', fontSize: 11, fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{userInitials}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12.5, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{nombre}</div>
            <div style={{ fontSize: 11, color: 'var(--text2)' }}>{ROLE_LABEL[role]}</div>
          </div>
          <button className="mstr-hoverable" title="Cambiar tema" onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            style={{ background: 'transparent', border: '1px solid var(--border)', borderRadius: 10, width: 28, height: 28, cursor: 'pointer', color: 'var(--text2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {isDark
              ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
              : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z" /></svg>}
          </button>
        </div>
      </aside>

      {/* ============ MAIN ============ */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <header className="mstr-header" style={{ height: 56, flex: 'none', display: 'flex', alignItems: 'center', gap: 12, padding: '0 28px', borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>
          <button className="mstr-hamb mstr-hoverable" onClick={() => setDrawerOpen(true)} title="Menú"
            style={{ background: 'transparent', border: '1px solid var(--border)', borderRadius: 10, width: 40, height: 40, cursor: 'pointer', color: 'var(--text)', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
          </button>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 500, lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{meta[0]}</div>
            <div style={{ fontSize: 11.5, color: 'var(--text2)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{meta[1]}</div>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, position: 'relative' }}>
            <div className="mstr-hierpath" style={{ fontSize: 10.5, color: 'var(--text2)', fontFamily: "'JetBrains Mono',Menlo,monospace", whiteSpace: 'nowrap' }}>{hierPath}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--ok)', fontWeight: 500, border: '1px solid var(--border)', borderRadius: 10, padding: '4px 10px', background: 'var(--surface)' }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--ok)' }} /><span className="mstr-estable-txt">Sistema estable</span>
            </div>
            <button className="mstr-hoverable" title="Ayuda" onClick={() => setHelpOpen((v) => !v)}
              style={{ background: 'transparent', border: '1px solid var(--border)', borderRadius: 10, width: 30, height: 30, cursor: 'pointer', color: 'var(--text2)', fontWeight: 500, fontSize: 13, flex: 'none' }}>?</button>
            {helpOpen && (
              <div style={{ position: 'absolute', top: 38, right: 0, width: 300, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, boxShadow: 'var(--shadow-el)', padding: '12px 14px', zIndex: 70, animation: 'mstrFadeUp 0.12s ease' }}>
                <div style={{ fontSize: 12.5, fontWeight: 500, marginBottom: 4 }}>Cómo usar esta pantalla</div>
                <div style={{ fontSize: 12.5, color: 'var(--text2)' }}>{meta[2]}</div>
              </div>
            )}
          </div>
        </header>

        <div className="mstr-content" style={{ flex: 1, overflowY: 'auto', padding: '24px 28px 40px' }}>
          {screen === 'salud' && <Salud data={data} card={card} sevMap={sevMap} signals={signals} />}
          {screen === 'control' && <ControlEntrega notify={showToast} />}
          {screen === 'prompts' && (
            <Prompts data={data} card={card} btnPrimary={btnPrimary} sevMap={sevMap} isDev={isDev}
              promptStates={promptStates} pendingCount={pendingCount} promptDraft={promptDraft} setPromptDraft={setPromptDraft}
              onApprove={(id) => resolvePrompt(id, 'approve')} onReject={(id) => resolvePrompt(id, 'reject')} onSubmit={submitPrompt} />
          )}
          {screen === 'modulos' && isDev && <Config modules={modules} card={card} btnPrimary={btnPrimary} btnGhost={btnGhost} onToggle={toggleModule} showToast={showToast} post={post} />}
          {/* ── Módulos T2/T3 (control total del owner) ── */}
          {screen === 'push' && <Push notify={showToast} preview={preview} />}
          {screen === 'contenido' && <Contenido notify={showToast} />}
          {screen === 'precios' && <Precios notify={showToast} preview={preview} />}
          {screen === 'usuarios' && <Usuarios notify={showToast} />}
          {screen === 'arbol' && <Arbol notify={showToast} />}
          {screen === 'comisiones' && <Comisiones notify={showToast} />}
          {/* ── Plataforma T5 ── */}
          {screen === 'canvas' && <Canvas notify={showToast} onGo={(k) => go(k as Screen)} />}
          {screen === 'boveda' && <Boveda notify={showToast} />}
          {screen === 'datos' && (isDev ? <Datos notify={showToast} /> : <Placeholder meta={META.datos} card={card} />)}
          {screen === 'audit' && <AuditLog notify={showToast} />}
          {screen === 'integraciones' && <Integraciones notify={showToast} />}
          {screen === 'perfil' && <Perfil nombre={nombre} email={email} role={role} preview={preview} notify={showToast} />}
          {/* ── Negocio T6 ── */}
          {screen === 'analytics' && <Analytics notify={showToast} />}
          {screen === 'facturacion' && <Facturacion notify={showToast} />}
          {screen === 'finanzas' && <Gastos notify={showToast} />}
          {screen === 'sucursales' && <Sucursales notify={showToast} />}
          {/* ── Personas T7 ── */}
          {screen === 'clientes' && <Clientes notify={showToast} />}
          {screen === 'mensajes' && <Mensajeria notify={showToast} preview={preview} />}
          {screen === 'equipo' && <Equipo notify={showToast} />}
          {screen === 'trabajadores' && <Trabajadores notify={showToast} />}
          {screen === 'social' && <Social notify={showToast} />}
          {/* ── Operación T8 ── */}
          {screen === 'c4' && <Comando notify={showToast} onNav={(k) => go(k as Screen)} />}
          {screen === 'deploys' && <Deploys notify={showToast} />}
          {screen === 'devs' && <Developers notify={showToast} />}
          {screen === 'whitelabel' && <WhiteLabel notify={showToast} preview={preview} />}
          {/* Fallback honesto: pantallas sin UI construida muestran su Placeholder */}
          {!BUILT_SCREENS.includes(screen) && screen !== 'salud' && screen !== 'prompts' && !(screen === 'modulos' && isDev) && <Placeholder meta={meta} card={card} />}
        </div>
      </main>

      {/* ============ COMMAND PALETTE ============ */}
      {cmdOpen && (
        <div onClick={() => setCmdOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(10,10,18,0.45)', zIndex: 100, display: 'flex', justifyContent: 'center', paddingTop: '12vh', backdropFilter: 'blur(2px)' }}>
          <div className="mstr-cmdwrap" onClick={(e) => e.stopPropagation()} style={{ width: 560, height: 'fit-content', maxHeight: '60vh', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, boxShadow: 'var(--shadow-el)', display: 'flex', flexDirection: 'column', overflow: 'hidden', animation: 'mstrFadeUp 0.15s ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '13px 16px', borderBottom: '1px solid var(--border)' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--text2)" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
              <input className="mstr-inp" autoFocus value={cmdQuery} onChange={(e) => setCmdQuery(e.target.value)} placeholder="Busca pantallas y acciones…"
                style={{ flex: 1, border: 'none', background: 'transparent', color: 'var(--text)', fontSize: 14.5, outline: 'none' }} />
              <span style={{ fontFamily: "'JetBrains Mono',Menlo,monospace", fontSize: 11, color: 'var(--text2)', border: '1px solid var(--border)', borderRadius: 10, padding: '0 5px' }}>esc</span>
            </div>
            <div style={{ overflowY: 'auto', padding: 6 }}>
              {cmdGroups.map((grp) => (
                <div key={grp.name}>
                  <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--text2)', padding: '8px 10px 4px' }}>{grp.name}</div>
                  {grp.items.map((c, i) => (
                    <button key={i} className="mstr-cmdbtn mstr-tap" onClick={c.onSelect}
                      style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', background: 'transparent', border: 'none', borderRadius: 10, cursor: 'pointer', color: 'var(--text)', fontSize: 13.5, textAlign: 'left' }}>
                      {c.label}
                      <span style={{ marginLeft: 'auto', fontSize: 11.5, color: 'var(--text2)' }}>{c.hint}</span>
                    </button>
                  ))}
                </div>
              ))}
              {cmdGroups.length === 0 && <div style={{ padding: 20, textAlign: 'center', color: 'var(--text2)', fontSize: 13 }}>Sin resultados para &quot;{cmdQuery}&quot;</div>}
            </div>
          </div>
        </div>
      )}

      {/* ============ TOAST ============ */}
      {toast && (
        <div style={{ position: 'fixed', bottom: 22, right: 22, zIndex: 120, background: 'var(--text)', color: 'var(--bg)', borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 500, boxShadow: 'var(--shadow-el)', animation: 'mstrFadeUp 0.18s ease', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: 'var(--ok)', fontWeight: 500 }}>✓</span>{toast}
        </div>
      )}
    </div>
  )
}

// ══════════════════════════ SALUD ══════════════════════════
function Salud({ data, card, sevMap, signals }: { data: MaestroData; card: CSSProperties; sevMap: Record<string, [string, string, string]>; signals: { usuarios: number; pedidos: number; productos: number } | null }) {
  const score = data.score
  const scoreColor = score == null ? 'var(--border)' : score >= 90 ? 'var(--ok)' : score >= 70 ? 'var(--warn)' : 'var(--err)'
  const dash = score == null ? '0 100' : `${score} 100`
  const kpis = data.hasHealthData ? data.kpis : [
    { label: 'Uptime', value: '—', delta: 'sin monitor', sev: 'none' as const },
    { label: 'Errores', value: '—', delta: 'sin monitor', sev: 'none' as const },
    { label: 'Latencia p95', value: '—', delta: 'sin monitor', sev: 'none' as const },
    { label: 'SSL', value: '—', delta: 'sin monitor', sev: 'none' as const },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 1100 }}>
      <div className="mstr-salud-grid" style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 16 }}>
        <div style={{ ...card, padding: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div style={{ position: 'relative', width: 130, height: 130 }}>
            <svg width="130" height="130" viewBox="0 0 130 130">
              <circle cx="65" cy="65" r="56" fill="none" stroke="var(--border)" strokeWidth="9" />
              <circle cx="65" cy="65" r="56" fill="none" stroke={scoreColor} strokeWidth="9" strokeLinecap="round" pathLength={100} strokeDasharray={dash} transform="rotate(-90 65 65)" style={{ transition: 'stroke-dasharray 0.8s ease' }} />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ fontSize: 32, fontWeight: 500, lineHeight: 1.1 }}>{score == null ? '—' : score}</div>
              <div style={{ fontSize: 11, color: 'var(--text2)' }}>de 100</div>
            </div>
          </div>
          <div style={{ fontSize: 13, fontWeight: 500 }}>Score de salud</div>
          <div style={{ fontSize: 12, color: 'var(--text2)', textAlign: 'center' }}>Sin datos de monitoreo todavía.</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="mstr-kpis" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
            {kpis.map((k, i) => (
              <div key={i} style={{ ...card, padding: '14px 16px' }}>
                <div style={{ fontSize: 11.5, color: 'var(--text2)', fontWeight: 500 }}>{k.label}</div>
                <div style={{ fontSize: 22, fontWeight: 500, marginTop: 2 }}>{k.value}</div>
                <div style={{ fontSize: 11.5, fontWeight: 500, color: sevMap[k.sev][0], marginTop: 2 }}>{k.delta}</div>
              </div>
            ))}
          </div>
          <div style={{ ...card, padding: '16px 18px', flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" /></svg>
              <div style={{ fontSize: 13, fontWeight: 500 }}>Diagnóstico de la IA</div>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>
              No hay datos de monitoreo para <b style={{ color: 'var(--text)' }}>{data.tenant.nombre}</b> todavía. Cuando el monitor de salud registre verificaciones (uptime, latencia, errores, SSL), el diagnóstico aparecerá aquí automáticamente.
            </div>
          </div>
        </div>
      </div>

      {/* Señales reales de negocio (datos vivos de Neon) */}
      <div style={{ ...card }}>
        <div style={{ padding: '12px 18px', borderBottom: '1px solid var(--border)', fontSize: 13, fontWeight: 500 }}>Señales del negocio (datos reales)</div>
        {signals ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 0 }}>
            {[['Usuarios', signals.usuarios], ['Pedidos', signals.pedidos], ['Productos', signals.productos]].map(([l, v], i) => (
              <div key={i} style={{ padding: '16px 18px', borderRight: i < 2 ? '1px solid var(--border)' : 'none' }}>
                <div style={{ fontSize: 22, fontWeight: 500 }}>{v as number}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text2)' }}>{l as string}</div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: '20px 18px', color: 'var(--text2)', fontSize: 13 }}>Sin conexión a la base de datos.</div>
        )}
      </div>

      <div style={{ ...card }}>
        <div style={{ padding: '12px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center' }}>
          <div style={{ fontSize: 13, fontWeight: 500 }}>Alertas priorizadas</div>
          <div style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text2)' }}>{data.alerts.length === 0 ? 'sin alertas' : `${data.alerts.length}`}</div>
        </div>
        <div style={{ padding: '28px 18px', textAlign: 'center', color: 'var(--text2)', fontSize: 13 }}>
          Sin alertas — este tenant aún no tiene monitoreo conectado.
        </div>
      </div>
    </div>
  )
}

// ══════════════════════════ PROMPTS ══════════════════════════
function Prompts({ data, card, btnPrimary, sevMap, isDev, promptStates, pendingCount, promptDraft, setPromptDraft, onApprove, onReject, onSubmit }: {
  data: MaestroData; card: CSSProperties; btnPrimary: CSSProperties; sevMap: Record<string, [string, string, string]>; isDev: boolean
  promptStates: Record<string, PromptRow['estado']>; pendingCount: number
  promptDraft: string; setPromptDraft: (v: string) => void; onApprove: (id: string) => void; onReject: (id: string) => void; onSubmit: () => void
}) {
  const pStMap: Record<string, [string, string, string]> = {
    pendiente: [sevMap.warn[0], sevMap.warn[1], 'Pendiente'],
    aprobado: [sevMap.ok[0], sevMap.ok[1], 'Aprobado'],
    rechazado: [sevMap.err[0], sevMap.err[1], 'Rechazado'],
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 900 }}>
      <div style={{ ...card, padding: 18 }}>
        <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 4 }}>Pide un cambio en lenguaje natural</div>
        <div style={{ fontSize: 12.5, color: 'var(--text2)', marginBottom: 12 }}>Queda en la cola como pendiente. Nada se aplica sin la aprobación del developer.</div>
        <div className="mstr-promptbar" style={{ display: 'flex', gap: 8 }}>
          <input className="mstr-inp" value={promptDraft} onChange={(e) => setPromptDraft(e.target.value)} placeholder='Ej. "Agrega una sección de reseñas debajo del menú"'
            onKeyDown={(e) => { if (e.key === 'Enter') onSubmit() }}
            style={{ flex: 1, padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 10, background: 'var(--bg)', color: 'var(--text)', fontSize: 13.5 }} />
          <button onClick={onSubmit} style={{ ...btnPrimary, padding: '10px 18px', fontSize: 13 }}>Enviar a la cola</button>
        </div>
      </div>

      <div style={{ ...card }}>
        <div style={{ padding: '12px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center' }}>
          <div style={{ fontSize: 13, fontWeight: 500 }}>Cola de solicitudes</div>
          {data.prompts.length > 0 && <span style={{ marginLeft: 8, fontSize: 11, fontWeight: 500, background: 'var(--accent)', color: 'var(--btn-fg)', borderRadius: 10, padding: '0 6px' }}>{pendingCount} pendientes</span>}
        </div>

        {data.prompts.length === 0 ? (
          <div style={{ padding: '32px 18px', textAlign: 'center' }}>
            <div style={{ fontSize: 13.5, fontWeight: 500, marginBottom: 4 }}>Sin solicitudes de cambio todavía</div>
            <div style={{ fontSize: 12.5, color: 'var(--text2)', maxWidth: 420, margin: '0 auto' }}>
              Cuando pidas un cambio para <b style={{ color: 'var(--text)' }}>{data.tenant.nombre}</b>, aparecerá aquí para aprobación del developer.
            </div>
          </div>
        ) : data.prompts.map((p) => {
          const st = promptStates[p.id] || p.estado
          const isPending = st === 'pendiente'
          return (
            <div key={p.id} style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontFamily: "'JetBrains Mono',Menlo,monospace", fontSize: 11.5, color: 'var(--text2)' }}>{p.id.slice(0, 8)}</span>
                <span style={{ fontSize: 11, fontWeight: 500, padding: '1px 7px', borderRadius: 10, color: pStMap[st][0], background: pStMap[st][1] }}>{pStMap[st][2]}</span>
                <span style={{ marginLeft: 'auto', fontSize: 11.5, color: 'var(--text2)' }}>{p.autor} · {p.fecha}</span>
              </div>
              <div style={{ fontSize: 14, fontWeight: 500, marginTop: 6, fontStyle: 'italic' }}>{p.text}</div>
              {isPending && (
                <>
                  {p.preview && (
                    <div style={{ marginTop: 10, background: 'var(--bg)', border: '1px dashed var(--border)', borderRadius: 10, padding: '11px 14px' }}>
                      <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--accent)', marginBottom: 3 }}>PREVIEW DEL CAMBIO</div>
                      <div style={{ fontSize: 12.5, color: 'var(--text)' }}>{p.preview}</div>
                    </div>
                  )}
                  {isDev ? (
                    <div className="mstr-promptrow-actions" style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                      <button onClick={() => onApprove(p.id)} style={{ ...btnPrimary, padding: '7px 16px', fontSize: 12.5 }}>Aprobar</button>
                      <button onClick={() => onReject(p.id)} style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--err)', borderRadius: 10, padding: '7px 16px', fontSize: 12.5, fontWeight: 500, cursor: 'pointer' }}>Rechazar</button>
                    </div>
                  ) : (
                    <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text2)' }}>Esperando aprobación del developer.</div>
                  )}
                </>
              )}
              {st === 'rechazado' && p.motivo && <div style={{ marginTop: 8, fontSize: 12, color: 'var(--err)' }}>Motivo: {p.motivo}</div>}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ══════════════════════════ CONFIG (developer) ══════════════════════════
function Config({ modules, card, btnPrimary, btnGhost, onToggle, showToast, post }: {
  modules: ModuleRow[]; card: CSSProperties; btnPrimary: CSSProperties; btnGhost: CSSProperties
  onToggle: (modulo: string, habilitado: boolean) => void; showToast: (m: string) => void
  post: (url: string, body: any) => Promise<any>
}) {
  const [keyRole, setKeyRole] = useState<AdminRole>('owner')
  const [lastKey, setLastKey] = useState<string | null>(null)
  const [gen, setGen] = useState(false)

  const generar = async () => {
    setGen(true)
    try { const r = await post('/api/admin/keys', { role: keyRole }); setLastKey(r.code); showToast('Llave generada') }
    catch (e: any) { showToast(e?.error || 'No se pudo generar') }
    finally { setGen(false) }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 900 }}>
      {/* Generación de llaves */}
      <div style={{ ...card, padding: 18 }}>
        <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 4 }}>Generar llave de acceso</div>
        <div style={{ fontSize: 12.5, color: 'var(--text2)', marginBottom: 12 }}>Un solo uso, sin expiración. Compártela con el owner o staff para que canjee en /admin/canjear.</div>
        <div className="mstr-promptbar" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <select className="mstr-inp" value={keyRole} onChange={(e) => setKeyRole(e.target.value as AdminRole)}
            style={{ padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 10, background: 'var(--bg)', color: 'var(--text)', fontSize: 13.5, cursor: 'pointer' }}>
            <option value="owner">Owner</option>
            <option value="staff">Staff</option>
            <option value="developer">Developer</option>
          </select>
          <button onClick={generar} disabled={gen} style={{ ...btnPrimary, padding: '10px 18px', fontSize: 13, opacity: gen ? 0.6 : 1 }}>{gen ? 'Generando…' : 'Generar llave'}</button>
        </div>
        {lastKey && (
          <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 10, background: 'var(--bg)', border: '1px dashed var(--border)', borderRadius: 10, padding: '11px 14px' }}>
            <span style={{ fontFamily: "'JetBrains Mono',Menlo,monospace", fontSize: 14, fontWeight: 500, letterSpacing: '0.04em' }}>{lastKey}</span>
            <button onClick={() => { navigator.clipboard?.writeText(lastKey); showToast('Copiada') }}
              style={{ ...btnGhost, marginLeft: 'auto', padding: '6px 12px', fontSize: 12 }}>Copiar</button>
          </div>
        )}
      </div>

      {/* Switches de módulos */}
      <div style={{ ...card }}>
        <div style={{ padding: '12px 18px', borderBottom: '1px solid var(--border)', fontSize: 13, fontWeight: 500 }}>Módulos del panel</div>
        {modules.filter((m) => !['salud', 'prompts', 'modulos', 'perfil'].includes(m.modulo)).map((m) => (
          <div key={m.modulo} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 18px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13.5, fontWeight: 500 }}>{m.label}</div>
              <div style={{ fontSize: 11.5, color: 'var(--text2)', fontFamily: "'JetBrains Mono',Menlo,monospace" }}>{m.modulo}</div>
            </div>
            <button onClick={() => onToggle(m.modulo, !m.habilitado)}
              aria-pressed={m.habilitado}
              style={{ width: 44, height: 26, borderRadius: 13, border: '1px solid var(--border)', background: m.habilitado ? 'var(--accent)' : 'var(--surface)', position: 'relative', cursor: 'pointer', flex: 'none', transition: 'background .18s' }}>
              <span style={{ position: 'absolute', top: 2, left: m.habilitado ? 20 : 2, width: 20, height: 20, borderRadius: '50%', background: m.habilitado ? 'var(--btn-fg)' : 'var(--text2)', transition: 'left .18s' }} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

// ══════════════════════════ PLACEHOLDER ══════════════════════════
function Placeholder({ meta, card }: { meta: [string, string, string]; card: CSSProperties }) {
  return (
    <div style={{ ...card, padding: '44px 24px', textAlign: 'center', maxWidth: 620, margin: '0 auto' }}>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 500, color: 'var(--text2)', border: '1px solid var(--border)', borderRadius: 10, padding: '3px 11px', marginBottom: 14 }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--warn)', display: 'inline-block' }} />
        PRÓXIMAMENTE
      </div>
      <div style={{ fontSize: 16, fontWeight: 500, marginBottom: 8 }}>{meta[0]}</div>
      <div style={{ fontSize: 13, color: 'var(--text2)', maxWidth: 480, margin: '0 auto', lineHeight: 1.65 }}>{meta[2]}</div>
    </div>
  )
}
