import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

// Abas com efeito de energia: ao trocar, a aba atual "carrega", um feixe
// elétrico corre até a outra aba e o fundo amarelo escorre atrás dele.
export default function Abas({ opcoes, valor, onChange, rotulo, className = '' }) {
  const root = useRef(null)
  const botoes = useRef({})
  const anterior = useRef(valor)

  const medir = (id) => {
    const b = botoes.current[id]
    return b ? { x: b.offsetLeft, w: b.offsetWidth } : { x: 0, w: 0 }
  }

  // posição inicial e ao redimensionar a tela
  useLayoutEffect(() => {
    const pos = () => {
      const { x, w } = medir(anterior.current)
      gsap.set(root.current.querySelector('.a-pill'), { x, width: w })
    }
    pos()
    window.addEventListener('resize', pos)
    // fontes carregando mudam a largura dos botões: mede de novo
    document.fonts?.ready.then(pos)
    return () => window.removeEventListener('resize', pos)
  }, [])

  const { contextSafe } = useGSAP({ scope: root })

  const trocar = contextSafe((id) => {
    if (id === anterior.current) return
    const de = medir(anterior.current)
    const para = medir(id)
    anterior.current = id
    onChange(id)

    const pill = '.a-pill'
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(pill, { x: para.x, width: para.w })
      return
    }

    const indoDireita = para.x > de.x
    const inicio = Math.min(de.x, para.x)
    const fim = Math.max(de.x + de.w, para.x + para.w)
    const cDe = de.x + de.w / 2
    const cPara = para.x + para.w / 2

    gsap.killTweensOf([pill, '.a-feixe', '.a-carga', '.a-faisca'])
    gsap.timeline()
      // 1. carrega: a aba atual acende e treme
      .to('.a-carga', { autoAlpha: 1, duration: 0.12, ease: 'power2.in' })
      .to(pill, { x: de.x - 1, duration: 0.03, repeat: 3, yoyo: true, ease: 'none' }, 0)
      // 2. feixe elétrico sai do centro da aba atual até a outra
      .set('.a-feixe', {
        x: Math.min(cDe, cPara),
        width: Math.abs(cPara - cDe),
        transformOrigin: indoDireita ? 'left center' : 'right center',
        scaleX: 0,
        autoAlpha: 1,
      }, 0.12)
      .to('.a-feixe', { scaleX: 1, duration: 0.16, ease: 'power3.in' }, 0.12)
      // 3. o amarelo escorre atrás do feixe: estica até cobrir as duas e encolhe no destino
      .to(pill, { x: inicio, width: fim - inicio, duration: 0.18, ease: 'power2.in' }, 0.2)
      .to(pill, { x: para.x, width: para.w, duration: 0.32, ease: 'power3.out' }, 0.38)
      .set('.a-feixe', { transformOrigin: indoDireita ? 'right center' : 'left center' }, 0.3)
      .to('.a-feixe', { scaleX: 0, autoAlpha: 0, duration: 0.25, ease: 'power2.out' }, 0.3)
      .to('.a-carga', { autoAlpha: 0, duration: 0.3 }, 0.4)
      // 4. chegada: faísca no destino
      .set('.a-faisca', { x: cPara, scale: 0.3, autoAlpha: 1 }, 0.32)
      .to('.a-faisca', { scale: 2.2, autoAlpha: 0, duration: 0.45, ease: 'power2.out' }, 0.32)
  })

  return (
    <div
      ref={root}
      role="tablist"
      aria-label={rotulo}
      className={`relative inline-flex rounded-full border border-white/15 p-1 ${className}`}
    >
      {/* fundo amarelo que corre entre as abas */}
      <span aria-hidden="true" className="a-pill absolute left-0 top-1 bottom-1 rounded-full bg-volt">
        <span className="a-carga absolute inset-0 rounded-full bg-[linear-gradient(90deg,#fff8d6,#ffd000_40%,#fff8d6)] opacity-0 shadow-[0_0_24px_rgb(255_208_0/0.7)]" />
      </span>
      {/* feixe de energia */}
      <span
        aria-hidden="true"
        className="a-feixe pointer-events-none absolute left-0 top-1/2 z-20 h-[3px] -translate-y-1/2 rounded-full bg-[linear-gradient(90deg,transparent,#fff8d6_20%,#ffffff_50%,#fff8d6_80%,transparent)] opacity-0 shadow-[0_0_10px_#ffd000,0_0_22px_rgb(255_208_0/0.8)]"
      />
      {/* faísca de chegada */}
      <span
        aria-hidden="true"
        className="a-faisca pointer-events-none absolute left-0 top-1/2 z-20 -ml-3 -mt-3 size-6 rounded-full bg-[radial-gradient(circle,#fff,rgb(255_208_0/0.7)_40%,transparent_70%)] opacity-0"
      />

      {opcoes.map((o) => {
        const ativo = valor === o.id
        return (
          <button
            key={o.id}
            ref={(el) => (botoes.current[o.id] = el)}
            type="button"
            role="tab"
            aria-selected={ativo}
            onClick={() => trocar(o.id)}
            className={`relative z-10 inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt sm:px-6 ${
              ativo ? 'text-preto' : 'text-white/70 hover:text-white'
            }`}
          >
            {o.rotulo}
          </button>
        )
      })}
    </div>
  )
}
