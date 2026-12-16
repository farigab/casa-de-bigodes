# Interface de Casa de Bigodes

Este documento aplica a [direção artística](DIRECAO-ARTISTICA.md) aos controles, textos e superfícies. A pintura continua visível ao redor do jogo. O papel dá contraste à leitura e a tinta mais escura destaca a ação disponível.

Use as variáveis de [styles.css](src/styles.css) antes de criar cores ou componentes. Verifique o estilo computado na tela de destino, pois há declarações anteriores de `:root` e ajustes próprios da casa e do celular. Se a equipe alterar um valor do padrão, atualize a regra correspondente e este documento na mesma revisão.

## Cores de uso geral

| Variável CSS | Valor | Uso |
| --- | --- | --- |
| `--canvas` | `#e4e7d3` | Fundo em sálvia quando a pintura não ocupa a página toda |
| `--paper` | `#fdf7e9` | Cartões, páginas, diálogos e botões claros |
| `--paper-light` | `#fffaf0` | Luz nas bordas do papel |
| `--paper-shadow` | `#49462d1a` | Sombra translúcida do papel |
| `--line` | `#d4c7a6` | Costuras e divisórias discretas |
| `--green` | `#293b30` | Texto e ação principal nas páginas |
| `--muted` | `#515e47` | Texto de apoio |
| `--soft-green` | `#eaecda` | Manchas e fundos suaves |
| `--accent` | `#667e49` | Destaques de sálvia |
| `--gold-line` | `#b6a171` | Filetes dourados |

As cores acima organizam a interface. Uma paisagem continua a ter variações naturais de temperatura, transparência e pigmento. Evite aplicar uma redução uniforme de saturação à tela inteira.

### Pigmentos da barra da casa

| Cor | Uso |
| --- | --- |
| Creme `#f4ecda` | Faixa de papel e borda rasgada |
| Tinta `#33301f` e tinta suave `#554e3b` | Período, hora, saldo e unidades |
| Sálvia `#7f9a7a` e verde escuro `#3f5a43` | Vegetação, progresso e fundo do comando de salvar |
| Terracota `#b8674a` e rosa antigo `#c98b8b` | Gota de alteração pendente e pequenos detalhes afetivos |
| Azul `#5e7391` | Foco de teclado |
| Ouro `#e6c071`, aro `#946a2a`, patinha `#7d5222` e tinta `#8c5f2a` | [Moeda de patinha](src/assets/wallet-coin.svg) e sublinhado do saldo |

### Períodos do dia

[worldTime.ts](src/worldTime.ts) determina a fase e a luz pela hora local. O relógio em [HouseMap.tsx](src/HouseMap.tsx) usa quatro pinturas em seis fases. As cinco manchas da barra são as variáveis `--bar-b1` a `--bar-b5` de [styles.css](src/styles.css). A madrugada e a noite compartilham uma paleta. O amanhecer e o entardecer compartilham outra.

| Início local | Fase | Relógio | Manchas na ordem da barra |
| --- | --- | --- | --- |
| 00h | Madrugada · `late-night` | [Lua](src/assets/clock/night.svg) | `#f0dcc0` `#e9d3c4` `#dfe3cc` `#efe0b8` `#e6d2d2` |
| 05h | Amanhecendo · `dawn` | [Sol nascendo](src/assets/clock/dawn.svg) | `#ecc3b0` `#cdc3d4` `#efd4b4` `#e8bfae` `#c6c6d8` |
| 07h | Manhã · `morning` | [Sol](src/assets/clock/sun.svg) | `#f4e2ae` `#e3e6c2` `#f3d6c0` `#f6e8bd` `#efd6c6` |
| 12h | Tarde · `afternoon` | [Sol](src/assets/clock/sun.svg) | `#f1d6a4` `#efc9a4` `#dfe3c4` `#f4dca8` `#ecc7b4` |
| 17h | Entardecer · `dusk` | [Pôr do sol](src/assets/clock/dusk.svg) | Mesmas do amanhecer |
| 20h | Noite · `night` | [Lua](src/assets/clock/night.svg) | Mesmas da madrugada |

## Tipografia e texto

| Função | Família e peso | Referência de tamanho |
| --- | --- | --- |
| Títulos e momentos narrativos | `var(--serif)`, que usa Georgia, Times New Roman e serifada do sistema, peso 400 | 25 px no título da lembrança |
| Números e período | `var(--serif)`, peso 600 | 26 px no saldo e 22 px no período em tela ampla |
| Instruções e texto corrido | Karla local, Segoe UI e sem serifa do sistema, pesos 400 a 600 | 14 a 16 px |
| Comandos e rótulos | Karla, pesos 600 a 700 | 15 px para salvar, 14 px para a hora e 13 px para apoio |

Use os [arquivos locais da Karla](public/fonts/). Para texto novo, mantenha pelo menos 13 px. Use `font-variant-numeric: tabular-nums` em valores que mudam.

Escreva em português brasileiro, com maiúscula inicial e frases curtas. Use o infinitivo para ações, como “Salvar progresso”, e o particípio para confirmações, como “Progresso salvo”. Mantenha o mesmo vocabulário no botão, no estado e no anúncio. Em um erro, explique o que aconteceu e ofereça uma ação. Em uma coleção vazia, dê uma pista útil.

## Forma, textura e movimento

- Use cantos levemente diferentes na mesma peça. Na barra, o botão de salvar usa `20px 24px 18px 26px / 24px 18px 26px 20px`, borda de 2 px em `#2d4331` e relevo interno de 4 px. Para separar itens de uma lista, experimente primeiro uma costura leve.
- Preserve o grão discreto da faixa de papel. A textura atual usa ruído fractal com frequência 0,9, duas oitavas e 35% de opacidade em `multiply`. A borda inferior projeta sombra translúcida de `0 3px 4px rgba(70,60,50,.16)`. Ornamentos não interceptam cliques.
- Reserve CSS e SVG para o papel, os estados, os filetes e símbolos simples. Use ilustrações pintadas em gatos, móveis, vinhetas e ambientes. Evite relevo plástico, brilho metálico, preto intenso e sombras pesadas.
- Use espaçamentos de 8, 10, 14 ou 16 px conforme a densidade. Nos controles da barra, busque 48 px de área de toque. O botão principal tem 52 px de altura mínima na versão ampla.

| Gesto | Duração de referência | Resultado |
| --- | --- | --- |
| Passar o cursor | 150 ms | Elevação discreta |
| Ganhar moedas | 500 ms | Salto da moeda de cerca de 4 px |
| Contar valores ou revelar uma folha | 700 ms | Desaceleração suave |
| Trocar a luz | 800 ms | Transição gradual entre períodos |

Com `prefers-reduced-motion`, exiba o valor final imediatamente e dispense os movimentos decorativos. Preserve a confirmação visual da ação.

## Componentes

| Peça | Comportamento esperado |
| --- | --- |
| Barra da casa | Deixe os gatos visíveis logo abaixo da borda. Agrupe controles secundários na fita com costuras. Dê o maior peso visual à ação principal. |
| Relógio | Em tela ampla, ícone de 44 px dentro do espaço de 46 px, período em Georgia e hora em Karla. Em tela estreita, preserve a hora e o ícone. O nome acessível reúne período e hora. |
| Galho do nível | Uma folha por cena. Preencha as concluídas e mantenha contorno nas pendentes. Informe o progresso também em texto, inclusive ao mudar de nível. |
| Saldo | Moeda de 36 px em tela ampla, número com separador de milhar em pt-BR e traço de tinta. Confira saldos longos antes de ocultar a unidade no celular. |
| Tela e música | Use ícone, rótulo e `aria-pressed` nos alternadores. Distinga “Manter tela ligada” de “Tela mantida ligada”. Identifique os controles que só mostram ícones. |
| Capas musicais | Use a arte quadrada da faixa atual em 100 × 100 px. A mesma imagem aparece no seletor e na loja. Permita alternar entre **Ver vídeo** e **Ver capa**. Com movimento reduzido, mostre o título uma só vez e permita a quebra de linha. |
| Brincadeira | Centralize o contador na parte alta do arco imersivo. Mantenha a pena visível sobre o piso claro e preserve o botão de 58 × 78 px ao reduzir a pintura. |
| Biblioteca | Mantenha miniatura e destaque em 3:2. Em telas baixas, deixe o cabeçalho rolar com a página para liberar o espaço da pintura. |
| Salvar | Use gota terracota para alteração pendente. Confirme o sucesso em texto. Em falha, preserve o aviso e permita tentar novamente. |
| Retorno à casa | Página de papel com lavagens suaves, saldo em destaque e acontecimentos em linhas de caderno. Preserve uma ação clara para continuar. |
| Caderno de conquistas | Use a proporção 3:2 para os objetos e cenas. No Álbum de lugares, use 3:1. Mostre o progresso em texto e na barra. A lupa aparece nas conquistas reveladas e nas vistas dos lugares ao passar o cursor ou dar foco, e fica visível em telas de toque. |
| Álbum | Preserve toda a ação no recorte. Apenas lembranças reveladas têm lupa. Na ampliação, reserve espaço para título e fechamento, inclusive no celular horizontal. |

## Verificação da interface

- [ ] Meça o contraste nas seis fases para elementos afetados pela luz. Use como metas 4,5:1 para texto e 3:1 para ícones e contornos essenciais.
- [ ] Expresse estados também por texto, ícone ou forma. Para números animados, forneça o valor final ao leitor de tela. Use `aria-live="polite"` para alterações importantes.
- [ ] Confira ordem de navegação, fechamento de diálogos e retorno do foco. A referência de foco é um contorno de 3 px em `#5e7391` com deslocamento de 3 px, voltado para dentro quando a borda recorta o controle.
- [ ] Teste nomes longos, telas pequenas e movimento reduzido. Verifique se a textura preserva a leitura dos textos e se a navegação deixa o foco da pintura visível.

## Arquivo de projeto

<details>
<summary>Protótipo histórico da barra superior</summary>

O exemplo abaixo preserva o estudo original, com fontes provisórias, gatos esquemáticos e um relógio simplificado. Para desenvolver a interface atual, use as seções acima e os componentes em [main.tsx](src/main.tsx) e [HouseMap.tsx](src/HouseMap.tsx). A [demonstração externa](https://claude.ai/artifact/JrRvXTtFrPHQsPHQdFLsVd) também é histórica.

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

</details>
