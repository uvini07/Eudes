import { useEffect, useState } from 'react'
import { Phone } from 'lucide-react'
import WhatsIcon from './WhatsIcon.jsx'
import { TELEFONE, TEL_LINK, WHATSAPP } from './contato.js'

export default function Contato() {
  // Botão fixo só aparece depois do hero e some na faixa de contato,
  // onde já tem o botão grande: assim não cobre os outros botões.
  const [mostrar, setMostrar] = useState(false)
  useEffect(() => {
    const contato = document.getElementById('contato')
    let naFaixa = false
    const atualizar = () => setMostrar(window.scrollY > window.innerHeight * 0.75 && !naFaixa)
    const io = new IntersectionObserver(([e]) => { naFaixa = e.isIntersecting; atualizar() })
    io.observe(contato)
    window.addEventListener('scroll', atualizar, { passive: true })
    atualizar()
    return () => { io.disconnect(); window.removeEventListener('scroll', atualizar) }
  }, [])

  return (
    <>
      <section id="contato" className="bg-volt px-6 py-24 text-preto sm:py-28">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="wide text-[clamp(2rem,6vw,3.75rem)] font-black leading-[0.95]">
            Deu problema?<br />Chama o Eudes.
          </h2>
          <p className="mx-auto mt-6 max-w-md text-lg font-medium text-preto/75">
            Me conta o que está acontecendo pelo WhatsApp e eu te passo o orçamento.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full max-w-sm items-center justify-center gap-2.5 whitespace-nowrap rounded-md bg-[#25D366] px-6 sm:px-8 py-4 font-bold text-preto shadow-[0_3px_0_rgb(0_0_0/0.3)] hover:bg-[#2ee07a] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink sm:w-auto"
            >
              <WhatsIcon size={22} /> Chamar no WhatsApp
            </a>
            <a
              href={TEL_LINK}
              className="inline-flex items-center gap-2 text-lg font-bold tabular-nums underline-offset-4 hover:underline"
            >
              <Phone size={18} aria-hidden="true" /> {TELEFONE}
            </a>
          </div>
        </div>
      </section>

      <footer className="px-6 py-10">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 text-sm text-white/50 sm:flex-row">
          <p><span className="wide font-black text-volt">EUDES</span> · Soluções elétricas</p>
          <p>© {new Date().getFullYear()} Eudes Soluções Elétricas</p>
        </div>
      </footer>

      <a
        href={WHATSAPP}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chamar o Eudes no WhatsApp"
        tabIndex={mostrar ? 0 : -1}
        aria-hidden={!mostrar}
        className={`fixed bottom-5 right-5 z-50 grid size-14 place-items-center rounded-full bg-volt text-preto ring-2 ring-ink shadow-lg shadow-black/40 transition-[transform,opacity] duration-300 hover:scale-105 ${mostrar ? 'opacity-100' : 'pointer-events-none translate-y-4 opacity-0'} focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white`}
      >
        <WhatsIcon size={28} />
      </a>
    </>
  )
}
