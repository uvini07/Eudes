import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { CATEGORIAS } from './servicos.js'
import { linkZap } from './contato.js'
import WhatsIcon from './WhatsIcon.jsx'
import Abas from './Abas.jsx'

gsap.registerPlugin(useGSAP)

function Raio(props) {
  return (
    <svg viewBox="0 0 24 36" aria-hidden="true" {...props}>
      <path d="M15 0 2 20h8.5L7 36 22 14h-8.8L15 0Z" fill="currentColor" />
    </svg>
  )
}

// Faíscas em volta da caixinha: 8 raiozinhos tortos que saem do centro
const FAISCAS = Array.from({ length: 8 }, (_, i) => i * 45)

function Opcao({ item, marcado, onToggle }) {
  const ref = useRef(null)
  const { contextSafe } = useGSAP({ scope: ref })

  const choque = contextSafe(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.timeline()
      .fromTo('.o-caixa', { scale: 0.6 }, { scale: 1.18, duration: 0.12, ease: 'power2.out' })
      .to('.o-caixa', { x: 2, duration: 0.03, repeat: 5, yoyo: true, ease: 'none' })
      .to('.o-caixa', { scale: 1, x: 0, duration: 0.25, ease: 'back.out(3)' })
      .fromTo('.o-faisca',
        { autoAlpha: 1, scale: 0.3 },
        { autoAlpha: 0, scale: 1.25, duration: 0.42, ease: 'power3.out', stagger: { each: 0.012, from: 'random' } }, 0)
      .fromTo('.o-flash', { autoAlpha: 0.9, scale: 0.4 }, { autoAlpha: 0, scale: 2.4, duration: 0.45, ease: 'power2.out' }, 0)
      .fromTo('.o-cartao', { borderColor: 'rgba(255,248,214,1)' }, { borderColor: 'rgba(255,208,0,0.6)', duration: 0.5, clearProps: 'borderColor' }, 0)
  })

  // Desmarcar: a energia acaba. A caixa falha piscando, o amarelo escorre
  // para baixo e esfria, o raio racha em dois pedaços que caem, sobra uma
  // brasa e uma fumacinha sobe.
  const apagar = contextSafe(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.killTweensOf('.o-apaga, .o-caco, .o-brasa, .o-fumaca, .o-caixa')
    gsap.timeline()
      // 1. falha: pisca irregular e treme, como mau contato
      .set('.o-apaga', { autoAlpha: 1, clipPath: 'inset(0% 0 0 0)', backgroundColor: '#ffd000', color: '#0a0a0a' })
      .to('.o-apaga', { autoAlpha: 0.2, duration: 0.04, ease: 'none' })
      .to('.o-apaga', { autoAlpha: 1, duration: 0.03, ease: 'none' })
      .to('.o-apaga', { autoAlpha: 0.35, duration: 0.07, ease: 'none' })
      .to('.o-apaga', { autoAlpha: 0.95, duration: 0.03, ease: 'none' })
      .to('.o-caixa', { x: -1.5, duration: 0.025, repeat: 7, yoyo: true, ease: 'none' }, 0)
      .fromTo('.o-cartao',
        { borderColor: 'rgba(255,208,0,0.9)' },
        { borderColor: 'rgba(255,255,255,0.1)', duration: 0.45, ease: 'steps(5)', clearProps: 'borderColor' }, 0)
      // 2. o amarelo escorre para baixo e esfria para laranja queimado
      .to('.o-apaga', {
        clipPath: 'inset(100% 0 0 0)',
        backgroundColor: '#b35a00',
        color: '#3a1d00',
        duration: 0.34,
        ease: 'power2.in',
      }, 0.2)
      .set('.o-apaga', { autoAlpha: 0 })
      // 3. o raio racha: duas metades cinzas se separam e caem
      .fromTo('.o-caco-a',
        { autoAlpha: 1, x: 0, y: 0, rotation: 0 },
        { x: -5, y: 9, rotation: -28, autoAlpha: 0, duration: 0.5, ease: 'power2.in' }, 0.3)
      .fromTo('.o-caco-b',
        { autoAlpha: 1, x: 0, y: 0, rotation: 0 },
        { x: 5, y: 12, rotation: 24, autoAlpha: 0, duration: 0.55, ease: 'power2.in' }, 0.3)
      // 4. a caixa "assenta" vazia
      .fromTo('.o-caixa', { scale: 0.86 }, { scale: 1, x: 0, duration: 0.4, ease: 'back.out(2.5)' }, 0.5)
      // 5. uma brasa cai e se apaga
      .fromTo('.o-brasa',
        { autoAlpha: 1, y: 0, scale: 1 },
        { autoAlpha: 0, y: 16, scale: 0.3, duration: 0.6, ease: 'power1.in' }, 0.42)
      // 6. fumaça sobe em curva
      .fromTo('.o-fumaca',
        { autoAlpha: 0.6, y: 0, x: 0, scale: 0.5 },
        {
          autoAlpha: 0,
          y: -18,
          x: (i) => [-4, 3, -2][i],
          scale: 1.6,
          duration: 0.8,
          ease: 'power1.out',
          stagger: 0.09,
        }, 0.5)
  })

  const Icone = item.icon

  return (
    <label
      ref={ref}
      className={`o-cartao group flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition-colors sm:p-5 ${
        marcado ? 'glass border-volt/60' : 'glass border-white/10 hover:border-white/25'
      }`}
    >
      <input
        type="checkbox"
        checked={marcado}
        onChange={(e) => {
          onToggle()
          if (e.target.checked) choque()
          else apagar()
        }}
        className="peer sr-only"
      />
      <span className="relative grid size-9 shrink-0 place-items-center peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-volt">
        <span aria-hidden="true" className="o-flash pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgb(255_248_214/0.9),rgb(255_208_0/0.35)_40%,transparent_70%)] opacity-0" />
        {FAISCAS.map((rot) => (
          <svg
            key={rot}
            aria-hidden="true"
            viewBox="0 0 10 30"
            className="o-faisca pointer-events-none absolute left-1/2 top-1/2 h-[26px] w-[9px] opacity-0"
            style={{ transform: `translate(-50%,-50%) rotate(${rot}deg) translateY(-26px)`, transformOrigin: 'center' }}
          >
            <path d="M5 0 2 11l5 3-4 7 4 2-2 7" fill="none" stroke="#ffd000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ))}
        <span
          className={`o-caixa relative grid size-9 place-items-center rounded-lg border-2 transition-colors ${
            marcado ? 'border-volt bg-volt text-preto' : 'border-white/30 bg-transparent text-transparent group-hover:border-white/60'
          }`}
        >
          <Raio className="h-5 w-3.5" />
          {/* camadas usadas só na animação de desmarcar */}
          <span aria-hidden="true" className="o-apaga pointer-events-none absolute -inset-0.5 grid place-items-center rounded-lg bg-volt text-preto opacity-0">
            <Raio className="h-5 w-3.5" />
          </span>
          <span aria-hidden="true" className="o-caco o-caco-a pointer-events-none absolute inset-0 grid place-items-center text-white/50 opacity-0 [clip-path:polygon(0_0,100%_0,100%_42%,0_58%)]">
            <Raio className="h-5 w-3.5" />
          </span>
          <span aria-hidden="true" className="o-caco o-caco-b pointer-events-none absolute inset-0 grid place-items-center text-white/50 opacity-0 [clip-path:polygon(0_58%,100%_42%,100%_100%,0_100%)]">
            <Raio className="h-5 w-3.5" />
          </span>
          <span aria-hidden="true" className="o-brasa pointer-events-none absolute left-1/2 top-1/2 -ml-[3px] size-1.5 rounded-full bg-[#ff9a1f] opacity-0 shadow-[0_0_6px_2px_rgb(255_140_0/0.7)]" />
        </span>
        {[-7, 0, 7].map((x) => (
          <span
            key={x}
            aria-hidden="true"
            className="o-fumaca pointer-events-none absolute left-1/2 top-0 size-2 rounded-full bg-white/40 opacity-0 blur-[2px]"
            style={{ marginLeft: x - 4 }}
          />
        ))}
      </span>

      <span className="flex min-w-0 items-center gap-3">
        <Icone size={20} className={`shrink-0 ${marcado ? 'text-volt' : 'text-white/40'}`} aria-hidden="true" />
        <span className={`font-semibold leading-snug ${marcado ? 'text-white' : 'text-white/80'}`}>{item.titulo}</span>
      </span>
    </label>
  )
}

export default function Orcamento() {
  const [cat, setCat] = useState(CATEGORIAS[0].id)
  const [marcados, setMarcados] = useState([]) // títulos dos serviços escolhidos
  const [texto, setTexto] = useState('')
  const ativa = CATEGORIAS.find((c) => c.id === cat)

  const alternar = (titulo) =>
    setMarcados((m) => (m.includes(titulo) ? m.filter((t) => t !== titulo) : [...m, titulo]))

  const mensagem = () => {
    const linhas = ['Olá, Eudes! Vim pelo site.']
    if (texto.trim()) linhas.push('', `*Meu problema:* ${texto.trim()}`)
    if (marcados.length) {
      linhas.push('', '*Serviços que preciso:*')
      for (const c of CATEGORIAS) {
        const escolhidos = c.itens.filter((i) => marcados.includes(i.titulo))
        if (escolhidos.length) {
          linhas.push(`_${c.nome}_`)
          escolhidos.forEach((i) => linhas.push(`• ${i.titulo}`))
        }
      }
    }
    if (!texto.trim() && !marcados.length) linhas.push('Queria um orçamento.')
    return linhas.join('\n')
  }

  const contagem = (c) => c.itens.filter((i) => marcados.includes(i.titulo)).length

  return (
    <section id="orcamento" className="border-t border-white/10 px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-volt">Orçamento</p>
          <h2 className="wide mt-4 text-[clamp(2rem,6vw,3.5rem)] leading-none">Descreva seu problema</h2>
          <p className="mx-auto mt-5 max-w-lg text-white/60">
            Conta o que está acontecendo, marca os serviços e manda direto no meu WhatsApp.
          </p>
        </div>

        <form
          className="mt-12"
          onSubmit={(e) => {
            e.preventDefault()
            window.open(linkZap(mensagem()), '_blank', 'noopener')
          }}
        >
          <label htmlFor="problema" className="mb-3 block font-bold">O que está acontecendo?</label>
          <textarea
            id="problema"
            rows={4}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Ex.: o disjuntor da cozinha cai toda vez que ligo o micro-ondas."
            className="w-full resize-y rounded-xl border border-white/15 bg-white/[0.03] p-4 text-base text-white placeholder:text-white/35 focus:border-volt focus:outline-none focus:ring-2 focus:ring-volt/30"
          />

          <div className="mt-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <p className="font-bold">Quais serviços você precisa?</p>
            <Abas
              rotulo="Categoria de serviço"
              valor={cat}
              onChange={setCat}
              opcoes={CATEGORIAS.map((c) => ({
                id: c.id,
                rotulo: (
                  <>
                    {c.id === 'eletrica' ? 'Serviços elétricos' : 'Ar-condicionado'}
                    {contagem(c) > 0 && (
                      <span className={`grid size-5 place-items-center rounded-full text-xs tabular-nums transition-colors duration-300 ${cat === c.id ? 'bg-preto text-volt' : 'bg-volt text-preto'}`}>
                        {contagem(c)}
                      </span>
                    )}
                  </>
                ),
              }))}
            />
          </div>

          <fieldset className="mt-6">
            <legend className="sr-only">{ativa.titulo}</legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {ativa.itens.map((item) => (
                <Opcao
                  key={item.titulo}
                  item={item}
                  marcado={marcados.includes(item.titulo)}
                  onToggle={() => alternar(item.titulo)}
                />
              ))}
            </div>
          </fieldset>

          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
            <p className="text-sm text-white/55" aria-live="polite">
              {marcados.length === 0
                ? 'Nenhum serviço marcado ainda.'
                : `${marcados.length} ${marcados.length === 1 ? 'serviço marcado' : 'serviços marcados'}`}
            </p>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-md bg-volt px-8 py-4 font-bold text-preto shadow-[0_0_40px_rgb(255_208_0/0.2)] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:w-auto"
            >
              <WhatsIcon size={22} /> Enviar no WhatsApp
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
