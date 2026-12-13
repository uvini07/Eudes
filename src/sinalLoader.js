// Avisa o resto do site quando a tela de carregamento terminou,
// para o hero e os choques começarem só depois dela.
let terminar
export const loaderPronto = new Promise((r) => (terminar = r))
export const avisarLoaderPronto = () => terminar()
