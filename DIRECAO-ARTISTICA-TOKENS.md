# Direção artística: adendo

Estes blocos completam o guia atual sem substituí-lo. Onde colar:

- **Tokens:** depois de "Princípios visuais".
- **Componentes e texto da interface:** depois de "Interface".
- **O que evitar:** antes de "Antes de entregar". Os itens novos da checklist ficam no final deste arquivo.

Os valores abaixo vieram da barra superior, do contador de moedas e da tela "Enquanto você estava fora". Onde aparece "substituta", há uma escolha provisória que deve ser trocada pelo recurso oficial do projeto.

---

## Tokens

Os tokens dão números às ideias do guia. Eles não substituem o olho: se um valor fizer a imagem parecer digital, o guia vence.

### Cor

Pigmentos base. Use sempre misturados e em variações suaves, como pede o guia.

| Nome | Valor | Uso |
| --- | --- | --- |
| Creme de papel | `#f4ecda` | Base de faixas, páginas e etiquetas |
| Sálvia | `#7f9a7a` | Folhas preenchidas, estados ligados, áreas calmas |
| Sálvia escuro | `#3f5a43` | Ação principal, contornos de folha, ponto de "ligado" |
| Terracota | `#b8674a` | Avisos suaves (gota de tinta), detalhes quentes |
| Rosa antigo | `#c98b8b` | Acentos afetivos, avatares |
| Azul de entardecer | `#5e7391` | Foco do teclado, céu da madrugada |
| Ouro de moeda | `#e6c071` | Base da moeda (aro `#a97c34`, patinha `#8c5f2a`) |
| Moldura | `#7a6a48` | Molduras e costuras |
| Tinta | `#33301f` | Texto principal |
| Tinta suave | `#554e3b` | Texto de apoio |

Tons luminosos (sol, vaga-lumes, descobertas) continuam reservados a momentos especiais. Um preto puro ou um branco puro não entram na paleta.

### Períodos do dia

Cada período troca as cinco manchas de aquarela da faixa e o céu da janela. A transição leva cerca de 0,8s.

| Período | Manchas (1 a 5) | Céu (de cima para baixo) |
| --- | --- | --- |
| Madrugada | `#f0dcc0` `#e9d3c4` `#dfe3cc` `#efe0b8` `#e6d2d2` | `#5e7391` → `#b9a9c0` |
| Manhã | `#f4e2ae` `#e3e6c2` `#f3d6c0` `#f6e8bd` `#efd6c6` | `#bcd3d9` → `#f6e2b0` |
| Tarde | `#f1d6a4` `#efc9a4` `#dfe3c4` `#f4dca8` `#ecc7b4` | `#a9c6d6` → `#f2d6a0` |
| Entardecer | `#ecc3b0` `#cdc3d4` `#efd4b4` `#e8bfae` `#c6c6d8` | `#7f87ad` → `#eab29a` |

Os limites de hora de cada período ficam a decidir com o design.

### Tipografia

| Papel | Uso | Peso |
| --- | --- | --- |
| Serifada | Títulos, momentos narrativos, valores de destaque (número de moedas, nível) | 500 a 600 |
| Sem serifa | Controles, instruções, informações de progresso | 600 a 700 |

Newsreader e Nunito Sans são substitutas até a definição das fontes oficiais. Sempre declare uma pilha de reserva (`Georgia, serif` e `system-ui, sans-serif`).

| Escala | Tamanho | Exemplo |
| --- | --- | --- |
| Destaque grande | 64px | "+12" na tela de retorno |
| Destaque | 26px | Número de moedas |
| Título de peça | 20px | "Nível 3", período do dia |
| Botão principal | 15px | "Salvar progresso" |
| Rótulo | 14px | Controles |
| Apoio | 13px | "Faltam 6 cenas", unidades |

Nenhum texto fica abaixo de 13px. Números que mudam usam `font-variant-numeric: tabular-nums`. Texto em sentence case, sem caixa-alta decorativa.

### Forma, borda e sombra

- **Cantos irregulares:** raios diferentes em cada canto, como `border-radius: 16px 20px 14px 22px / 20px 14px 22px 16px`. Varie os valores de peça para peça e não repita a mesma forma em sequência.
- **Borda:** 1,5px em `rgba(100,85,60,.42)` para peças de papel. A ação principal usa 2px em `#2d4331`.
- **Relevo:** uma linha interna de 3 a 4px na base da peça (`inset 0 -3px 0`), em tom do próprio papel, no lugar de sombra projetada.
- **Sombra projetada:** só sob a borda de papel da faixa, e sempre translúcida (`0 3px 4px rgba(70,60,50,.16)`). Nada de sombra pesada nem de faixa escura sob barras.

### Medidas

| Item | Valor |
| --- | --- |
| Altura das peças do HUD | 52px |
| Área de toque mínima | 48px |
| Espaço entre peças | 8, 10, 14 ou 16px (use o menor que mantenha a leitura) |
| Foco do teclado | contorno de 3px em `#5e7391`, com deslocamento de 3px (dentro de peças recortadas, −4px) |

### Textura

- **Grão de papel:** ruído fractal (`baseFrequency 0,9`, 2 oitavas) em `multiply`, com 35% de opacidade, por cima da cor. Nunca captura clique.
- **Pigmento:** filtro SVG com borda trêmula (`feDisplacementMap`, escala 2,6, `baseFrequency 0,07`) e grão de cor por cima, para ícones simples como a moeda.
- **Quando usar pintura real e quando usar código:**
  - **Pintura real:** gatos, móveis, cenários, vinhetas, conquistas e qualquer imagem em que o gesto precise aparecer.
  - **Código:** papel, grão, manchas de faixa, bordas e ícones simples de interface. Isso poupa peso em celular e permite trocar o período do dia sem novas imagens.

### Movimento

| Evento | Duração | Observação |
| --- | --- | --- |
| Hover de botão | 150ms | Leve elevação |
| Pulinho da moeda | 500ms | Cerca de 4px |
| Contagem de valores | 700ms | Desaceleração suave |
| Folha nova | 700ms | Nasce com um pequeno "pop" |
| Troca de período | 800ms | Cor e céu juntos |

Com `prefers-reduced-motion`, desligue todas as animações e transições e mostre os valores direto.

### Acessibilidade

- **Contraste:** 4,5:1 para texto e 3:1 para ícones e contornos, medidos sobre as manchas nos quatro períodos.
- **Estado:** sempre por forma ou texto, além de cor. Por exemplo, ligado e desligado diferem por ponto preenchido, ícone e rótulo.
- **Rótulos de tela:** valores visuais que animam recebem `aria-label` com o valor final, e mudanças importantes são anunciadas com `aria-live="polite"`.

---

## Componentes

Cada componente mostra a regra e seus estados. Peças novas seguem a mesma lógica: só ganham caixa se precisarem de uma.

### Faixa de papel do HUD

A barra superior é a moldura da casa, não uma área narrativa, mas pode usar papel e manchas porque faz parte do mundo. Regras para isso valer:

- Texto sempre em tinta escura sobre as manchas, com contraste verificado nos quatro períodos.
- Ornamento não cobre texto nem controle.
- **Uma única peça sólida** na barra, a ação principal. Todo o resto é papel, tinta ou transparência.
- A borda inferior é rasgada e a sombra sob ela é translúcida. A cena aparece logo abaixo, sem cobrir os gatos.

### Janela do céu

Mostra o período e a hora no lugar de uma etiqueta.

- Arco de 58×54px, moldura de 2,5px `#7a6a48`, peitoril de 6px.
- O céu usa o par de cores do período e o ícone muda: lua com estrelas, sol nascendo, sol alto, pôr do sol.
- Ao lado, período em serifada e hora em sem serifa. Em telas pequenas, a hora some primeiro, depois o nome.

### Progresso (galho de folhas)

Mostra quantas cenas faltam no nível sem usar barra de preenchimento.

- Um caule curvo com uma folha por cena, alternadas acima e abaixo.
- Cena concluída: folha preenchida em sálvia, com nervura clara. Pendente: só contorno tracejado.
- O valor aparece também em texto ("Faltam 6 cenas") e em `aria-label`. A cor nunca é a única pista.
- Folha nova nasce com "pop" de 700ms. Ao fechar o nível, o galho zera e o nível sobe, com anúncio.

### Contador de moedas

Sem caixa: a moeda e o número ficam direto no papel.

- Moeda de 36px, pintada, sem brilho nem reflexo (veja "Pigmento").
- Número em serifada de 26px, unidade em sem serifa de 13px, traço de tinta curvo sob o número.
- Formato pt-BR, com separador de milhar. Suporta até 9 caracteres.
- Ao ganhar moedas, o número conta até o novo valor e a moeda dá um pulinho.

### Alternador (tela, música)

| Estado | Visual | Texto |
| --- | --- | --- |
| Ligado | Fundo sálvia claro, ponto preenchido, ícone completo | "Tela ligada", "Música ligada" |
| Desligado | Anel vazio, ícone aberto ou riscado | "Tela desligada", "Música desligada" |

- Usa `aria-pressed`. A área de toque tem no mínimo 48px de altura.
- Em telas médias, o rótulo some e o estado continua no ícone e no `aria-pressed`.

### Fita de controles

Agrupa controles secundários em uma só peça de papel, separados por costuras tracejadas. Evita transformar cada controle em uma caixinha. Configurações usa só ícone, com `aria-label` e `title`.

### Botão principal

Uma ação principal por tela.

- Verde-escuro `#3f5a43`, borda de 2px, relevo interno, cantos irregulares, 52px de altura.
- Se houver algo para confirmar, aparece uma **gota de tinta** terracota no canto, com `aria-label` completo.
- Depois da ação, o texto muda para o particípio ("Progresso salvo") por cerca de 2,4s.
- Em caso de falha, explica o que houve e oferece tentar de novo, e a gota continua.

### Tela de retorno (página de caderno)

Mostra o que aconteceu enquanto o jogador estava fora.

- Página em arco, com papel texturizado, lavagens suaves e borda irregular.
- Valor de destaque grande em serifada (como "+12 moedas"), que é o único momento animado.
- Lista em linhas de caderno, separadas por traços tracejados, em vez de cartões iguais.
- Cada gato aparece sobre uma mancha de aquarela, com a silhueta legível.
- Um botão principal no final.

### Texto da interface

- **Voz:** português, frases curtas, sentence case, verbo direto. Não use eufemismo nem desculpa.
- **Ações:** infinitivo ("Salvar progresso", "Ver a casa"). **Confirmações:** particípio ("Progresso salvo").
- **Um nome por coisa:** o mesmo termo no botão, no estado e no anúncio ("Tela ligada" ou "Manter tela ligada", mas não os dois).
- **Erros:** dizem o que houve e o que fazer ("Não foi possível salvar. Tentar de novo").
- **Vazio:** convida a uma ação, sem sentimentalismo.

---

## O que evitar

Cada item mostra o problema e a alternativa. Para o guia visual, cada linha deve ganhar um par de miniaturas.

| Evite | Faça no lugar |
| --- | --- |
| Brilho, relevo 3D e reflexo em ícones | Forma chapada pintada, com borda trêmula e grão de pigmento |
| Pílulas e cartões iguais, com sombra pesada | Peças com cantos irregulares, só onde precisam de caixa |
| Gradiente liso como acabamento | Manchas sobrepostas de aquarela com variação de pigmento |
| Listras horizontais ou aspecto de metal escovado | Manchas circulares e quentes, com grão de papel |
| Faixas escuras sob barras | Sombra translúcida na borda de papel |
| Várias peças sólidas competindo | Uma ação principal sólida, o resto em papel ou tinta |
| Folhas e ornamentos soltos, sem significado | Ornamento só quando indica algo (progresso, estado, divisão) |
| Estado só pela cor | Forma, ícone e texto junto com a cor |
| Caixa-alta e etiquetas em todo título | Sentence case e rótulo só quando informa |
| Partículas brilhantes em eventos comuns | Movimento sutil, com brilho reservado a momentos especiais |
| Texto sobre mancha sem medir contraste | Contraste verificado nos quatro períodos |
| Nomes diferentes para a mesma coisa | Um termo por conceito, em todo o jogo |

---

## Itens para "Antes de entregar"

Acrescente estes à checklist atual:

- [ ] Valores de cor, tipografia, medidas e durações vêm dos tokens, sem números soltos.
- [ ] Cada tela tem uma única peça sólida e nenhuma sombra pesada.
- [ ] Estados, progresso e valores são legíveis sem depender da cor.
- [ ] O contraste foi medido nos quatro períodos do dia.
- [ ] Os textos seguem a voz do jogo e usam o mesmo nome para a mesma coisa.
- [ ] Os gatos continuam visíveis logo abaixo da barra e da faixa de papel.

---

## Apêndice: exemplo completo (barra superior)

Código de referência da barra superior, em um único arquivo HTML. Serve para ver tudo funcionando junto (tokens, componentes e estados) e para copiar valores. Versão publicada: https://claude.ai/artifact/JrRvXTtFrPHQsPHQdFLsVd

**Como ler este exemplo**

- **Parte do produto:** o bloco `<header class="bar">`, o CSS da barra (de `.bar` até as regras de `@media`), o `<svg>` com o filtro `#wc` e o símbolo `#coin`, e as funções de JavaScript de estado (`setP`, `sprig`, `showCoins`, alternadores e salvar).
- **Só demonstração:** o bloco `<main class="stage">` (cena, gatos de exemplo e botões de simulação) e o seletor de período, que no jogo vem da hora do aparelho. Os gatos em SVG são provisórios e devem ser trocados pelas ilustrações pintadas.
- **Substitutas:** Newsreader e Nunito Sans no `<link>` e em `--serif` e `--sans`. A moeda e a janela do céu também podem ser trocadas por arte pintada, mantendo as medidas.
- **Tela ligada:** o botão só alterna o estado visual. No jogo, ligue-o à API Wake Lock.
- **Falha ao salvar:** não está implementada no exemplo (veja a seção de botão principal).

````html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Casa de Bigodes – barra superior</title>
<meta name="claude:search" content="Barra superior de um jogo de gatos em aquarela, Casa de Bigodes. Janela pintada com o céu e a hora, galho de folhas com o progresso do nível, moedas sem caixa com traço de tinta, fita de controles com tela e música, e botão verde Salvar progresso. Faixa de papel quente com manchas de aquarela, sobre uma cena com gatos.">
<link href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500;6..72,600&family=Nunito+Sans:wght@600;700&display=swap" rel="stylesheet">
<style>
:root{
  box-sizing:border-box;
  padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);
  --serif:"Newsreader",Georgia,serif;--sans:"Nunito Sans",system-ui,sans-serif;
  --paper:#f4ecda;--ink:#33301f;--ink2:#554e3b;--sage:#7f9a7a;--sage-d:#3f5a43;--terra:#b8674a;--dusk:#5e7391;--frame:#7a6a48;--brown:#8c5f2a;
  --stage1:#c9d4c4;--stage2:#b2c2ae;--page-ink:#33301f;
  --b1:#f0dcc0;--b2:#e9d3c4;--b3:#dfe3cc;--b4:#efe0b8;--b5:#e6d2d2;--sk1:#5e7391;--sk2:#b9a9c0;
}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--stage1:#2f3b35;--stage2:#25302b;--page-ink:#e8e2d0}}
:root[data-theme="dark"]{--stage1:#2f3b35;--stage2:#25302b;--page-ink:#e8e2d0}
html{scroll-padding-top:env(safe-area-inset-top,0px)}
*,*::before,*::after{box-sizing:inherit}
body{margin:0;min-height:100vh;background:var(--stage2);color:var(--page-ink);font-family:var(--sans)}

/* faixa: manchas de aquarela quentes em vez de listras */
.bar{
  position:relative;display:flex;align-items:center;gap:16px;
  padding:10px clamp(12px,2.2vw,32px) 18px;
  background:
    radial-gradient(circle 120px at 7% 40%,var(--b1),transparent 72%),
    radial-gradient(circle 150px at 30% 0%,var(--b2),transparent 72%),
    radial-gradient(circle 130px at 55% 110%,var(--b3),transparent 72%),
    radial-gradient(circle 170px at 80% 10%,var(--b4),transparent 72%),
    radial-gradient(circle 140px at 98% 100%,var(--b5),transparent 72%),
    var(--paper);
  transition:background .8s}
.bar::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.35;mix-blend-mode:multiply;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' seed='4'/%3E%3CfeColorMatrix values='0 0 0 0 .45 0 0 0 0 .4 0 0 0 0 .3 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")}
.bar::after{content:"";position:absolute;left:0;right:0;bottom:-8px;height:9px;pointer-events:none;
  background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='9' preserveAspectRatio='none'%3E%3Cpath d='M0 0H240V3C214 8 192 2 160 5S108 9 80 4 28 2 0 4Z' fill='%23f4ecda'/%3E%3C/svg%3E") repeat-x left top/240px 9px;
  filter:drop-shadow(0 3px 4px rgba(70,60,50,.16))}
.bar>*{position:relative;z-index:1}
.spacer{flex:1;min-width:0}
.group{display:flex;align-items:center;gap:14px}
.status{display:flex;align-items:center;gap:22px}
:where(button):focus-visible{outline:3px solid var(--dusk);outline-offset:3px}
.stack{display:flex;flex-direction:column;gap:3px}
.serif{font:600 20px/1.1 var(--serif);color:var(--ink)}
.sub{font:700 13px/1.2 var(--sans);color:var(--ink2)}

/* janela do céu */
.sky{display:flex;align-items:center;gap:12px;min-height:52px}
.win{width:58px;height:54px;display:grid;place-items:center;flex:none;
  background:linear-gradient(var(--sk1),var(--sk2));
  border:2.5px solid var(--frame);border-radius:30px 30px 6px 6px/26px 26px 6px 6px;
  box-shadow:inset 0 -6px 0 rgba(122,106,72,.4);transition:background .8s}
.win svg{width:32px;height:32px;margin-top:-4px}
.sky b{font:600 20px/1.1 var(--serif);display:block;color:var(--ink)}
.sky span{font:700 13px var(--sans);color:var(--ink2);font-variant-numeric:tabular-nums}

/* nível: sem caixa, galho direto no papel */
.level{display:flex;align-items:center;gap:12px;min-height:52px}
.sprig{width:150px;height:34px;flex:none;overflow:visible}
.sprig .stem{fill:none;stroke:var(--sage-d);stroke-width:1.8;stroke-linecap:round}
.sprig .lf{fill:none;stroke:var(--sage-d);stroke-width:1.6;stroke-linejoin:round;stroke-dasharray:2.4 2.2;transform-box:fill-box;transform-origin:0 100%}
.sprig .lf.on{fill:var(--sage);stroke-dasharray:none}
.sprig .lf.pop{animation:pop .7s ease-out}
.sprig .vn{fill:none;stroke:#e9f0dc;stroke-width:1.2;stroke-linecap:round}
@keyframes pop{0%{transform:scale(.3)}60%{transform:scale(1.35)}100%{transform:scale(1)}}

/* moedas: opção A */
.coin{display:flex;align-items:center;gap:10px;min-height:52px}
.coin svg.c{width:36px;height:36px;flex:none}
.coin svg.c.bump{animation:bump .5s}
@keyframes bump{40%{transform:translateY(-4px) rotate(-12deg)}}
.nw{position:relative;padding-bottom:7px}
.nw .n{font:600 26px/1 var(--serif);font-variant-numeric:tabular-nums;color:var(--ink)}
.nw svg{position:absolute;left:-2px;bottom:0;width:calc(100% + 4px);height:8px}
.coin .u{font:700 13px var(--sans);color:var(--ink2);align-self:flex-end;padding-bottom:8px}

.rule{width:10px;height:40px;flex:none;opacity:.55}

/* fita de controles */
.ribbon{display:flex;align-items:stretch;min-height:52px;overflow:hidden;
  background:rgba(255,251,240,.82);border:1.5px solid rgba(100,85,60,.42);
  border-radius:16px 20px 14px 22px/20px 14px 22px 16px;box-shadow:inset 0 -3px 0 rgba(200,170,120,.18)}
.ribbon button{display:flex;align-items:center;gap:9px;padding:6px 15px 6px 11px;margin:0;border:0;background:none;
  font:700 14px var(--sans);color:var(--ink);cursor:pointer;white-space:nowrap;transition:background .15s}
.ribbon button+button{border-left:1.5px dashed rgba(100,85,60,.45)}
.ribbon button:hover{background:rgba(255,255,255,.55)}
.ribbon button:focus-visible{outline-offset:-4px}
.ribbon button[aria-pressed="true"]{background:rgba(222,233,214,.95)}
.ribbon .cfg{padding:6px 13px}
.ico{width:28px;height:28px;flex:none}
.dot{width:11px;height:11px;border-radius:50%;border:2px solid var(--ink2);flex:none}
[aria-pressed="true"] .dot{background:var(--sage-d);border-color:var(--sage-d)}

/* ação principal */
.save{position:relative;display:flex;align-items:center;gap:9px;min-height:52px;padding:8px 20px 8px 14px;cursor:pointer;
  font:700 15px var(--sans);color:#fbf5e3;background:var(--sage-d);border:2px solid #2d4331;
  border-radius:20px 24px 18px 26px/24px 18px 26px 20px;box-shadow:inset 0 -4px 0 rgba(0,0,0,.15);
  transition:transform .15s;white-space:nowrap}
.save:hover{transform:translateY(-1px)}.save:active{transform:translateY(1px)}
.save svg{width:22px;height:22px}
.save .ink{display:none;position:absolute;top:-6px;right:-6px;width:16px;height:16px;border-radius:55% 45% 50% 50%;background:var(--terra);border:2.5px solid var(--paper)}
.save[data-dirty="true"] .ink{display:block}

/* cena de exemplo */
.stage{position:relative;min-height:calc(100vh - 100px);padding:34px clamp(16px,5vw,56px) 40px;
  background:radial-gradient(ellipse 55% 45% at 78% 6%,rgba(244,220,160,.5),transparent 70%),linear-gradient(var(--stage1),var(--stage2))}
.cats{display:flex;gap:26px;align-items:flex-end;margin-bottom:26px;padding-left:clamp(0px,8vw,120px)}
.cats svg{width:64px;height:75px}
.stage p{max-width:58ch;margin:0 0 16px;font:500 16px/1.6 var(--serif)}
.demo{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.demo button{min-height:44px;padding:8px 16px;font:700 13px var(--sans);color:#33301f;background:#f4ecda;border:1.5px solid rgba(100,85,60,.45);border-radius:14px 18px 12px 16px/16px 12px 18px 14px;cursor:pointer}
.demo button[aria-pressed="true"]{background:#dfe8d2;border-color:#3f5a43}

.bar[data-p="manha"]{--b1:#f4e2ae;--b2:#e3e6c2;--b3:#f3d6c0;--b4:#f6e8bd;--b5:#efd6c6;--sk1:#bcd3d9;--sk2:#f6e2b0}
.bar[data-p="tarde"]{--b1:#f1d6a4;--b2:#efc9a4;--b3:#dfe3c4;--b4:#f4dca8;--b5:#ecc7b4;--sk1:#a9c6d6;--sk2:#f2d6a0}
.bar[data-p="entardecer"]{--b1:#ecc3b0;--b2:#cdc3d4;--b3:#efd4b4;--b4:#e8bfae;--b5:#c6c6d8;--sk1:#7f87ad;--sk2:#eab29a}

@media (max-width:1280px){.coin .u,.ribbon .lbl{display:none}.ribbon button{padding:6px 12px 6px 10px}}
@media (max-width:1000px){.rule{display:none}.level .sub{display:none}.sky span{display:none}.status{gap:16px}.group{gap:10px}}
@media (max-width:700px){
  .bar{gap:8px;padding-bottom:16px}
  .dot{display:none}.ribbon button{padding:6px 10px}
  .save .lbl{display:none}.save{padding:8px 12px}
  .sky b{display:none}.win{width:50px;height:50px}
  .sprig{width:104px}.nw .n{font-size:22px}.status{gap:10px}
}
@media (max-width:480px){.level .serif{display:none}.sprig{width:84px}.coin svg.c{display:none}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
</style>
</head>
<body>

<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <filter id="wc" x="-15%" y="-15%" width="130%" height="130%">
      <feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="3" seed="3" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" result="d"/>
      <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="8" result="g"/>
      <feColorMatrix in="g" values="0 0 0 0 .55  0 0 0 0 .38  0 0 0 0 .15  0 0 0 .5 -.05" result="gc"/>
      <feComposite in="gc" in2="d" operator="in" result="gi"/>
      <feMerge><feMergeNode in="d"/><feMergeNode in="gi"/></feMerge>
    </filter>
    <symbol id="coin" viewBox="0 0 36 36">
      <g filter="url(#wc)">
        <circle cx="18" cy="18" r="15" fill="#e6c071"/>
        <ellipse cx="14.5" cy="14" rx="9" ry="8" fill="#f2d890" opacity=".75"/>
        <circle cx="18" cy="18" r="15" fill="none" stroke="#a97c34" stroke-width="1.8"/>
        <circle cx="18" cy="18" r="11" fill="none" stroke="#c39a4c" stroke-width="1" stroke-dasharray="3 2.2"/>
        <g fill="#8c5f2a"><ellipse cx="18" cy="22" rx="4.6" ry="3.8"/><ellipse cx="11.6" cy="16.6" rx="2.1" ry="2.7"/><ellipse cx="15.6" cy="12" rx="2.1" ry="2.7"/><ellipse cx="20.6" cy="12" rx="2.1" ry="2.7"/><ellipse cx="24.4" cy="16.6" rx="2.1" ry="2.7"/></g>
      </g>
    </symbol>
    <symbol id="cat" viewBox="0 0 60 70">
      <g stroke="rgba(55,40,28,.45)" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round">
        <path d="M44 62C60 60 58 40 49 37" fill="none" stroke-width="5" stroke="var(--c)"/>
        <path d="M15 63C10 42 19 31 30 31s20 11 15 32Z" fill="var(--c)"/>
        <ellipse cx="30" cy="52" rx="7" ry="10" fill="var(--c2)" stroke="none"/>
        <path d="M18 17 20 4l9 8ZM42 17 40 4l-9 8Z" fill="var(--c)"/>
        <ellipse cx="30" cy="23" rx="13" ry="11.5" fill="var(--c)"/>
        <ellipse cx="30" cy="27" rx="7" ry="5.5" fill="var(--c2)" stroke="none"/>
      </g>
      <circle cx="25" cy="22" r="1.9" fill="var(--e)"/><circle cx="35" cy="22" r="1.9" fill="var(--e)"/>
      <path d="M28.6 27h2.8l-1.4 1.6Z" fill="#b8674a"/>
    </symbol>
  </defs>
</svg>

<header class="bar" id="bar" data-p="madrugada">
  <div class="sky">
    <div class="win"><svg id="skyIco" viewBox="0 0 28 28" aria-hidden="true"></svg></div>
    <div class="stack"><b id="pLabel">Madrugada</b><span id="pClock">04:56</span></div>
  </div>

  <div class="spacer"></div>

  <div class="group">
    <div class="status">
      <div class="level" id="level" role="img">
        <div class="stack"><span class="serif" id="lvl">Nível 3</span><span class="sub" id="faltam"></span></div>
        <svg class="sprig" id="sprig" viewBox="0 0 150 34" aria-hidden="true"></svg>
      </div>

      <div class="coin" id="coinTag" role="img">
        <svg class="c" id="coinIco" aria-hidden="true"><use href="#coin"/></svg>
        <span class="nw" aria-hidden="true">
          <span class="n" id="coins">12.253</span>
          <svg viewBox="0 0 120 8" preserveAspectRatio="none"><path d="M1 5C20 1 40 7 62 4S100 2 119 5" fill="none" stroke="#8c5f2a" stroke-width="1.8" stroke-linecap="round" opacity=".7"/></svg>
        </span>
        <span class="u" aria-hidden="true">moedas</span>
      </div>
    </div>

    <svg class="rule" viewBox="0 0 10 40" aria-hidden="true"><path d="M5 1C2 10 8 15 5 21S2 33 5 39" fill="none" stroke="#7a6a48" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="1 4"/></svg>

    <div class="ribbon" role="group" aria-label="Controles">
      <button id="wake" type="button" aria-pressed="true">
        <svg class="ico" id="wakeIco" viewBox="0 0 28 28" aria-hidden="true"></svg>
        <span class="lbl" id="wakeTxt">Tela ligada</span><span class="dot" aria-hidden="true"></span>
      </button>
      <button id="music" type="button" aria-pressed="true">
        <svg class="ico" id="musicIco" viewBox="0 0 28 28" aria-hidden="true"></svg>
        <span class="lbl" id="musicTxt">Música ligada</span><span class="dot" aria-hidden="true"></span>
      </button>
      <button class="cfg" type="button" aria-label="Configurações" title="Configurações">
        <svg class="ico" viewBox="0 0 28 28" aria-hidden="true"><g fill="none" stroke="#33301f" stroke-width="1.8" stroke-linecap="round"><path d="M5 9h8M19 9h4M5 19h4M15 19h8"/><circle cx="16" cy="9" r="2.6" fill="#f4ecda"/><circle cx="12" cy="19" r="2.6" fill="#f4ecda"/></g></svg>
      </button>
    </div>

    <button class="save" id="save" type="button" data-dirty="false" aria-label="Salvar progresso">
      <svg id="saveIco" viewBox="0 0 24 24" aria-hidden="true"></svg>
      <span class="lbl" id="saveTxt">Salvar progresso</span>
      <span class="ink" aria-hidden="true"></span>
    </button>
  </div>
  <span id="live" role="status" aria-live="polite" style="position:absolute;left:-9999px"></span>
</header>

<main class="stage">
  <div class="cats" aria-hidden="true">
    <svg style="--c:#d98a4e;--c2:#f2d3a8;--e:#3a2c1a"><use href="#cat"/></svg>
    <svg style="--c:#a39c93;--c2:#d6d0c6;--e:#3f3a2a"><use href="#cat"/></svg>
    <svg style="--c:#34322f;--c2:#4a4743;--e:#e6c44a"><use href="#cat"/></svg>
  </div>
  <p>Sem peças soltas: status direto no papel, controles numa fita única e uma só ação sólida. A faixa usa manchas quentes de aquarela e a sombra de baixo é suave, então a cena e os gatos aparecem logo abaixo. Teste os botões.</p>
  <div class="demo" role="group" aria-label="Período do dia" id="demo"></div>
  <div class="demo" role="group" aria-label="Simular ganhos">
    <button type="button" id="gainCoins">Ganhar 12 moedas</button>
    <button type="button" id="gainScene">Concluir uma cena</button>
  </div>
</main>

<script>
const $=id=>document.getElementById(id),bar=$("bar"),demo=$("demo"),reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const P={
  madrugada:{t:"Madrugada",c:"04:56",i:'<path d="M20 17.5A8.5 8.5 0 0 1 10.5 6a8.5 8.5 0 1 0 9.5 11.5Z" fill="#f1eee6" stroke="#46587a" stroke-width="1.8" stroke-linejoin="round"/><circle cx="21" cy="6" r="1.2" fill="#f1eee6"/><circle cx="24" cy="12" r=".9" fill="#f1eee6"/>'},
  manha:{t:"Manhã",c:"08:10",i:'<circle cx="14" cy="16" r="5.2" fill="#f7dd8a" stroke="#a9763a" stroke-width="1.8"/><path d="M14 4v3M5 9l2 2M23 9l-2 2M3 17h3M22 17h3" stroke="#a9763a" stroke-width="1.8" stroke-linecap="round"/>'},
  tarde:{t:"Tarde",c:"15:40",i:'<circle cx="14" cy="13" r="6" fill="#f6c97a" stroke="#b8674a" stroke-width="1.8"/><path d="M4 22h20" stroke="#b8674a" stroke-width="1.8" stroke-linecap="round"/>'},
  entardecer:{t:"Entardecer",c:"18:20",i:'<path d="M7 20a7 7 0 0 1 14 0Z" fill="#f3b79c" stroke="#8c4a52" stroke-width="1.8" stroke-linejoin="round"/><path d="M3 23h22M14 7v3M6 11l2 2M22 11l-2 2" stroke="#8c4a52" stroke-width="1.8" stroke-linecap="round"/>'}
};
function setP(k){bar.dataset.p=k;$("pLabel").textContent=P[k].t;$("pClock").textContent=P[k].c;$("skyIco").innerHTML=P[k].i;
  demo.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===k))}
Object.keys(P).forEach(k=>{const b=document.createElement("button");b.type="button";b.dataset.k=k;b.textContent=P[k].t;b.onclick=()=>setP(k);demo.appendChild(b)});
setP("madrugada");

let level=3,total=8,done=2,coins=12253,popIdx=-1;
function setDirty(v){$("save").dataset.dirty=v;$("save").setAttribute("aria-label",v?"Salvar progresso, há alterações não salvas":"Salvar progresso")}
function sprig(){
  const step=134/(total-1);let g='<path class="stem" d="M3 19C30 12 52 24 80 17S124 13 147 18"/>';
  for(let i=0;i<total;i++){
    const x=8+i*step,y=18+2.2*Math.sin(i*.9),up=i%2===0,on=i<done;
    g+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) ${up?"rotate(-28)":"scale(1 -1) rotate(-28)"}"><path class="lf${on?" on":""}${i===popIdx?" pop":""}" d="M0 0C2 -9 10 -12 16 -10C15 -3 8 3 0 0Z"/>${on?'<path class="vn" d="M2 -2C6 -4 10 -6 13 -8"/>':""}</g>`;
  }
  $("sprig").innerHTML=g;const left=total-done;
  $("lvl").textContent=`Nível ${level}`;$("faltam").textContent=`Faltam ${left} ${left===1?"cena":"cenas"}`;
  $("level").setAttribute("aria-label",`Nível ${level}, ${done} de ${total} cenas, faltam ${left}`);
}
function showCoins(n){const s=n.toLocaleString("pt-BR");$("coins").textContent=s}
function label(){$("coinTag").setAttribute("aria-label",`${coins.toLocaleString("pt-BR")} moedas`)}
sprig();showCoins(coins);label();

$("gainCoins").onclick=()=>{
  const from=coins,to=coins+12;coins=to;label();setDirty(true);$("live").textContent="Mais 12 moedas";
  if(reduce){showCoins(to);return}
  const t0=performance.now();(function f(t){const p=Math.min((t-t0)/700,1);showCoins(Math.round(from+(to-from)*(1-Math.pow(1-p,3))));if(p<1)requestAnimationFrame(f)})(t0);
  const ic=$("coinIco");ic.classList.remove("bump");void ic.getBoundingClientRect();ic.classList.add("bump");
};
$("gainScene").onclick=()=>{
  setDirty(true);
  if(done+1>=total){level++;done=0;popIdx=-1;sprig();$("live").textContent=`Subiu para o nível ${level}`;return}
  popIdx=done;done++;sprig();$("live").textContent="Cena concluída";
};

const S='stroke="#33301f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
const lockOn=`<rect x="6" y="12" width="16" height="11" rx="3" fill="#dfe8d2" ${S}/><path d="M10 12V9a4 4 0 0 1 8 0v3" fill="none" ${S}/>`;
const lockOff=`<rect x="6" y="12" width="16" height="11" rx="3" fill="#f4ecda" ${S}/><path d="M10 12V9a4 4 0 0 1 7.6-1.7" fill="none" ${S}/>`;
const note=`<path d="M11 21V7l10-2v13" fill="none" ${S}/><ellipse cx="8.6" cy="21" rx="3" ry="2.4" fill="#b8674a" ${S}/><ellipse cx="18.6" cy="18" rx="3" ry="2.4" fill="#b8674a" ${S}/>`;
const musicOff=note+'<path d="M4 24 24 4" stroke="#f4ecda" stroke-width="5" stroke-linecap="round"/><path d="M4 24 24 4" '+S+'/>';
$("wakeIco").innerHTML=lockOn;$("musicIco").innerHTML=note;
$("saveIco").innerHTML='<path d="M5 3h11l3 3v15H5Z" fill="#f4ecda" stroke="#f4ecda" stroke-width="1.6" stroke-linejoin="round"/><path d="M8.5 13.5l2.6 2.6 4.6-5" fill="none" stroke="#3f5a43" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
function tog(btn,fn){btn.onclick=()=>{const v=btn.getAttribute("aria-pressed")!=="true";btn.setAttribute("aria-pressed",v);fn(v)}}
tog($("wake"),v=>{$("wakeIco").innerHTML=v?lockOn:lockOff;$("wakeTxt").textContent=v?"Tela ligada":"Tela desligada"});
tog($("music"),v=>{$("musicIco").innerHTML=v?note:musicOff;$("musicTxt").textContent=v?"Música ligada":"Música desligada"});
let tm;$("save").onclick=()=>{
  setDirty(false);$("saveTxt").textContent="Progresso salvo";$("live").textContent="Progresso salvo";
  clearTimeout(tm);tm=setTimeout(()=>{$("saveTxt").textContent="Salvar progresso";$("live").textContent=""},2400);
};
</script>
</body>
</html>
````
