# Eudes Soluções Elétricas

Site de página única do Eudes: elétrica e ar-condicionado.

Feito com React + Vite, Tailwind CSS 4, GSAP e ícones Lucide.

## Rodar no computador

Precisa do Node.js 20 ou mais novo.

```bash
npm install
npm run dev
```

Abre em http://localhost:5173.

## Gerar a versão para publicar

```bash
npm run build
```

Os arquivos finais ficam na pasta `dist/`. Para conferir antes de publicar: `npm run preview`.

Na Vercel ou na Netlify, basta importar o repositório: o comando de build é `npm run build` e a pasta de saída é `dist`.

## Onde mudar as coisas

| O quê | Arquivo |
|---|---|
| Telefone e WhatsApp | `src/contato.js` |
| Lista de serviços (carrossel e orçamento) | `src/servicos.js` |
| Hero (topo, animação do raio) | `src/Hero.jsx` |
| Choques azuis do fundo | `src/Choques.jsx` |
| Carrossel 3D de serviços | `src/Servicos.jsx` |
| "Descreva seu problema" | `src/Orcamento.jsx` |
| Faixa de contato, rodapé e botão fixo | `src/Contato.jsx` |
| Cores e fonte | `src/index.css` |
