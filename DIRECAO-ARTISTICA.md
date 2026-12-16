# Direção artística de Casa de Bigodes

**Este é o padrão visual do jogo inteiro.** Vale para pinturas, poses, animações, materiais 3D, interface, minijogos, capas e imagens de divulgação. Comece pela arte correspondente abaixo e compare o resultado no jogo. Se um protótipo, prompt antigo ou arquivo de estudo divergir deste guia, siga o guia e as pinturas vigentes.

Casa de Bigodes deve parecer um conto de fadas doméstico pintado em aquarela. A primeira coisa que se percebe é o gato e o que ele está fazendo. Depois vêm a luz do ambiente, os móveis e as passagens. Os detalhes pequenos, como uma folha na janela ou o fio solto de uma almofada, recompensam um olhar mais demorado.

## Referências que definem o acabamento

[![Vale da Casa de Bigodes, com folhagem nas margens e névoa no centro](src/assets/vale.webp)](src/assets/vale.webp)

**[O vale da casa inicial](src/assets/vale.webp) é a referência de qualidade para todos os mapas.** Preserve essa pintura ao criar outras moradias. Observe como os galhos próximos têm bordas definidas, as colinas distantes perdem contraste e o centro recebe a área de jogo. Cada nova paisagem deve ter identidade própria e o mesmo cuidado nas margens.

| [Retratos dos moradores](src/assets/retratos.webp) | [Salto de confiança](src/assets/album/memory-canela.webp) |
| --- | --- |
| ![Oito gatos sentados com pelagens e silhuetas distintas](src/assets/retratos.webp) | ![Canela saltando nos braços de uma pessoa no jardim](src/assets/album/memory-canela.webp) |
| Compare olhos, pelagem, proporções, bigodes e espaço entre silhuetas. | Compare o gesto, a luz no pelo e o fundo mais frio que destaca o salto. |

| Para criar | Abra também | O que observar |
| --- | --- | --- |
| Cenário diurno ou noturno | [Refúgio na Árvore](src/assets/paisagens/refugio-na-arvore.webp) e [Jardim da Lua](src/assets/paisagens/jardim-da-lua.webp) | Profundidade em camadas, cor do ar e pontos de luz legíveis atrás dos controles. |
| Lembrança | [Um raio só dela](src/assets/album/sun.webp) e [Ronrom compartilhado](src/assets/album/memory-nina.webp) | O mesmo gato em duas luzes e dois gestos. A ação precisa ser clara mesmo sem legenda. |
| Móvel ou objeto | [Catálogo pintado](src/assets/furniture-watercolor.png) | Silhueta simples, material reconhecível, perspectiva coerente e sombra leve de contato. |
| Conquista | [Bilhete lacrado](src/assets/conquistas/visitors-closed.webp) e [Porta sempre aberta](src/assets/conquistas/visitors.webp) | O objeto antecipa uma história. A cena revela quem o trouxe. |
| Álbum de lugares | [Refúgio na Árvore](src/assets/conquistas/lugares/tree.webp) e [Jardim da Lua](src/assets/conquistas/lugares/moon.webp) | As duas atrações ficam reconhecíveis no panorama de 3:1, mesmo no cartão pequeno. |
| Brincadeira | [Sala](src/assets/brincar/sala.webp), [quarto](src/assets/brincar/quarto.webp) e [pena](src/assets/brincar/pena.webp) | Deixe a faixa do piso livre. Acompanhe o gato e o brinquedo tanto no painel quanto no modo imersivo. |
| Biblioteca e sala de espera | [Pescaria Lunar](src/assets/jogos/pescaria-lunar.webp), [capa da partida](src/assets/jogos/pontos.webp) e [gatos à mesa](src/assets/jogos/sala-de-espera.webp) | Use uma pintura por capa. Verifique a miniatura, o destaque, a sala de espera e os títulos em breve. |
| Música e divulgação | [Canela no tapete](src/assets/musica/tapete.webp), [farol](src/assets/musica/farol.webp) e [compartilhamento](public/og-image.jpg) | Escolha um motivo claro que funcione em miniatura. Mantenha texto e botões fora da pintura. |

A inspiração em *Child of Light* está na aquarela em camadas, no desenho delicado e na encenação dos livros ilustrados de contos de fadas. As personagens, os cenários e as composições de Casa de Bigodes são originais. A [análise da revisão](REVISAO-ARTISTICA.md) reúne as referências externas e explica as decisões.

## Como pintar

| Elemento | Aplicação | Sinal de que precisa de ajuste |
| --- | --- | --- |
| Cor | Use sálvia, azul acinzentado, lavanda, areia e papel cru nos planos de fundo. Concentre ocre, terracota e rosa antigo no foco. | Laranja por toda a tela, verdes elétricos, sombras pretas ou uma névoa cinza que apaga todas as cores. |
| Aquarela | Sobreponha lavagens translúcidas. Deixe aparecer o papel, bordas de pigmento acumulado e pequenos sangramentos. Varie a nitidez com a distância. | Superfície plástica, degradê liso, ruído uniforme ou filtro que desfoca olhos e bigodes. |
| Desenho | Use traços finos e interrompidos em sépia ou na cor local. Deixe luz e sombra completar o contorno. | Contorno preto grosso, recorte branco em volta da figura ou hachuras que escondem a expressão. |
| Luz | Defina a origem da luz e a hora. Use sombras coloridas e reflexos discretos. Reserve brilhos para sol, vaga-lumes e descobertas. | Brilho de metal, halo intenso, sombras duras ou o mesmo tom dourado em todas as lembranças. |
| Composição | Dê ao gato uma silhueta limpa, com espaço na direção do olhar ou do salto. Desenhe folhas, tecidos e objetos próximos com mais detalhe. | A decoração compete com a ação, uma orelha coincide com uma moldura ou um controle cobre o ponto focal. |

## Regras por tipo de arte

### Mapas e cenários

- Para cada moradia, produza um panorama próprio em **2:1**, com pelo menos **1.774 × 887 px de detalhe nativo**. Entregue um WebP independente. Ampliar um recorte pequeno ou aplicar nitidez artificial não recupera o detalhe de uma pintura.
- Na vista **Casa toda**, mantenha o miolo claro e de baixo contraste. Emoldure o tabuleiro com elementos do lugar. Confira a pintura com a casa, a barra de cômodos, o caderno e a navegação sobrepostos.
- Ajuste o ponto de interesse por propriedade. Uma lua deve continuar redonda e visível na loja e durante a partida. Uma janela com vista deve mostrar a paisagem daquela moradia. Consulte [MAPAS.md](MAPAS.md) para a integração.

### Gatos, Mei e objetos

- Use [os retratos atuais](src/assets/retratos.webp) para preservar espécie, proporções, olhos, padrão da pelagem, cauda e expressão em todas as poses. Confira a identidade em movimento, na ficha, na adoção e no carregamento do modelo.
- A folha dos oito retratos tem **4 colunas × 2 linhas**, com **672 × 672 px por gato** e transparência real. Mantenha as patas na mesma linha de apoio. Deixe folga para orelhas, bigodes e caudas. Teste em papel claro, fundo escuro e sobre a mancha da ficha.
- Cada conjunto tem seu próprio recorte. Confira todos os quadros de cada ação, os gestos da Mei e os objetos alterados. Procure resíduos coloridos, bordas serrilhadas, invasão da célula vizinha e saltos de escala. Use o [inventário das artes](MAPA-ARTES-2D.md) para localizar os arquivos e mapeamentos.

### Álbum, caderno e conquistas

- Pinte o acontecimento descrito no [catálogo](src/catalog.ts). Antes de aprovar, confira personagem, objeto, ação e anatomia, incluindo patas, orelhas, cauda e mãos humanas. Varie a hora, o enquadramento e a luz entre lembranças.
- Cada lembrança usa **880 × 504 px** em WebP, com uma imagem por identificador em [album/](src/assets/album/). A miniatura e a ampliação usam o mesmo arquivo. A [prancha de 21 pinturas](src/assets/album-watercolor.png) é a matriz de consulta e fica fora do pacote do jogo.
- No **Caderno de conquistas**, pinte duas imagens de 3:2 por meta. Mantenha um detalhe em comum entre o objeto guardado e a cena revelada, como as flores junto à manta em [O primeiro ronrom](src/assets/conquistas/first-purr.webp). Use o mesmo par no destaque da casa. As duas metas de exploração também têm cenas próprias.
- No **Álbum de lugares**, componha uma vinheta de 3:1 por moradia. Mostre as duas atrações na mesma imagem. Preserve a paisagem de fundo da partida em seu arquivo independente. Verifique os [pares e panoramas do caderno](MAPA-ARTES-2D.md).
- Mostre apenas o objeto fechado enquanto a cena estiver bloqueada. Verifique a revelação, a lupa, o título e o retorno do foco ao cartão. Evite qualquer faixa de uma cena vizinha.

### Brincadeiras, jogos e música

- Para **Brincar**, faça uma paisagem 2:1 de 1.774 × 887 px por ambiente. Concentrar os detalhes na parte alta e nas laterais ajuda a enxergar o brinquedo no piso. Confira o recorte vertical e o contador dentro do arco.
- Para **Jogos**, exporte uma imagem 3:2 por título, com pelo menos 1.074 × 716 px. Preserve a cor da aquarela no arquivo. Em Meow City, reserve o canto inferior direito para a prévia. Em Dots and Boxes, mostre a mesma partida sob dois pontos de vista.
- Para **Som da casa**, crie uma capa quadrada de 360 × 360 px por faixa. Centralize o assunto na faixa horizontal que aparece no seletor. Verifique a capa atual e a da loja, inclusive para mapas ainda bloqueados. O vídeo original continua disponível pelo controle da capa.

### Interface, 3D e movimento

- Use papel creme, tinta verde escura, cantos levemente irregulares e hierarquia editorial. Use **Georgia** nos títulos e momentos narrativos e **Karla** nos comandos e textos de apoio. Consulte os [valores de cor, letra, contraste e movimento](DIRECAO-ARTISTICA-TOKENS.md).
- Reserve a pintura detalhada para as ilustrações. CSS e SVG podem compor grão, manchas, molduras, símbolos e estados. Preserve as letras e os alvos de toque ao reduzir a tela.
- No 3D, preserve o volume e a perspectiva. Use o [material de aquarela](src/watercolorMaterial.ts) e o [pigmento](src/assets/pigmento.webp) para aproximar a luz e a textura das pinturas. Confira a transição entre poses pintadas, modelo em aproximação e alternativa sem WebGL.
- Use gestos curtos e naturais. O movimento ambiente deve deixar o gato e a ação fáceis de acompanhar. Respeite a preferência de movimento reduzido e mantenha os estados compreensíveis com a animação desligada.

## Antes de entregar

Aplique as verificações às peças afetadas. Se algo falhar, corrija a pintura, o recorte ou a integração no ponto de origem e repita a comparação.

- [ ] Comece pela [lista de artes ativas](MAPA-ARTES-2D.md) e percorra cada tela que usa a peça. Inclua estados bloqueados, itens em breve, diálogos, presentes, capas musicais, miniaturas e alternativas sem WebGL.
- [ ] Compare lado a lado com a referência desta página, em tamanho natural e na escala real do jogo. Identifique o assunto à primeira vista.
- [ ] Inspecione cada peça e cada quadro alterado. Verifique anatomia, transparência, margens, nitidez e ausência de vazamento entre células.
- [ ] Confira a tela com controles reais no computador e no celular. Como base, use 1.366 × 768 e 390 × 844. Para ampliações, inclua 568 × 320 na horizontal.
- [ ] Verifique os horários que afetam a tela, o contraste, o foco por teclado e o movimento reduzido. Em mapas, confira a loja, a partida e o zoom. Em coleções, confira estados bloqueados e revelados.
- [ ] Se a mudança atingir o jogo, execute `npm test` e `npm run build` na pasta `frontend`. Confira se a versão compilada carrega apenas os arquivos destinados ao jogo.
- [ ] Registre a referência comparada e as vistas verificadas. Atualize o inventário quando um arquivo ou recorte mudar e os [prompts](PROMPTS-AQUARELA.md) quando houver nova geração.

Uma mudança deliberada de direção deve atualizar este guia, as referências visuais e os documentos afetados na mesma revisão. Estudos antigos permanecem como histórico.
