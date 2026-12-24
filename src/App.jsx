import Loader from './Loader.jsx'
import Hero from './Hero.jsx'
import Explodido from './Explodido.jsx'
import Servicos from './Servicos.jsx'
import Orcamento from './Orcamento.jsx'
import Contato from './Contato.jsx'

export default function App() {
  return (
    <>
    <Loader />
    <main>
      <Hero />
      <Explodido />
      <Servicos />
      <Orcamento />
      <Contato />
    </main>
    </>
  )
}
