import { useEffect, useRef } from 'react'
import { loaderPronto } from './sinalLoader.js'

// Fundo de choques elétricos: raios curtos que estalam nas laterais e somem.
// Leve: um canvas só, pausa fora da tela e com a aba escondida, e não roda
// para quem pediu "reduzir movimento".

const rand = (a, b) => a + Math.random() * (b - a)

// Divide o segmento várias vezes e entorta o meio: dá o desenho de raio
function caminho(x1, y1, x2, y2, desvio, nivel) {
  if (nivel === 0) return [[x1, y1], [x2, y2]]
  const mx = (x1 + x2) / 2 + rand(-desvio, desvio)
  const my = (y1 + y2) / 2 + rand(-desvio, desvio)
  const a = caminho(x1, y1, mx, my, desvio / 2, nivel - 1)
  const b = caminho(mx, my, x2, y2, desvio / 2, nivel - 1)
  return a.concat(b.slice(1))
}

function novoChoque(w, h) {
  const esquerda = Math.random() < 0.5
  const faixa = w * 0.42
  const x1 = esquerda ? rand(0, faixa) : rand(w - faixa, w)
  const y1 = rand(h * 0.05, h * 0.9)
  const ang = rand(0, Math.PI * 2)
  const len = rand(110, 320)
  const x2 = x1 + Math.cos(ang) * len
  const y2 = y1 + Math.sin(ang) * len
  const principal = caminho(x1, y1, x2, y2, len * 0.35, 5)
  const galhos = []
  const n = Math.floor(rand(1, 3.5))
  for (let i = 0; i < n; i++) {
    const [bx, by] = principal[Math.floor(rand(4, principal.length - 4))]
    const ba = ang + rand(-1.1, 1.1)
    const bl = len * rand(0.25, 0.5)
    galhos.push(caminho(bx, by, bx + Math.cos(ba) * bl, by + Math.sin(ba) * bl, bl * 0.35, 4))
  }
  return { linhas: [principal, ...galhos], nasceu: performance.now(), vida: rand(260, 420) }
}

function desenhar(ctx, pts, largura, cor) {
  ctx.beginPath()
  ctx.moveTo(pts[0][0], pts[0][1])
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1])
  ctx.lineWidth = largura
  ctx.strokeStyle = cor
  ctx.stroke()
}

export default function Choques({ className = '', atraso = 1300 }) {
  const ref = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let w = 0, h = 0, raf = 0, visivel = true
    let choques = []
    let proximo = Infinity // só começa depois da tela de carregamento
    loaderPronto.then(() => { proximo = performance.now() + atraso })

    const medir = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const quadro = (t) => {
      raf = requestAnimationFrame(quadro)
      if (t >= proximo) {
        choques.push(novoChoque(w, h))
        const extras = Math.random() < 0.5 ? 1 : Math.random() < 0.3 ? 2 : 0
        for (let i = 0; i < extras; i++) choques.push(novoChoque(w, h))
        proximo = t + rand(180, 650)
      }
      ctx.clearRect(0, 0, w, h)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      choques = choques.filter((c) => t - c.nasceu < c.vida)
      for (const c of choques) {
        const p = (t - c.nasceu) / c.vida
        // estala: acende forte, pisca e apaga
        const piscar = p < 0.15 ? 1 : p < 0.3 ? 0.35 : p < 0.45 ? 0.9 : 1 - p
        const a = Math.max(0, piscar) * 0.9
        c.linhas.forEach((pts, i) => {
          const fino = i > 0 ? 0.6 : 1
          desenhar(ctx, pts, 9 * fino, `rgba(40,140,255,${a * 0.16})`)
          desenhar(ctx, pts, 3.5 * fino, `rgba(70,170,255,${a * 0.55})`)
          desenhar(ctx, pts, 1.2 * fino, `rgba(225,242,255,${a})`)
        })
      }
    }

    const ligar = () => {
      cancelAnimationFrame(raf)
      if (visivel && !document.hidden) raf = requestAnimationFrame(quadro)
    }

    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; ligar() })
    io.observe(canvas)
    document.addEventListener('visibilitychange', ligar)
    ligar()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', ligar)
    }
  }, [atraso])

  return <canvas ref={ref} aria-hidden="true" className={className} />
}
