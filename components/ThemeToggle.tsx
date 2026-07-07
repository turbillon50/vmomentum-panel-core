"use client";
import { useEffect, useState } from "react";
import { Icon } from "./icons";
export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem("ssante-theme");
    if (saved === "dark") { setDark(true); document.documentElement.setAttribute("data-theme","dark"); }
  }, []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.setAttribute("data-theme","dark");
      localStorage.setItem("ssante-theme","dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem("ssante-theme","light");
    }
  };
  return (
    <button onClick={toggle} style={{
      background:"var(--surface-2)",border:"1px solid var(--border)",
      borderRadius:999,padding:"6px 10px",cursor:"pointer",
      display:"flex",alignItems:"center",gap:6,
      color:"var(--txt-2)",fontSize:12,fontWeight:600
    }} aria-label="Cambiar tema">
      <Icon name={dark?"sun":"moon"} size={16}/>
      {dark?"Perla":"Oscuro"}
    </button>
  );
}
