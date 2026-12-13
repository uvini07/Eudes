import Loader from './Loader.jsx'
import Hero from './Hero.jsx'
import Servicos from './Servicos.jsx'
import Orcamento from './Orcamento.jsx'
import Contato from './Contato.jsx'

export default function App() {
  return (
    <>
    <Loader />
    <main>
      <Hero />
      <Servicos />
      <Orcamento />
      <Contato />
    </main>
    </>
  )
}
