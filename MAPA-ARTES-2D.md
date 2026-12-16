# Inventário das artes de Casa de Bigodes

Consulte a [direção artística](DIRECAO-ARTISTICA.md) para avaliar acabamento e legibilidade. Aqui ficam os arquivos usados pelo jogo, os pontos de integração e o histórico. Confira a [interface](DIRECAO-ARTISTICA-TOKENS.md) para cores, letras e estados. O [registro de geração](PROMPTS-AQUARELA.md) preserva os pedidos das pinturas.

## Onde integrar uma alteração

| Conjunto | Arquivo de controle | Verificação |
| --- | --- | --- |
| [Paisagens](src/assets/paisagens/) | [landscapes.ts](src/landscapes.ts) e [MAPAS.md](MAPAS.md) | Compare com [vale.webp](src/assets/vale.webp). Mantenha uma pintura por propriedade. Confira partida, loja, janelas com vista e capa musical. |
| [Retratos](src/assets/retratos.webp) e poses | [catArt.ts](src/catArt.ts) e [Art.tsx](src/Art.tsx) | Confira a ordem de `catSpriteCell`, a linha das patas e a transparência sobre claro, escuro e mancha de papel. Confira cada passo e ação no recorte correspondente. |
| [Móveis](src/assets/furniture-watercolor.png) | [furnitureArt.ts](src/furnitureArt.ts) | Preserve a correspondência de `furnitureCell` com o objeto. Confira o móvel no catálogo e na planta. |
| [Álbum](src/assets/album/) | [catalog.ts](src/catalog.ts), [albumArt.ts](src/albumArt.ts) e [main.tsx](src/main.tsx) | Mantenha um WebP por `SceneId`. Associe cada cena pelo identificador, mesmo quando o álbum ordenar as lembranças por data. Confira cartão, ampliação e estado bloqueado. |
| Conquistas e vinhetas | [main.tsx](src/main.tsx) e [styles.css](src/styles.css) | Verifique as versões fechada, revelada e compacta. A última célula de `achievement-vignettes.png` é papel vazio. |
| Aparência dos modelos 3D | [watercolorMaterial.ts](src/watercolorMaterial.ts) e [houseModels.ts](src/houseModels.ts) | Compare textura, contraste e volume com a pintura na vista geral, no zoom e durante a troca de representação. |

Ao substituir uma folha, confira as coordenadas de todas as células e a margem de transparência das figuras. Para corrigir orelhas cortadas, halos ou resíduos de uma célula vizinha, inspecione o arquivo e o recorte antes de alterar qualquer filtro global.

## Artes carregadas pelo jogo

| Arquivo | Uso | Leitura frente à direção |
| --- | --- | --- |
| `src/assets/retratos.webp` | Oito retratos na ordem Canela, Nina, Bento, Eclipse, Nuvem, Pingo, Moka e Salem | Folha transparente 4 × 2 de 2.688 × 1.344 px. Cada gato ocupa uma célula de 672 × 672 px. Os retratos aparecem também durante o carregamento do modelo. |
| `src/assets/cats-walk-cycle.png` | Atlas 8×4 de caminhada para o mundo e animação do controle de tela ligada | Um ciclo de quatro quadros por gato, cobrindo o elenco completo. |
| `src/assets/cats-action-poses.png` | Atlas 8×5 de pata levantada, farejo e descanso | Liga as poses de interação e repouso aos oito gatos. |
| `src/assets/cats-eating-poses.png` | Atlas 4×2 dos oito gatos com a cabeça baixa para comer | Pose própria de alimentação, sem desenhar uma tigela duplicada sobre os móveis do mundo. |
| `src/assets/furniture-watercolor.png` | Atlas 4×6 com os 24 móveis e objetos | Miniaturas maiores no catálogo e na planta. A mistura com o papel é específica destes objetos. |
| `src/assets/mei-assistant-clean.png` | Sprite 4×4 da Mei animada | Personagem acolhedora, com transparência ajustada e mistura suave com o papel. |
| `src/assets/album/*.webp` | 21 lembranças, uma por arquivo | `src/albumArt.ts` relaciona cada identificador à pintura. O cartão e a ampliação compartilham a imagem. |
| `src/assets/achievement-vignettes.png` | Atlas 2×3 de conquistas | Primeiro ronrom, álbum, visitantes e talentos. A célula inferior direita permanece sem uso. |
| `src/assets/achievement-bonds.png` | Ilustração ampla do vínculo entre gatos | Composição afetiva, paleta suave, bom exemplo para o tom doméstico. |
| `src/assets/property-vignettes.png` | Atlas 2×4 das propriedades e caminho | Sete propriedades e o caminho. As duas conquistas de exploração usam um recorte compacto. |
| `src/assets/arcade-watercolor.jpg` | Quatro capas de minijogos | Aquarela e luz por período. A cena aventureira do tanque é mais fantástica, mas ainda cabe no tom lúdico. |
| `src/assets/dots-and-boxes-watercolor-v2.png` | Capa do jogo de pontos e quadrados | Usada na biblioteca com o mesmo ajuste de saturação das outras quatro capas. |
| `src/assets/dots-and-boxes-watercolor.jpg` | Ilustração da sala de espera | Papel e objetos pintados reforçam a leitura de página ilustrada. Mantenha peças e linhas de jogo acima da imagem legíveis. |
| `src/assets/wallet-coin.svg` | Moeda do saldo | Usa os tokens de ouro, borda e textura de pigmento. Adequado a ícone simples em SVG. |
| `src/assets/clock/{dawn,sun,dusk,night}.svg` | Ícones de período do dia | Lavagens, ruído e cores suaves traduzem bem o estado sem depender só da cor. |
| `public/favicon.png` | Ícone do site | Retrato pintado mantém a identidade em tamanho pequeno. |
| `public/og-image.jpg` | Prévia de compartilhamento, declarada no HTML | Nova pintura dos três gatos em casa, em JPEG de 1200 × 628. |

As [vinhetas de propriedades](src/assets/property-vignettes.png) seguem as [vinhetas de conquistas](src/assets/achievement-vignettes.png). A folha reúne duas colunas e quatro linhas sem textos nem margens. As sete casas e o caminho têm recortes próprios. Cada cena usa a paleta e as atrações do lugar.

### Cenário e elementos complementares

| Arquivo | Uso |
| --- | --- |
| `src/assets/vale.webp` | Paisagem da casa inicial, vista por suas janelas e usada como fundo das páginas. |
| `src/assets/paisagens/*.webp` | Seis panoramas independentes de 1.774 × 887 px. O arquivo `src/landscapes.ts` associa cada moradia à pintura exibida no jogo e na loja. |
| `src/assets/jardim.webp` | Árvore frutífera, cerejeira, palmeira, pinheiro, vegetação baixa e hera. As seis figuras compartilham um material nos mapas. |
| `src/assets/comodos.webp` | Fundos da sala, cozinha, quarto e quintal na brincadeira com penas. |
| `src/assets/pigmento.webp` | Grão do papel e manchas de tinta para as superfícies do mundo, os gatos em 3D e os tabuleiros. |
| `src/assets/segredo.webp` | Carta lacrada que guarda uma lembrança. |
| `src/assets/guardados.webp` | Seis naturezas-mortas em aquarela para o caderno fechado. |
| `src/assets/patio.webp` | Gato ruivo, quatro camundongos e a águia de Meow City. |
| `public/bgm/*.mp4` | Dez capas em vídeo no controle de som. Quatro faixas gerais e seis exclusivas. |
| `public/fonts/` | Karla para comandos, números e informações, combinada com a família serifada nos títulos. |

## Matriz do álbum e estudos fora do jogo

A [prancha do álbum](src/assets/album-watercolor.png) serve para comparar as 21 pinturas. São **2.640 × 3.528 px**, com três colunas e sete linhas sem margens, na ordem de `sceneIds` da esquerda para a direita. Cada recorte tem 880 × 504 px. Ao repintar uma lembrança, atualize a prancha e o WebP correspondente. O pacote de produção deve conter as cenas individuais e deixar a prancha fora dele.

| Estudo substituído | Referência em uso |
| --- | --- |
| `src/assets/lugares.webp` | [Panoramas individuais](src/assets/paisagens/) |
| `src/assets/cats-new-painted.png` e `src/assets/cats-watercolor-clean.png` | [Retratos com transparência](src/assets/retratos.webp) |
| `src/assets/furniture-painted.png` | [Catálogo pintado](src/assets/furniture-watercolor.png) |

## Histórico das artes substituídas

Os 20 arquivos abaixo constam do histórico de `legado/` no Git. O jogo usa as folhas atuais para os oito gatos e os 24 móveis.

| Arquivo em `legado/` | Mapeamento anterior |
| --- | --- |
| `catalogo-3d.png`, `catalogo.webp`, `objetos-extra.svg` | Antigos sprites de catálogo e fallback de móveis. |
| `sprites.webp`, `sala.webp` | Primeiro atlas e cenário de estudo, sem uso atual em runtime. |
| `cats-painted.png`, `cats-resting.png`, `cats-actions.png` | Folhas antigas de retratos, descanso e ações. |
| `cats-new-resting.png`, `cats-new-actions.png` | Estudos de pose posteriores, sem ligação ao render atual. |
| `gatos-animados.webp` | Estudo anterior usado como referência para a folha de corrida. |
| `mei-watercolor.png`, `mei-walking.png` | Estudos anteriores da Mei. O jogo usa `mei-assistant-clean.png`. |
| `og-image.png` | Prévia antiga; o HTML aponta para `og-image.jpg`. |
| `cats-watercolor.png`, `cats-watercolor-clean.png`, `cats-walking-frames.png`, `cats-new-walking.png`, `cats-watercolor-portraits-v2.png`, `mei-assistant.png` | Versões substituídas ou estudos arquivados sem ligação ao runtime. |

## Implementação das poses

`catPoseStyle` seleciona agora a folha e o quadro de acordo com `sit`, `walk`, `paw`, `sniff`, `eat`, `curl` e `lie`. O ciclo de caminhada do mundo e da faixa de tela ligada percorre quatro quadros e contempla todos os oito gatos. A terceira fileira de `cats-action-poses.png` contém uma variação de sono que não entra no ciclo atual. As versões visuais foram geradas com imagegen, usando o atlas de gatos existente como referência de identidade e acabamento.
