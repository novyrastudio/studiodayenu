# Site Studio Dayenu: Etapa 3 (V3)

## O que mudou na Etapa 3
- **Marca Studio Dayenu** aplicada em todas as páginas, sem alterar conteúdo, estrutura, URLs ou fontes (Inter continua a tipografia do site): logotipo horizontal no cabeçalho e rodapé, wordmark na transição entre páginas e no rodapé, favicon, ícones do app (`icon-192/512.png`), imagem de compartilhamento (`og-image.png`), `manifest.webmanifest` e metadados/JSON-LD.
- **Cores**: o laranja saiu e entrou a paleta do guia (Obsidian Wine, Deep Burgundy, Velvet Rose, Dusty Rose, Blush Pearl) com os tokens `--dy-*` e `--dy-rose-chrome-gradient` no início do `assets/style.css`. Os cartões dos projetos de clientes (Fornalha 147, Automotive Luxe, Essência Estética, Energia Solar) mantêm a paleta de cada cliente.
- **Nome**: "Sua Marca" virou "Studio Dayenu" em todo o site. "novyrastudio" aparece apenas nos links dos projetos publicados no GitHub Pages, que foram mantidos.
- **Desempenho**: prévias dos projetos carregam em fila e só perto da tela; animações infinitas pausam fora da tela; menos mistura de camadas (blend modes) e desfoques; cache de medidas nos efeitos de mouse; marquee sem criar animações a cada rolagem; efeitos mais caros desligados em celular/toque.
- `assets/brand/` traz os logos usados no site; `brand-kit/` traz os arquivos do guia para consulta (não são carregados pelo site).

---

# Etapa 2 (histórico)

Site estático (HTML, CSS e JavaScript puros). **Não há build**: publique a pasta como está (GitHub Pages, Vercel, Netlify ou qualquer hospedagem estática). Para testar localmente: `python3 -m http.server 8000`.

## O que mudou na Etapa 2
- **Tipografia**: Inter variável (hospedada em `assets/fonts/`), peso 800 nos títulos, em caixa alta e com espaçamento fechado. Foi a que mais se aproximou das letras da imagem de referência.
- **Hero**: sem o card flutuante e sem figura; fundo cinematográfico com trilhas de luz, esfera e parallax.
- **Animações** (GSAP + ScrollTrigger + Lenis, hospedados em `assets/vendor/`): revelação de títulos por palavra, texto gigante que se preenche na rolagem, marquee que reage à velocidade do scroll, galeria horizontal de segmentos, timeline com linha que progride, contadores, botões magnéticos, cards com inclinação 3D e spotlight, FAQ suave e transição entre páginas. Tudo em `assets/motion.js`.
- **Portfólio real** (home e `/projetos/`): Fornalha 147, Automotive Luxe, Essência Estética e Energia Solar, com mockups de notebook e celular e botão “Visualizar projeto” que abre o site original em nova aba.
- **Páginas de segmento**: cada uma ganhou a seção “Uma dor comum” e, quando existe, o projeto demonstração (estética, oficinas, delivery, energia solar e advocacia, com o Vértice Advocacia). Novas páginas: Estúdios de beleza, Instalações elétricas e Energia solar (agora 18 segmentos).
- Os 4 projetos conceituais antigos continuam no ar, identificados como fictícios, em “Conceitos de interface” na página de projetos.

## Capturas dos sites do portfólio
Por padrão, os mockups mostram uma **prévia ao vivo** do próprio site dentro do notebook e do celular. Para usar imagens fixas (mais leve e sem depender de o site permitir iframe):
1. `npm i -D playwright && npx playwright install chromium`
2. `node scripts/capturar-projetos.mjs` (gera `assets/projetos/*.jpg`)
3. Em `assets/config.js`, troque `"capturas": false` por `"capturas": true`.

## Acessibilidade e desempenho
- `prefers-reduced-motion`: nenhuma animação é ativada e todo o conteúdo fica visível.
- Rolagem suave (Lenis) e inclinação 3D só com mouse; no celular a galeria de segmentos usa rolagem nativa.
- Sem JavaScript, o conteúdo continua legível e indexável.

## Preservado
Todas as páginas e URLs, SEO e GEO (títulos, descrições, JSON-LD, canonical), `llms.txt`, `llms-full.txt` (atualizados), `sitemap.xml` (com as 3 novas páginas), `robots.txt`, `manifest.webmanifest`, formulário de contato e botões de WhatsApp.

## Pendente de configuração
Domínio configurado como `studiodayenu.pages.dev` e WhatsApp em `assets/config.js`. Se o endereço final for outro, troque `studiodayenu.pages.dev` em todos os arquivos.
