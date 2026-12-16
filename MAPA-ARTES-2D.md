# Mapa e revisão das artes 2D

Inventário visual e de uso dos arquivos do frontend, conferido com `DIRECAO-ARTISTICA.md` e `DIRECAO-ARTISTICA-TOKENS.md`. “Ativo” significa importado ou apontado por uma tela/componente em execução. “Referência” significa usado pelos guias, mas não carregado na aplicação.

## Revisão de dezembro de 2026

A [análise da direção artística](REVISAO-ARTISTICA.md) cobre também o mapa, os materiais, a luz, os minijogos e a interface. As artes novas estão descritas no [registro de geração](PROMPTS-AQUARELA.md).

### Diagnóstico anterior à repintura

A linguagem principal está coesa: papel e pigmento visíveis, luz quente difusa, paleta de sálvia, creme, areia, terracota e rosa antigo, e cenas com gatos fáceis de identificar. Álbum, conquistas, mapas de propriedade, móveis e mini-jogos sustentam bem o clima de livro ilustrado descrito no guia.

Na tela “Quem mora aqui”, os retratos aparecem maiores sobre manchas de aquarela orgânicas com grão de papel e pigmentos ligados ao tom de cada gato. Os rótulos de raridade e bem-estar seguem o mínimo de 13px dos tokens e usam cantos irregulares. O atlas dos gatos continua com a arte anterior: os estudos novos ainda mostram partículas coloridas no matte e ficaram arquivados até a limpeza de alpha.

### Observações da revisão anterior

1. **Franja nos recortes transparentes.** Gatos e Mei usam composição `multiply`, mas ainda há contorno colorido em alguns recortes. A nova folha de retratos foi testada e arquivada porque o halo e os pontos soltos continuaram visíveis. Limpar a matte e validar em telas claras, escuras e com as lavagens dos quatro horários.
2. **Célula sem cena no atlas de conquistas.** `achievement-vignettes.png` tem seis células, mas a inferior direita é papel sem ilustração e não está mapeada. Ela pode continuar vazia; evitar atribuí-la a uma conquista ao expandir o atlas.
3. **Variedade de acabamento no histórico.** Os antigos atlas de catálogo traziam sombras mais duras, degradês e elementos com volume de jogo 3D. Eles foram retirados do caminho de sprites atual e movidos para `legado/`.

O diagnóstico acima registra os estudos anteriores. A versão atual usa novos retratos e uma curva de opacidade nas bordas. O recorte de cada ação considera a posição real das silhuetas na folha. A célula de papel continua fora do mapeamento.

## Artes carregadas pelo jogo

| Arquivo | Uso | Leitura frente à direção |
| --- | --- | --- |
| `src/assets/retratos.webp` | Oito retratos na ordem Canela, Nina, Bento, Eclipse, Nuvem, Pingo, Moka e Salem | Folha transparente 4 × 2 de 2.688 × 1.344 px. Cada gato ocupa uma célula de 672 × 672 px. Os retratos aparecem também durante o carregamento do modelo. |
| `src/assets/cats-walk-cycle.png` | Atlas 8×4 de caminhada para o mundo e animação do controle de tela ligada | Um ciclo de quatro quadros por gato, cobrindo o elenco completo. |
| `src/assets/cats-action-poses.png` | Atlas 8×5 de pata levantada, farejo e descanso | Liga as poses de interação e repouso aos oito gatos. |
| `src/assets/cats-eating-poses.png` | Atlas 4×2 dos oito gatos com a cabeça baixa para comer | Pose própria de alimentação, sem desenhar uma tigela duplicada sobre os móveis do mundo. |
| `src/assets/furniture-watercolor.png` | Atlas 4×6 com os 24 móveis e objetos | Miniaturas maiores no catálogo e na planta. A mistura com o papel é específica destes objetos. |
| `src/assets/mei-assistant-clean.png` | Sprite 4×4 da Mei animada | Personagem acolhedora, com matte refeita e mistura suave com o papel. |
| `src/assets/album-watercolor.png` | Prancha de referência com as 21 pinturas do álbum | Três colunas e sete linhas de 880 × 504 px, sem margens. Ordem de `sceneIds` do catálogo, da esquerda para a direita. |
| `src/assets/album/*.webp` | 21 lembranças, uma por arquivo | `src/albumArt.ts` relaciona cada identificador à pintura. O cartão e a ampliação compartilham a imagem. |
| `src/assets/achievement-vignettes.png` | Atlas 2×3 de conquistas | Primeiro ronrom, álbum, visitantes e talentos. A célula inferior direita permanece sem uso. |
| `src/assets/achievement-bonds.png` | Ilustração ampla do vínculo entre gatos | Composição afetiva, paleta suave, bom exemplo para o tom doméstico. |
| `src/assets/property-vignettes.png` | Atlas 2×4 das propriedades e caminho | Sete propriedades e o caminho. As duas conquistas de exploração usam um recorte compacto. |
| `src/assets/arcade-watercolor.jpg` | Quatro capas de minijogos | Aquarela e luz por período; a cena aventureira do tanque é mais fantástica, mas ainda cabe no tom lúdico. |
| `src/assets/dots-and-boxes-watercolor-v2.png` | Capa do jogo de pontos e quadrados | Usada na biblioteca com o mesmo ajuste de saturação das outras quatro capas. |
| `src/assets/dots-and-boxes-watercolor.jpg` | Ilustração da sala de espera | Papel e objetos pintados reforçam a leitura de página ilustrada; manter peças e linhas de jogo acima da imagem legíveis. |
| `src/assets/wallet-coin.svg` | Moeda do saldo | Usa os tokens de ouro, borda e textura de pigmento; adequado a ícone simples em SVG. |
| `src/assets/clock/{dawn,sun,dusk,night}.svg` | Ícones de período do dia | Lavagens, ruído e cores suaves traduzem bem o estado sem depender só da cor. |
| `public/favicon.png` | Ícone do site | Retrato pintado mantém a identidade em tamanho pequeno. |
| `public/og-image.jpg` | Prévia de compartilhamento, declarada no HTML | Nova pintura dos três gatos em casa, em JPEG de 1200 × 628. |

### Cenário e elementos complementares

| Arquivo | Uso |
| --- | --- |
| `src/assets/vale.webp` | Paisagem da casa inicial, vista por suas janelas e usada como fundo das páginas. |
| `src/assets/paisagens/*.webp` | Seis panoramas independentes de 1.774 × 887 px. O arquivo `src/landscapes.ts` associa cada moradia à pintura exibida no jogo e na loja. |
| `src/assets/lugares.webp` | Referência histórica das seis paisagens em duas colunas. Fora do jogo. |
| `src/assets/jardim.webp` | Árvore frutífera, cerejeira, palmeira, pinheiro, vegetação baixa e hera. As seis figuras compartilham um material nos mapas. |
| `src/assets/comodos.webp` | Fundos da sala, cozinha, quarto e quintal na brincadeira com penas. |
| `src/assets/pigmento.webp` | Grão do papel e manchas de tinta para as superfícies do mundo, os gatos em 3D e os tabuleiros. |
| `src/assets/segredo.webp` | Carta lacrada que guarda uma lembrança. |
| `src/assets/guardados.webp` | Seis naturezas-mortas em aquarela para o caderno fechado. |
| `src/assets/patio.webp` | Gato ruivo, quatro camundongos e a águia de Meow City. |
| `public/bgm/*.mp4` | Dez capas em vídeo no controle de som. Quatro faixas gerais e seis exclusivas. |
| `public/fonts/` | Karla para comandos, números e informações, combinada com a família serifada nos títulos. |

## Referências mantidas fora do runtime

| Arquivo | Motivo |
| --- | --- |
| `src/assets/cats-new-painted.png` | Referência de acabamento indicada por `DIRECAO-ARTISTICA.md`. |
| `src/assets/furniture-painted.png` | Referência de acabamento indicada por `DIRECAO-ARTISTICA.md`. |

## Histórico das artes substituídas

Os 20 arquivos abaixo constam do histórico de `legado/` no Git. O jogo usa as folhas atuais para os oito gatos e os 24 móveis.

| Arquivo em `legado/` | Mapeamento anterior |
| --- | --- |
| `catalogo-3d.png`, `catalogo.webp`, `objetos-extra.svg` | Antigos sprites de catálogo e fallback de móveis. |
| `sprites.webp`, `sala.webp` | Primeiro atlas e cenário de estudo, sem uso atual em runtime. |
| `cats-painted.png`, `cats-resting.png`, `cats-actions.png` | Folhas antigas de retratos, descanso e ações. |
| `cats-new-resting.png`, `cats-new-actions.png` | Estudos de pose posteriores, sem ligação ao render atual. |
| `gatos-animados.webp` | Estudo anterior usado como referência para a folha de corrida. |
| `mei-watercolor.png`, `mei-walking.png` | Estudos anteriores da Mei; o runtime usa `mei-assistant-clean.png`. |
| `og-image.png` | Prévia antiga; o HTML aponta para `og-image.jpg`. |
| `cats-watercolor.png`, `cats-watercolor-clean.png`, `cats-walking-frames.png`, `cats-new-walking.png`, `cats-watercolor-portraits-v2.png`, `mei-assistant.png` | Versões substituídas ou estudos arquivados sem ligação ao runtime. |

`legado/cats-watercolor-clean.png` registra uma versão anterior dos retratos. `cats-new-painted.png` e `furniture-painted.png` ficaram na pasta de assets porque são referências vigentes do guia, mesmo sem import no jogo.

## Implementação das poses

`catPoseStyle` seleciona agora a folha e o quadro de acordo com `sit`, `walk`, `paw`, `sniff`, `eat`, `curl` e `lie`. O ciclo de caminhada do mundo e da faixa de tela ligada percorre quatro quadros e contempla todos os oito gatos. A terceira fileira de `cats-action-poses.png` contém uma variação de sono que não entra no ciclo atual. As versões visuais foram geradas com imagegen, usando o atlas de gatos existente como referência de identidade e acabamento.
