# Casa de Bigodes

Jogo idle de navegador feito com React, TypeScript e Vite.

## Padrão visual

**Antes de alterar qualquer elemento visual, consulte a [direção artística](DIRECAO-ARTISTICA.md).** Casa de Bigodes é um livro ilustrado em aquarela. Use o [vale da casa inicial](src/assets/vale.webp) para comparar a qualidade dos cenários, os [retratos atuais](src/assets/retratos.webp) para a identidade dos gatos e as [lembranças](src/assets/album/) para a luz e os gestos. Confira o resultado em computador e celular.

| Trabalho | Documento |
| --- | --- |
| Arte, composição, acabamento e verificação | [Direção artística](DIRECAO-ARTISTICA.md) |
| Cores, tipografia, componentes, movimento e acessibilidade | [Padrão de interface](DIRECAO-ARTISTICA-TOKENS.md) |
| Arquivos ativos, transparência e recortes | [Inventário das artes](MAPA-ARTES-2D.md) |
| Preparação de novas pinturas e histórico de geração | [Prompts de aquarela](PROMPTS-AQUARELA.md) |
| Análise das referências e decisões da revisão | [Revisão artística](REVISAO-ARTISTICA.md) |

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

O backend Go fica em `backend/`. Ele cuida das contas, sessões e saves; o Supabase é usado somente como PostgreSQL. Consulte [backend/README.md](../backend/README.md) para configurar o login Google e produção.

Abra o endereço informado pelo Vite. A tela inicial pede login ou cadastro antes da adoção. Depois, escolha um perfil de temperamento, uma raça e pelagem visual entre oito modelos, dê um nome ao gato e adote-o; essa aparência fica salva na conta e não desbloqueia visitantes raros. Os demais gatos podem ser encontrados na porta conforme você prepara os ambientes e faz a casa crescer. Na casa, use **Casa toda**, **Sala**, **Cozinha**, **Quarto** e **Quintal** para explorar o mapa 3D. Clique nos gatos e nos objetos para abrir suas fichas. Para mover um móvel, mantenha o mouse ou o dedo sobre ele até entrar no modo de decoração e arraste para um lugar destacado. Também é possível abrir **Decorar**, selecionar um objeto no inventário e escolher um ponto destacado no mapa. O mapa tem controles de zoom e acompanha o relógio local: amanhece gradualmente entre 5h e 7h e anoitece entre 17h e 20h; o indicador mostra amanhecer, sol da manhã e da tarde, anoitecer, noite ou madrugada. O ciclo de progresso dura um minuto; depois dele, o gato pode descobrir uma cena para o álbum. Feche a aba por pelo menos um ciclo e reabra o mesmo endereço para ver o resumo da ausência.

Os gatos escolhem novos destinos a cada poucos segundos: passeiam pelos quatro ambientes, investigam móveis conforme sua curiosidade e, quando são sociáveis, se aproximam uns dos outros. Todos usam a mesma base de movimento com aceleração, frenagem, curvas suaves, colisões e desvio entre gatos; personalidade e velocidade vêm de atributos individuais. A interface respeita a preferência de movimento reduzido do dispositivo.

O catálogo tem 24 objetos. Os gatos podem cochilar na rede, atravessar o túnel, beber na fonte e brincar com objetos como o novelo e o circuito de bolinha. Para ver uma interação no mapa, abra a ficha de um objeto posicionado, escolha um gato e use **Convidar**.

Clique em um gato para ver seu traço, atributo e nível de afeto. Faça carinho ou apresente um objeto para ver a reação dele. Carinho rende mais afeto, enquanto acertar um favorito rende mais XP. A ficha revela um favorito no nível 2 de afeto, outro no nível 3 e uma cena especial no nível 4. O nível do atributo sobe com XP. Nos ciclos pares, cada gato que usa um móvel rende uma moeda, além do bônus da propriedade, quando houver.

Em **Jogos**, a primeira atividade é **Meow City**, uma aventura de gatos em canvas. Defenda a águia em duas fases, enfrente quatro tipos de ratos, quebre tijolos, colete seis tipos de power-up e melhore seu armamento. O gato se move e dispara com controles de teclado ou de toque. Efeitos arcade sintetizados acompanham disparos, impactos, explosões, power-ups e mudanças de fase; eles respeitam as configurações de som do jogo.

As cenas inéditas sobem o nível da casa, que amplia a capacidade de moradores e libera novos objetos. Os visitantes deixam bilhetes em verso no **Caderno de gatos**. Leia as pistas e experimente combinações entre os ambientes. Quando um visitante aparecer, abra a ficha dele e use **Adotar**.

`npm test` verifica a simulação com um relógio controlado. `npm run build` verifica os tipos e gera o site em `dist/`.

O modo visitante mantém o progresso no navegador. Ao entrar em uma conta, o jogo sincroniza o save com a API e pode ser continuado em outro dispositivo. O estado tem revisão para evitar sobrescrever silenciosamente um save atualizado em outro lugar.

A música ambiente toca nos modos **Tudo** e **Só música**. As faixas em vídeo de `public/bgm/` são carregadas uma por vez pelo navegador, seguem em sequência e voltam à primeira no fim da lista. No player, escolha uma faixa nos cartões visuais e use anterior, próxima ou play/pausa. A capa pintada identifica a faixa no player e na loja de mapas. Na faixa atual, **Ver vídeo** exibe o clipe original sem duplicar o áudio. **Ver capa** volta à aquarela. O build copia os arquivos para `dist/bgm/`. As músicas sem sufixo de mapa são gerais; uma faixa com ` - Nome do mapa` no arquivo é exclusiva daquela propriedade. A loja informa que comprar o mapa também libera essa faixa, que entra na sequência enquanto o jogador estiver nele.

Os gatos miam de vez em quando enquanto a casa está aberta e respondem com miados, trinados ou ronrons quando são adotados, recebem carinho ou brincam. Em **Som da casa**, escolha **Só gatos** ou ajuste o volume de **Gatos**; os sons são sintetizados no navegador e não precisam de arquivos extras.
