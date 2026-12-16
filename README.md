# Casa de Bigodes

Jogo idle de navegador feito com React, TypeScript e Vite.

## Criar um mapa

Consulte o [padrão de criação de mapas](MAPAS.md) para planejar a planta, integrar a propriedade à loja e validar a circulação dos gatos.

## Rodar localmente

Na pasta do projeto, com Node.js 22.12 ou posterior e Go 1.25 ou posterior:

```sh
npm install
Copy-Item .env.example .env.local
npm run dev
```

Copie `backend/.env.example` para `backend/.env` e coloque a conexão PostgreSQL do Supabase em `DATABASE_URL`. Em outro terminal, inicie a API:

```powershell
npm run dev:api
```

O backend Go fica em `backend/`. Ele cuida das contas, sessões e saves; o Supabase é usado somente como PostgreSQL. Consulte [backend/README.md](backend/README.md) para configurar o login Google e produção.

Abra o endereço informado pelo Vite. A tela inicial pede login ou cadastro antes da adoção. Depois, escolha um perfil de temperamento, uma raça e pelagem visual entre seis modelos, dê um nome ao gato e adote-o; essa aparência fica salva na conta e não desbloqueia visitantes raros. Os demais gatos podem ser encontrados na porta conforme você prepara os ambientes e faz a casa crescer. Na casa, use **Casa toda**, **Sala**, **Cozinha**, **Quarto** e **Quintal** para explorar o mapa 3D. Clique nos gatos e nos objetos para abrir suas fichas. Para mover um móvel, mantenha o mouse ou o dedo sobre ele até entrar no modo de decoração e arraste para um lugar destacado. Também é possível abrir **Decorar**, selecionar um objeto no inventário e escolher um ponto destacado no mapa. O mapa tem controles de zoom e acompanha o relógio local: amanhece gradualmente entre 5h e 7h e anoitece entre 17h e 20h; o indicador mostra amanhecer, sol da manhã e da tarde, anoitecer, noite ou madrugada. O ciclo de progresso dura um minuto; depois dele, o gato pode descobrir uma cena para o álbum. Feche a aba por pelo menos um ciclo e reabra o mesmo endereço para ver o resumo da ausência.

Os gatos escolhem novos destinos a cada poucos segundos: passeiam pelos quatro ambientes, investigam móveis conforme sua curiosidade e, quando são sociáveis, se aproximam uns dos outros. Todos usam a mesma base de movimento com aceleração, frenagem, curvas suaves, colisões e desvio entre gatos; personalidade e velocidade vêm de atributos individuais. A interface respeita a preferência de movimento reduzido do dispositivo.

O catálogo tem 24 objetos. Os gatos podem cochilar na rede, atravessar o túnel, beber na fonte e brincar com objetos como o novelo e o circuito de bolinha. Para ver uma interação no mapa, abra a ficha de um objeto posicionado, escolha um gato e use **Convidar**.

Clique em um gato para ver seu traço, atributo e nível de afeto. Faça carinho ou apresente um objeto para ver a reação dele. Carinho rende mais afeto, enquanto acertar um favorito rende mais XP. A ficha revela um favorito no nível 2 de afeto, outro no nível 3 e uma cena especial no nível 4. O nível do atributo sobe com XP. Nos ciclos pares, cada gato que usa um móvel rende uma moeda, além do bônus da propriedade, quando houver.

Em **Jogos**, a primeira atividade é **Meow City**, uma aventura de gatos em canvas. Defenda a águia em duas fases, enfrente quatro tipos de ratos, quebre tijolos, colete seis tipos de power-up e melhore seu armamento. O gato se move e dispara com controles de teclado ou de toque. Efeitos arcade sintetizados acompanham disparos, impactos, explosões, power-ups e mudanças de fase; eles respeitam as configurações de som do jogo.

As cenas inéditas sobem o nível da casa, que amplia a capacidade de moradores e libera novos objetos. Os visitantes deixam bilhetes em verso no **Caderno de gatos**. Leia as pistas e experimente combinações entre os ambientes. Quando um visitante aparecer, abra a ficha dele e use **Adotar**.

`npm test` verifica a simulação com um relógio controlado. `npm run build` verifica os tipos e gera o site em `dist/`.

O modo visitante mantém o progresso no navegador. Ao entrar em uma conta, o jogo sincroniza o save com a API e pode ser continuado em outro dispositivo. O estado tem revisão para evitar sobrescrever silenciosamente um save atualizado em outro lugar.

A música ambiente toca nos modos **Tudo** e **Só música**. As faixas em vídeo de `public/bgm/` são carregadas uma por vez pelo navegador, seguem em sequência e voltam à primeira no fim da lista. No player, escolha uma faixa nos cartões visuais e use anterior, próxima ou play/pausa. O player mostra o vídeo da faixa atual sem duplicar o áudio. O build copia os arquivos para `dist/bgm/`. As músicas sem sufixo de mapa são gerais; uma faixa com ` - Nome do mapa` no arquivo é exclusiva daquela propriedade. A loja informa que comprar o mapa também libera essa faixa, que entra na sequência enquanto o jogador estiver nele.

Os gatos miam de vez em quando enquanto a casa está aberta e respondem com miados, trinados ou ronrons quando são adotados, recebem carinho ou brincam. Em **Som da casa**, escolha **Só gatos** ou ajuste o volume de **Gatos**; os sons são sintetizados no navegador e não precisam de arquivos extras.

## Arte

A [revisão da direção artística](REVISAO-ARTISTICA.md) descreve as escolhas de luz, cor e recorte. Consulte o [inventário das artes](MAPA-ARTES-2D.md) e o [registro das novas pinturas](PROMPTS-AQUARELA.md) para localizar os arquivos e seus usos.

Use *Child of Light* como referência de direção de arte para a interface e as ilustrações do jogo. Nas vinhetas, siga a linguagem visual do Caderno de conquistas: fantasia de livro ilustrado, aquarela translúcida, textura de papel, traços delicados e luz suave. Retrate as atrações e a paleta de cada mapa com composições originais.

As [vinhetas das propriedades](src/assets/property-vignettes.png) foram geradas a partir do [atlas do Caderno de conquistas](src/assets/achievement-vignettes.png) como referência visual. O pedido ao gerador foi uma folha de duas colunas por quatro linhas, sem margens ou texto, com as sete propriedades e um caminho de jardim com pegadas. Cada cena mostra as atrações do mapa em aquarela sobre papel, com luz suave e atmosfera de conto ilustrado.

O gerador de imagens integrado produziu [a sala](legado/sala.webp) e [a folha de sprites](legado/sprites.webp). Esses estudos foram substituídos pelos assets atuais. Prompts usados:

> Create a single polished landscape game environment illustration, stylized cozy indie cat interior, 3:2 aspect ratio. Frontal three-quarter view, looking slightly down, of an empty customizable vintage living room. It will be a full-width game board with six furniture slots overlaid separately. Large peaceful open warm honey oak plank floor occupies the BOTTOM 58% of the image, straight horizontal back wall/floor line around 42% from top. A large arched bay window is in the back wall left third and looks onto soft sage foliage and a blue spring sky, cream curtains, bright afternoon sunlight falling across the left floor. Muted sage green wainscoting, warm parchment walls, decorative small framed botanical print toward right, lush plants confined to extreme side edges. Clear playable floor from x=15% to x=85% and from y=45% to y=92%. No cats or play furniture, no rugs, no grid, no UI, no words, no borders. Beautiful crafted 2D painterly game art, soft gouache surface, fine wood grain and confident illustrative contours, spring interior atmosphere, crisp yet warm. Make the composition feel spacious and full-bleed.

> Single transparent PNG sprite atlas, exact 3 columns by 2 rows, wide landscape 3:2. Six individual isolated game objects, each centered in its cell, huge transparent gutters, objects entirely inside their own cells (padding 12% of cell size on every side), no baselines touching. Top left: one small ginger orange striped shorthair cat, full body with curled tail, seated, green eyes, facing slightly right. Top center: one cream Siamese cat, full body with dark cocoa face/ears/legs/tail, blue eyes, seated facing slightly left. Top right: one jute scratching post with stacked wooden circular platforms and olive cushions, single tall object. Bottom left: one plump rounded green sage tufted pet cushion with piped edges, 3/4 angle. Bottom center: one honey wicker cat cave, open arched entrance with dark interior and cream blanket. Bottom right: one small terracotta reddish cat teaser toy with a little wood base and arching wire with feathers. Cozy hand-painted gouache video game prop art, 3/4 angle, warm soft light, clear readable silhouettes, gentle grounding shadows kept close to each object. No backgrounds, no walls, no room, no text, no paws or decorative elements, no borders.

O gerador integrado usou a folha original como referência para [os quadros de caminhada e cochilo](legado/gatos-animados.webp):

> Create one new transparent 2D animation sprite sheet matching the two cat designs from the reference atlas. Exactly four equal columns and two equal rows, wide 2:1 canvas. The only subjects are the two illustrated cats, no objects. TOP ROW: orange striped shorthair Canela, green eyes. BOTTOM ROW: cream Siamese Nina with deep brown face mask, paws, tail and ears, blue eyes. In EACH row, left to right: (1) side-profile walk contact pose, far front paw forward; (2) passing walk pose, one bent front paw beneath shoulder; (3) opposite contact walk pose, near front paw far forward; (4) the same cat curled as a small oval, head tucked, eyes peacefully shut, asleep. Walking cats all face RIGHT, identical visible size and shape across the three frames, only legs and tail change subtly. Full bodies and tails, paws resting near 78% of each cell height, center each sprite in its cell and keep generous transparent gutters. Match the fine painted gouache texture, color and warm cozy game style of the reference. Completely transparent around each cat, no text, no grid, no floor, no cast shadows, no background, no furniture.

A antiga [folha de sprites do catálogo](legado/catalogo.webp) também foi feita com o gerador integrado. A folha original serviu de referência para a nova ilustração, que depois passou por um ajuste do fundo transparente.

> Create a polished addon transparent PNG object sprite atlas for the reference cozy hand-painted cat game. Exactly 5 equal columns × 2 equal rows, landscape 5:2, 10 independent centered objects in ten square cells with wide transparent gutters. Row 1 left to right: full body very fluffy gray Maine Coon seated, short-haired black Bombay cat seated with gold eyes, fluffy white and gray pointed Ragdoll cat seated blue eyes, calico Japanese Bobtail full body seated with clear orange and black patches, low terracotta cat treat bowl with a few brown treats. Row 2 left to right: low horizontal wooden three-step climbing stairs, a curved blue fabric cat play tunnel with circular entrance, a rectangular sage rug with geometric cream weave, a compact rounded yellow food puzzle with several holes, low wide terracotta rectangular planter with cat grass. 3/4 perspective consistent with visual reference, paws/feet and base about 85% down each cell. Rich detailed painterly gouache, warm daylight with modest baked grounding shadows only. No UI, no text, no border, no backdrop, no additional elements. All alpha transparent outside the sprites. No objects cross between cells.

> Clean up this exact 5 column by 2 row game sprite atlas for compositing into a room. Preserve the 10 objects, their order, the painted style and the 5:2 canvas. The four cats must stay recognizably gray fluffy Maine Coon, black Bombay, white-brown Ragdoll, and calico Japanese Bobtail. Main edit: remove the cloudy white translucent background from each sprite and remove cast shadows. Put every isolated object on 100 percent clean transparent alpha with crisp silhouettes and generous zero-alpha margins. No white haze, no white pixels outside the objects, no paper or texture under objects. Leave every object's full body inside the cell padding. Give each a pixel-clear independent silhouette so it can lay over a dark floor.
