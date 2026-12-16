# Revisão artística de Casa de Bigodes

## O que guia o olhar

Na visão geral, a primeira leitura precisa ser o gato e a ação que ele faz. Na segunda, o jogador deve perceber onde estão os objetos e as passagens. As flores, os livros e as manchas de tinta podem ficar para uma terceira olhada. A [direção de arte do projeto](DIRECAO-ARTISTICA.md) e os [tokens da interface](DIRECAO-ARTISTICA-TOKENS.md) orientaram as escolhas de cor, letra e escala.

A [análise do Design Culture](https://designculture.com.br/a-bela-composicao-visual-do-game-child-of-light/) chama atenção para o encontro entre desenho simples e ambientes ricos em detalhes. Em Casa de Bigodes, a folhagem emoldura a casa pelas laterais e o piso fica livre para acompanhar a caminhada. A luz do quarto e a da cozinha vêm de fontes diferentes, mesmo quando o gato está na mesma posição da tela.

[Nate Bauer](https://nabauer.com/archive/child-of-light-design-analysis) observou a moderação de cor em uma amostra de telas de *Child of Light*. O contraste aqui depende do assunto. O fundo tende ao azul, à sálvia e ao papel cru. O pelo da Canela, a pena que o jogador arrasta e a luz das janelas podem reter o calor do ocre e da terracota. Uma redução uniforme de saturação apagaria essas diferenças.

A [apresentação da Ubisoft](https://www.ubisoft.com/en-us/company/about-us/our-brands/child-of-light) descreve o cuidado de levar a ilustração até o jogo. Esta revisão preserva o desenho original de Casa de Bigodes. As pinturas acompanham os modelos, o movimento e a câmera existentes. O suporte à profundidade continua sendo o Three.js do projeto.

## Diagnóstico e intervenção

| Conjunto | O que aparecia em jogo | O que mudou |
| --- | --- | --- |
| Casa e luz | O palco quase plano e as faixas regulares de luz afastavam o mapa das ilustrações do álbum. | Um vale pintado ocupa o horizonte. Árvores, hera e manchas de vegetação participam da cena. O céu, as sombras e os pontos de luz variam com a hora local. |
| Arquitetura e objetos | O acabamento liso e a repetição geométrica chamavam mais atenção que os moradores. | O material lê uma textura real de pigmento. Uma camada acompanha a superfície, outra dá grão à tela. Os cantos recebem mais tinta. Pisos e tecidos têm menos saturação. |
| Gatos | As orelhas e patas podiam invadir células vizinhas. Na visão distante os modelos viravam pontos. | Oito retratos novos. Recortes ajustados por ação, quatro passos por gato e uma curva de opacidade para a borda do pelo. Na visão ampla entram poses pintadas. Na aproximação, os modelos aparecem para o repouso e a caminhada. |
| Brincadeira | A janela e o piso esquemáticos se repetiam nos ambientes. Durante a carga, o gato podia desaparecer. | Quatro cenários pintados, pena em traço fino e ilustração durante o carregamento ou a indisponibilidade do WebGL. O espaço central permanece livre para arrastar a pena. |
| Álbum e conquistas | Havia margens de outra cena em alguns cartões. O sinal de interrogação se repetia em páginas inteiras. | As 21 lembranças foram repintadas. Cada cartão desbloqueado abre a pintura ampliada. O caderno mostra objetos fechados que mudam para a arte da conquista. A célula vazia da prancha original continua sem uso. |
| Interface e som | A faixa de cima escondia comandos em algumas larguras. O nome do período e a indicação de salvar podiam competir por espaço. | A faixa se adapta à largura. O menu de som ganhou fechamento visível, capas de contraste mais baixo e controles em sálvia. O álbum e a coleção têm títulos serifados e comandos em Karla. |
| Minijogos | A biblioteca, os indicadores metálicos e as figuras em blocos interrompiam a linguagem do restante do jogo. | As cinco capas usam cores moderadas. Meow City ganhou seis miniaturas e papel no tabuleiro. Em Dots and Boxes, os traços têm pontas orgânicas, e a área clicável ocupa a célula toda. |
| Compartilhamento | A prévia externa precisava acompanhar a identidade da casa. | A capa de 1200 × 628 reúne três gatos, a borboleta e a passagem para o jardim. O ícone de Mei continua reconhecível mesmo em miniatura. |

## Nitidez e enquadramento

A casa inicial já tinha uma pintura de 1.774 × 887 px. Cada um dos outros seis mapas ampliava um trecho de 724 × 362 px da mesma folha. Mantive [o vale original](src/assets/vale.webp) e criei [seis panoramas](src/assets/paisagens/) com a mesma resolução. A vegetação, o casario e os galhos com neve se concentram nas bordas. O centro claro deixa os móveis e os moradores legíveis. As janelas com vista acompanham o cenário de cada propriedade. O Jardim da Lua e o Chalé da Neve mantêm a luz âmbar nas janelas.

Nos [oito retratos](src/assets/retratos.webp), a folha passou de 1.774 × 887 para 2.688 × 1.344 px. A transparência permite que a mancha de cor de cada cartão apareça entre os bigodes. Conferi o contorno sobre linho, azul escuro e nas fichas dos moradores.

As [21 cenas do álbum](src/assets/album-watercolor.png) passaram de recortes de 323 × 205 para 880 × 504 px. O sol da manhã e a luz de abajur têm temperaturas distintas. Azuis e verdes separam os planos e deixam o ocre para a pelagem e os pontos de luz. A prancha completa de 2.640 × 3.528 px fica no projeto. O navegador pede [as ilustrações em WebP](src/assets/album/) à medida que o jogador vê as cenas desbloqueadas. A lupa abre a mesma pintura em tamanho maior.

## As sete moradias

| Moradia | Composição |
| --- | --- |
| Casa de Bigodes | Vale enevoado, pereira, cerejeira e flores claras nas margens. |
| Refúgio na Árvore | Copa alta e encostas em sálvia. Hera acima da madeira. |
| Ilha das Patinhas | Céu salmão, oceano, palmeiras e conchas. O farol do mapa continua em primeiro plano. |
| Jardim da Lua | Ramos floridos e lago azulado. A lua pintada substitui a esfera que duplicava o astro. |
| Vila dos Bigodes | Beirais de terracota, trepadeiras e andorinhas em volta da praça. |
| Estufa das Orquídeas | Vidro, verde diluído e folhas. Os arcos da estufa se destacam contra a bruma. |
| Chalé da Neve | Galhos com neve, montanhas em azul e pequenos pontos quentes nas janelas. |

## Cobertura e validação

- A [lista de arquivos 2D](MAPA-ARTES-2D.md) detalha o conteúdo das folhas. A revisão incluiu 80 combinações de personagem e quadro em uso, os 16 quadros da Mei e os 24 objetos do catálogo. Os quadros foram conferidos em pranchas e em telas do jogo.
- Os oito arquivos GLB ativos correspondem a Canela, Nina, Bento, Eclipse, Nuvem, Pingo, Moka e Salem. Pingo usa a versão otimizada. A versão anterior e o modelo procedural sem chamada permanecem fora da renderização. O ajuste dos modelos atua nos materiais e preserva as malhas. Os GLB existentes não contêm clipes de animação. A caminhada articulada visível na escala do mapa vem dos quatro quadros pintados. No zoom, o jogo desloca e inclina o modelo inteiro.
- As dez capas musicais foram conferidas por amostragem de quadro. Os arquivos audiovisuais permanecem intactos. A revisão inclui ainda os quatro símbolos do relógio, a moeda, os sinais de navegação, as barras e os indicadores de interação.
- A comparação usou os 20 estudos históricos de `legado/` registrados no Git, 18 imagens de `referencia_visual/` e nove de `referencias_3d/`. O jogo funciona sem esses arquivos de referência.
- O ensaio no Edge usou perfis locais de teste, respostas simuladas da API, visualizações de celular e computador, animação normal e movimento reduzido. A planta interativa e a brincadeira foram verificadas com WebGL desativado. A conferência de Dots and Boxes cobriu a interface e um estado simulado de partida. O ensaio não envolveu uma segunda conta real.
- Os 28 testes de `npm test` passaram. `npm run build` concluiu a checagem de tipos e o empacotamento. O Vite sinalizou um pacote de JavaScript acima de 500 kB e diretivas `use client` do Framer Motion que ele ignora na compilação. As [pinturas e instruções de geração](PROMPTS-AQUARELA.md) têm caminhos relativos a esta pasta.
