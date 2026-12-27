# Inventário das artes de Casa de Bigodes

Consulte a [direção artística](DIRECAO-ARTISTICA.md) para avaliar acabamento e legibilidade. Aqui ficam os arquivos usados pelo jogo, os pontos de integração e o histórico. Confira a [interface](DIRECAO-ARTISTICA-TOKENS.md) para cores, letras e estados. O [registro de geração](PROMPTS-AQUARELA.md) preserva os pedidos das pinturas.

Em `frontend`, rode `npm test`. A [checagem do inventário](src/artInventory.test.ts) cruza os arquivos visuais do jogo com esta lista e sinaliza importações de estudos antigos. Ao acrescentar uma peça, inclua aqui o caminho completo, avalie a imagem na tela e atualize o registro. Os testes conferem a cobertura dos arquivos. A leitura das composições, dos controles e das animações exige revisão visual.

## Natal de 2026

Memórias de Natal em pares 3:2 de 756 × 504, com a pintura revelada de Um Natal inesquecível em 1536 × 1024. A pista fechada e a pintura revelada usam o mesmo identificador no álbum e na casa.

- `src/assets/conquistas/natal/arrival-closed.webp`
- `src/assets/conquistas/natal/arrival.webp`
- `src/assets/conquistas/natal/bell-closed.webp`
- `src/assets/conquistas/natal/bell.webp`
- `src/assets/conquistas/natal/cookies-closed.webp`
- `src/assets/conquistas/natal/cookies.webp`
- `src/assets/conquistas/natal/gift-closed.webp`
- `src/assets/conquistas/natal/gift.webp`
- `src/assets/conquistas/natal/sleigh-closed.webp`
- `src/assets/conquistas/natal/sleigh.webp`
- `src/assets/conquistas/natal/music-closed.webp`
- `src/assets/conquistas/natal/music.webp`
- `src/assets/conquistas/natal/family-closed.webp`
- `src/assets/conquistas/natal/family.webp`
- `src/assets/conquistas/natal/star-closed.webp`
- `src/assets/conquistas/natal/star.webp`


A coleção temporária usa `src/assets/natal/objetos.webp`, quatro colunas por duas linhas, na ordem de christmasFurniture.ts. Os modelos próprios ficam em christmasModels.ts.

A Vila de Natal usa `src/assets/paisagens/vila-de-natal.webp` (1.774 × 887), uma planta própria em estatePlans.ts e modelos em christmasVillage.ts e estateModels.ts.

Capas das músicas temporárias em Som da casa

- Carol of the Bells · `src/assets/musica/carol-of-the-bells.webp`
- Deck the Halls · `src/assets/musica/deck-the-halls.webp`
- Jingle Bells · `src/assets/musica/jingle-bells.webp`
- Silent Night · `src/assets/musica/silent-night.webp`
- We Wish You a Merry Christmas · `src/assets/musica/we-wish-you-a-merry-christmas.webp`

De 1º a 25 de dezembro, no horário local, catArt.ts seleciona as pinturas com gorro e capa. Cada linha segue a ordem dos retratos. A caminhada combina a capa e o gorro com as folhas compartilhadas de patas e caudas.

- `src/assets/natal/sit.webp`
- `src/assets/natal/eat.webp`
- `src/assets/natal/sniff.webp`
- `src/assets/natal/paw.webp`
- `src/assets/natal/curl.webp`
- `src/assets/natal/lie.webp`
- `src/assets/natal/balanco-caminhada.webp`

## Onde integrar uma alteração

| Conjunto | Arquivo de controle | Verificação |
| --- | --- | --- |
| [Paisagens](src/assets/paisagens/) | [landscapes.ts](src/landscapes.ts) e [MAPAS.md](MAPAS.md) | Compare com [vale.webp](src/assets/vale.webp). Mantenha uma pintura por propriedade. Confira partida, loja, janelas com vista e capa musical. |
| [Retratos](src/assets/retratos.webp), [filhotes](src/assets/filhotes.webp) e poses | [catArt.ts](src/catArt.ts) e [Art.tsx](src/Art.tsx) | Confira a ordem de `catSpriteCell`, a linha das patas e a transparência sobre claro, escuro e mancha de papel. Confira cada passo e ação no recorte correspondente. |
| [Móveis](src/assets/furniture-watercolor.png) | [furnitureArt.ts](src/furnitureArt.ts) | Preserve a correspondência de `furnitureCell` com o objeto. Confira o móvel no catálogo e na planta. |
| [Álbum](src/assets/album/) | [catalog.ts](src/catalog.ts), [albumArt.ts](src/albumArt.ts) e [main.tsx](src/main.tsx) | Mantenha um WebP por `SceneId`. Associe cada cena pelo identificador, mesmo quando o álbum ordenar as lembranças por data. Confira cartão, ampliação e estado bloqueado. |
| Conquistas e vinhetas | [achievementArt.ts](src/achievementArt.ts), [main.tsx](src/main.tsx) e [styles.css](src/styles.css) | Confira os sete pares no caderno e no carrossel da casa. Abra as sete vinhetas dos lugares. |
| Aparência dos modelos 3D | [watercolorMaterial.ts](src/watercolorMaterial.ts) e [houseModels.ts](src/houseModels.ts) | Compare textura, contraste e volume com a pintura na vista geral, no zoom e durante a troca de representação. |

Ao substituir uma folha, confira as coordenadas de todas as células e a margem de transparência das figuras. Para corrigir orelhas cortadas, halos ou resíduos de uma célula vizinha, inspecione o arquivo e o recorte antes de alterar qualquer filtro global.

## Artes carregadas pelo jogo

| Arquivo | Uso | Leitura frente à direção |
| --- | --- | --- |
| `src/assets/retratos.webp` | Oito retratos na ordem Canela, Nina, Bento, Eclipse, Nuvem, Pingo, Moka e Salem | Folha transparente 4 × 2 de 2.688 × 1.344 px. Cada gato ocupa uma célula de 672 × 672 px. Os retratos aparecem também durante o carregamento do modelo. |
| `src/assets/balanco-caminhada.webp` | Corpos dos oito gatos durante a caminhada na casa comum | Quatro colunas e oito linhas. Cada par de linhas traz uma posição da cabeça e das orelhas, na ordem dos retratos. |
| `src/assets/patas-caminhada.webp` | Passos para a casa e as seis festas | Oito colunas e oito linhas. Cada lado tem quatro tempos por gato. |
| `src/assets/caudas-caminhada.webp` | Balanço das caudas dos oito gatos | Quatro colunas e oito linhas. Cada par de linhas corresponde a uma fase da caminhada. |
| `src/assets/cats-action-poses.png` | Atlas 8×5 de pata levantada, farejo e descanso | Liga as poses de interação e repouso aos oito gatos. |
| `src/assets/cats-eating-poses.png` | Atlas 4×2 dos oito gatos com a cabeça baixa para comer | Pose própria de alimentação, sem desenhar uma tigela duplicada sobre os móveis do mundo. |
| `src/assets/furniture-watercolor.png` | Atlas 4×6 com os 24 móveis e objetos | Miniaturas maiores no catálogo e na planta. A mistura com o papel é específica destes objetos. |
| `src/assets/mei-assistant-clean.png` | Sprite 4×4 da Mei animada | Personagem acolhedora, com transparência ajustada e mistura suave com o papel. |
| `src/assets/album/*.webp` | 21 lembranças, uma por arquivo | `src/albumArt.ts` relaciona cada identificador à pintura. O cartão e a ampliação compartilham a imagem. |
| `src/assets/conquistas/*.webp` | Sete objetos guardados e sete conquistas reveladas, 1.074 × 716 px por imagem | Cada `AchievementId` tem duas pinturas. As lembranças bloqueadas também usam os objetos. |
| `src/assets/conquistas/lugares/*.webp` | Sete vinhetas de 3:1 | Cada `PropertyId` mostra uma vista das duas atrações. A imagem integral serve ao cartão e à ampliação. |
| `src/assets/jogos/*.webp` | Cinco capas e uma sala de espera | Imagens 3:2 independentes com foco legível nas miniaturas. |
| `src/assets/musica/*.webp` | Cinco faixas gerais e 23 exclusivas | Capas quadradas sem texto, com um motivo central por faixa. |
| [Presente](src/assets/presente.webp) | Moedas recebidas | 880 × 495 px, com o rosto de Canela, o laço e a caixa inteira no diálogo. |
| `src/assets/wallet-coin.svg` | Moeda do saldo | Usa os tokens de ouro, borda e textura de pigmento. Adequado a ícone simples em SVG. |
| [Amanhecer](src/assets/clock/dawn.svg) · [Sol](src/assets/clock/sun.svg) · [Anoitecer](src/assets/clock/dusk.svg) · [Noite](src/assets/clock/night.svg) | Ícones de período do dia | Lavagens, ruído e cores suaves traduzem bem o estado sem depender só da cor. |
| `public/favicon.png` | Ícone do site | Retrato pintado mantém a identidade em tamanho pequeno. |
| `public/og-image.jpg` | Prévia de compartilhamento, declarada no HTML | Nova pintura dos três gatos em casa, em JPEG de 1200 × 628. |

### Brincar

Cada ambiente tem seu próprio panorama de 1.774 × 887 px. Compare [sala](src/assets/brincar/sala.webp), [cozinha](src/assets/brincar/cozinha.webp), [quarto](src/assets/brincar/quarto.webp) e [quintal](src/assets/brincar/quintal.webp) em [catPlay.css](src/catPlay.css). Verifique o piso sob o gato, o centro da janela e a posição do portão no recorte estreito. Em [CatPlayScene.tsx](src/CatPlayScene.tsx), a [pena](src/assets/brincar/pena.webp) tem 192 × 288 px com transparência. O botão de 58 × 78 px preserva a área de arraste. No modo imersivo, mantenha o contador inteiro dentro do arco.

### Biblioteca de jogos

[MiniGamesPage.tsx](src/MiniGamesPage.tsx) e [arcadeLibrary.css](src/arcadeLibrary.css) compartilham a mesma pintura entre miniatura e destaque. Confira também os títulos em breve. As seis imagens têm 1.074 × 716 px cada.

- [Meow City](src/assets/jogos/meow-city.webp) reserva o canto inferior direito para a prévia do tabuleiro.
- [Dots and Boxes](src/assets/jogos/pontos.webp) mostra a partida vista de cima. Na [sala de espera](src/assets/jogos/sala-de-espera.webp) aparecem os dois gatos à mesa. Confira as duas vistas em [DotsAndBoxes.tsx](src/DotsAndBoxes.tsx) e na biblioteca.
- [Horta Secreta](src/assets/jogos/horta-secreta.webp) · [Salto no Telhado](src/assets/jogos/salto-no-telhado.webp) · [Pescaria Lunar](src/assets/jogos/pescaria-lunar.webp)

### Som da casa

Cada faixa em [music.ts](src/music.ts) tem uma capa quadrada de 360 × 360 px vinculada por `cover`. O seletor de músicas e a faixa atual usam a mesma ilustração. A [loja de mapas](src/PropertyShop.tsx) também a usa nas faixas exclusivas. **Ver vídeo** mostra o MP4 original sem duplicar o som. **Ver capa** restaura a pintura.

| Pintura da faixa | Disponibilidade | Assunto |
| --- | --- | --- |
| [Sunlight on the Rug](src/assets/musica/tapete.webp) | Geral | Canela no tapete |
| [Dew on the Porch](src/assets/musica/orvalho.webp) | Geral | Gota sobre a folha |
| [A Soft Gray Room](src/assets/musica/poltrona.webp) | Geral | Poltrona na chuva |
| [Embers of December](src/assets/musica/lareira.webp) | Geral | Lenha na lareira |
| [Paws in the Canopy](src/assets/musica/arvore.webp) | Refúgio na Árvore | Casa entre galhos |
| [Lighthouse at Noon](src/assets/musica/farol.webp) | Ilha das Patinhas | Farol |
| [Petals on the Pond](src/assets/musica/cerejeira.webp) | Jardim da Lua | Flor à luz da lua |
| [Sun Over the Cobblestones](src/assets/musica/padaria.webp) | Vila dos Bigodes | Cesta de pães |
| [Orchids Under Glass](src/assets/musica/orquidea.webp) | Estufa das Orquídeas | Orquídea rosada |
| [Warmth Behind Glass](src/assets/musica/chale.webp) | Chalé da Neve | Janela na neve |
| [Afternoon on the Branch](src/assets/musica/afternoon-on-the-branch.webp) | Refúgio na Árvore | Gato no galho |
| [Gold Tones at Twilight](src/assets/musica/gold-tones-at-twilight.webp) | Vila dos Bigodes | Janela ao entardecer |
| [Koi Beneath the Moon](src/assets/musica/koi-beneath-the-moon.webp) | Jardim da Lua | Carpas ao luar |
| [Light Through Glass and Leaves](src/assets/musica/light-through-glass-and-leaves.webp) | Estufa das Orquídeas | Folhas iluminadas |
| [Morning in the Chalet](src/assets/musica/morning-in-the-chalet.webp) | Chalé da Neve | Janela do chalé |
| [Morning in the Greenhouse](src/assets/musica/morning-in-the-greenhouse.webp) | Estufa das Orquídeas | Lavanda na estufa |
| [Petals On Still Water](src/assets/musica/petals-on-still-water.webp) | Jardim da Lua | Pata sobre o lago |
| [Petals Under Glass](src/assets/musica/petals-under-glass.webp) | Estufa das Orquídeas | Rosa sob a redoma |
| [Soft Paws on Velvet Snow](src/assets/musica/soft-paws-on-velvet-snow.webp) | Chalé da Neve | Patas brancas no veludo |
| [Sunlight on the Branch](src/assets/musica/sunlight-on-the-branch.webp) | Refúgio na Árvore | Galho ao sol |
| [Sunlight Through the Leaves](src/assets/musica/sunlight-through-the-leaves.webp) | Refúgio na Árvore | Luz na floresta |
| [Sunlight Through the Greenhouse](src/assets/musica/sunlight-through-the-greenhouse.webp) | Estufa das Orquídeas | Samambaias na estufa |
| [The Quiet Shared Secret](src/assets/musica/the-quiet-shared-secret.webp) | Geral | Dois gatos encostando a testa |
| [Tide Pools and Whiskers](src/assets/musica/tide-pools-and-whiskers.webp) | Ilha das Patinhas | Poça de maré |
| [Warm Breath on Glass](src/assets/musica/warm-breath-on-glass.webp) | Chalé da Neve | Vidro embaçado |
| [Where the Snow Settles](src/assets/musica/where-the-snow-settles.webp) | Chalé da Neve | Pinheiro nevado |
| [Wooden Bridges Golden Hours](src/assets/musica/wooden-bridges-golden-hours.webp) | Vila dos Bigodes | Ponte de madeira |
| [Woven Willow Paths](src/assets/musica/woven-willow-paths.webp) | Jardim da Lua | Túnel de salgueiros |

### Lembranças

A ordem da matriz segue `sceneIds` em [catalog.ts](src/catalog.ts). Verifique as 21 telas individuais com os títulos do álbum.

| Esquerda | Centro | Direita |
| --- | --- | --- |
| [Uma casa, um começo](src/assets/album/home.webp) | [Sentinela do alto](src/assets/album/high.webp) | [Um raio só dela](src/assets/album/sun.webp) |
| [Segredo de vime](src/assets/album/hide.webp) | [A pena fugitiva](src/assets/album/play.webp) | [O primeiro ronrom](src/assets/album/bond.webp) |
| [Escalada cuidadosa](src/assets/album/climb.webp) | [Farejo premiado](src/assets/album/snack.webp) | [A passagem escondida](src/assets/album/tunnel.webp) |
| [Nariz de detetive](src/assets/album/puzzle.webp) | [Lugar reservado](src/assets/album/rug.webp) | [Exploradora do jardim](src/assets/album/grass.webp) |
| [Salto no instante certo](src/assets/album/chase.webp) | [Salto de confiança](src/assets/album/memory-canela.webp) | [Ronrom compartilhado](src/assets/album/memory-nina.webp) |
| [Companhia escolhida](src/assets/album/memory-bento.webp) | [Um toque discreto](src/assets/album/memory-eclipse.webp) | [Espaço para dois](src/assets/album/memory-nuvem.webp) |
| [A brincadeira continua](src/assets/album/memory-pingo.webp) | [Perseguição certeira](src/assets/album/memory-moka.webp) | [Um cantinho compartilhado](src/assets/album/memory-salem.webp) |

### Modelos e pinturas do mapa

Os oito modelos ativos em [houseWorld.ts](src/houseWorld.ts) e [CatPlayModel.tsx](src/CatPlayModel.tsx) recebem a textura do [material de aquarela](src/watercolorMaterial.ts). Confira a transição para a pose pintada em cada escala.

[Canela](src/assets/canela_model.glb) · [Nina](src/assets/nina_model.glb) · [Bento](src/assets/bento_model.glb) · [Eclipse](src/assets/eclipse_model.glb) · [Nuvem](src/assets/nuvem_model.glb) · [Pingo](src/assets/pingo_model_optimized.glb) · [Moka](src/assets/moka_model.glb) · [Salem](src/assets/salem_model.glb)

Os panoramas adicionais seguem o [vale](src/assets/vale.webp). Compare a luz na partida, na loja e nas janelas de cada mapa.

[Refúgio na Árvore](src/assets/paisagens/refugio-na-arvore.webp) · [Ilha das Patinhas](src/assets/paisagens/ilha-das-patinhas.webp) · [Jardim da Lua](src/assets/paisagens/jardim-da-lua.webp) · [Vila dos Bigodes](src/assets/paisagens/vila-dos-bigodes.webp) · [Estufa das Orquídeas](src/assets/paisagens/estufa-das-orquideas.webp) · [Chalé da Neve](src/assets/paisagens/chale-da-neve.webp)

O mapa também desenha arquitetura, pisos, objetos, água e vegetação em [houseModels.ts](src/houseModels.ts) e [estateModels.ts](src/estateModels.ts). Confira a planta em [HouseMap.tsx](src/HouseMap.tsx), os ícones e a barra em [main.tsx](src/main.tsx) e [styles.css](src/styles.css), o tabuleiro em [TankMiniGame.tsx](src/TankMiniGame.tsx) e as linhas e casas em [dotsAndBoxes.css](src/dotsAndBoxes.css). Essas peças exigem uma visita à tela em uso.

### Caderno de conquistas

A chave da meta em [game.ts](src/game.ts) identifica a arte mesmo quando o carrossel ordena as conquistas pelo progresso. A imagem com sufixo `-closed` aparece antes da conclusão. O arquivo sem o sufixo mostra a cena revelada. Cada pintura tem seu próprio WebP, sem coordenadas de recorte em CSS.

| Conquista | Objeto guardado | Cena revelada |
| --- | --- | --- |
| [O primeiro ronrom](src/assets/conquistas/first-purr.webp) | [Saquinho bordado](src/assets/conquistas/first-purr-closed.webp) | Canela recebe um cafuné na manta. |
| [Pequenas histórias, casa inteira](src/assets/conquistas/album.webp) | [Álbum com fita](src/assets/conquistas/album-closed.webp) | O álbum se abre nos retratos de Canela e Nina. |
| [Laços que florescem](src/assets/conquistas/bonds.webp) | [Dois medalhões](src/assets/conquistas/bonds-closed.webp) | Canela e Bento encostam as faces. |
| [Porta sempre aberta](src/assets/conquistas/visitors.webp) | [Carta lacrada](src/assets/conquistas/visitors-closed.webp) | Salem chega à porta com a carta. |
| [Talentos em harmonia](src/assets/conquistas/talents.webp) | [Caixa de música](src/assets/conquistas/talents-closed.webp) | Quatro gatos acompanham os vaga-lumes. |
| [Primeiros passeios](src/assets/conquistas/home-explorer.webp) | [Cesta de piquenique](src/assets/conquistas/home-explorer-closed.webp) | Pingo toca a água do lago em meio às flores. |
| [Patinhas pelo mapa](src/assets/conquistas/map-explorer.webp) | [Mapa enrolado](src/assets/conquistas/map-explorer-closed.webp) | Canela e Nina contemplam o vale. |

### Álbum de lugares

As vinhetas de [Casa de Bigodes](src/assets/conquistas/lugares/home.webp), [Refúgio na Árvore](src/assets/conquistas/lugares/tree.webp), [Ilha das Patinhas](src/assets/conquistas/lugares/island.webp) têm 1.230 × 410 px. As de [Jardim da Lua](src/assets/conquistas/lugares/moon.webp), [Vila dos Bigodes](src/assets/conquistas/lugares/village.webp), [Estufa das Orquídeas](src/assets/conquistas/lugares/glass.webp), [Chalé da Neve](src/assets/conquistas/lugares/snow.webp) têm 1.512 × 504 px. Os vínculos ficam em `placeArt`. Para um mapa novo, inclua a vinheta e o panorama jogável descrito em [MAPAS.md](MAPAS.md).

### Cenário e elementos complementares

| Arquivo | Uso |
| --- | --- |
| `src/assets/vale.webp` | Paisagem da casa inicial, vista por suas janelas e usada como fundo das páginas. |
| `src/assets/paisagens/*.webp` | Seis panoramas independentes de 1.774 × 887 px. O arquivo `src/landscapes.ts` associa cada moradia à pintura exibida no jogo e na loja. |
| `src/assets/jardim.webp` | Árvore frutífera, cerejeira, palmeira, pinheiro, vegetação baixa e hera. As seis figuras compartilham um material nos mapas. |
| `src/assets/brincar/*.webp` | Fundos da sala, cozinha, quarto e quintal na brincadeira com penas. |
| `src/assets/pigmento.webp` | Grão do papel e manchas de tinta para as superfícies do mundo, os gatos em 3D e os tabuleiros. |
| `src/assets/patio.webp` | Gato ruivo, quatro camundongos e a águia de Meow City. |
| `public/bgm/*.mp4` | Dez faixas originais com vídeo opcional. Quatro gerais e seis exclusivas. |
| `public/fonts/` | Karla para comandos, números e informações, combinada com a família serifada nos títulos. |

## Natal ao luar de 2027

Oito cenas reveladas de 756 × 504. As pistas são compartilhadas com 2026. Revisão com o retrato coletivo de 2026 e as oito pistas no álbum e na ampliação em 1366 × 768, 390 × 844 e 568 × 320.

- `src/assets/conquistas/natal/2027/arrival.webp`
- `src/assets/conquistas/natal/2027/bell.webp`
- `src/assets/conquistas/natal/2027/cookies.webp`
- `src/assets/conquistas/natal/2027/gift.webp`
- `src/assets/conquistas/natal/2027/sleigh.webp`
- `src/assets/conquistas/natal/2027/music.webp`
- `src/assets/conquistas/natal/2027/family.webp`
- `src/assets/conquistas/natal/2027/star.webp`

## Baía da Virada

Referências do vale, retratos e pistas da coleção. Mapa 3D, álbum e ampliações em 1366 × 768, 390 × 844 e 568 × 320. A Virada de 2027 começa em 26 de dezembro de 2026 e inclui 1º de janeiro.

- `src/assets/virada/baia.webp`
- `src/assets/virada/sit.webp`
- `src/assets/virada/objetos.webp`
- `src/assets/virada/play.webp`
- `src/assets/virada/rest.webp`
- `src/assets/virada/balanco-caminhada.webp`
- `src/assets/virada/capa.webp`
- `src/assets/virada/arrival.webp`
- `src/assets/virada/bell.webp`
- `src/assets/virada/cookies.webp`
- `src/assets/virada/gift.webp`
- `src/assets/virada/sleigh.webp`
- `src/assets/virada/fountain.webp`
- `src/assets/virada/family.webp`
- `src/assets/virada/star.webp`
- `src/assets/virada/arrival-closed.webp`
- `src/assets/virada/bell-closed.webp`
- `src/assets/virada/cookies-closed.webp`
- `src/assets/virada/gift-closed.webp`
- `src/assets/virada/sleigh-closed.webp`
- `src/assets/virada/fountain-closed.webp`
- `src/assets/virada/family-closed.webp`
- `src/assets/virada/star-closed.webp`

## Bloco dos Bigodes

Da sexta à terça de Carnaval, a partir de 2027. Panorama de 1.774 × 887 e capa de 360 × 360. As folhas de retratos e objetos têm quatro colunas e duas linhas. A caminhada segue a ordem dos retratos e as demais ações usam folhas de 4 × 4 células. As lembranças usam pares de 756 × 504.

- `src/assets/carnaval/bloco.webp`
- `src/assets/carnaval/capa.webp`
- `src/assets/carnaval/sit.webp`
- `src/assets/carnaval/play.webp`
- `src/assets/carnaval/rest.webp`
- `src/assets/carnaval/balanco-caminhada.webp`
- `src/assets/carnaval/objetos.webp`
- `src/assets/carnaval/arrival-closed.webp`
- `src/assets/carnaval/arrival.webp`
- `src/assets/carnaval/bell-closed.webp`
- `src/assets/carnaval/bell.webp`
- `src/assets/carnaval/cookies-closed.webp`
- `src/assets/carnaval/cookies.webp`
- `src/assets/carnaval/gift-closed.webp`
- `src/assets/carnaval/gift.webp`
- `src/assets/carnaval/sleigh-closed.webp`
- `src/assets/carnaval/sleigh.webp`
- `src/assets/carnaval/fountain-closed.webp`
- `src/assets/carnaval/fountain.webp`
- `src/assets/carnaval/family-closed.webp`
- `src/assets/carnaval/family.webp`
- `src/assets/carnaval/star-closed.webp`
- `src/assets/carnaval/star.webp`

## Jardim de Páscoa

Do domingo anterior até o domingo de Páscoa, a partir de 2027. Panorama de 1.774 × 887 e capa de 360 × 360. As folhas de retratos e objetos têm quatro colunas e duas linhas. A caminhada segue a ordem dos retratos e as demais ações usam folhas de 4 × 4 células. As lembranças usam pares de 756 × 504.

- `src/assets/pascoa/jardim.webp`
- `src/assets/pascoa/capa.webp`
- `src/assets/pascoa/sit.webp`
- `src/assets/pascoa/play.webp`
- `src/assets/pascoa/rest.webp`
- `src/assets/pascoa/balanco-caminhada.webp`
- `src/assets/pascoa/objetos.webp`
- `src/assets/pascoa/arrival-closed.webp`
- `src/assets/pascoa/arrival.webp`
- `src/assets/pascoa/bell-closed.webp`
- `src/assets/pascoa/bell.webp`
- `src/assets/pascoa/cookies-closed.webp`
- `src/assets/pascoa/cookies.webp`
- `src/assets/pascoa/gift-closed.webp`
- `src/assets/pascoa/gift.webp`
- `src/assets/pascoa/sleigh-closed.webp`
- `src/assets/pascoa/sleigh.webp`
- `src/assets/pascoa/fountain-closed.webp`
- `src/assets/pascoa/fountain.webp`
- `src/assets/pascoa/family-closed.webp`
- `src/assets/pascoa/family.webp`
- `src/assets/pascoa/star-closed.webp`
- `src/assets/pascoa/star.webp`

## Arraiá dos Bigodes

Edição anual de 1º a 24 de junho a partir de 2027. Panorama de 1.774 × 887 e capa de 360 × 360. As folhas de retratos e objetos têm quatro colunas e duas linhas. A caminhada segue a ordem dos retratos e as demais ações usam folhas de 4 × 4 células. As lembranças usam pares de 756 × 504.

- `src/assets/junina/arraia.webp`
- `src/assets/junina/capa.webp`
- `src/assets/junina/sit.webp`
- `src/assets/junina/play.webp`
- `src/assets/junina/rest.webp`
- `src/assets/junina/balanco-caminhada.webp`
- `src/assets/junina/objetos.webp`
- `src/assets/junina/arrival-closed.webp`
- `src/assets/junina/arrival.webp`
- `src/assets/junina/bell-closed.webp`
- `src/assets/junina/bell.webp`
- `src/assets/junina/cookies-closed.webp`
- `src/assets/junina/cookies.webp`
- `src/assets/junina/gift-closed.webp`
- `src/assets/junina/gift.webp`
- `src/assets/junina/sleigh-closed.webp`
- `src/assets/junina/sleigh.webp`
- `src/assets/junina/fountain-closed.webp`
- `src/assets/junina/fountain.webp`
- `src/assets/junina/family-closed.webp`
- `src/assets/junina/family.webp`
- `src/assets/junina/star-closed.webp`
- `src/assets/junina/star.webp`

## Vila das Abóboras

Edição anual de 15 a 31 de outubro a partir de 2027. Panorama de 1.774 × 887 e capa de 360 × 360. As folhas de retratos e objetos têm quatro colunas e duas linhas. A caminhada segue a ordem dos retratos e as demais ações usam folhas de 4 × 4 células. As lembranças usam pares de 756 × 504.

- `src/assets/halloween/vila.webp`
- `src/assets/halloween/capa.webp`
- `src/assets/halloween/sit.webp`
- `src/assets/halloween/play.webp`
- `src/assets/halloween/rest.webp`
- `src/assets/halloween/balanco-caminhada.webp`
- `src/assets/halloween/objetos.webp`
- `src/assets/halloween/arrival-closed.webp`
- `src/assets/halloween/arrival.webp`
- `src/assets/halloween/bell-closed.webp`
- `src/assets/halloween/bell.webp`
- `src/assets/halloween/cookies-closed.webp`
- `src/assets/halloween/cookies.webp`
- `src/assets/halloween/gift-closed.webp`
- `src/assets/halloween/gift.webp`
- `src/assets/halloween/sleigh-closed.webp`
- `src/assets/halloween/sleigh.webp`
- `src/assets/halloween/fountain-closed.webp`
- `src/assets/halloween/fountain.webp`
- `src/assets/halloween/family-closed.webp`
- `src/assets/halloween/family.webp`
- `src/assets/halloween/star-closed.webp`
- `src/assets/halloween/star.webp`

<!-- fim do inventário ativo -->

## Matriz do álbum e estudos fora do jogo

A [prancha do álbum](src/assets/album-watercolor.png) serve para comparar as 21 pinturas. São **2.640 × 3.528 px**, com três colunas e sete linhas sem margens, na ordem de `sceneIds` da esquerda para a direita. Cada recorte tem 880 × 504 px. Ao repintar uma lembrança, atualize a prancha e o WebP correspondente. O pacote de produção deve conter as cenas individuais e deixar a prancha fora dele.

| Estudo substituído | Referência em uso |
| --- | --- |
| `cats-walk-cycle.png`, `natal/walk0.webp`, `natal/walk1.webp` e `walk.webp` das outras cinco festas | Referências de pelagem e figurino para as folhas de caminhada em camadas. |
| `caminhada.webp` da casa e das seis festas | Referência para o encaixe das caudas em `caudas-caminhada.webp`. |
| `corpo-caminhada.webp` da casa e das seis festas | Matrizes dos corpos em posição neutra para animar a cabeça e as orelhas em `balanco-caminhada.webp`. |
| `arcade-watercolor.jpg`, `dots-and-boxes-watercolor-v2.png` e `dots-and-boxes-watercolor.jpg` | [Capas individuais e sala de espera](src/assets/jogos/) |
| `comodos.webp` | [Ambientes individuais](src/assets/brincar/) |
| `pingo_model.glb` | [Modelo otimizado de Pingo](src/assets/pingo_model_optimized.glb) |
| `achievement-vignettes.png`, `achievement-bonds.png`, `guardados.webp` e `segredo.webp` | [Conquistas e objetos individuais](src/assets/conquistas/) |
| `property-vignettes.png` | [Vistas dos lugares](src/assets/conquistas/lugares/) |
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

`catPoseStyle` seleciona a folha e o quadro de acordo com `sit`, `walk`, `paw`, `sniff`, `eat`, `curl` e `lie`. A terceira fileira de `cats-action-poses.png` contém uma variação de sono que não entra no ciclo atual. As versões visuais foram geradas com imagegen, usando o atlas de gatos existente como referência de identidade e acabamento.

O mapa escolhe o passo pela distância percorrida. A faixa de “Manter tela ligada”, a prévia e a brincadeira usam a mesma sequência. Cada `balanco-caminhada.webp` contém quatro pares de linhas na ordem dos retratos, um por tempo. A cabeça começa nivelada, baixa um pouco, volta ao centro e se ergue. No terceiro tempo, a orelha mais próxima já se inclina para trás enquanto a outra ainda aponta para a frente. O chapéu acompanha a cabeça e a garupa permanece no lugar.

Na folha `patas-caminhada.webp`, as quatro primeiras colunas trazem as patas do lado próximo. As quatro últimas trazem as do lado mais distante, com sombra suave. Cada par de linhas é um tempo. Os dois lados começam com dois tempos de diferença, para que as patas traseiras se alternem no apoio.

A cauda fica atrás do corpo, com a base na curva da garupa. A ponta balança perto da altura das orelhas ou do chapéu, com um arco mais curto para Pingo. A folha `caudas-caminhada.webp` segue a ordem dos retratos e usa o mesmo par de linhas das patas do lado próximo. O jogo espelha a composição inteira na volta e mostra a primeira pose com movimento reduzido.

A revisão em navegador local comparou as poses com os retratos e os corpos em posição neutra. Na casa e nas seis festas, a conferência cobriu os quatro tempos dos oito gatos nos dois sentidos. A comparação entre o primeiro e o terceiro tempo confirmou o movimento de cada orelha com o olhar na mesma altura. Também foram conferidos os acessórios, o encaixe da cauda e a alternância das patas. O teste da brincadeira incluiu a casa e a Virada. A faixa com movimento reduzido foi conferida em 1366 × 768, 390 × 844, 320 × 568 e 568 × 320, com datas e telas de celular simuladas.

## Presente de moedas

O diálogo de presente usa como referência a cena de [carinho](src/assets/album/bond.webp). A conferência cobriu 1.366 × 768, 390 × 844 e 568 × 320, com movimento reduzido e fechamento por Escape.

Revisão das cinco pinturas reveladas do Natal de 2026. Comparação com os retratos, o vale, a chegada à casa, O primeiro ronrom e as pistas natalinas. Álbum e ampliação conferidos em 1366 × 768, 390 × 844 e 568 × 320 com movimento reduzido, abertura pelo teclado e fechamento com Escape.

## Revisão do Arraiá dos Bigodes e da Vila das Abóboras

As referências foram o vale, os oito retratos, os objetos do catálogo, o bilhete lacrado, a porta aberta e a Baía da Virada. A revisão em navegador local cobriu 1366 × 768, 390 × 844 e 568 × 320, com datas e sessão de convidado simuladas. Foram conferidos os cenários em 3D e sem WebGL, as poses dos gatos, a fonte do quintal, o catálogo, as lembranças e a ampliação com movimento reduzido e fechamento por Escape.

## Revisão do Bloco dos Bigodes e do Jardim de Páscoa

Comparação com o vale, o panorama do Arraiá, os oito retratos, as folhas de poses e objetos da Virada, o bilhete lacrado, a porta aberta e a capa de Canela no tapete. A revisão das folhas incluiu a transparência e a separação entre quadros. Em navegador local com datas e conta de convidado simuladas, a conferência cobriu os mapas 3D e sem WebGL, as fontes, o catálogo, as capas e os álbuns em 1366 × 768 e 390 × 844. A lupa foi verificada em 568 × 320 com movimento reduzido e retorno do foco ao fechar por Escape.
