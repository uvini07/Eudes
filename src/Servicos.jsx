import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { CATEGORIAS } from './servicos.js'

const pad = (n) => String(n).padStart(2, '0')

// Posição de cada cartão conforme a distância até o cartão da frente
function estilo(offset) {
  if (offset === 0) return { transform: 'translateX(-50%) translateZ(0) rotateY(0deg) scale(1)', filter: 'blur(0)', opacity: 1, zIndex: 3 }
  if (Math.abs(offset) === 1) {
    const lado = Math.sign(offset)
    return {
      transform: `translateX(calc(-50% + ${lado * 62}%)) translateZ(-160px) rotateY(${lado * -28}deg) scale(0.86)`,
      filter: 'blur(4px)',
      opacity: 0.45,
      zIndex: 2,
    }
  }
  const lado = Math.sign(offset)
  return { transform: `translateX(calc(-50% + ${lado * 110}%)) translateZ(-320px) scale(0.7)`, filter: 'blur(8px)', opacity: 0, zIndex: 1, pointerEvents: 'none' }
}

function Carrossel({ itens, categoria }) {
  const [atual, setAtual] = useState(0)
  const toque = useRef(null)
  const total = itens.length

  const ir = (i) => setAtual(((i % total) + total) % total)

  const offsetDe = (i) => {
    let d = i - atual
    if (d > total / 2) d -= total
    if (d < -total / 2) d += total
    return d
  }

  return (
    <div
      role="region"
      aria-roledescription="carrossel"
      aria-label={`Serviços de ${categoria}`}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') ir(atual + 1)
        if (e.key === 'ArrowLeft') ir(atual - 1)
      }}
    >
      <div
        className="relative mx-auto h-[380px] max-w-4xl touch-pan-y select-none [perspective:1200px] sm:h-[360px]"
        onPointerDown={(e) => (toque.current = e.clientX)}
        onPointerUp={(e) => {
          if (toque.current == null) return
          const dx = e.clientX - toque.current
          if (Math.abs(dx) > 40) ir(atual + (dx < 0 ? 1 : -1))
          toque.current = null
        }}
      >
        <div className="pointer-events-none relative h-full [transform-style:preserve-3d]">
          {itens.map((item, i) => {
            const off = offsetDe(i)
            const Icone = item.icon
            const frente = off === 0
            return (
              <article
                key={item.titulo}
                aria-hidden={!frente}
                onClick={() => !frente && ir(i)}
                style={estilo(off)}
                className={`pointer-events-auto absolute left-1/2 top-0 flex h-full w-[82%] max-w-[380px] flex-col rounded-2xl border p-6 transition-[transform,filter,opacity] duration-500 ease-[cubic-bezier(.22,.8,.24,1)] motion-reduce:transition-none sm:p-8 ${
                  frente ? 'border-volt/60 bg-[#141414]' : 'cursor-pointer border-white/10 bg-[#121212]'
                }`}
              >
                <div className="flex items-start justify-between">
                  <span className="grid size-14 place-items-center rounded-xl bg-volt text-ink">
                    <Icone size={28} strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <span className="wide text-3xl font-black text-white/15 tabular-nums">{pad(i + 1)}</span>
                </div>
                <h3 className="mt-auto text-xl font-bold leading-tight sm:text-2xl">{item.titulo}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-white/65 sm:text-base">{item.texto}</p>
              </article>
            )
          })}
        </div>
      </div>

      <div className="mt-8 flex items-center justify-center gap-6">
        <button
          type="button"
          onClick={() => ir(atual - 1)}
          aria-label="Serviço anterior"
          className="grid size-12 place-items-center rounded-full border border-white/20 transition-colors hover:border-volt hover:text-volt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <p className="min-w-20 text-center font-semibold tabular-nums" aria-live="polite">
          <span className="text-volt">{pad(atual + 1)}</span>
          <span className="text-white/40"> / {pad(total)}</span>
        </p>
        <button
          type="button"
          onClick={() => ir(atual + 1)}
          aria-label="Próximo serviço"
          className="grid size-12 place-items-center rounded-full border border-white/20 transition-colors hover:border-volt hover:text-volt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
        >
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

export default function Servicos() {
  const [cat, setCat] = useState(CATEGORIAS[0].id)
  const ativa = CATEGORIAS.find((c) => c.id === cat)

  return (
    <section id="servicos" className="overflow-hidden px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-5xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.35em] text-volt">Serviços</p>
        <h2 className="wide mt-4 text-[clamp(2rem,6vw,3.5rem)] font-black leading-none">O que eu faço</h2>

        <div role="tablist" aria-label="Tipo de serviço" className="mx-auto mt-10 inline-flex rounded-full border border-white/15 p-1">
          {CATEGORIAS.map((c) => (
            <button
              key={c.id}
              role="tab"
              type="button"
              aria-selected={cat === c.id}
              onClick={() => setCat(c.id)}
              className={`rounded-full px-5 py-2.5 text-sm font-bold transition-colors sm:px-7 ${
                cat === c.id ? 'bg-volt text-ink' : 'text-white/70 hover:text-white'
              }`}
            >
              {c.nome}
            </button>
          ))}
        </div>
        <p className="mt-5 text-white/55">{ativa.titulo}</p>
      </div>

      <div className="mt-14">
        <Carrossel key={ativa.id} itens={ativa.itens} categoria={ativa.nome} />
      </div>
    </section>
  )
}
