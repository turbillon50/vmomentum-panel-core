"use client";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { Icon } from "./icons";
// Móvil (barra inferior, máx 5): el centro de comunicación se agrupa en el hub
// "Avisos", que reúne Noticias, Biblioteca, accesos y eventos. En escritorio la
// barra es un sidebar vertical con espacio de sobra, así que ahí sí se muestran
// Noticias y Biblioteca como accesos propios (flag `desk` → oculto en móvil).
type Tab = { href: string; icon: string; label: string; desk?: boolean };
const BASE_TABS: Tab[] = [
  { href:"/",           icon:"home",  label:"Inicio"     },
  { href:"/avisos",     icon:"bell",  label:"Avisos"     },
  { href:"/red",        icon:"tree",  label:"Mi Red",     desk:true },
  { href:"/noticias",   icon:"bell",  label:"Noticias",   desk:true },
  { href:"/biblioteca", icon:"book",  label:"Biblioteca", desk:true },
  // { href:"/tienda",     icon:"store", label:"Tienda"     }, // oculta hasta sincronizar
  { href:"/chat",       icon:"chat",  label:"Chat"       },
  { href:"/perfil",     icon:"user",  label:"Perfil"     },
];
// Back office personal — sólo se muestra a usuarios logueados.
const MI_TAB: Tab = { href:"/mi", icon:"crown", label:"Mi oficina" };
export default function BottomNav() {
  const path = usePathname();
  const router = useRouter();
  const { isSignedIn } = useAuth();
  const TABS = isSignedIn ? [...BASE_TABS, MI_TAB] : BASE_TABS;
  // El Admin Maestro (Forge) usa su propio shell full-screen: ocultamos el nav del sitio público.
  if (path?.startsWith("/admin")) return null;
  return (
    // .site-nav: barra inferior en móvil, sidebar lateral en desktop (tokens.css T12).
    <nav data-vulcano-bottomnav className="site-nav" aria-label="Navegacion principal">
      {/* Marca — sólo visible en el sidebar de escritorio */}
      <div className="site-nav__brand" aria-hidden>
        <span className="dot">S</span>
        <span>Ssante</span>
      </div>
      {TABS.map(tab => {
        const active = path===tab.href || (path!=="/"&&path?.startsWith(tab.href+"/"));
        return (
          <button key={tab.href} onClick={()=>router.push(tab.href)}
            className={`site-nav__item${tab.desk?" site-nav__item--desk":""}${active?" on":""}`}
            aria-current={active?"page":undefined}>
            <Icon name={tab.icon} size={22} filled={active}/>
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}
