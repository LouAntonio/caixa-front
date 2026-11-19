# Sincronização: ligada ao servidor da loja

Estado a 18/11/2026 (Fase 5). Os dados de cada loja ficam **primeiro no telemóvel**, e o servidor da mesma origem (`docs/SERVIDOR.md`) guarda a cópia da loja: os telemóveis juntam-se quando há rede, e sem rede nada pára — a fila espera no telemóvel. A demonstração continua local e nunca sincroniza.

## Para que serve

- Vários telemóveis na mesma loja, com os mesmos produtos, clientes e vendas.
- Uma cópia automática no servidor: um telemóvel perdido ou roubado já não leva a loja consigo (e a app repõe-se num aparelho novo a partir da conta).
- O painel do fundador com os números do piloto (lojas activas, vendas, retenção).

## O que já está pronto

1. **Cada registo tem identificação única** (um código aleatório, UUID) e as datas de criação e de alteração. As vendas e os pagamentos guardam também o telemóvel onde foram feitos.
2. **A lista do que se partilha e do que nunca sai do telemóvel**, tabela a tabela (`src/data/sync/tables.ts` no telemóvel, `back/src/sync/tables.ts` no servidor — o mesmo allowlist nos dois lados). Um teste garante que nenhuma tabela nova fica esquecida.
3. **A fila de alterações** (`src/data/sync/outbox.ts`). Enquanto há conta e a loja real está aberta (`SyncBridge`), cada registo mudado fica apontado, seja qual for o ecrã que o mudou. Quando o servidor confirma que recebeu, sai da fila. Se mudou outra vez entretanto, fica, para seguir no envio seguinte. **Na demonstração continua desligada.**
4. **As regras para juntar** os dados de dois telemóveis (`src/domain/sync-merge.ts` no telemóvel, `back/src/sync/merge.ts` no servidor — o mesmo código nos dois lados). Estão descritas em baixo.
5. **Receber as alterações dos outros telemóveis** (`src/data/sync/batch.ts`):
   - junta cada registo com a cópia do telemóvel;
   - volta a calcular o stock e as dívidas dos clientes a partir dos factos;
   - escreve no registo de alterações as versões que foram substituídas.
     O que chega do servidor não volta a entrar na fila.
6. **O motor** (`src/data/sync/engine.ts`), que é quem fala com a API:
   - a primeira vez: cria a loja na conta, recebe primeiro a cópia do servidor (um telemóvel novo junta-se à loja que já existe), depois envia tudo o que tem de uma vez;
   - para aí frente: envia só a fila, em páginas de 500, e levanta do servidor o que os outros telemóveis mudaram, avançando o cursor (`caixa.sync.cursor.<loja>` no localStorage);
   - tenta de 60 em 60 segundos, quando o telemóvel fica «online», e sempre que se carrega em «Sincronizar agora» no ecrã «Mais»;
   - sem rede ou com o servidor em baixo fica «Sem rede — as alterações ficam na fila»: nunca bloqueia vender.
7. **Um teste com dois «telemóveis»:**
   - cada um vende e muda produtos sem rede;
   - depois trocam as alterações e têm de acabar com a mesma loja: as mesmas vendas, os mesmos preços, o mesmo stock e as mesmas dívidas;
   - no fim, uma anulação feita num tem de chegar ao outro.
   E o teste do motor (`engine.spec.ts`) contra um servidor de mentira: primeira sincronização, fila que esvazia, telemóvel novo que recebe, e falha de rede que não perde nada.

## Regras para juntar (em português simples)

- **Factos** (vendas, pagamentos de clientes, movimentos de stock, devoluções, compras, pagamentos a fornecedores, saídas, fechos do dia, pagamentos ao INSS, lotes e registo de alterações):
  - nunca se perdem nem se apagam;
  - os únicos passos que dão depois de criados, anular e confirmar, só andam para a frente: uma venda anulada num telemóvel fica anulada em todos;
  - se dois telemóveis anularem a mesma venda, conta a primeira anulação, com o seu motivo.
- **Registos que se editam** (produtos, clientes, fornecedores, definições e funcionários):
  - fica a versão mais recente;
  - a outra fica escrita no registo de alterações, por exemplo «Mudado noutro telemóvel da loja — Óleo: nome «Óleo de cozinha» → «Óleo vegetal»»;
  - arquivar também só anda para a frente: um produto arquivado num telemóvel não volta por ter sido editado noutro.
- **O stock de cada produto e a dívida de cada cliente** calculam-se em cada telemóvel a partir dos factos. Nunca se copiam.
  - Para isto, vender (ou fazer uma entrada de stock) já não conta como «alteração» do produto.
  - Pela mesma razão, lembrar um cliente por WhatsApp já não conta como alteração do cliente.
- **Nunca saem do telemóvel:**
  - os códigos: o código do dono, os códigos dos funcionários e a chave das cópias;
  - a cópia guardada antes de recuperar;
  - os contadores e avisos do telemóvel;
  - o carrinho, as vendas em espera e a contagem de stock em curso;
  - o registo de erros e as contas guardadas dos clientes (calculam-se de novo).

## Como funciona, por passos

1. A loja cria a conta (ou entra nela) no site; a app no telemóvel liga a fila (`startTracking`) pelo cartão «Sincronização» de «Mais».
2. **A primeira sincronização:** o telemóvel cria a loja no servidor (com o nome que já tem nas definições), recebe primeiro a cópia do servidor e só depois envia tudo o que tem (`snapshotBatch`). É também esta primeira sincronização que serve para repor a loja num telemóvel novo.
3. Depois, sempre que há rede:
   - o telemóvel envia o que está na fila (`pendingChanges` e `buildBatch`), em páginas de 500;
   - o servidor guarda e responde (o mesmo `mergeRecords` do telemóvel);
   - o telemóvel tira da fila o que foi recebido (`acknowledge`).
4. O telemóvel recebe do servidor o que os outros telemóveis mudaram (`sync.pull` com o seu cursor), e aplica-o (`applyBatch`).
5. Sem rede, nada pára: vende-se como sempre e a fila espera — o cartão de «Mais» diz quantas alterações estão por enviar.

## Limites conhecidos

- **O mesmo produto mudado em dois telemóveis antes de sincronizarem:** fica a versão mais recente inteira, não campo a campo. Fica escrito no registo de alterações. Se acontecer muito no piloto, passa-se a guardar a data de cada campo.
- **Números das vendas:**
  - cada telemóvel numera as suas, por isso dois telemóveis podem ter uma «venda n.º 12»;
  - a verificação dos dados já aceita isto; no piloto, o número pode levar a letra do telemóvel (por exemplo «A-12»);
  - o mesmo vale para as compras e as devoluções.
- **Códigos de barras da loja:** com vários telemóveis, o servidor tem de os dar, ou cada telemóvel recebe o seu intervalo.
- **Recuperar uma cópia de segurança** num telemóvel que sincroniza envia tudo de novo, mas não apaga do servidor o que a cópia não tinha. A regra para este caso decide-se com o servidor.
- **O relógio:** as datas vêm do telemóvel, e um relógio errado pode fazer uma versão antiga parecer a mais recente. A app já avisa quando o relógio anda para trás; o servidor pode corrigir com a sua hora.
- **Segurança e privacidade:**
  - com servidor, cada loja só pode ver os seus dados (a API só responde a sessões autenticadas, sempre da própria loja), e a ligação é cifrada (HTTPS);
  - os nomes e telefones dos clientes passam a ir para o servidor, por isso os Termos e a Política de privacidade têm de o dizer (rever com o advogado, Lei n.º 22/11).

## O que falta decidir (fundador)

**18/11/2026:** o servidor já está escolhido: **o servidor próprio do fundador, em Docker**, com a base de dados no Neon (PostgreSQL) — ver `docs/SERVIDOR.md`. O site, a app e a API ficam todos no mesmo domínio, sem CORS.

Ainda por decidir:

- **Onde ficam os dados** (país do servidor) e o que a Lei n.º 22/11 exige — rever com o advogado, sobretudo porque os nomes e telefones dos clientes passam a ir para o servidor (os Termos e a Política de privacidade já o dizem, mas querem revisão).
- **O endereço próprio da app** (ponto C7 da auditoria). Deve ficar escolhido antes das lojas reais.
- **A conta de e-mail que envia** os avisos (Resend) — confirmar o domínio e os limites do plano.
