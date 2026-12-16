# Mapa e revisão das artes 2D

Inventário visual e de uso dos arquivos do frontend, conferido com `DIRECAO-ARTISTICA.md` e `DIRECAO-ARTISTICA-TOKENS.md`. “Ativo” significa importado ou apontado por uma tela/componente em execução. “Referência” significa usado pelos guias, mas não carregado na aplicação.

## Resumo da revisão

A linguagem principal está coesa: papel e pigmento visíveis, luz quente difusa, paleta de sálvia, creme, areia, terracota e rosa antigo, e cenas com gatos fáceis de identificar. Álbum, conquistas, mapas de propriedade, móveis e mini-jogos sustentam bem o clima de livro ilustrado descrito no guia.

Na tela “Quem mora aqui”, os retratos agora aparecem maiores sobre manchas de aquarela orgânicas, com grão de papel e pigmentos ligados ao tom de cada gato. Os rótulos de raridade e bem-estar seguem o mínimo de 13px dos tokens e usam cantos irregulares.

### Ajustes recomendados

1. **Franja nos recortes transparentes.** Os atlas foram reexportados para versões novas e gatos e Mei agora usam composição `multiply`, que integra as bordas ao papel e ao cenário. Conferir em telas claras, escuras e com as lavagens dos quatro horários; se algum halo continuar visível em um fundo específico, ajustar a matte daquele atlas.
2. **Célula sem cena no atlas de conquistas.** `achievement-vignettes.png` tem seis células, mas a inferior direita é papel sem ilustração e não está mapeada. Ela pode continuar vazia; evitar atribuí-la a uma conquista ao expandir o atlas.
3. **Variedade de acabamento no histórico.** Os antigos atlas de catálogo traziam sombras mais duras, degradês e elementos com volume de jogo 3D. Eles foram retirados do caminho de sprites atual e movidos para `legado/`.

## Artes carregadas pelo jogo

| Arquivo | Uso | Leitura frente à direção |
| --- | --- | --- |
| `src/assets/cats-watercolor-clean.png` | Atlas 4×2 dos oito gatos sentados; catálogo, coleção e estado ocioso | Textura pictórica, silhuetas claras e matte refeita. |
| `src/assets/cats-walk-cycle.png` | Atlas 8×4 de caminhada para o mundo e animação do controle de tela ligada | Um ciclo de quatro quadros por gato, cobrindo o elenco completo. |
| `src/assets/cats-action-poses.png` | Atlas 8×5 de pata levantada, farejo e descanso | Liga as poses de interação e repouso aos oito gatos. |
| `src/assets/cats-eating-poses.png` | Atlas 4×2 dos oito gatos com a cabeça baixa para comer | Pose própria de alimentação, sem desenhar uma tigela duplicada sobre os móveis do mundo. |
| `src/assets/furniture-watercolor.png` | Atlas 4×6 com os 24 móveis e objetos | Melhor aderência ao guia: textura, material e paleta orgânicos. A prancha é densa; validar tamanho de miniatura em celular. |
| `src/assets/mei-assistant-clean.png` | Sprite 4×4 da Mei animada | Personagem acolhedora, com matte refeita e mistura suave com o papel. |
| `src/assets/album-watercolor.png` | Atlas 3×7 de lembranças do álbum | Cenas narrativas variadas e bem iluminadas; conferir cortes e preservar gatos legíveis em cards pequenos. |
| `src/assets/achievement-vignettes.png` | Atlas 2×3 de conquistas | Contém cenas fortes e textura de papel; verificar a célula vazia/fallback no último item. |
| `src/assets/achievement-bonds.png` | Ilustração ampla do vínculo entre gatos | Composição afetiva, paleta suave, bom exemplo para o tom doméstico. |
| `src/assets/property-vignettes.png` | Atlas 2×4 das propriedades e caminho | Varia os ambientes por tema e mantém linguagem de aquarela; cenas detalhadas pedem crop amplo. |
| `src/assets/arcade-watercolor.jpg` | Quatro capas de minijogos | Aquarela e luz por período; a cena aventureira do tanque é mais fantástica, mas ainda cabe no tom lúdico. |
| `src/assets/dots-and-boxes-watercolor-v2.png` | Capa do jogo de pontos e quadrados | Cena narrativa coerente; conferir contraste e crop do tabuleiro na miniatura. |
| `src/assets/dots-and-boxes-watercolor.jpg` | Fundo do minijogo | Papel e objetos pintados reforçam a leitura de página ilustrada; manter peças e linhas de jogo acima da imagem legíveis. |
| `src/assets/wallet-coin.svg` | Moeda do saldo | Usa os tokens de ouro, borda e textura de pigmento; adequado a ícone simples em SVG. |
| `src/assets/clock/{dawn,sun,dusk,night}.svg` | Ícones de período do dia | Lavagens, ruído e cores suaves traduzem bem o estado sem depender só da cor. |
| `public/favicon.png` | Ícone do site | Retrato pintado mantém a identidade em tamanho pequeno. |
| `public/og-image.jpg` | Prévia de compartilhamento, declarada no HTML | Cena acolhedora e coerente; o arquivo atual é a imagem JPEG. |

## Referências mantidas fora do runtime

| Arquivo | Motivo |
| --- | --- |
| `src/assets/cats-new-painted.png` | Referência de acabamento indicada por `DIRECAO-ARTISTICA.md`. |
| `src/assets/furniture-painted.png` | Referência de acabamento indicada por `DIRECAO-ARTISTICA.md`. |

## Arquivos legados arquivados

Os 18 arquivos abaixo não têm uso em runtime nem são referências listadas no guia. Foram movidos para `legado/`; os links históricos do README foram atualizados. Os antigos fallbacks de sprite também foram removidos de `Art.tsx` e `styles.css`, pois as folhas atuais cobrem os oito gatos e os 24 móveis.

| Arquivo em `legado/` | Mapeamento anterior |
| --- | --- |
| `catalogo-3d.png`, `catalogo.webp`, `objetos-extra.svg` | Antigos sprites de catálogo e fallback de móveis. |
| `sprites.webp`, `sala.webp` | Primeiro atlas e cenário de estudo, sem uso atual em runtime. |
| `cats-painted.png`, `cats-resting.png`, `cats-actions.png` | Folhas antigas de retratos, descanso e ações. |
| `cats-new-resting.png`, `cats-new-actions.png` | Estudos de pose posteriores, sem ligação ao render atual. |
| `gatos-animados.webp` | Estudo anterior usado como referência para a folha de corrida. |
| `mei-watercolor.png`, `mei-walking.png` | Estudos anteriores da Mei; o runtime usa `mei-assistant-clean.png`. |
| `og-image.png` | Prévia antiga; o HTML aponta para `og-image.jpg`. |
| `cats-watercolor.png`, `cats-walking-frames.png`, `cats-new-walking.png`, `mei-assistant.png` | Versões substituídas pelas novas folhas integradas ao runtime. |

`cats-new-painted.png` e `furniture-painted.png` ficaram na pasta de assets porque são referências vigentes do guia, mesmo sem import no jogo.

## Implementação das poses

`catPoseStyle` seleciona agora a folha e o quadro de acordo com `sit`, `walk`, `paw`, `sniff`, `eat`, `curl` e `lie`. O ciclo de caminhada do mundo e da faixa de tela ligada percorre quatro quadros e contempla todos os oito gatos. As versões visuais foram geradas com imagegen, usando o atlas de gatos existente como referência de identidade e acabamento.
