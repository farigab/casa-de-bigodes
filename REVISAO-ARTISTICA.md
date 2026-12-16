# Revisão artística de Casa de Bigodes

Este é o registro da revisão de dezembro de 2026. Para criar ou alterar arte, comece pelo [padrão visual vigente](DIRECAO-ARTISTICA.md). As medidas antigas nesta análise documentam problemas já corrigidos.

## O que guia o olhar

Na visão geral, a primeira leitura precisa ser o gato e a ação que ele faz. Na segunda, o jogador deve perceber onde estão os objetos e as passagens. As flores, os livros e as manchas de tinta podem ficar para uma terceira olhada. A [direção de arte do projeto](DIRECAO-ARTISTICA.md) e os [tokens da interface](DIRECAO-ARTISTICA-TOKENS.md) orientaram as escolhas de cor, letra e escala.

A [análise do Design Culture](https://designculture.com.br/a-bela-composicao-visual-do-game-child-of-light/) chama atenção para o encontro entre desenho simples e ambientes ricos em detalhes. Em Casa de Bigodes, a folhagem emoldura a casa pelas laterais e o piso fica livre para acompanhar a caminhada. A luz no quarto e na cozinha muda com o ambiente, mesmo quando o gato ocupa a mesma posição na tela.

[Nate Bauer](https://nabauer.com/archive/child-of-light-design-analysis) observou a moderação de cor em uma amostra de telas de *Child of Light*. O contraste aqui depende do assunto. O fundo tende ao azul, à sálvia e ao papel cru. O pelo da Canela, a pena que o jogador arrasta e a luz das janelas podem reter o calor do ocre e da terracota. Uma redução uniforme de saturação apagaria essas diferenças.

A [apresentação da Ubisoft](https://www.ubisoft.com/en-us/company/about-us/our-brands/child-of-light) descreve o cuidado de levar a ilustração até o jogo. Esta revisão preserva o desenho original de Casa de Bigodes. As pinturas acompanham os modelos, o movimento e a câmera existentes. O suporte à profundidade continua sendo o Three.js do projeto.

## Diagnóstico e intervenção

| Conjunto | O que aparecia em jogo | O que mudou |
| --- | --- | --- |
| Casa e luz | O palco quase plano e as faixas regulares de luz afastavam o mapa das ilustrações do álbum. | Um vale pintado ocupa o horizonte. Árvores, hera e manchas de vegetação participam da cena. O céu, as sombras e os pontos de luz variam com a hora local. |
| Arquitetura e objetos | O acabamento liso e a repetição geométrica chamavam mais atenção que os moradores. | O material lê uma textura real de pigmento. Uma camada acompanha a superfície, outra dá grão à tela. Os cantos recebem mais tinta. Pisos e tecidos têm menos saturação. |
| Gatos | As orelhas e patas podiam invadir células vizinhas. Na visão distante os modelos viravam pontos. | Oito retratos novos. Recortes ajustados por ação, quatro passos por gato e uma curva de opacidade para a borda do pelo. Na visão ampla entram poses pintadas. Na aproximação, os modelos aparecem para o repouso e a caminhada. |
| Brincadeira | A janela e o piso esquemáticos se repetiam nos ambientes. Durante a carga, o gato podia desaparecer. | Os quatro ambientes têm panoramas individuais e a pena é uma aquarela transparente. Uma ilustração acompanha a carga e a indisponibilidade do WebGL. O espaço central permanece livre para arrastar a pena. |
| Álbum e conquistas | Havia margens de outra cena em alguns cartões. O sinal de interrogação se repetia em páginas inteiras. | As 21 lembranças têm ampliação. A revisão do caderno acrescentou [sete pares de pinturas](src/assets/conquistas/) e [sete vinhetas de lugares](src/assets/conquistas/lugares/). Os objetos guardados e as cenas reveladas compartilham um detalhe visual. |
| Interface e som | A faixa de cima escondia comandos em algumas larguras. O nome do período e a indicação de salvar podiam competir por espaço. | A faixa se adapta à largura. O menu de som ganhou fechamento visível, capas de contraste mais baixo e controles em sálvia. O álbum e a coleção têm títulos serifados e comandos em Karla. |
| Minijogos | A biblioteca, os indicadores metálicos e as figuras em blocos interrompiam a linguagem do restante do jogo. | Cada capa e a sala de espera de Dots and Boxes têm uma pintura própria. Meow City ganhou seis miniaturas e papel no tabuleiro. Em Dots and Boxes, os traços têm pontas orgânicas, e a área clicável ocupa a célula toda. |
| Compartilhamento | A prévia externa precisava acompanhar a identidade da casa. | A capa de 1200 × 628 reúne três gatos, a borboleta e a passagem para o jardim. O ícone de Mei continua reconhecível mesmo em miniatura. |

## Nitidez e enquadramento

A casa inicial já tinha uma pintura de 1.774 × 887 px. Cada um dos outros seis mapas ampliava um trecho de 724 × 362 px da mesma folha. Mantive [o vale original](src/assets/vale.webp) e criei [seis panoramas](src/assets/paisagens/) com a mesma resolução. A vegetação, o casario e os galhos com neve se concentram nas bordas. O centro claro deixa os móveis e os moradores legíveis. As janelas com vista acompanham o cenário de cada propriedade. O Jardim da Lua e o Chalé da Neve mantêm a luz âmbar nas janelas.

Nos [oito retratos](src/assets/retratos.webp), a folha passou de 1.774 × 887 para 2.688 × 1.344 px. A transparência permite que a mancha de cor de cada cartão apareça entre os bigodes. Conferi o contorno sobre linho, azul escuro e nas fichas dos moradores.

As [21 cenas do álbum](src/assets/album-watercolor.png) passaram de recortes de 323 × 205 para 880 × 504 px. O sol da manhã e a luz de abajur têm temperaturas distintas. Azuis e verdes separam os planos e deixam o ocre para a pelagem e os pontos de luz. A prancha completa de 2.640 × 3.528 px fica no projeto. O navegador pede [as ilustrações em WebP](src/assets/album/) à medida que o jogador vê as cenas desbloqueadas. A lupa abre a mesma pintura em tamanho maior.

## Segunda conferência das telas

Depois do caderno, a revisão partiu dos arquivos efetivamente usados pelo código, pelo CSS e pelo HTML. A [lista de peças](MAPA-ARTES-2D.md) inclui 95 arquivos visuais ativos, contando 87 imagens e oito modelos 3D. Há ainda dez vídeos musicais originais e elementos desenhados pela interface. A revisão separou a matriz do álbum e os estudos antigos do material entregue ao navegador.

A segunda conferência resultou em **21 pinturas novas**.

| Onde | O que apareceu | Atualização |
| --- | --- | --- |
| Biblioteca e espera | A folha de quatro jogos perdia detalhe no destaque. Duas ilustrações de Dots and Boxes variavam na anatomia e na temperatura. | Cinco capas e uma cena da sala de espera em 1.074 × 716 px cada, sem filtro de cor. As três prévias de títulos em breve também entraram na revisão. Em telas baixas, o cabeçalho acompanha a rolagem. |
| Hora da brincadeira | Cada ambiente ocupava um quarto de uma folha. A pena tinha preenchimento plano e a moldura imersiva cortava o contador no celular. | Quatro panoramas inteiros e uma [pena pintada](src/assets/brincar/pena.webp). A altura da ilustração se adapta à cena e o alvo de toque mantém seu tamanho. O contador fica no centro do arco. |
| Som da casa e loja | As miniaturas vinham dos vídeos. Algumas continham títulos minúsculos, fotografia e fundos pretos. | Dez capas de 360 × 360 px. A loja e o player apresentam a mesma imagem para cada faixa exclusiva. A reprodução do vídeo original fica disponível na capa. |

A referência de atmosfera foi o [vale da casa inicial](src/assets/vale.webp), preservado integralmente. O desenho das figuras segue [a primeira lembrança](src/assets/album/home.webp). A conferência incluiu 1.366 × 768, 390 × 844 e 568 × 320, os modos normal e imersivo, a navegação por teclado, o movimento reduzido e a versão compilada. O pacote contém as imagens atuais e os quatro símbolos do relógio incorporados ao JavaScript. Os estudos substituídos permaneceram fora dele.

## Como reconhecer uma regressão

| Sintoma observado | Onde conferir | Correção aplicada |
| --- | --- | --- |
| O cenário perde nitidez ao abrir a casa | Compare as folhas e flores das margens com as do vale na mesma escala. | Cada propriedade recebeu uma imagem independente. |
| O lugar perde o elemento que o identifica | Compare a prévia com a partida em 1.366 × 768 e em 390 × 844. | No Jardim da Lua, a lua e o reflexo foram reposicionados. O recorte da loja evita que os telhados cubram o astro. |
| A silhueta parece correta em miniatura e estranha ao ampliar | Confira o rosto, as orelhas e a linha de movimento em [Salto de confiança](src/assets/album/memory-canela.webp). | A pintura recebeu uma segunda passagem para retirar uma forma que parecia uma terceira orelha. |
| O título ou o comando de fechar cobre a pintura | Confira a ampliação com o celular em 568 × 320. | O diálogo reserva a altura do título e do comando antes de dimensionar a imagem. |

## As sete moradias

| Moradia | Composição |
| --- | --- |
| Casa de Bigodes | Vale enevoado, pereira, cerejeira e flores claras nas margens. |
| Refúgio na Árvore | Copa alta e encostas em sálvia. Hera acima da madeira. |
| Ilha das Patinhas | Céu rosado, oceano, barco e conchas. O farol do mapa continua em primeiro plano. |
| Jardim da Lua | Ramos floridos e lago azulado. A lua aparece uma única vez na pintura, à direita. |
| Vila dos Bigodes | Beirais de terracota, trepadeiras e andorinhas em volta da praça. |
| Estufa das Orquídeas | Vidro, verde diluído e folhas. Os arcos da estufa se destacam contra a bruma. |
| Chalé da Neve | Galhos com neve, montanhas em azul e pequenos pontos quentes nas janelas. |

## Cobertura e validação

- A [lista de arquivos 2D](MAPA-ARTES-2D.md) detalha o conteúdo das folhas. A revisão incluiu 80 combinações de personagem e quadro em uso, os 16 quadros da Mei e os 24 objetos do catálogo. Os quadros foram conferidos em pranchas e em telas do jogo.
- Os oito arquivos GLB ativos correspondem a Canela, Nina, Bento, Eclipse, Nuvem, Pingo, Moka e Salem. Pingo usa a versão otimizada. A versão anterior e o modelo procedural sem chamada permanecem fora da renderização. O ajuste dos modelos atua nos materiais e preserva as malhas. Os GLB existentes não contêm clipes de animação. A caminhada articulada visível na escala do mapa vem dos quatro quadros pintados. No zoom, o jogo desloca e inclina o modelo inteiro.
- A comparação incluiu um quadro de cada vídeo, as dez pinturas no player e as seis exclusivas na loja. Os arquivos audiovisuais permanecem intactos. A revisão inclui ainda os quatro símbolos do relógio, a moeda, os sinais de navegação, as barras e os indicadores de interação.
- A comparação usou os 20 estudos históricos de `legado/` registrados no Git, 18 imagens de `referencia_visual/` e nove de `referencias_3d/`. O jogo funciona sem esses arquivos de referência.
- O ensaio no Edge usou perfis locais de teste, respostas simuladas da API, visualizações de celular e computador, animação normal e movimento reduzido. A planta interativa e a brincadeira foram verificadas com WebGL desativado. A conferência de Dots and Boxes cobriu a interface e um estado simulado de partida. O ensaio não envolveu uma segunda conta real.
- Os 30 testes de `npm test` passaram, incluindo a [cobertura do inventário e das capas musicais](src/artInventory.test.ts). `npm run build` concluiu a checagem de tipos e o empacotamento. O Vite sinalizou um pacote de JavaScript acima de 500 kB e diretivas `use client` do Framer Motion que ele ignora na compilação. As [pinturas e instruções de geração](PROMPTS-AQUARELA.md) têm caminhos relativos a esta pasta.
