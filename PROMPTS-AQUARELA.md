# Pinturas de Casa de Bigodes

## Para criar uma nova pintura

Comece pela [direção artística](DIRECAO-ARTISTICA.md). Abra [o vale](src/assets/vale.webp) para comparar o acabamento e uma peça vigente do mesmo tipo para entender o enquadramento. Para os gatos, use [os oito retratos](src/assets/retratos.webp) como referência de identidade. Em uma lembrança, confira a ação em [catalog.ts](src/catalog.ts) e abra uma [cena individual](src/assets/album/home.webp).

Substitua os campos entre chaves e descreva somente o que a pintura precisa mostrar. Se houver uma imagem de entrada, explique o que deve permanecer igual e o que precisa mudar.

```text
Crie uma ilustração original para Casa de Bigodes.
Mostre {personagem ou lugar} durante {ação e momento do dia}.
Preserve {identidade, pelagem, proporções ou motivo do lugar}.
O olhar deve encontrar primeiro {foco}, depois {detalhes secundários}.
Enquadre em {proporção e tamanho de destino}. Deixe {área} livre para {uso no jogo}.
Use aquarela translúcida sobre papel de grão visível, bordas de pigmento,
manchas irregulares, traços finos interrompidos e luz difusa de {origem}.
Dê profundidade com planos frios em azul acinzentado e sálvia.
Concentre o calor de {cor} em {foco}. Mantenha a leitura quando a arte for reduzida.
Evite laranja generalizado, contornos pretos grossos, brilho plástico, neon,
letras, marcas, molduras e controles incorporados à pintura.
```

| Peça | Complete o pedido com |
| --- | --- |
| Mapa | Uma única paisagem horizontal em 2:1, com pelo menos 1.774 × 887 px nativos. Pinte até as bordas. Concentre a vegetação e a arquitetura nas margens e considere a posição da barra de cômodos. |
| Retrato | Fundo transparente, silhueta inteira, orelhas e cauda dentro da célula, olhos e marcas da pelagem fiéis, patas na linha de apoio. Reserve espaço para os bigodes na célula de 672 × 672 px. |
| Lembrança | Um gesto claro em uma ilustração horizontal de 880 × 504 px. Preserve a anatomia de gatos e mãos. Varie a iluminação em relação às cenas próximas. |
| Objeto ou vinheta | Indique o material, a perspectiva e o contorno que identificam o objeto em miniatura. Para uma folha, informe ordem, linhas, colunas e margens entre silhuetas. |

Confira o arquivo gerado na escala original e dentro do jogo. O pedido de uma dimensão ao gerador não garante o tamanho do arquivo. Meça cada recorte antes da exportação e siga o [inventário técnico](MAPA-ARTES-2D.md). Para documentar uma nova pintura, anote a finalidade, as imagens de entrada, o pedido, os ajustes e o caminho do arquivo final.

## Registro de geração

O gerador de imagens integrado produziu as ilustrações abaixo. A conversão para WebP e JPEG foi local. Os textos de geração registram o processo da época. Para uma nova peça, use os arquivos vigentes indicados no início deste documento.

A rodada de alta resolução usou [o vale da casa](src/assets/vale.webp) como referência de acabamento. Para o elenco e as lembranças, a primeira referência foi a versão anterior da respectiva folha. A segunda foi o vale. Cada seção traz o texto comum e os trechos variáveis na ordem em que foram usados. A montagem das folhas e a conversão para WebP foram feitas com Sharp.

### Seis panoramas

Na terceira linha, substitua `{paisagem}` pela descrição de cada lugar.

```text
Use case: illustration-story
Asset: ONE fine-art game panorama, 2:1 wide landscape format, edge-to-edge, high resolution. An original watercolor companion piece to the attached painting. Use the reference as a precise standard for the delicacy of fine detail, atmospheric depth, grain, subtle palette and the arrangement of painted edges around a nearly empty center. Entirely replace its subject with this scene:
{paisagem}
Composition is essential. A separate isometric play area will cover most of the middle. Keep the central 70 percent luminous, soft and misty, sparse and very low contrast. Put the loveliest crisply resolved small details right along the top 15%, left, right, and bottom edges. Paint through every edge and every corner. Bring the image alive with the fine texture of real watercolor on cold press paper. Delicate lost-and-found sepia pencil and dip pen accents, translucent pooled color, beautifully drawn botanical details against air and light. Elegant pale muted pigments and a few warm focal touches, restrained saturation, gentle melancholy of a golden age illustrated fairy book. The result is an exquisitely legible original painting, not a blurry enlargement. No lettering, no UI, no frames or margins, no characters, no cats, no collage or multiple views, no 3D render, no repeated texture.
```

#### [refugio-na-arvore.webp](src/assets/paisagens/refugio-na-arvore.webp)

```text
REFUGE AMONG THE TREES. We are high up in a centuries-old oak forest. Slim knotted oak boughs reach from both top corners, framing a milky celadon sky. Small lobed oak leaves, suspended acorns, dew and a few hanging strands of pale lichen, all beautifully drawn. At the far left edge an immense sculpted tree trunk with a tiny old wooden bird house and a speck of honey light. Layers of distant silvery pine ridges in blue morning fog and swallows. At the lower corners the viewer sees mossy bark, fern leaves, small mushrooms, wood anemones and downy seeds on the air. Almost dreamlike sense of height. Forest air, airy lichen sage, accents of old gold. No houses or structures across the center.
```

#### [ilha-das-patinhas.webp](src/assets/paisagens/ilha-das-patinhas.webp)

```text
ISLAND OF PAWS. A windswept seaside garden on a small island. Creamy opal sky with finely painted pearl and blush clouds, two or three tiny gliding gulls above a high pale azure horizon, a very distant sail at upper left. Far headland off the right edge disappearing in atmospheric mist. On both outer edges graceful arching stalks of oat grass, sea pinks, bindweed and silver sea thistle. A limpid blue-green wash of peaceful ocean softly dissolves into ivory sand. Exquisite tiny shell spirals, an old bit of driftwood, tiny translucent foam and blue sea glass at the very bottom corners. Luminous, nearly weightless. No buildings, no lighthouse, no dominant objects in center.
```

#### [jardim-da-lua.webp](src/assets/paisagens/jardim-da-lua.webp)

```text
MOON GARDEN. A celestial garden lake just after sunset. Silvery blue and dusty periwinkle, moonlight suffused through the paper. One luminous circular warm ivory full moon, unobscured at x=68%, y=11%, diameter 7% of full image height, delicate lunar detail. Elegant gnarled boughs and tender pale blush cherry blossom clusters extend inward at the upper corners, pink petals drift in the air. Water reflects a silver path from the moon. The distance is quiet layers of soft blue-grey mountains and shadowy willow trees in mist along a lake. Lily pads, pale lotus blossoms, reeds and a few tiny golden fireflies frame the lower corners, near the viewer. The middle is luminous and almost empty. No harsh dark shadows, no buildings, no sun.
```

A segunda passagem reposicionou a lua e o reflexo para liberar a faixa dos cômodos. A entrada foi a primeira pintura do jardim.

```text
Use case: illustration-story
Edit one existing painting for a panoramic game background. Return one 2:1 landscape panorama, 1774 × 887. Essential change to composition: move the moon FAR TO THE RIGHT very close to the right edge and make it smaller. A SINGLE glowing round ivory moon, center EXACTLY 87 percent of the way from the left and 15 percent down from the top. Its diameter is 8% of image height. Place it BETWEEN the short upper RIGHT flowering branch and the rightmost distant willow tree. Make sure the complete small circle is visible and surrounded by open blue sky. Move the silvery glimmers of reflected moonlight directly underneath the new moon near the right shore. The previous moon and reflection must be completely gone, replaced with pale lavender blue sky and lake. With this single change retain this painting's exquisite quality, translucent blue and lavender twilight glowing on fine paper, delicate granulated watercolor atmosphere, drawn petals, cherry flowers, pink water lilies with beautiful tiny dew drops, glowing fireflies and gently shaded mountain layers. Keep the central area open, low-contrast and airy to allow for game objects later. Preserve the beautiful detailed flowering branches along the edges, with the far right one shaped around the new position of the moon. No text, border, UI, characters, structures, no extra moons, no sun.
```

#### [vila-dos-bigodes.webp](src/assets/paisagens/vila-dos-bigodes.webp)

```text
WHISKER VILLAGE. From high above a sunlit old stone village in the hills. In the upper right, a small cluster of distant layered roofs and a slender bell tower in rose-ochre haze, rising above a valley of cypresses and blue-sage hills. Two swallows high in a pale peach and pearly sky. A vine with beautifully articulated grape leaves curls in from the upper left over a hint of old stucco wall with a single small wrought-iron hanging lantern. Bottom corners show richly detailed but pale terracotta roof tiles viewed close up, a chimney and a few climbing blush roses, jasmine blossoms. Sunny and airy, amber glints in silver-blue shadows, golden morning memory. The center is an open cloud of soft mist, even paler than the surroundings. No streets or houses covering the center.
```

#### [estufa-das-orquideas.webp](src/assets/paisagens/estufa-das-orquideas.webp)

```text
THE ORCHID CONSERVATORY. Inside an immense, airy, old garden orangery made of slender patinated green arched iron ribs and clear handblown glass. The translucent curved roof lattice comes from the top edges and fades into luminous morning mist. Tiny ironwork tendrils, curling leafy vines, drops of dew and pale hanging roots at the corners. Graceful sprays of exquisitely rendered vanilla, white, pale blush and dusty pink moth orchids partially frame BOTH outer edges, with broad leaves and maidenhair ferns at the bottom corners. Distant echoes of delicate arched glass vanish into the pale green middle. Wisps of light and luminous jade shadow. The room has an ethereal scent of rain. Light and lyrical, diverse plants in silhouette, a single tiny moth in flight. No opaque walls or geometry across the center.
```

#### [chale-da-neve.webp](src/assets/paisagens/chale-da-neve.webp)

```text
CHALET IN THE SNOW. Frosted evergreen and larch boughs enter the upper corners, powdery snow resting in the needles, a pendant pine cone, translucent small icicles and tiny snowflakes. In the high distance pale lavender-blue peaks in mist, snow ridges touched by pale apricot winter light, wisps of chimney smoke and just TWO tiny remote cabin windows glowing amber within a distant blue spruce forest. Silvery blue shadows. Soft luminous snowbanks and a few exquisitely drawn winter rose hips, fading red berries and snowdrops, frost-dusted twigs occupying the lower two corners only. Gentle sheltered feeling, big quiet silvery ivory snow-mist wash in the middle. No large cabin in the middle or foreground.
```

### [Retratos dos oito moradores](src/assets/retratos.webp)

As duas folhas têm fundo transparente. As quatro células de cada uma formam uma linha do arquivo final.

```text
Use case: illustration-story
{elenco}
Composition: Total = FOUR individual full cats, no others. Each seated in the same pose as the reference, chest and face turned slightly toward the viewer and the right. Each sprite centered in its own invisible SQUARE cell. Keep a transparent margin at top, at bottom and to both sides of each cat: every cat occupies about 86% of its cell's HEIGHT. Both ears, all visible paws, whiskers and tail in frame with clear transparent space between cats. Paws aligned on an invisible baseline. Natural proportions and distinctive soulful eyes, delicate confident anatomy, elegant wispy whiskers.
Technique: Fine antique picture-book watercolors. Sophisticated detail, loose flowing transparent glazes of gently muted local color with cool blue-grey shadows, soft diffuse highlights on the fur, just a few deft interrupted sepia pencil marks, dry brush accents to fur edges, cream paper grain confined INSIDE the shape of each cat. Preserve distinct coat colors and the identity of all four characters. Charming, quiet expressions in these painted faces. Clear simple silhouette even at small size. No heavy black contour, no busy hatching, no faceted fur, no metallic 3D, no neon, no accessories, no text or dividers. Absolutely clean transparent alpha everywhere outside the cat silhouettes. No halos, no colored flecks, no vignette, no ground or shadows, no white stickers or outline.
```

#### Elenco da linha 1

```text
Asset: A square, perfectly transparent sprite sheet of ONLY FOUR seated adult cats in 2 COLUMNS × 2 ROWS. Repaint and enlarge JUST THE FIRST / TOP ROW of cats in image 1 into a square TWO BY TWO layout. Image 1 identifies the cats. Image 2 is reference for the exquisite delicate hand-painted watercolor pigment technique only. No scenery.
TOP LEFT: Canela, the golden ginger short-haired mackerel tabby, cream chin and tail tip, honey olive eyes, looking up with a gentle inquisitive tilt.
TOP RIGHT: Nina, the slender seal point Siamese, warm ivory fur, soft chocolate mask ears paws and tail, clear pale blue eyes, elegant and watchful.
BOTTOM LEFT: Bento, the silver gray tabby Maine Coon, tufted tall ears, warm ivory muzzle and fluffy chest, big plush tail curled around the paws and greenish golden eyes.
BOTTOM RIGHT: Eclipse, sleek solid midnight charcoal Bombay, generous clear amber eyes in very dark fur with understated indigo and brown reflected light, absolutely NO white patch.
```

#### Elenco da linha 2

```text
Asset: A square, perfectly transparent sprite sheet of ONLY FOUR seated adult cats in 2 COLUMNS × 2 ROWS. Repaint and enlarge JUST THE SECOND / BOTTOM ROW of cats in image 1 into a square TWO BY TWO layout. Image 1 identifies the cats. Image 2 is reference for the exquisite delicate hand-painted watercolor pigment technique only. No scenery.
TOP LEFT: Nuvem, the fluffy seal blue point Ragdoll, cloudy ivory coat, soft cool gray points on ears cheeks and paws, pale blue eyes and a soft grey plume tail curled in front.
TOP RIGHT: Pingo, the calico Japanese bobtail, clear white base, asymmetrical orange and black patches on ears head and body, green gold eyes, and a SHORT round pompom tail.
BOTTOM LEFT: Moka, the small golden Bengal with naturally asymmetric dark sepia rosettes, striped tail, cheek markings and green eyes, alert but serene.
BOTTOM RIGHT: Salem, a charcoal black tuxedo cat with white bib, white chin and muzzle with a thin inverted white blaze between the eyes, white front mittens, greenish gold eyes, gentle tilt of the head.
```

### [Álbum em aquarela](src/assets/album-watercolor.png)

Cada grupo vertical de três pinturas forma uma linha da prancha. Os [arquivos de jogo](src/assets/album/) usam os identificadores do catálogo. Para cada linha, use a primeira instrução no lugar de `{tarefa}` e as três descrições no lugar de `{cenas}`.

```text
Use case: illustration-story
{tarefa}
Output: ONE very tall portrait sheet aspect ratio 1:2. Exactly THREE equal-size LANDSCAPE paintings stacked top to bottom. Each is full bleed from left edge to right edge and occupies exactly ONE THIRD of the overall height, resulting in 3:2 horizontal panels. Hard clean cuts at 1/3 and 2/3. NO white gutters, dividers or frames, no extra panels, no lettering or symbols whatsoever. Center the focal point of each illustration in its own third, leave space around ears, paws and key details.
{cenas}
Style: New original art for an enchanting, very elegant illustrated book of feline memories. Luminous translucent fine watercolor with subtle wet blooms, soft and broken sepia pen contours, highlights lifted on cold press paper. Beautiful delicate hand-drawn details in the surroundings, lyrical airy silhouettes, softly expressive feline faces and accurate natural feline anatomy. Emphasize the cats with focused warm light surrounded by cool blue-grey, pearl, dusty sage, pale lavender and muted earth colors. Let the shadows breathe. Low saturation. Retain exquisite clarity at small scale. NO all-over orange or yellow cast, no harsh hatching or digital airbrush, no 3D plastic, no cartoon outlines, no captions.
```

#### Linha 1 · home · high · sun

```text
Task: Repaint ONLY the FIRST horizontal row of three story illustrations in image 1 as three gorgeous fully developed watercolors in a SINGLE VERTICAL COLUMN. The first image supplies feline identities and subjects ONLY. Image 2 supplies the luminous delicacy, granulated paper and subtle atmospheric color desired in the new paintings.
TOP: A new home. Show the ginger tabby Canela and pale seal point Siamese Nina sitting close together outside a warm open arched cottage door. A tiny porch lamp glows above them and climbing cream roses, blue hydrangeas, sage shutters and a glimpse of hills leave a soft cool haze. The curious cats are the focal point.
MIDDLE: High lookout. Ginger striped Canela sits upright, tail curled around her feet, on the plush circular platform at the top of a tall sisal scratching post with one small hanging wool ball. A graceful, slightly low angle, blue dust motes in window light. A few books and a fern on the left.
BOTTOM: Her own sunbeam. A cream Siamese with dark chocolate ears mask paws and curled tail, Nina sleeps peacefully on a deep green round cushion. From a tall cottage window a ribbon of pale gold light falls across her fur. Tiny blue flowers in a vase, smoky blue cool shadows, delicate lace curtain.
```

#### Linha 2 · hide · play · bond

```text
Task: Repaint ONLY the SECOND horizontal row of three story illustrations in image 1 as three gorgeous fully developed watercolors in a SINGLE VERTICAL COLUMN. The first image supplies feline identities and subjects ONLY. Image 2 supplies the luminous delicacy, granulated paper and subtle atmospheric color desired in the new paintings.
TOP: A wicker secret. Nina the cream Siamese with distinct dark brown mask and ears, big gentle blue eyes, peeking toward us from the dark arched opening of a beautifully woven wicker cat den. A small cream blanket, mottled sage shadows, pot of trailing heart-shaped ivy.
MIDDLE: The escaped feather. Canela the orange tabby and Nina the cream seal-point Siamese, seen in profile on a pale faded rug, reaching playfully for a single floating terracotta feather. Both felines clearly separated into two anatomically natural silhouettes. A lively diagonal composition, cool aquamarine wall, a distant sunlit gate.
BOTTOM: The first purr. Close-up of the unmistakable orange tabby Canela, head tipped back into an anatomically accurate adult hand coming from the right edge, gently stroking the top of her head. Happy closed eyes. Loose dusky rose quilt folds below, soft morning blue light from a nearby window, intimate and very quiet.
```

#### Linha 3 · climb · snack · tunnel

```text
Task: Repaint ONLY the THIRD horizontal row of three story illustrations in image 1 as three gorgeous fully developed watercolors in a SINGLE VERTICAL COLUMN. The first image supplies feline identities and subjects ONLY. Image 2 supplies the luminous delicacy, granulated paper and subtle atmospheric color desired in the new paintings.
TOP: Careful climb. Side view of Canela, ginger tabby, climbing up three wooden pet steps edged with cream pads toward the light at a high window. One paw raised on the next stair. Gentle perspective, pale duck-egg wall, hints of vines.
MIDDLE: A delicious smell. Bento the striking fluffy gray tabby Maine Coon, long ear tufts and a thick ruff, lowering his nose toward a small terracotta bowl of cat treats. Thin sepia whiskers, pale sage kitchen, blue porcelain and sunlight splashed across worn floor tiles.
BOTTOM: The hidden passage. Eclipse, one sleek adult solid black Bombay with large amber eyes, curiously stepping out of a cool muted moss-green fabric play tunnel. A blush ball of yarn nearby, a distant rocker fading into silvery blue shadow. Pale reflected light along his dark fur makes it read against the tunnel.
```

#### Linha 4 · puzzle · rug · grass

```text
Task: Repaint ONLY the FOURTH horizontal row of three story illustrations in image 1 as three gorgeous fully developed watercolors in a SINGLE VERTICAL COLUMN. The first image supplies feline identities and subjects ONLY. Image 2 supplies the luminous delicacy, granulated paper and subtle atmospheric color desired in the new paintings.
TOP: An investigating nose. The sleek solid midnight-black Bombay cat Eclipse with amber eyes concentrates on a little wooden puzzle, one paw sliding one of the small circular lids aside to reveal a hidden brown treat beneath. A tactile toy on the floor, pale morning blue background, fine white whiskers.
MIDDLE: A favorite place. Nuvem the very fluffy ivory Ragdoll with blue-gray ears and plume tail and luminous blue eyes is kneading a round woven rug with her two front paws, eyes half shut. Cool grey sage bands on the rug with a little faded gold. A cosy wood stove and old books in the distance.
BOTTOM: A miniature garden. Pingo, vivid patches of orange and black on a bright white short-haired calico Japanese bobtail with a VERY SHORT fluffy stump of tail, bends to inspect one blade of living grass growing from a decorated terracotta planter. A few dew drops, a misty garden beyond old diamond panes.
```

#### Linha 5 · chase · memory-canela · memory-nina

```text
Task: Repaint ONLY the FIFTH horizontal row of three story illustrations in image 1 as three gorgeous fully developed watercolors in a SINGLE VERTICAL COLUMN. The first image supplies feline identities and subjects ONLY. Image 2 supplies the luminous delicacy, granulated paper and subtle atmospheric color desired in the new paintings.
TOP: Just in time. Pingo the tricolor Japanese bobtail, white base with strong black and orange patches, tiny fluffy bobbed tail, leaps in profile to catch a suspended rust-colored feather. Four anatomically clear feline legs, two forepaws reaching toward the feather, the hind feet trailing. A wash of misty sage leaves and small climbing roses frames a distant open garden gate.
MIDDLE: Leap of trust. One small orange tabby Canela jumping into the lap of her seated adult caregiver at right. The caregiver wears a muted rose blouse and olive linen overalls. The cat stretches from the left, forepaws gently touching the caregiver, an intimate welcoming moment. Natural proportions, only a partial view of the caregiver. The focal point is the cat.
BOTTOM: Shared purr. Nina the cream seal point Siamese has fallen asleep with her chocolate colored brow nestled in an open, relaxed human palm. An anatomically correct single hand, other fingers out of view. A close tender crop on the sleeping face, folds of a dusty rose knit blanket, moon-blue shadows and a distant warm bedside lamp.
```

#### Linha 6 · memory-bento · memory-eclipse · memory-nuvem

```text
Task: Repaint ONLY the SIXTH horizontal row of three story illustrations in image 1 as three gorgeous fully developed watercolors in a SINGLE VERTICAL COLUMN. The first image supplies feline identities and subjects ONLY. Image 2 supplies the luminous delicacy, granulated paper and subtle atmospheric color desired in the new paintings.
TOP: Chosen company. Bento the silver gray tabby Maine Coon with tufted ears and great fluffy chest snuggles up to a seated adult caregiver at left, eyes closed. Show only part of a cream knitted sweater and lap in soft sage linen. Beside them an emptied terracotta bowl. Evening window light.
MIDDLE: A shy hello. Eclipse the sleek solid-black Bombay, round amber eyes, stretching out of a hiding place under the armchair to touch his nose to an adult fingertip coming in gently from the right. Very close profile, only the black cat and the hand. Subtle blue reflected light in black fur, creamy and pale blue background. A quiet emotional moment.
BOTTOM: Room for two. Nuvem, a fluffy ivory Ragdoll with soft gray points, a grey plume tail and blue eyes, looks up invitingly from one side of a round braided green and cream rug, leaning close to a human knee in teal-blue linen at the edge. There is still a comfortable empty space on the rug. A pale window and wildflowers dissolve gently into the background.
```

#### Linha 7 · memory-pingo · memory-moka · memory-salem

```text
Task: Repaint ONLY the SEVENTH AND LAST horizontal row of three story illustrations in image 1 as three gorgeous fully developed watercolors in a SINGLE VERTICAL COLUMN. The first image supplies feline identities and subjects ONLY. Image 2 supplies the luminous delicacy, granulated paper and subtle atmospheric color desired in the new paintings.
TOP: Play again. Pingo the tricolor Japanese bobtail with black and ginger patches on white and a very short fluffy bobtail looks up expectantly beside the caregiver’s pale wool slippers and olive trouser hems. A small terracotta feather lies just at their feet. There is space for a throw, tender anticipation, pearly mint morning light.
MIDDLE: The chase. Moka the small golden Bengal with beautifully natural sepia rosettes, intensely watching a pale moss-green wool ball roll out of the circular wooden track in the foreground. An alert crouch and an extended front paw, tail curved back. A very dynamic diagonal pose and low view in a silvery blue room with book spines and distant hydrangeas.
BOTTOM: A corner to share. Salem, the unmistakable short-haired black and white tuxedo cat with white bib, white muzzle, little white front mittens and charcoal back, sleeps curled into a deep dusty rose cushion up against a second pale cream cat. Two distinct calm sleeping faces touched nose to forehead. Warm lamplight and a twilight blue hill outside, a poetic and serene last page.
```

#### [Salto de confiança](src/assets/album/memory-canela.webp)

A imagem central da quinta linha recebeu uma segunda passagem para corrigir a silhueta das orelhas.

```text
Use case: illustration-story
One precision correction to this watercolor painting for the album. Reproduce it faithfully as a single full bleed 16:9 landscape illustration, same composition, scale, and delicate painted grain. The ginger tabby has an extra triangular orange shape immediately BEHIND its left ear. Remove the stray triangle completely, replacing it with the pale sage blue garden. A cat should have ONLY TWO ears in total, the two distinct well-drawn pointed ears on top of its head. Keep the gorgeous joyful expression looking upwards with closed eyes, both jumping front paws landing against the gardener's apron and two hind paws in the air. Keep the serene smiling woman, her hands gracefully stretched out to catch the cat, her dusty rose sweater, moss-green overalls, and the softly backlit cottage garden, boughs with delicate blossoms and translucent soft washes. Preserve the soft palette of the original, washed blue-green paper light and pale honey, very fine fur, whiskers, accurate anatomy and beautifully precise detail. No text, frame, graphics, extra ears, extra paws or extra fingers.
```

## Caderno de conquistas e Álbum de lugares

Os [21 WebPs do caderno](src/assets/conquistas/) foram criados com o gerador integrado. A folha de cada conquista usa [o começo do álbum](src/assets/album/home.webp) como referência de desenho e [o vale](src/assets/vale.webp) como referência de aquarela. A montagem de cada par preserva um motivo comum no objeto e na cena, com a cena na metade inferior. O recorte de cada metade elimina quatro pixels de margem vertical por lado para que a impressão vizinha fique fora da imagem. A exportação em WebP mantém 1.074 × 716 px por arte.

### Texto comum aos sete pares

Substitua `{objeto}` e `{cena}` pelos dois trechos de cada conquista, nesta ordem.

```text
Use case: illustration-story
Create an original premium TWO-PANEL watercolor diptych for the fairy book of Casa de Bigodes. Reference one gives the exact quality of the character drawing, warmth and anatomy. Reference two gives the subtle watercolor and atmospheric perspective. They are style references ONLY. Discard their composition.
Format: ONE portrait 3:4 vertical sheet consisting of EXACTLY TWO independent 3:2 horizontal paintings arranged vertically, full bleed. First painting occupies all the TOP HALF, second all the BOTTOM HALF. Hard seamless straight cut at exactly 50% height. No gutters, no border, no shared objects, each scene reaches all four edges of its half. Place each main subject fully centered in its own half with plenty of space (12 percent) above and below and clear air around its edges. No text, letters, titles, logos, labels, frames or UI.
TOP HALF, keepsake still life: {objeto}
BOTTOM HALF, revealed memory: {cena}
Art direction: an exquisite golden-age illustrated fairy tale. Paint in real-looking fine traditional watercolor. Keep a few very fine, broken sepia pen strokes and dry brush details in the focus, translucent layers, subtle cold press paper texture, gentle pigment pooling, petals and fabric fibres, luminous soft atmospheric washes at the edges. Fresh cool blue-grey and grey-green shadows and porcelain lights, restrained saturation. Glowing touches of warmth on the subject only. Original compositions of simple, readable silhouettes with soft detailed botanical surroundings. Understated and airy. Beautiful coherent anatomy. No broad orange cast, no yellow filter, no noise or speckled pixel artifacts, no cartoon, no digital plastic or 3D, no harsh lines or extreme contrast.
```

#### O primeiro ronrom

[Objeto guardado](src/assets/conquistas/first-purr-closed.webp) · [Conquista revelada](src/assets/conquistas/first-purr.webp)

```text
A small closed pearl linen drawstring pouch with a beautifully embroidered tiny russet cat paw, gathered lace hem, tied with a loose terracotta bow. In the foreground on an ivory chunky knit blanket by a celadon cottage window. A sprig of tiny blue forget-me-nots and two flying specks of dust, misty dawn blue valley beyond. Large, comforting, tactile and easy to read.
The FIRST PURR. Enchanting intimate close view of Canela, the golden ginger tabby from reference one, eyes gently closed, muzzle lifted into a caress, smiling contented expression with exquisite white whiskers, pink nose, both ears and front paws visible. A single gentle human hand from the right with a soft knit sweater cuff lightly caressing behind the cat’s ear. Ginger tail curved around body. Same pale cozy knitted blanket and blue flowers, slanting pearly morning light and sage curtains behind.
```

#### Pequenas histórias, casa inteira

[Objeto guardado](src/assets/conquistas/album-closed.webp) · [Conquista revelada](src/assets/conquistas/album.webp)

```text
One beautiful closed, slightly worn, sage teal clothbound photo album on a pale wooden table, embossed botanical tooling and a tiny antique brass cat charm hanging from a salmon silk ribbon that ties it shut. Visible layered pages, dried white sweet alyssum sprig tucked inside. Three quarter view slightly overhead, pale hydrangeas and the windowsill beyond in soft focus. Cool pearly afternoon.
The family album now OPEN on the table seen from above at a slight angle, like a precious picture book. The two beautifully painted pages show LARGE frameless delicate watercolor pictures, one portrait of Canela the ginger cat on the left page and one portrait of Nina the seal point blue-eyed Siamese on the right. Both curled up and smiling with their faces turned inwards towards each other. A soft salmon ribbon bookmark unfurls, small dried sprig and brass cat charm rest at the edge. A wash of sunlight and pale leaf shadows. Absolutely no writing or letters.
```

#### Laços que florescem

[Objeto guardado](src/assets/conquistas/bonds-closed.webp) · [Conquista revelada](src/assets/conquistas/bonds.webp)

```text
A pair of large matching CLOSED ornate antique heart-shaped lockets nestled into one another, one pale dusty blue enamel, one faded rose, inlaid with fine ivory forget-me-not flowers. Delicate antique gold trim. Two fine chains and a loose ribbon on pale ivory linen lace on a window seat. A little trail of white jasmine buds. Quiet blue light and tender antique atmosphere. Make the two hearts large and instantly legible.
Two friends. Intimate portrait of exactly two whole sweet natural cats on a blue-grey velvet cushion pressed cheek to cheek. Canela the short ginger tabby from reference one gently rubs her face under the cheek of Bento, a fluffy silver-grey longhaired tabby with creamy ruff. Eyes closed, relaxed front paws together, two distinct faces. A living garland of small white jasmine flowers around the window, buds now opening, float a few white petals into silvery afternoon light. Tender and quietly luminous.
```

#### Porta sempre aberta

[Objeto guardado](src/assets/conquistas/visitors-closed.webp) · [Conquista revelada](src/assets/conquistas/visitors.webp)

```text
A large single sealed ivory envelope on a blue-green cottage doorstep wrapped in fine twine, a sprig of forget-me-nots and a dusty red sealing wax seal impressed with a tiny paw shape, absolutely no lettering. The tip of a single dark and white cat paw just emerges from the right edge of the picture touching the envelope. Spring garden in cool morning mist, soft violet-blue flowers. The envelope is the clear protagonist.
Welcome home. A single beautiful black and white tuxedo cat Salem with white muzzle, white bib and white front mittens, stepping INTO the open sage cottage door looking at the viewer, carrying a small folded ivory envelope with a red wax seal gently in his mouth. Tail raised in greeting. Viewer inside the house looking OUT. Through the open doorway a cottage garden path winds between hydrangeas, an open garden gate and pale sunlit blue hills beyond. Ferns and mauve flowers.
```

#### Talentos em harmonia

[Objeto guardado](src/assets/conquistas/talents-closed.webp) · [Conquista revelada](src/assets/conquistas/talents.webp)

```text
A closed antique walnut music box on an indigo velvet cloth, scalloped feet, brass clasp, a delicate winding key at its side, large prominent gentle crescent moon in marquetry and inlaid botanical scrollwork on its lid. Atmospheric pale blue twilight, a few sparkling fireflies and a little cluster of pale yellow primroses beside it. Very clear distinct silhouette.
Four talents. Exactly FOUR seated cats together from the front on a grassy knoll, looking up in wonder at a little swirling trail of golden fireflies in the deep blue lavender evening under one pale ivory moon. From left to right a ginger tabby, a smaller cream Siamese with chocolate ears and mask, a fluffy large silver tabby with mane, and a sleek charcoal black cat with expressive amber eyes. All four distinct heads silhouetted clearly against a pale glowing sky. A few white wildflowers, blossom branch, diffused reflections on a lake behind. Enchanting legible and poetic.
```

#### Primeiros passeios

[Objeto guardado](src/assets/conquistas/home-explorer-closed.webp) · [Conquista revelada](src/assets/conquistas/home-explorer.webp)

```text
A closed lidded woven wicker picnic basket in the grass by a sunlit cottage garden path. Arched handle and one loose blue-grey gingham bow tied around it, wild daisies and a little blue butterfly. In the distance, roses, the sage shutters and wistaria of the cottage. Large central basket painted with very fine actual woven detail, an inviting morning, soft ferns in front.
A first garden walk. A little tricolor Japanese bobtail calico cat Pingo with a short pompom tail, white bib, black and orange patches balances on a stone in a flower bed full of blue hydrangeas and leans down in playful curiosity to touch a ripple in a shimmering lily pond with ONE front paw. Its reflection is fragmented in ripples in the lower foreground. A little damselfly. In the distance a softly luminous cottage with sage shutters. Perfectly legible, low viewpoint, one beautiful natural cat.
```

#### Patinhas pelo mapa

[Objeto guardado](src/assets/conquistas/map-explorer-closed.webp) · [Conquista revelada](src/assets/conquistas/map-explorer.webp)

```text
A rolled closed antique parchment map bound with a dusty blue linen ribbon and a warm terracotta wax seal. In front, an open brass pocket compass with an elegant star-shaped needle and NO lettering, resting on a rough stone parapet with a sprig of lavender. Layers of distant silvery blue-grey mountains behind. An invitation to explore.
A new adventure. Seen from behind sitting together at the edge of a flowery lookout, Canela the orange tabby and Nina the small ivory Siamese with brown ears and tail gaze over an extraordinary luminous valley, a winding silver river flowing past a tiny village with red roofed towers to the sea and snow-capped mountains. Their two tails curl gently to either side. The cats are large clear and separated foreground silhouettes, their ears turned toward the horizon, among daisies and fern fronds. A few distant swallows, pale apricot sunrise and blue hills dissolving in mist.
```

### Vinhetas das sete propriedades

A referência de acabamento é [vale.webp](src/assets/vale.webp). Cada panorama reúne as duas atrações da propriedade em 3:1. Os WebPs individuais estão em [lugares/](src/assets/conquistas/lugares/). Os três primeiros têm 1.230 × 410 px e os quatro seguintes têm 1.512 × 504 px.

#### Casa de Bigodes · Refúgio na Árvore · Ilha das Patinhas

```text
Use case: illustration-story
A single SQUARE 1:1 sheet made of exactly THREE equal-sized HORIZONTAL WATERCOLOUR LANDSCAPES arranged one above the other, in ONE vertical column. Each panorama is a different complete expansive vista, very wide 3:1 aspect ratio. Each strip reaches both lateral edges, full bleed to the edges of the sheet with no gaps, hard straight cuts at one third and two thirds of the height. NO dividers, margins or white gutters, no text anywhere.
The reference image supplies the exquisite watercolor technique, subdued palette and brushwork ONLY. Compose new scenes with memorable silhouettes and strong environmental storytelling. They will illustrate a journey through an original fairy tale valley. These paintings, unlike the reference, are full of focused detail across the entire space and depict specific landmarks in each panorama. Make each scene readable at miniature size, with the main objects and motifs in the middle two thirds of the panel height. Keep the tops of the buildings and the foreground motifs well within each strip.
TOP PANORAMA: An intimate sunlit flower garden outside a cream hillside cottage. Left: the cottage with soft sage shutters, a wooden bench under a wisteria pergola. Middle: a sumptuous stone FLOWERBED of pastel hydrangeas, pale pink roses, daisies and blue delphiniums spills over the stones. Right: a glistening POND with water lilies, a few stepping stones and the valley beyond. A warm late morning.
MIDDLE PANORAMA: In the high forest. At left a delicate old wooden tree house with a glowing window, steep shingled roof, and a little wooden staircase built around an enormous mossy oak. A prominent group of russet red capped MUSHROOMS growing among the ferns in the immediate foreground. Right: a beautiful gossamer white WATERFALL cascading down successive mossy ledges into a pale celadon pool. Emerald shade and luminous mist.
BOTTOM PANORAMA: A secluded rocky ocean cove with a soft pink dawn sky, opalescent water. LARGE beautiful spiral and scallop SHELLS on a beach framed by graceful pale grasses and flowers at the left foreground, very clear shallow turquoise TIDAL POOL with a small starfish surrounded by low rocks in the center. To the right, a tiny ivory lighthouse with red stripe up on a promontory, two distant gulls over misty islands.
Luminous traditional watercolor on gently textured paper with a few delicate sepia pen strokes, luminous pearly highlights, understated color, soft greyed shadows, a romantic old storybook, breathtakingly fine botanical details and light touch. The distance melts into blue misty layers. Cool blue, sage, faded lavender, rose and chalk, with small warm accents. No digital glossy effects or plastic. No 3D. No excessive gold or orange wash, no pixelation or stippling, no harsh lines, no humans or cats, no interface or writing.
```

#### Jardim da Lua · Vila dos Bigodes

```text
Use case: illustration-story
A single landscape 3:2 sheet made of exactly TWO equal-sized HORIZONTAL WATERCOLOUR LANDSCAPES arranged one above the other, in ONE vertical column. Each panorama is a different complete expansive vista, very wide 3:1 aspect ratio. Each strip reaches both lateral edges, full bleed to the edges of the sheet with no gaps, hard straight cuts exactly at half height. NO dividers, margins or white gutters, no text anywhere.
The reference image supplies the exquisite watercolor technique, subdued palette and brushwork ONLY. Compose new scenes with memorable silhouettes and strong environmental storytelling. They will illustrate a journey through an original fairy tale valley. These paintings, unlike the reference, are full of focused detail across the entire space and depict specific landmarks in each panorama. Make each scene readable at miniature size, with the main objects and motifs in the middle two thirds of the panel height. Keep the tops of the buildings and the foreground motifs well within each strip.
TOP PANORAMA: Enchanted moonlight over a very peaceful Japanese garden. Flowering CHERRY TREE covered in delicate pale pink blossoms in the foreground on the left, a small vermilion arched wooden footbridge in the middle, and a deep blue reflecting KOI POND with clearly visible orange and ivory koi fish swimming in the foreground. A round full moon on the right, two warm lights in stone lanterns. Luminous dusty lavender blue twilight.
BOTTOM PANORAMA: A dreamy tranquil hill town square. At left a BREAD STALL with a faded salmon and cream striped awning, baskets of fresh round loaves and baguettes, little potted lavender. On the right a beautiful tiered stone FOUNTAIN with falling water catching the sun. A sunlit cobbled alley vanishing between them. Terra cotta rooftops, pale blue shutters, swallows, pale olive leaves. Dusty afternoon colors, no lettering.
Luminous traditional watercolor on gently textured paper with a few delicate sepia pen strokes, luminous pearly highlights, understated color, soft greyed shadows, a romantic old storybook, breathtakingly fine botanical details and light touch. The distance melts into blue misty layers. Cool blue, sage, faded lavender, rose and chalk, with small warm accents. No digital glossy effects or plastic. No 3D. No excessive gold or orange wash, no pixelation or stippling, no harsh lines, no humans or cats, no interface or writing.
```

#### Estufa das Orquídeas · Chalé da Neve

```text
Use case: illustration-story
A single landscape 3:2 sheet made of exactly TWO equal-sized HORIZONTAL WATERCOLOUR LANDSCAPES arranged one above the other, in ONE vertical column. Each panorama is a different complete expansive vista, very wide 3:1 aspect ratio. Each strip reaches both lateral edges, full bleed to the edges of the sheet with no gaps, hard straight cuts exactly at half height. NO dividers, margins or white gutters, no text anywhere.
The reference image supplies the exquisite watercolor technique, subdued palette and brushwork ONLY. Compose new scenes with memorable silhouettes and strong environmental storytelling. They will illustrate a journey through an original fairy tale valley. These paintings, unlike the reference, are full of focused detail across the entire space and depict specific landmarks in each panorama. Make each scene readable at miniature size, with the main objects and motifs in the middle two thirds of the panel height. Keep the tops of the buildings and the foreground motifs well within each strip.
TOP PANORAMA: An elegant botanical glasshouse with a pale sage painted iron structure, graceful thin arches against the soft light. One outstanding arching branch of luminous pale blush and white ORCHIDS in the foreground left, a shallow long silvery REFLECTING POOL in the center with gold glints, terracotta pots, ferns and a wooden bench at right. Reflections of tall window arches in the water. Delicate misty green atmosphere.
BOTTOM PANORAMA: In a snowy alpine forest after fresh snow, a dark timber chalet on the left with snowy pitched roof and golden amber window lights and a thin trail of chimney smoke. A beautiful prominent bent twig laden with clusters of WINTER BERRIES in the left and central foreground, a turquoise HOT SPRING on the right with slender curls of rising mist above dark rocks. Layered snowy pines and distant mountains in pale violet twilight.
Luminous traditional watercolor on gently textured paper with a few delicate sepia pen strokes, luminous pearly highlights, understated color, soft greyed shadows, a romantic old storybook, breathtakingly fine botanical details and light touch. The distance melts into blue misty layers. Cool blue, sage, faded lavender, rose and chalk, with small warm accents. No digital glossy effects or plastic. No 3D. No excessive gold or orange wash, no pixelation or stippling, no harsh lines, no humans or cats, no interface or writing.
```

## Primeira rodada de pinturas

Os estudos de retratos e de paisagens em uma só folha foram substituídos. Para essas duas categorias, use os exemplos em alta resolução acima.

### [jardim.webp](src/assets/jardim.webp)

```text
Use case: illustration-story
Asset type: one TRANSPARENT watercolor botanical sprite atlas for an original game. Landscape image 3:2 aspect ratio. Exactly SIX small, complete isolated illustrations in a regular 3 columns by 2 rows grid, equal SQUARE cells. One object centered in each invisible square with very generous transparent padding around each object. Entire silhouettes including every tip must fit inside their respective cells. No overlaps or common baseline. No ground shadows. Front elevation with a hint of view from above. Airy silhouettes with irregular negative spaces.
Top row, left to right: (1) a single mature airy twisted deciduous orchard tree with sage green foliage, delicate cream blossoms, visible branching sepia trunk, (2) one Japanese flowering cherry tree with gnarled trunk and dusty pink blossoms, (3) one gently leaning palm tree with large flowing blue green fronds.
Bottom row, left to right: (4) one fir tree with snow-laden branches, (5) one low spreading rounded cluster of blue-green leaves, ferns, grasses and wild daisies with a few pale peach flowers, (6) one horizontal garland of trailing ivy and little cream pink roses cascading down from a pergola beam, just the foliage with no beam, no support.
Real golden age storybook watercolor on softly grained paper INSIDE silhouettes only, authentic irregular transparent washes, cool shadow bleeds, visible brush texture and delicate lost and found fine pen lines; enchanting and lyrical, gentle and painterly, muted teal, grey sage, ochre, faded blush. No 3D, no cartoon geometry, no heavy stroke, no white edge, no matte, no extra marks, no text, no border, no outside background, true transparent PNG.
```

<details>
<summary>Estudos substituídos de retratos e mapas</summary>

### Estudo anterior dos retratos

```text
Use case: style-transfer
Asset type: transparent sprite sheet for the eight cat characters of Casa de Bigodes.
Image 1 is the edit target. Repaint these exact same eight seated cats, with their precise coats, eye colors and individual personalities, in a lyrical golden age fairy tale book illustration technique. Keep each cat entirely in its original square cell in this wide 2:1, 4-column, 2-row grid. ONLY change the painting style and the padding. Give every kitten breathing space above their ears, below their paws and between cats. All eight cats fully visible, same size, centered in their own equal square cell. Same seated poses, looking up in curiosity. First row: marmalade orange tabby with honey green eyes, blue-eyed seal point Siamese, fluffy gray tabby Maine Coon with greenish gold eyes, solid charcoal black cat with amber eyes. Second row: fluffy blue-eyed cream ragdoll with gray points, white orange black calico with short bobtail, golden spotted Bengal, black tuxedo with white bib and mittens.
More poetic hand painted genuine loose watercolor, flowing transparent brushstrokes and subtle blue-grey pooling in shadows, light granulation of pigment, warm glowing highlights left unpainted on fur. Delicate interrupted sepia pencil contours and wispy natural whiskers, soft simplified fur masses, soulful bright expressive eyes, natural feline proportions. Elegant and endearing. Restrained color, cream, raw sienna, muted burnt orange, charcoal ink and soft periwinkle. No digital glossy rendering, no cartoon outlines, no ground or shadow, no splatters, no halo, no glow, no backgrounds, no props, no text. Clean transparency, no stray color, no fringing whatsoever.
```

### [Primeiro estudo dos seis mapas](src/assets/lugares.webp)

```text
Use case: illustration-story
Asset type: one ORIGINAL watercolor landscape atlas with EXACTLY six full-bleed wide rectangular backgrounds in 2 columns and 3 rows of equal size. 4:3 overall landscape image. Hard cuts precisely at the center vertically and thirds horizontally. No margins, no gutters, no frames. Panoramic illustrations of secluded places from the same tender, wistful picture book.
Each illustration will be seen BEHIND a separate game map that fills most of the middle. Compose for the top strip and both outer edges of EVERY panel, details at outer sides, leave center empty light mist, paint to all four edges. Gentle luminous atmospheric depth, ornate fine botanical details at outer edges. From left to right:
Top row left: a high view among mighty twisting oak trees with slender branches, floating downy seedheads and distant sage green wooded slopes. Top row right: soft azure ocean with a tiny distant lighthouse at upper right, peach clouds, sands, sea grass and pale seashells in corners.
Middle row left: a tranquil blue twilight lotus lake, small glowing moon high right, arching cherry blossom boughs in upper corners, pale reflected moonlight in the water. Middle row right: terracotta tiled roofs and chimneys of a hillside village in the distance, old rose and ochre plaster, swallows, leafy vines and antique lanterns.
Bottom row left: misty pale aqua greenhouse garden, delicate iron arches overhead with lush leaves and little pink orchids framing the edges. Bottom row right: snowy fir branches and red berries at the edges, powder snow and mist hugging distant blue mountains under creamy sky.
Traditional golden age fairy tale watercolor on cold press paper with lost and found sepia pen contours, wet-on-wet translucent washes, feathery layered brush marks, deliberate hand-painted detail and unmistakable watercolor granulation. Muted blue-greys, dusty sage, pale celadon, occasional accents of marigold light. Soft low saturation. No important foreground subjects, no people, no cats, no type or UI, no collage borders, no 3d, no neon.
```

</details>

### [pigmento.webp](src/assets/pigmento.webp)

```text
Use case: stylized-concept
Asset type: 1:1 square, full-bleed SEAMLESS flat material texture for a game shader.
Macro scan of a single monochrome mid-gray watercolor wash on very visibly toothy French cold pressed watercolor paper. The entire texture is covered with wet overlapping watercolor brushwork, indistinct soft amorphous cloudy blooms of pigment, many overlapping irregular wet-on-wet bleeds, a few ragged tide lines where pigment pools, dry brush tooth, hair-fine paper fibers and fine salt granulation. Hand made organic texture. Medium-small scale marks. Perfectly even neutral lighting. Moderate contrast centered on middle-gray WITHOUT solid blacks or whites. Full bleed repeatable tile without obvious seams, border or vignette. Absolutely grayscale. Nothing representational, no objects, text, symbols, lines or shadows.
```

### [patio.webp](src/assets/patio.webp)

```text
Use case: illustration-story
Asset type: a single transparent 3 by 2 sprite atlas for a top-down cat and mouse garden board game. Exactly 6 distinct illustrations on a transparent sheet with 3 equal columns and 2 rows. Full image landscape ratio 3:2. Each cell square. Generous clear transparent space around each object. Each illustration centered and fully visible in its own precise cell, same size. NO labels, no frames, no background, no color field, no text, no ground, no shadow. Characters are small playing pieces, full bodies with heads towards the top, seen from a slightly elevated angle, looking up at the viewer, compact bold recognizable silhouettes with short legs and curled tails.
Row 1 left to right: (1) bright warm ginger striped kitten with golden eyes, cream muzzle and a small red neckerchief, triangular ears and curled tail; (2) warm grey field mouse with large round pink ears; (3) tan little brown field mouse with round ears and mustard scarf.
Row 2 left to right: (4) cool blue slate field mouse with round ears and light cream muzzle; (5) a plump grey mouse with a small moss green knitted cap and visible round ears; (6) an antique heraldic golden eagle statuette with raised wings on a little square slate plinth, front view.
Style: charming old fairy tale book pen and watercolor miniature illustrations on grained paper inside clean silhouettes. Soft delicate linework in dark sepia, visible loose washes, gentle highlights. Simplify details to read clearly on a dark teal game board at tiny icon size. No 3D or plastic finishes. No extra objects.
```

### Estudo anterior dos objetos do caderno · [guardados.webp](src/assets/guardados.webp)

```text
Use case: illustration-story
Asset type: one ORIGINAL atlas of six hand-painted storybook still life miniatures for six unrevealed achievements in a cozy cat game. One single landscape image with a 3:2 aspect ratio. EXACTLY 2 equal columns and 3 equal rows, no gaps, all 6 panels wide landscape oriented. Perfect straight cuts at 50% horizontally and 33.33%, 66.66% vertically. No gutters, no borders, no framing lines. Scenes share subtle misty, silvery blue and light sage with creamy morning light and tiny warm accents.
Every little scene centers on a CLOSED, mysterious keepsake held shut with a ribbon or a wax seal or clasp. Keep the entire subject in the middle 65% of its frame, space on all sides. Each composition seen in close-up. No letters or type, no logos, no people or cats. Subdued magical fairy-tale lighting.
Row 1 left: a tiny cream drawstring pouch embroidered with a cat paw tied with a faded terracotta ribbon on a knitted ivory blanket by a window. Row 1 right: a thick closed sage linen photo album tied with a golden cord, dried little flowers sticking out of the pages, on a window seat.
Row 2 left: two tiny blue and rose heart shaped lockets clasped shut, entwined with soft woven thread, on old lace. Row 2 right: a small wooden music box with a delicate golden clasp and tiny carved leaves, surrounded by dried flowers.
Row 3 left: a small closed wicker picnic basket with a gingham ribbon among blue forget me nots at the edge of a garden path. Row 3 right: a hand-rolled parchment scroll tied shut with a silk ribbon and a seal, and a little bronze compass, on a windowsill overlooking misty hills.
Paint everything by hand in the delicate and lyrical golden age fairy tale watercolor book tradition on lightly textured French cold press paper, subtle lost and found sepia contours, wet-on-wet washes, lifted highlights and pools of pigment, visible fine granulation. A feeling of stillness and anticipation. No harsh contrast, neon, vector gradients, glossy surfaces or 3d.
```

## Prompts em versão resumida

Para as quatro pinturas abaixo, o registro preserva o conteúdo visual do pedido em português. A redação literal original não está disponível neste registro.

### [vale.webp](src/assets/vale.webp)

Paisagem ampla em aquarela de conto de fadas, com proporção 2 × 1. Um vale de colinas e árvores em névoa azul e verde-sálvia, uma aldeia distante, flores delicadas e galhos de pereira entrando pelos cantos superiores. Margens botânicas minuciosas, centro luminoso com espaço livre para sobrepor o mapa. Papel de grão visível, pigmentos diluídos e contornos interrompidos em sépia. Sem personagens, letras ou interface.

### Biblioteca e sala de espera

Use como referências [Uma casa, um começo](src/assets/album/home.webp) para a anatomia e [o vale](src/assets/vale.webp) para o pigmento e a atmosfera. Geramos três pranchas de 1.086 × 1.448 px. Cada uma traz duas pinturas independentes de 3:2, uma acima da outra. Conferimos o limite central e retiramos 6 px de cada lateral e 4 px do alto e da base de cada pintura. A exportação resultou em seis [WebP de 1.074 × 716 px](src/assets/jogos/), com qualidade 91.

> Pinte duas cenas horizontais de conto de fadas em uma folha vertical de 3:4. Faça uma troca limpa de cena no meio, sem margens nem elementos compartilhados. Mantenha as figuras inteiras dentro de cada metade. Trabalhe com traços finos de sépia, veladuras frias, papel de grão discreto e acentos de calor nos focos. As silhuetas precisam continuar claras em miniatura. Deixe texto, molduras e controles para a interface.

| Prancha | Metade superior | Metade inferior |
| --- | --- | --- |
| Sol | [Meow City](src/assets/jogos/meow-city.webp). Canela de lenço terracota num carrinho de latão à esquerda, águia dourada sobre o muro, arcos ao fundo e canto inferior direito livre. | [Horta Secreta](src/assets/jogos/horta-secreta.webp). Gata de pelo claro avança entre canteiros atrás de uma borboleta. Lampião, vagens, rabanetes e estufa enevoada. |
| Lua | [Salto no Telhado](src/assets/jogos/salto-no-telhado.webp). Um gato escuro no meio do salto entre telhados, de perfil no céu de lavanda e rosa pálido. | [Pescaria Lunar](src/assets/jogos/pescaria-lunar.webp). Gato rajado de costas sobre o píer, vara de bambu, boia, lanterna, salgueiro e luar sobre a água. |
| Partida | [Pontos](src/assets/jogos/pontos.webp). Vista de cima de um papel com quatro fileiras de quatro pontos, linhas a lápis, quadrados azuis e terracota, patas de dois gatos e flores azuis. | [Sala de espera](src/assets/jogos/sala-de-espera.webp). Revele os mesmos parceiros de jogo, um ruivo e outro cinzento. A janela ilumina a mesa e as flores. |

### Ambientes de Brincar

Use [o vale](src/assets/vale.webp) e [a primeira lembrança](src/assets/album/home.webp) como entradas para a qualidade da pintura. Gere uma imagem independente por linha da tabela, em 2:1. Cada [panorama](src/assets/brincar/) conserva os 1.774 × 887 px originais, em WebP com qualidade 90.

> Pinte um cenário amplo na altura dos olhos do gato, sem personagens, objetos de brincadeira ou palavras. Reserve a parte baixa para um piso contínuo e claro, com variações leves de luz e sombra. Concentre plantas, objetos e arquitetura nas bordas e na parte alta. Faça as formas distantes se perderem no azul acinzentado. Use transparências sobre papel frio e pincel seco só nos detalhes. Preserve o centro legível no recorte de celular.

| Cenário | Motivo e luz |
| --- | --- |
| [Sala](src/assets/brincar/sala.webp) | Janela à esquerda, cortina ao vento e lareira de pedra à direita. Luz de primavera no carvalho claro. |
| [Cozinha](src/assets/brincar/cozinha.webp) | Armários sálvia, pia de porcelana sob a janela, pratos azuis, chaleira de cobre e ervas. Piso de pedra ao meio-dia. |
| [Quarto](src/assets/brincar/quarto.webp) | Colcha de retalhos e abajur em lados opostos da janela. Lua cheia entre cortinas, reflexos em lavanda na madeira. |
| [Quintal](src/assets/brincar/quintal.webp) | Mureta, portão à direita sob arco de rosas, macieira à esquerda e trilha que desaparece no vale. Gramado ao entardecer. |

Para [a pena](src/assets/brincar/pena.webp), use a primeira lembrança como referência de pincelada. O original transparente de 1.024 × 1.536 px foi reduzido para 192 × 288 px, em WebP com qualidade 94 e alfa preservado.

> Isole o brinquedo inteiro sobre transparência. Duas penas suaves, uma terracota alta inclinada para a direita, outra ocre listrada à esquerda. Prenda as hastes com um laço de seda dourada e um cabo curto. Preserve a borda em sépia e as fibras. Deixe uma margem transparente estreita e retire cenário, mão, sombra e moldura.

### Capas de Som da casa

Use [a primeira lembrança](src/assets/album/home.webp) e [o vale](src/assets/vale.webp) para o pigmento e a anatomia. As [dez capas individuais](src/assets/musica/) saíram de duas pranchas. Retiramos 4 px por borda de cada célula, conferimos as divisões e reduzimos cada capa para 360 × 360 px, em WebP com qualidade 91. O [inventário](MAPA-ARTES-2D.md) associa cada arquivo à faixa.

> Pinte pequenas vinhetas quadradas independentes de livro de fábulas. Coloque um assunto grande por célula e mantenha seu detalhe mais reconhecível na faixa central. Use sálvia, azul frio e lavanda nas sombras, com pequenos toques de mel e terracota. Preserve as transparências e a delicadeza do papel. Pinte até as bordas sem títulos, molduras ou divisórias.

- Na prancha de 1.254 × 1.254 px em duas colunas e duas linhas, pinte Canela enroscada no tapete ao sol e o orvalho na varanda. Na segunda linha, pinte uma poltrona junto à janela chuvosa e o fogo na lareira.
- Na prancha de 1.024 × 1.536 px em duas colunas e três linhas, pinte a casa na árvore e o farol, a flor de cerejeira ao luar e a cesta de pães, a orquídea e a janela do chalé na neve.

### Estudo anterior dos cômodos · [comodos.webp](src/assets/comodos.webp)

Prancha horizontal 2 × 1 de quatro fundos de brincadeira em quadrantes iguais, sem separadores. Sala com janela em arco, cortinas e lareira de pedra. Cozinha com louça azul, ervas e balcão verde. Quarto à luz do luar com colcha de retalhos e abajur aceso. Quintal com arco de rosas e portão de madeira. Aquarela delicada sobre papel, luz difusa e linhas finas de livro ilustrado. Deixar o piso e o gramado desimpedidos na metade inferior para o gato e o brinquedo. Sem figuras ou textos.

### Estudo anterior da carta · [segredo.webp](src/assets/segredo.webp)

Vinheta horizontal 3 × 2 para uma lembrança fechada. Uma carta amarrada com barbante, com lacre de cera e pequenas flores azuis, repousa sobre um livro junto à janela. Uma pata de gato rajado toca a borda. Luz quente suave, colinas frias ao fundo, papel granuloso e transparências em camadas, atmosfera de delicada curiosidade. Sem letras ou interface.

### [og-image.jpg](public/og-image.jpg)

Ilustração panorâmica de compartilhamento de Casa de Bigodes. Em uma sala de campo com janela rendada, plantas, almofadas, livros e lâmpada acesa, um gato ruivo dorme enroscado e outros dois acompanham uma borboleta dourada. Um arco lateral dá para o jardim. Aquarela de livro de fábulas, pigmentos suaves, texturas de papel e pincel, contornos finos, luz âmbar sobre tons de sálvia, creme e azul acinzentado. Personagens importantes na região central do recorte de 1200 × 628. Sem texto, moldura ou logotipo.

## Arquivo de estudos

<details>
<summary>Primeiras experiências da sala, caminhada e objetos</summary>

Os pedidos abaixo foram preservados do README original para consulta histórica. As grades, a técnica e os tamanhos desses estudos já foram substituídos.

A sala e a primeira folha de objetos correspondem a `legado/sala.webp` e `legado/sprites.webp` no histórico do Git.

> Create a single polished landscape game environment illustration, stylized cozy indie cat interior, 3:2 aspect ratio. Frontal three-quarter view, looking slightly down, of an empty customizable vintage living room. It will be a full-width game board with six furniture slots overlaid separately. Large peaceful open warm honey oak plank floor occupies the BOTTOM 58% of the image, straight horizontal back wall/floor line around 42% from top. A large arched bay window is in the back wall left third and looks onto soft sage foliage and a blue spring sky, cream curtains, bright afternoon sunlight falling across the left floor. Muted sage green wainscoting, warm parchment walls, decorative small framed botanical print toward right, lush plants confined to extreme side edges. Clear playable floor from x=15% to x=85% and from y=45% to y=92%. No cats or play furniture, no rugs, no grid, no UI, no words, no borders. Beautiful crafted 2D painterly game art, soft gouache surface, fine wood grain and confident illustrative contours, spring interior atmosphere, crisp yet warm. Make the composition feel spacious and full-bleed.

> Single transparent PNG sprite atlas, exact 3 columns by 2 rows, wide landscape 3:2. Six individual isolated game objects, each centered in its cell, huge transparent gutters, objects entirely inside their own cells (padding 12% of cell size on every side), no baselines touching. Top left: one small ginger orange striped shorthair cat, full body with curled tail, seated, green eyes, facing slightly right. Top center: one cream Siamese cat, full body with dark cocoa face/ears/legs/tail, blue eyes, seated facing slightly left. Top right: one jute scratching post with stacked wooden circular platforms and olive cushions, single tall object. Bottom left: one plump rounded green sage tufted pet cushion with piped edges, 3/4 angle. Bottom center: one honey wicker cat cave, open arched entrance with dark interior and cream blanket. Bottom right: one small terracotta reddish cat teaser toy with a little wood base and arching wire with feathers. Cozy hand-painted gouache video game prop art, 3/4 angle, warm soft light, clear readable silhouettes, gentle grounding shadows kept close to each object. No backgrounds, no walls, no room, no text, no paws or decorative elements, no borders.

O estudo de caminhada e cochilo usou a primeira folha como entrada e ficou registrado como `legado/gatos-animados.webp`.

> Create one new transparent 2D animation sprite sheet matching the two cat designs from the reference atlas. Exactly four equal columns and two equal rows, wide 2:1 canvas. The only subjects are the two illustrated cats, no objects. TOP ROW: orange striped shorthair Canela, green eyes. BOTTOM ROW: cream Siamese Nina with deep brown face mask, paws, tail and ears, blue eyes. In EACH row, left to right: (1) side-profile walk contact pose, far front paw forward; (2) passing walk pose, one bent front paw beneath shoulder; (3) opposite contact walk pose, near front paw far forward; (4) the same cat curled as a small oval, head tucked, eyes peacefully shut, asleep. Walking cats all face RIGHT, identical visible size and shape across the three frames, only legs and tail change subtly. Full bodies and tails, paws resting near 78% of each cell height, center each sprite in its cell and keep generous transparent gutters. Match the fine painted gouache texture, color and warm cozy game style of the reference. Completely transparent around each cat, no text, no grid, no floor, no cast shadows, no background, no furniture.

A antiga folha do catálogo, `legado/catalogo.webp`, recebeu uma segunda passagem para ajustar a transparência.

> Create a polished addon transparent PNG object sprite atlas for the reference cozy hand-painted cat game. Exactly 5 equal columns × 2 equal rows, landscape 5:2, 10 independent centered objects in ten square cells with wide transparent gutters. Row 1 left to right: full body very fluffy gray Maine Coon seated, short-haired black Bombay cat seated with gold eyes, fluffy white and gray pointed Ragdoll cat seated blue eyes, calico Japanese Bobtail full body seated with clear orange and black patches, low terracotta cat treat bowl with a few brown treats. Row 2 left to right: low horizontal wooden three-step climbing stairs, a curved blue fabric cat play tunnel with circular entrance, a rectangular sage rug with geometric cream weave, a compact rounded yellow food puzzle with several holes, low wide terracotta rectangular planter with cat grass. 3/4 perspective consistent with visual reference, paws/feet and base about 85% down each cell. Rich detailed painterly gouache, warm daylight with modest baked grounding shadows only. No UI, no text, no border, no backdrop, no additional elements. All alpha transparent outside the sprites. No objects cross between cells.

> Clean up this exact 5 column by 2 row game sprite atlas for compositing into a room. Preserve the 10 objects, their order, the painted style and the 5:2 canvas. The four cats must stay recognizably gray fluffy Maine Coon, black Bombay, white-brown Ragdoll, and calico Japanese Bobtail. Main edit: remove the cloudy white translucent background from each sprite and remove cast shadows. Put every isolated object on 100 percent clean transparent alpha with crisp silhouettes and generous zero-alpha margins. No white haze, no white pixels outside the objects, no paper or texture under objects. Leave every object's full body inside the cell padding. Give each a pixel-clear independent silhouette so it can lay over a dark floor.

</details>

## Presente de moedas

Referência visual em src/assets/album/bond.webp. Aquarela tradicional translúcida em papel, horizontal 16:9. O mesmo gato ruivo de olhos fechados encosta a bochecha numa caixa verde-sálvia com laço rosa antigo, cheia de moedas douradas com patinhas. Algumas moedas no peitoril de madeira, flores brancas e luz suave. Sem pessoas ou letras. Manter orelhas e moedas na região central.

As 18 capas adicionais de Som da casa vieram de uma prancha de seis colunas e três linhas. A geração pediu aquarela translúcida em papel cru, contornos sépia interrompidos e um motivo felino central por faixa. Os motivos aparecem em ordem de leitura no inventário, de Afternoon on the Branch a Woven Willow Paths. Cada célula perdeu quatro pixels de margem por lado antes da exportação em WebP de 360 × 360 px.

## Natal de 2026

Referência inicial em src/assets/retratos.webp. Preservar os oito gatos em duas linhas de quatro, com transparência e margem por célula. Pintar em aquarela um gorro de veludo vermelho entre as orelhas e uma capa curta com barra de lã creme, raminhos verdes e guizo dourado. Usar os retratos natalinos aprovados como referência para levantar a pata, farejar, comer, dormir enrolado e repousar deitado. Para a caminhada, separar os dois grupos de quatro gatos e pintar quatro fases do passo em perfil para a direita, mantendo as patas na linha de apoio.

Para as capas natalinas, usar a luz da pintura do tapete e os retratos natalinos. Pintar seis cenas quadradas em três colunas, sem texto nem moldura. Eclipse com sinos de ouro, Nina na guirlanda, Canela no trenó, Nuvem dormindo ao luar, Pingo entre presentes e Bento junto à lareira. Usar as cinco primeiras em 360 × 360.

Vila de Natal em 2:1. Usar o vale e o Chalé da Neve como referências. Reservar o centro claro para o tabuleiro. Emoldurar a vila alpina ao entardecer com pinheiros nevados, laços de veludo, luzes, lanternas e presentes. Estrela central sobre a serra lilás.

Coleção da Vila de Natal. Pintar oito objetos de gato em aquarela com fundo transparente, em quatro colunas por duas linhas. Poste de bengala doce, almofada bordada, casinha de biscoito, guizo, tigela com biscoitos, trenó, lampião e caixa de presente. Usar vermelho, verde e ouro com bordas de pigmento e margens entre as peças.

Memórias de Natal 2026. Usar as pinturas do bilhete lacrado e da porta aberta e os gatos vestidos de Natal. Pintar em aquarela quatro pranchas 3:2 com quatro cenas sem divisórias em cada uma. Parear a lanterna com a chegada de Canela à vila, o guizo com Nina, os biscoitos com Bento, a caixa com Eclipse, o trenó com Nuvem, a caixa de música com Pingo, a luva com Moka e a medalha com os oito gatos juntos.

Revisão de Um Natal inesquecível. Pintar uma única cena 3:2 com os oito moradores na ordem dos retratos, em dois planos sobre uma manta de tricô. Repetir a medalha com louros, azevinho e laço da pista. Usar o vale, a chegada à casa e O primeiro ronrom para guiar a luz difusa, as lavagens frias e a nitidez dos olhos e bigodes.

Usar essa pintura e as quatro pistas originais para uma prancha 2 × 2. Mostrar Canela chegando à lanterna de estrela, Bento provando biscoitos de patinha na tigela de ramos, Eclipse dormindo no veludo vermelho da caixa verde e Pingo ouvindo a caixa de música retangular com cilindro de latão. Afastar o enquadramento para preservar orelhas, patas e adereços. Extrair 756 × 504 do centro de cada quadrante.

## Natal ao luar de 2027

Usar o retrato coletivo de 2026 e as pistas de cada meta. Duas pranchas 3:2 de quatro cenas em aquarela translúcida com luar azul e pontos de luz quente. Canela cruza a ponte, Nina brinca de barriga para cima, Bento lambe o focinho, Eclipse dorme junto ao trenzinho. Nuvem no trenó sobre a colina, Pingo ouve a caixa sobre a colcha, Moka recebe carinho sob o pinheiro e os oito posam sob a medalha na neve.

## Baía da Virada

Aquarela de porto brasileiro ao luar, farol, velas brancas, jasmim e fogos dourados nas bordas do panorama 2:1. Usar os oito retratos com cartola azul, estrela dourada, gravata e peitilho marfim. Quatro colunas na ordem dos retratos para poses, passos e objetos. Cenas 3:2 em pares com farol, estrela, tigela, caixa, barco, fonte dos desejos, pulseira e medalha. Reservar o primeiro plano para o gato e a ação.
Para Oito desejos, usar o retrato de Natal de 2026 como referência de gestos, as cartolas e o panorama da baía. Reunir os oito gatos em dois degraus junto à água com a medalha inteira e laço azul. Pintura individual em 1536 × 1024.

Pedido na fonte. Duas aquarelas 3:2 da fonte de pedra clara com reflexos de estrelas e moedas, no cais iluminado. Na cena revelada, Pingo toca o reflexo de uma estrela com a patinha.

## Arraiá dos Bigodes e Vila das Abóboras

Produzir uma versão de cada festa com a ferramenta integrada de geração de imagens. Usar o vale para a pincelada e a Baía da Virada para o enquadramento. Aquarela translúcida sobre papel marfim, pigmento nas bordas, traços finos de sépia, luz quente em primeiro plano e névoa fria ao longe. Sem texto, molduras ou marcas.

**Arraiá dos Bigodes.** Panorama 2:1 ao anoitecer com o centro livre para o tabuleiro. Luzes no povoado da encosta, bandeirinhas vermelhas, turquesa e ocre na parte alta. Nas margens, balões de papel com fitas, milharal, cercas e girassóis. Vestir os oito gatos com chapéu de palha de fita vermelha e lenço xadrez. Pintar a torre de sisal com bandeirinhas, almofada de girassol, cabana de palha, peixe de pano pendurado, tigela turquesa, banco de feno com manta xadrez, balão de papel e caixote com colcha de retalhos.

**Vila das Abóboras.** Panorama 2:1 de uma clareira lilás sob a lua com neblina suave no centro. Casas distantes, morcegos pequenos e galhos com lampiões no alto. Abóboras sorridentes, flores violetas e cogumelos entre as folhas nos cantos. Vestir os oito gatos com chapéu violeta de fivela dourada e capa curta com fecho de lua. Pintar a torre roxa com pompom, almofada de lua, toca de abóbora, morcego de feltro pendurado, tigela roxa, banco lilás, abóbora iluminada e caixa de veludo bordada com luas.

**Folhas transparentes.** Seguir a ordem de `retratos.webp` e a distribuição de objetos da Virada, quatro colunas e duas linhas. Preservar cada pelagem, olhos, proporções e bigodes. Nas folhas quadradas da Virada, trocar apenas a roupa. Usar duas passadas para a direita, patinha levantada e repouso deitado, sono enrolado e focinho junto ao chão. Isolar as silhuetas com margem transparente.

**Caderno.** Usar o bilhete lacrado e a porta aberta como referências. Para cada festa, pintar duas pranchas de pistas sem personagens e duas de cenas reveladas em grade 2 × 2, sem divisórias, no formato 3:2. Canela chega à luz do balão ou da abóbora, Nina alcança o brinquedo, Bento prova os petiscos, Eclipse dorme na caixa, Nuvem se espreguiça no banco, Pingo toca a água entre barquinhos ou folhas douradas, Moka recebe carinho, os oito posam sob a medalha de patinha. Recortar o centro de cada quadrante em 756 × 504.

**Capas.** Usar Canela no tapete e os dois panoramas. Pintar dois quadrados lado a lado. À esquerda, Canela com a sanfona sob bandeirinhas. À direita, Eclipse espiando por cima da abóbora iluminada. Centralizar o rosto e o objeto para a miniatura de 360 × 360.

## Bloco dos Bigodes e Jardim de Páscoa

Usar a ferramenta integrada de geração de imagens. Guiar o enquadramento pelo panorama do Arraiá e o acabamento pelo vale. Aquarela sobre papel marfim, luz de fim de tarde em camadas, textura de pigmento, traço fino e interrompido de sépia. Panorama 2:1 com casario distante no quinto superior, margens detalhadas e centro reservado ao tabuleiro. Sem textos, molduras ou marcas.

**Carnaval.** Pintar as ladeiras de Olinda na hora azul, com sobrados em tons pastel, varandas, primaveras cor de coral, luzes douradas e sombrinhas de frevo nas esquinas. Espalhar serpentinas e confetes nas margens. Vestir os oito gatos com chapéu turquesa de faixa dourada, plumas curtas coral e amarela e gola de babados coral. No catálogo, pintar torre de sisal com fitas, almofada turquesa com nota musical bordada, toca com teto de sombrinha, vareta com pompom de plumas, tigela coral de bolinhas, tambor baixo, lanterna redonda com fitas e caixa turquesa de bolinhas com manta coral.

**Páscoa.** Jardim ao anoitecer com flores de macieira, miosótis, tulipas cor de pêssego, cerca clara, lampiões e ovos pintados à mão entre as flores. Cada gato usa orelhinhas de coelho de tecido branco e rosa entre as orelhas de verdade, com laço verde-menta no pescoço. Pintar torre de margaridas, almofada rosa com flor branca, toca de ovinho, vareta com cenoura de feltro, tigela florida com petiscos em forma de peixe, banco lilás, ovo de luz e cesta de vime com manta xadrez rosa.

**Folhas de poses e objetos.** Usar a ordem e as proporções dos oito retratos em quatro colunas e duas linhas. Seguir as três pranchas quadradas da Virada para as duas passadas, a patinha erguida, o repouso, o sono enrolado e o focinho no chão. Trocar o figurino sem alterar pelagem, ordem ou gesto. Preservar o espaço transparente em cada célula, sem fundo de papel nem sombras. Repetir a ordem do catálogo da Virada.

**Caderno.** Usar o bilhete lacrado para a pista, a porta aberta e os retratos para a revelação. Para cada festa, pintar duas pranchas de objetos sem personagens e duas de cenas em grade 2 × 2 sem moldura. Formato 3:2, com cada assunto centralizado no seu quadrante. Canela chega à sombrinha ou ao primeiro ovinho. Nina tenta pegar o brinquedo, Bento prova os petiscos e Eclipse dorme na caixa ou na cesta. Nuvem descansa no banco, Pingo toca a água da fonte enfeitada com fitas ou margaridas, Moka recebe carinho e os oito posam sob a medalha dourada de patinha. Recortar cada cena em 756 × 504.

**Capas.** Usar Canela no tapete como referência de luz e pelo. Dois quadrados lado a lado. No primeiro, Canela apoia a pata no tambor do bloco. No segundo, Pingo observa um ovo luminoso no jardim. Centralizar o rosto e o objeto para a miniatura de 360 × 360.

## Caminhada dos oito gatos

**Corpos.** Usar a ferramenta integrada de geração de imagens. Seguir o comprimento do dorso, o rosto e o pelo da antiga caminhada da Virada. Pintar uma folha transparente de 4 × 2 com as silhuetas de perfil para a direita, do quadril ao peito, na ordem dos retratos. O ventre termina em uma linha natural de pelo. Reservar as patas e as caudas para a animação em camadas. Arredondar a garupa onde a cauda se encaixa e manter o rosto e o figurino das folhas originais. Gerar uma versão sem roupa para a casa e uma para cada festa, com o figurino da respectiva folha de referência.

**Patas.** Pintar separadamente as dianteiras e as traseiras, em pranchas transparentes de 4 × 4. Em cada linha repetir a mesma pelagem. Usar Moka, Nuvem, Canela e Nina na primeira prancha de cada par e repetir as poses para Bento, Eclipse, Pingo e Salem na segunda. Da esquerda para a direita, pintar a extensão para trás, a pata dobrada e erguida, o alcance à frente e a sustentação vertical. Manter os dedos voltados para a direita e respeitar o formato do jarrete e do pulso. Remover sombras de fundo e halos entre as células.

**Caudas.** Usar a caminhada original como referência para pintar quatro poses de perfil por gato. Encaixar a base na curva da garupa e manter a ponta perto da altura das orelhas ou do chapéu. A ponta se enrola para trás, inclina-se para trás, volta erguida em S e se curva em direção à cabeça. Preservar as listras de Canela e Moka, o volume da cauda de Bento e Nuvem e a cauda mais curta de Pingo. Deixar espaço transparente ao redor da ponta em cada quadro.

**Cabeça.** Partir dos corpos de `corpo-caminhada.webp`. Inclinar a cabeça e o chapéu juntos, com o giro no pescoço. Em cada sentido, girar cerca de 2,3 graus e deslocar o pescoço 3 pixels na vertical. Manter o dorso e a garupa imóveis. Em `balanco-caminhada.webp`, reservar duas linhas para cada um dos quatro tempos, na ordem dos retratos. Começar na posição neutra, baixar um pouco o focinho, voltar ao centro e erguer o focinho.

**Orelhas.** Articular cada orelha pela base. A mais próxima começa em repouso, inclina-se cerca de 4 graus para a frente, volta 3 graus para trás da posição inicial e termina a 6 graus para trás. A outra acompanha com um pequeno atraso e um arco menor. Reduzir o giro junto às abas e ao gorro. Preservar os olhos, a forma dos chapéus e a tiara de coelho da Páscoa.

**Passada completa.** Usar os quatro tempos das folhas de referência e acrescentar uma transição entre cada par, inclusive na volta ao começo. Fazer o peso passar do quadril para o ombro conforme cada pata se apoia. Manter os dedos apoiados na mesma altura e recuar a pata 27 pixels por quadro durante o contato. Defasar os lados por quatro quadros e a pata dianteira em relação à traseira do mesmo lado por dois.

**Encaixe.** Prolongar a pelagem do tronco pelas coxas e ombros. Suavizar a junção antes de chegar ao contorno do ventre e manter a sombra nas patas do lado distante. A base da cauda acompanha o quadril e o movimento chega à ponta com um pequeno atraso. Preservar o gesto da cabeça, das orelhas e do figurino.

**Exportação.** Compor cada gato inteiro antes da redução. Exportar `caminhada-completa.webp` para a casa e cada festa com 2.560 × 2.560 pixels, uma linha por gato na ordem dos retratos e oito quadros por linha. Cada célula transparente de 320 × 320 pixels contém um gato de perfil para a direita.
