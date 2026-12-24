import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import WhatsIcon from './WhatsIcon.jsx'
import { linkZap } from './contato.js'

gsap.registerPlugin(useGSAP, ScrollTrigger)

// `ate`: até que ponto da rolagem (0 a 1) cada texto fica na tela
const ETAPAS = [
  { ate: 0.2, titulo: 'Por fora, tudo normal', texto: 'Role para abrir o aparelho.' },
  { ate: 0.48, titulo: 'A sujeira fica escondida', texto: 'Limpeza das peças que mais acumulam sujeira.' },
  { ate: 0.74, titulo: 'Higienização de verdade', texto: 'Limpeza completa: filtros, serpentina e turbina.' },
  { ate: 1.01, titulo: 'Peça por peça', texto: 'Placa, drenagem e tubulações também são verificadas.' },
]

export default function Explodido() {
  const root = useRef(null)
  const canvas = useRef(null)
  const cena = useRef(null)
  const progresso = useRef(0)
  const [etapa, setEtapa] = useState(0)
  const [estado, setEstado] = useState('carregando')

  // só baixa o three.js e os modelos quando a seção está chegando
  useEffect(() => {
    let morto = false
    const obs = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting) return
        obs.disconnect()
        try {
          const { criarCena } = await import('./cena3d.js')
          const nova = await criarCena(canvas.current)
          if (morto) return nova.destruir()
          cena.current = nova
          nova.ir(progresso.current)
          setEstado('pronto')
        } catch (erro) {
          console.error(erro)
          if (!morto) setEstado('erro')
        }
      },
      { rootMargin: '150% 0px' },
    )
    obs.observe(root.current)
    return () => {
      morto = true
      obs.disconnect()
      cena.current?.destruir()
      cena.current = null
    }
  }, [])

  useGSAP(
    () => {
      const alvo = { p: 0 }
      gsap.to(alvo, {
        p: 1,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.5 },
        onUpdate: () => {
          progresso.current = alvo.p
          cena.current?.ir(alvo.p)
          setEtapa(ETAPAS.findIndex((e) => alvo.p < e.ate))
        },
      })
    },
    { scope: root },
  )

  // o aparelho não abre se o 3D falhar: some a seção em vez de deixar um vazio
  return (
    <section ref={root} id="por-dentro" aria-labelledby="por-dentro-titulo" className={estado === 'erro' ? 'hidden' : 'relative h-[380vh]'}>
      <div className="sticky top-0 h-svh overflow-hidden">
        <canvas ref={canvas} className="absolute inset-0 size-full" role="img" aria-label="Ar-condicionado split em 3D que se abre em peças conforme a rolagem" />

        <div className="pointer-events-none absolute inset-x-0 top-0 px-6 pt-16 text-center sm:pt-20">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-volt">Ar-condicionado</p>
          <h2 id="por-dentro-titulo" className="wide mt-4 text-[clamp(2rem,6vw,3.5rem)] font-black leading-none">Por dentro</h2>
        </div>

        {estado === 'carregando' && (
          <p className="absolute inset-0 grid place-items-center text-sm text-white/50" role="status">Carregando o aparelho…</p>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 px-6 pb-10 text-center sm:pb-14">
          <div className="grid">
            {ETAPAS.map((e, i) => (
              <div key={e.titulo} aria-hidden={i !== etapa} className={`[grid-area:1/1] transition-[opacity,transform] duration-300 ${i === etapa ? 'opacity-100' : 'translate-y-3 opacity-0'}`}>
                <h3 className="text-xl font-bold sm:text-3xl">{e.titulo}</h3>
                <p className="mx-auto mt-2 max-w-md text-white/65">{e.texto}</p>
              </div>
            ))}
          </div>
          <a
            href={linkZap('Olá Eudes! Quero um orçamento para o meu ar-condicionado.')}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={etapa === ETAPAS.length - 1 ? 0 : -1}
            className={`mt-6 inline-flex items-center gap-2.5 rounded-md bg-volt px-6 py-3.5 font-bold text-preto transition-opacity duration-300 ${etapa === ETAPAS.length - 1 ? 'pointer-events-auto opacity-100' : 'opacity-0'}`}
          >
            <WhatsIcon size={20} /> Pedir orçamento
          </a>
        </div>
      </div>
    </section>
  )
}
