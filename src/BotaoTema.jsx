import { useState } from 'react'
import { Sun, Moon } from 'lucide-react'

// Alterna entre preto e amarelo (padrão) e branco e amarelo.
export default function BotaoTema() {
  const [claro, setClaro] = useState(() => document.documentElement.dataset.tema === 'claro')

  const alternar = () => {
    const novo = !claro
    setClaro(novo)
    const html = document.documentElement
    if (novo) html.dataset.tema = 'claro'
    else delete html.dataset.tema
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', novo ? '#FFFFFF' : '#0A0A0A')
    try { localStorage.setItem('tema', novo ? 'claro' : 'escuro') } catch { /* modo privado */ }
  }

  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={claro ? 'Usar tema escuro' : 'Usar tema claro'}
      aria-pressed={claro}
      className="grid size-9 shrink-0 place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-volt hover:text-volt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
    >
      {claro ? <Moon size={17} aria-hidden="true" /> : <Sun size={17} aria-hidden="true" />}
    </button>
  )
}
