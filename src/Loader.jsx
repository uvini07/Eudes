import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { avisarLoaderPronto } from './sinalLoader.js'

gsap.registerPlugin(useGSAP)

const TEMPO_MINIMO = 2600 // ms: dá tempo de ver a sequência inteira

// Raio grande que cai do topo até o centro da tela (coordenadas 0..100)
const QUEDA = 'M52 -4 L47 14 L55 18 L44 34 L53 38 L46 50'

// Anel em zigue-zague: um "círculo de raio" para girar como carregando
function anelRaio(r = 22, dentes = 18, amp = 3.2) {
  const pts = []
  for (let i = 0; i <= dentes * 2; i++) {
    const a = (i / (dentes * 2)) * Math.PI * 2
    const rr = r + (i % 2 ? amp : -amp)
    pts.push(`${(30 + Math.cos(a) * rr).toFixed(2)},${(30 + Math.sin(a) * rr).toFixed(2)}`)
  }
  return `M${pts.join(' L')}Z`
}
const ANEL = anelRaio()

function Bolt(props) {
  return (
    <svg viewBox="0 0 24 36" aria-hidden="true" {...props}>
      <path d="M15 0 2 20h8.5L7 36 22 14h-8.8L15 0Z" fill="currentColor" />
    </svg>
  )
}

export default function Loader() {
  const root = useRef(null)
  const [fim, setFim] = useState(false)

  useGSAP(
    () => {
      document.documentElement.style.overflow = 'hidden'
      const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      const carregou = new Promise((r) =>
        document.readyState === 'complete' ? r() : window.addEventListener('load', r, { once: true }),
      )
      const fontes = document.fonts?.ready ?? Promise.resolve()
      const minimo = new Promise((r) => setTimeout(r, reduzido ? 600 : TEMPO_MINIMO))

      let saiu = false
      const finalizar = () => {
        if (saiu) return
        saiu = true
        document.documentElement.style.overflow = ''
        setFim(true)
        avisarLoaderPronto()
      }
      // Trava de segurança: se a animação de saída não rodar (aba em
      // segundo plano, aparelho lento), a tela sai mesmo assim.
      const seguranca = setTimeout(finalizar, 7000)

      const sair = () => {
        setTimeout(finalizar, 900)
        gsap.to(root.current, {
          autoAlpha: 0,
          duration: reduzido ? 0.2 : 0.55,
          ease: 'power2.inOut',
          onComplete: finalizar,
        })
      }

      if (reduzido) {
        gsap.set('.l-logo, .l-giro', { autoAlpha: 1 })
        Promise.all([carregou, fontes, minimo]).then(sair)
        return () => clearTimeout(seguranca)
      }

      const queda = root.current.querySelector('.l-queda')
      const comp = queda.getTotalLength()

      const tl = gsap.timeline({ delay: 0.25 })
      tl.set(queda, { strokeDasharray: comp, strokeDashoffset: comp, autoAlpha: 1 })
        // o raio cai
        .to(queda, { strokeDashoffset: 0, duration: 0.16, ease: 'power4.in' })
        // clarão do impacto
        .fromTo('.l-flash', { autoAlpha: 0 }, { autoAlpha: 0.85, duration: 0.05, ease: 'none' })
        .to('.l-flash', { autoAlpha: 0, duration: 0.5, ease: 'power2.out' })
        .to(queda, { autoAlpha: 0.25, duration: 0.05, ease: 'none' }, '<')
        .to(queda, { autoAlpha: 1, duration: 0.05, ease: 'none' })
        .to(queda, { autoAlpha: 0, duration: 0.35, ease: 'power2.out' })
        // no ponto do impacto nasce o raio da logo
        .fromTo('.l-bolt', { autoAlpha: 0, scale: 2.2, rotate: -8 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.45, ease: 'back.out(2.2)' }, 0.22)
        .fromTo('.l-onda', { autoAlpha: 0.7, scale: 0.3 }, { autoAlpha: 0, scale: 3, duration: 0.7, ease: 'power2.out' }, 0.22)
        // logo: linhas, nome e subtítulo
        .from('.l-linha-e', { scaleX: 0, transformOrigin: 'right center', duration: 0.5, ease: 'power3.out' }, 0.55)
        .from('.l-linha-d', { scaleX: 0, transformOrigin: 'left center', duration: 0.5, ease: 'power3.out' }, 0.55)
        .from('.l-nome', { y: 18, autoAlpha: 0, duration: 0.55, ease: 'power3.out' }, 0.65)
        .from('.l-sub', { y: 10, autoAlpha: 0, duration: 0.45, ease: 'power3.out' }, 0.8)
        // anel de raio girando embaixo
        .fromTo('.l-giro', { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, 1.0)

      Promise.all([carregou, fontes, minimo]).then(sair)
      return () => clearTimeout(seguranca)
    },
    { scope: root },
  )

  if (fim) return null

  return (
    <div
      ref={root}
      role="status"
      aria-live="polite"
      aria-label="Carregando o site"
      className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-[#050505]"
    >
      <span className="sr-only">Carregando…</span>

      {/* raio que cai do topo */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
        <path className="l-queda" d={QUEDA} fill="none" stroke="#fff8d6" strokeWidth="0.55" strokeLinejoin="round" strokeLinecap="round" opacity="0"
          style={{ filter: 'drop-shadow(0 0 1.2px #ffd000) drop-shadow(0 0 4px #ffd000)' }} vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="l-flash pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#fff8d6,#ffd000_25%,transparent_70%)] opacity-0" />

      <div className="relative flex flex-col items-center px-6 text-center">
        <div className="l-nome l-logo text-[clamp(2.8rem,11vw,6.5rem)] leading-none text-volt">
          <span className="logo-stretch font-extrabold">EUDES</span>
        </div>
        <p className="l-sub l-logo mt-3 text-[clamp(0.7rem,2.2vw,1rem)] font-medium uppercase tracking-[0.42em] text-white/90">
          Soluções elétricas
        </p>

        <div className="l-logo mt-6 flex w-[min(80vw,440px)] items-center gap-3">
          <span className="l-linha-e h-[3px] flex-1 bg-gradient-to-r from-transparent to-volt" />
          <span className="relative grid place-items-center">
            <span className="l-onda absolute size-10 rounded-full border-2 border-volt opacity-0" />
            <Bolt className="l-bolt bolt-glow relative h-10 w-7 text-volt opacity-0" />
          </span>
          <span className="l-linha-d h-[3px] flex-1 bg-gradient-to-l from-transparent to-volt" />
        </div>

        {/* carregando: anel de raio girando */}
        <div className="l-giro mt-14 opacity-0">
          <svg viewBox="0 0 60 60" className="size-14 animate-[spin_1.1s_linear_infinite] motion-reduce:animate-none" aria-hidden="true">
            <path d={ANEL} fill="none" stroke="rgb(255 208 0 / 0.15)" strokeWidth="2" strokeLinejoin="round" />
            <path d={ANEL} fill="none" stroke="#ffd000" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round"
              pathLength="100" strokeDasharray="34 66" style={{ filter: 'drop-shadow(0 0 3px rgb(255 208 0 / 0.8))' }} />
          </svg>
        </div>
      </div>
    </div>
  )
}
