# Padrão de criação de mapas

Use as seis propriedades de 30 × 20 como referência para novos mapas. A Casa de Bigodes é a planta inicial, de 24 × 18, e tem modelo próprio. Para adicionar uma propriedade, siga o fluxo de `estatePlan` e `makeEstate`.

## Desenho e identidade

Comece pela vista **Casa toda**. A câmera ortográfica olha de frente e de cima. Mantenha o lado longo na horizontal, a frente aberta e as construções mais altas ao fundo ou nas laterais. A 1×, o jogador deve enxergar o mapa inteiro e localizar os gatos.

Escolha uma característica que mude o percurso dos gatos e outra que permita reconhecer o lugar de longe. Por exemplo, a Ilha das Patinhas tem um canal lateral com duas travessias e um farol. O Jardim da Lua tem um pátio central entre canais, pontes vermelhas e cerejeiras.

- Varie a posição e a proporção dos ambientes, os acessos e a localização do quintal. Compare a planta com as existentes antes de detalhar o cenário.
- Defina materiais de piso, cores, vegetação, arquitetura e duas atrações coerentes com o tema. Confira a composição com a decoração inicial de arranhador e almofada.
- Use caminhos, marcas no piso e detalhes nas bordas para preencher áreas amplas. Reserve espaço para o jogador decorar. Se houver móveis fixos, registre a área que ocupam na navegação e deixe as passagens livres.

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
4. Em [properties.css](src/properties.css), configure o fundo na prévia da loja e na tela principal. Em [houseWorld.ts](src/houseWorld.ts), confira o enquadramento, o foco por ambiente e as interações das atrações. Reutilize o arraste com encaixe destacado e confirmação de troca.

## Antes de entregar

Na pasta `frontend`, execute os testes específicos e a compilação.

```sh
node --experimental-strip-types --test src/furnitureUse.test.ts
npm run build
```

Os testes percorrem as propriedades cadastradas. Verificam o espaçamento, as colisões e as rotas até os pontos de decoração e as atrações. Para uma propriedade nova, inclua também seu ID no teste de compra, mudança e recarga em [furnitureUse.test.ts](src/furnitureUse.test.ts).

- [ ] Compare a prévia da loja e o mapa jogável no computador e no celular, em **Casa toda** e com foco nos quatro ambientes.
- [ ] Observe vários gatos atravessando as passagens com móveis instalados. Confira se nenhum atravessa obstáculos ou fica oculto atrás do cenário.
- [ ] Teste as duas atrações, o arraste para um ponto livre, a confirmação e o cancelamento de uma troca.
- [ ] Mude de propriedade, recarregue o jogo e volte. Confira a decoração e o saldo.
