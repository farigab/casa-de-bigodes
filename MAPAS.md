# Padrão de criação de mapas

Aplique a [direção artística](DIRECAO-ARTISTICA.md) ao desenho, à pintura e aos materiais. Compare o acabamento com [o vale da casa inicial](src/assets/vale.webp) antes de definir a planta.

Use as seis propriedades de 30 × 20 como referência para novos mapas. A Casa de Bigodes é a planta inicial, de 24 × 18, e tem modelo próprio. Para adicionar uma propriedade, siga o fluxo de `estatePlan` e `makeEstate`.

## Desenho e identidade

Comece pela vista **Casa toda**. A câmera ortográfica olha de frente e de cima. Mantenha o lado longo na horizontal, a frente aberta e as construções mais altas ao fundo ou nas laterais. A 1×, o jogador deve enxergar o mapa inteiro e localizar os gatos.

Escolha uma característica que mude o percurso dos gatos e outra que permita reconhecer o lugar de longe. Por exemplo, a Ilha das Patinhas tem um canal lateral com duas travessias e um farol. O Jardim da Lua tem um pátio central entre canais, pontes vermelhas e cerejeiras.

- Varie a posição e a proporção dos ambientes, os acessos e a localização do quintal. Compare a planta com as existentes antes de detalhar o cenário.
- Defina materiais de piso, cores, vegetação, arquitetura e duas atrações coerentes com o tema. Confira a composição com a decoração inicial de arranhador e almofada.
- Use caminhos, marcas no piso e detalhes nas bordas para preencher áreas amplas. Reserve espaço para o jogador decorar. Se houver móveis fixos, registre a área que ocupam na navegação e deixe as passagens livres.

## Paisagem de cada moradia

A proporção da pintura é independente das dimensões da planta. O tabuleiro de 30 × 20 unidades fica sobre um panorama de **2:1**, com a resolução definida no [guia visual](DIRECAO-ARTISTICA.md). As sete pinturas atuais têm 1.774 × 887 px cada.

| Moradia | Elemento a preservar no enquadramento |
| --- | --- |
| [Casa de Bigodes](src/assets/vale.webp) | Vale iluminado, galhos e flores nas margens. Preserve a imagem da casa inicial. |
| [Refúgio na Árvore](src/assets/paisagens/refugio-na-arvore.webp) | Tronco e casa de pássaros à esquerda, com névoa entre as copas. |
| [Ilha das Patinhas](src/assets/paisagens/ilha-das-patinhas.webp) | Barco no horizonte, conchas e vegetação da praia. Deixe o farol do tabuleiro em destaque. |
| [Jardim da Lua](src/assets/paisagens/jardim-da-lua.webp) | Lua à direita, com reflexo no lago. Reserve espaço entre o astro, os telhados e a barra de cômodos. |
| [Vila dos Bigodes](src/assets/paisagens/vila-dos-bigodes.webp) | Torre na encosta e telhas em terracota nas bordas. |
| [Estufa das Orquídeas](src/assets/paisagens/estufa-das-orquideas.webp) | Arcos claros e orquídeas junto ao vidro. Preserve a leitura dos vasos do tabuleiro. |
| [Chalé da Neve](src/assets/paisagens/chale-da-neve.webp) | Ramos nevados, frutos vermelhos e montanhas em planos azulados. |

Crie uma pintura de borda a borda por propriedade. Deixe o centro livre para as ações e o mobiliário. Evite pintar no fundo uma segunda versão de um elemento já desenhado no mundo 3D. A antiga folha `lugares.webp` tinha apenas 724 × 362 px por cenário e fica fora do jogo.

## Planta e circulação

| Elemento | Convenção atual |
| --- | --- |
| Piso | 30 × 20 unidades. O centro é `(0, 0)`. O eixo X vai de −15 a 15 e o eixo Z de −10 ao fundo a 10 na frente. Y é a altura. |
| Ambientes | `living`, `kitchen`, `bedroom` e `garden`. Os quatro retângulos cobrem o piso, compartilhando apenas as bordas. |
| Retângulos | Use `[esquerda, fundo, direita, frente]`. Por exemplo, `[-15, -10, -5, 0]` ocupa 10 × 10 no canto superior esquerdo. |
| Decoração | 32 pontos, oito por ambiente. Preserve os IDs e os atributos de sol e sossego de `slotTemplates`. A distância mínima entre centros é de 2 unidades. |
| Atrações | `flowerbed` e `pond` são os IDs internos. Cada tema define os nomes, modelos e atividades. Deixe uma aproximação livre para cada uma. |
| Navegação | A malha tem passo de 0,5 unidade. O raio de colisão do gato é 0,22. Mantenha corredores largos e conectados mesmo com móveis nos dois lados. |

Em [estatePlans.ts](src/estatePlans.ts), `rooms` define os ambientes, `borders` descreve as faixas bloqueadas, `bridges` posiciona as travessias e `facades` indica as posições X das fachadas. **Abra a passagem em `borders` antes de desenhar uma ponte.** A geometria da ponte sozinha não libera a rota.

Exemplo de uma passagem de 4 unidades em um canal horizontal entre Z = −1 e Z = 1, centrada em X = 0.

```ts
borders: [[-15, -1, -2, 1], [2, -1, 15, 1]],
bridges: [[-2, -1, 2, 1]],
```

Confira a orientação da ponte em `makeEstate`. O Refúgio usa rampas ao longo de Z e as outras pontes atuais cruzam ao longo de X. Para desníveis, confira a altura do piso, dos gatos, dos marcadores e do ponto sob o cursor.

## Integração

1. Em [properties.ts](src/properties.ts), escolha um ID estável e cadastre nome, preço, nível, bônus, cor, nomes das atrações e textos de atividade. A loja percorre `propertyIds` automaticamente. A progressão atual chega ao nível 5.
2. Em [estatePlans.ts](src/estatePlans.ts), adicione a planta em `designs`. Confira as posições geradas por `buildPlan` e as dimensões de cada móvel em [house.ts](src/house.ts). Preserve o vínculo entre o ID de cada ponto e seu ambiente para manter os jogos salvos.
3. Em [estateModels.ts](src/estateModels.ts), adicione a paleta e o cenário do tema. Revise os ramos condicionais para evitar herdar elementos de outro mapa. Use as coordenadas da planta para posicionar atrações e obstáculos. O renderizador atual desenha os obstáculos como divisórias ou canais. Se incluir mobiliário fixo, separe sua renderização dessas faixas e inclua suas colisões em [houseNavigation.ts](src/houseNavigation.ts) ou na lista de obstáculos da planta.
4. Exporte o panorama em [src/assets/paisagens/](src/assets/paisagens/) e associe o ID ao WebP em [landscapes.ts](src/landscapes.ts). A casa inicial usa `vale.webp`. A partida em [main.tsx](src/main.tsx) e a loja em [PropertyShop.tsx](src/PropertyShop.tsx) recebem a pintura por `landscapeStyle`. Para cada faixa exclusiva, cadastre uma [capa pintada](src/assets/musica/) de 360 × 360 px em `cover` de [music.ts](src/music.ts). Use a mesma capa na loja e no player.
5. Defina `--focus` para o novo `data-property` em [styles.css](src/styles.css). Ajuste o ponto focal com `cover` para preservar proporções. Confira o recorte da loja em [properties.css](src/properties.css). As janelas com vista usam `landscapes[id]` em [estateModels.ts](src/estateModels.ts). O Jardim da Lua e o Chalé da Neve usam luz âmbar nas janelas.
6. Em [houseWorld.ts](src/houseWorld.ts), confira o enquadramento, o foco por ambiente e as interações das atrações. Reutilize o arraste com encaixe destacado e a confirmação de troca. Atualize a tabela de paisagens e o [inventário](MAPA-ARTES-2D.md).
7. Para o [Álbum de lugares](src/assets/conquistas/lugares/), pinte uma vista horizontal de 3:1 com as duas atrações. Cadastre o WebP em `placeArt` em [achievementArt.ts](src/achievementArt.ts). Confira também o recorte ampliado. As pinturas de “Primeiros passeios” e “Patinhas pelo mapa” são independentes das vinhetas.

## Antes de entregar

Na pasta `frontend`, execute os testes e a compilação.

```sh
npm test
npm run build
```

Os testes percorrem as propriedades cadastradas. Verificam o espaçamento, as colisões e as rotas até os pontos de decoração e as atrações. Para uma propriedade nova, inclua também seu ID no teste de compra, mudança e recarga em [furnitureUse.test.ts](src/furnitureUse.test.ts).

- [ ] Compare a pintura em tamanho real com o vale. Verifique se os detalhes das bordas continuam nítidos com a casa sobreposta e se o fundo mantém as proporções.
- [ ] Confira dia e noite, janelas, pontos de interesse e capas musicais. Em tela estreita, preserve o elemento que identifica o lugar.
- [ ] Compare a prévia da loja e o mapa jogável no computador e no celular, em **Casa toda** e com foco nos quatro ambientes.
- [ ] Observe vários gatos atravessando as passagens com móveis instalados. Confira se nenhum atravessa obstáculos ou fica oculto atrás do cenário.
- [ ] Teste as duas atrações, o arraste para um ponto livre, a confirmação e o cancelamento de uma troca.
- [ ] Mude de propriedade, recarregue o jogo e volte. Confira a decoração e o saldo.

## Vila de Natal de 2026

A planta temporária `christmas` tem três cômodos ao norte, quatro passarelas sobre o riacho e uma praça ao sul. O pinheiro ocupa o canteiro central. A navegação e a geometria usam a mesma planta em `estatePlans.ts`. Os modelos ficam em `christmasVillage.ts` e `estateModels.ts`.

## Calendário das vilas

| Evento | Período local inclusivo | Primeira edição | Praça e atrações |
| --- | --- | --- | --- |
| [Baía da Virada](src/assets/virada/baia.webp) | 26 de dezembro a 1º de janeiro | 2027 | Farol, jasmim e fonte dos desejos |
| [Bloco dos Bigodes](src/assets/carnaval/bloco.webp) | Sexta a terça de Carnaval | 2027 | Sombrinha de frevo, fitas e fonte das serpentinas |
| [Jardim de Páscoa](src/assets/pascoa/jardim.webp) | Do Domingo de Ramos ao Domingo de Páscoa | 2027 | Ovo de luz, canteiro de ovinhos e fonte das margaridas |
| [Arraiá dos Bigodes](src/assets/junina/arraia.webp) | 1º a 24 de junho | 2027 | Fogueira, girassóis e fonte dos barquinhos |
| [Vila das Abóboras](src/assets/halloween/vila.webp) | 15 a 31 de outubro | 2027 | Abóbora de chapéu, canteiro de abóboras e fonte encantada |
| [Vila de Natal](src/assets/paisagens/vila-de-natal.webp) | 1º a 25 de dezembro | 2026 | Pinheiro, canteiro e fonte |

As seis festas usam a mesma planta. A peça central ocupa a área reservada na praça e os enfeites ficam nas margens. `festivalVillage.ts` monta as passarelas e os motivos do Carnaval, da Páscoa, do Arraiá e do Halloween. A luz do cenário fica às 21h. O relógio e as ações seguem o horário local.

O jogo calcula o [domingo de Páscoa no calendário gregoriano](https://aa.usno.navy.mil/faq/easter) para cada ano. A [terça de Carnaval](https://www.itatiba.sp.gov.br/templates/midia/Imprensa_Oficial/2008/1_janeiro_2008/19012008.pdf#page=7) cai 47 dias antes. O bloco abre quatro dias antes da terça. A visita ao jardim começa sete dias antes da Páscoa. Em 2027, o bloco fica aberto de 5 a 9 de fevereiro e o jardim de 21 a 28 de março.

Cada festa empresta oito objetos gratuitos. O jogo guarda a decoração no dispositivo por evento, edição e jogador. Ao encerrar a visita, a propriedade volta com seus móveis e as pinturas conquistadas ficam no álbum. A edição da Virada leva o ano de janeiro. Mantenha as datas de `src/christmasCats.ts` alinhadas com a validação da API em `internal/httpapi/christmas.go`.
