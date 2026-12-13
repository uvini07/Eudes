import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { Phone, Award, Zap, AirVent, ShieldCheck, ChevronDown } from 'lucide-react'
import BotaoTema from './BotaoTema.jsx'
import WhatsIcon from './WhatsIcon.jsx'
import Choques from './Choques.jsx'
import { loaderPronto } from './sinalLoader.js'
import { TELEFONE, TEL_LINK, WHATSAPP } from './contato.js'

gsap.registerPlugin(useGSAP)

function Bolt(props) {
  return (
    <svg viewBox="0 0 24 36" aria-hidden="true" {...props}>
      <path d="M15 0 2 20h8.5L7 36 22 14h-8.8L15 0Z" fill="currentColor" />
    </svg>
  )
}

const DESTAQUES = [
  { icon: Award, texto: '+10 anos de experiência' },
  { icon: Zap, texto: 'Elétrica residencial e comercial' },
  { icon: AirVent, texto: 'Instalação e limpeza de ar-condicionado' },
  { icon: ShieldCheck, texto: 'Serviço feito e testado na hora' },
]

export default function Hero() {
  const root = useRef(null)

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
        loaderPronto.then(() => tl.play())
        tl.set('.h-glow', { autoAlpha: 0 })
          .from('.h-nav', { y: -16, autoAlpha: 0, duration: 0.5 })
          .from('.h-title', { y: 32, autoAlpha: 0, duration: 0.65 }, 0.1)
          .from('.h-sub', { y: 16, autoAlpha: 0, duration: 0.5 }, 0.3)
          .from('.h-line-l', { scaleX: 0, transformOrigin: 'left center', duration: 0.75, ease: 'power2.inOut' }, 0.45)
          .from('.h-line-r', { scaleX: 0, transformOrigin: 'right center', duration: 0.75, ease: 'power2.inOut' }, 0.45)
          // o raio liga: pisca, firma e a sala "acende"
          .fromTo('.h-bolt', { autoAlpha: 0.12, scale: 0.85 }, { autoAlpha: 1, scale: 1.15, duration: 0.08, ease: 'none' }, 1.2)
          .to('.h-bolt', { autoAlpha: 0.3, duration: 0.06, ease: 'none' })
          .to('.h-bolt', { autoAlpha: 1, scale: 1, duration: 0.1, ease: 'none' })
          .add(() => root.current?.querySelector('.h-bolt')?.classList.add('bolt-glow'))
          .to('.h-glow', { autoAlpha: 1, duration: 0.9, ease: 'power2.out' }, 1.3)
          .from('.h-reveal', { y: 16, autoAlpha: 0, duration: 0.55, stagger: 0.08 }, 1.4)
          .from('.h-chip', { y: 12, autoAlpha: 0, duration: 0.45, stagger: 0.07 }, 1.7)
          .from('.h-scroll', { autoAlpha: 0, duration: 0.6 }, 2)
        if (import.meta.env.DEV) window.__heroTl = tl
      })
    },
    { scope: root },
  )

  const flicker = contextSafe(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.timeline()
      .to('.h-bolt', { autoAlpha: 0.4, duration: 0.05, ease: 'none' })
      .to('.h-bolt', { autoAlpha: 1, duration: 0.08, ease: 'none' })
  })

  return (
    <section ref={root} className="relative isolate flex min-h-svh flex-col overflow-clip">
      {/* fundo: choques elétricos nas laterais + brilho que acende com o raio */}
      <Choques className="pointer-events-none absolute inset-0 -z-10 size-full [mask-image:radial-gradient(ellipse_at_center,transparent_10%,black_48%)]" />
      <div
        aria-hidden="true"
        className="h-glow pointer-events-none absolute left-1/2 top-[46%] -z-10 size-[min(1100px,140vw)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(255_208_0/0.16)_0%,rgb(255_208_0/0.05)_35%,transparent_65%)]"
      />

      <header className="h-nav absolute inset-x-0 top-0 z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <a href="#" className="ml-1 mr-8 shrink-0 text-lg text-volt sm:ml-2 sm:text-xl" aria-label="Eudes, início"><span className="logo-stretch origin-left">EUDES</span></a>
        <nav className="flex min-w-0 items-center gap-3 text-sm font-semibold sm:gap-6">
          <a href="#servicos" className="hidden text-white/70 hover:text-white sm:inline">Serviços</a>
          <a href="#contato" className="hidden text-white/70 hover:text-white sm:inline">Contato</a>
          <a href={TEL_LINK} className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 px-3 py-2 text-xs tabular-nums sm:gap-2 sm:px-4 sm:text-sm hover:border-volt hover:text-volt">
            <Phone size={15} aria-hidden="true" /> {TELEFONE}
          </a>
          <BotaoTema />
        </nav>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center px-6 py-28 text-center">
        <h1 className="h-title wide text-volt text-[clamp(3.2rem,12.5vw,9rem)] font-black leading-[0.9] tracking-tight [text-shadow:0_0_60px_rgb(255_208_0/0.18)]">
          <span className="logo-stretch">EUDES</span>
        </h1>
        <p className="h-sub mt-5 text-[clamp(0.8rem,2.4vw,1.35rem)] font-medium uppercase tracking-[0.42em] text-white/90">
          Soluções elétricas
        </p>

        <div className="mt-8 flex w-full max-w-3xl items-center gap-4" aria-hidden="true">
          <span className="h-line-l h-[3px] flex-1 bg-gradient-to-r from-transparent via-volt to-volt" />
          <Bolt className="h-bolt h-10 w-7 text-volt" />
          <span className="h-line-r h-[3px] flex-1 bg-gradient-to-l from-transparent via-volt to-volt" />
        </div>

        <p className="h-reveal mt-12 text-[clamp(1.6rem,4.2vw,2.75rem)] font-bold leading-tight">
          Luz acesa, <span className="text-volt">problema resolvido.</span>
        </p>
        <p className="h-reveal mt-3 max-w-lg text-lg text-white/65">
          <strong className="font-bold text-white">Mais de 10 anos de experiência</strong> em elétrica e ar-condicionado.
        </p>

        <div className="h-reveal mt-10 flex w-full max-w-md flex-col items-center gap-4 sm:w-auto sm:max-w-none sm:flex-row sm:gap-5">
          <a
            href={WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            onMouseEnter={flicker}
            onFocus={flicker}
            className="inline-flex w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-md bg-volt px-6 py-4 text-base sm:px-8 font-bold text-preto shadow-[0_0_40px_rgb(255_208_0/0.25)] transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-[0_0_56px_rgb(255_208_0/0.4)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white active:translate-y-0 sm:w-auto"
          >
            <WhatsIcon size={22} /> Chamar no WhatsApp
          </a>
          <a
            href="#servicos"
            className="inline-flex w-full items-center justify-center rounded-md border border-white/20 px-8 py-4 font-bold text-white/90 transition-colors hover:border-white/50 hover:text-white sm:w-auto"
          >
            Ver serviços
          </a>
        </div>

        <ul className="mt-14 flex max-w-3xl flex-wrap items-center justify-center gap-3">
          {DESTAQUES.map(({ icon: Icone, texto }) => (
            <li key={texto} className="h-chip inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/75">
              <Icone size={16} className="text-volt" aria-hidden="true" /> {texto}
            </li>
          ))}
        </ul>
      </div>

      <a href="#servicos" aria-label="Rolar para os serviços" className="h-scroll absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-white/40 hover:text-volt sm:block">
        <ChevronDown size={26} className="animate-bounce motion-reduce:animate-none" aria-hidden="true" />
      </a>
    </section>
  )
}
