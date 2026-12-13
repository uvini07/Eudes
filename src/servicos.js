import {
  Wrench, Plug, PanelsTopLeft, Cable, Zap, Spline, ShieldCheck, ClipboardCheck,
  Lightbulb, Gauge, AirVent, ArrowLeftRight, Settings, Sparkles, Fan, Droplets,
  Waves, Cpu, Search, Replace, Activity, Thermometer,
} from 'lucide-react'

export const CATEGORIAS = [
  {
    id: 'eletrica',
    nome: 'Elétrica',
    titulo: 'Eletricista de manutenção',
    itens: [
      { icon: Wrench, titulo: 'Manutenção preventiva e corretiva', texto: 'Cuido da instalação antes do problema aparecer, e resolvo quando ele já apareceu.' },
      { icon: Plug, titulo: 'Tomadas, interruptores e luminárias', texto: 'Instalação e troca, com acabamento no lugar.' },
      { icon: PanelsTopLeft, titulo: 'Quadros elétricos', texto: 'Montagem, instalação e manutenção do quadro de luz.' },
      { icon: Cable, titulo: 'Circuitos elétricos', texto: 'Instalação e manutenção de circuitos novos ou existentes.' },
      { icon: Zap, titulo: 'Falhas e curtos-circuitos', texto: 'Encontro a causa e corrijo, sem trocar peça no chute.' },
      { icon: Spline, titulo: 'Cabos, fios e eletrodutos', texto: 'Passagem de fiação organizada e dimensionada.' },
      { icon: ShieldCheck, titulo: 'Disjuntores e proteção', texto: 'Instalação de disjuntores e dispositivos de proteção.' },
      { icon: ClipboardCheck, titulo: 'Adequação de instalações', texto: 'Deixo a instalação antiga dentro do que ela precisa aguentar hoje.' },
      { icon: Lightbulb, titulo: 'Sistemas de iluminação', texto: 'Manutenção da iluminação da casa ou do comércio.' },
      { icon: Gauge, titulo: 'Inspeção e testes', texto: 'Verificação completa da instalação, com medição.' },
    ],
  },
  {
    id: 'ar',
    nome: 'Ar-condicionado',
    titulo: 'Instalação e manutenção de ar-condicionado',
    itens: [
      { icon: AirVent, titulo: 'Instalação de Split', texto: 'Split e demais modelos compatíveis, instalados do jeito certo.' },
      { icon: ArrowLeftRight, titulo: 'Desinstalação e reinstalação', texto: 'Mudou de casa ou de cômodo? O aparelho vai junto.' },
      { icon: Settings, titulo: 'Manutenção preventiva e corretiva', texto: 'Aparelho funcionando bem por mais tempo.' },
      { icon: Sparkles, titulo: 'Higienização', texto: 'Limpeza completa do equipamento.' },
      { icon: Fan, titulo: 'Filtros, evaporadora e condensadora', texto: 'Limpeza das peças que mais acumulam sujeira.' },
      { icon: Droplets, titulo: 'Vazamentos e tubulações', texto: 'Verificação de vazamentos e da tubulação.' },
      { icon: Waves, titulo: 'Sistema de drenagem', texto: 'Inspeção para o aparelho não pingar dentro de casa.' },
      { icon: Cpu, titulo: 'Componentes elétricos e eletrônicos', texto: 'Verificação da parte elétrica e da placa.' },
      { icon: Search, titulo: 'Diagnóstico de falhas', texto: 'Descubro por que o aparelho não está funcionando direito.' },
      { icon: Replace, titulo: 'Troca de peças', texto: 'Substituição de componentes e peças.' },
      { icon: Activity, titulo: 'Testes de desempenho', texto: 'Confiro se o aparelho está gelando como deveria.' },
      { icon: Thermometer, titulo: 'Sistemas de climatização', texto: 'Manutenção da climatização como um todo.' },
    ],
  },
]
