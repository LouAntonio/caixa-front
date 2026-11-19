# O que comprar para o servidor

Lista para o fundador, preparada na Fase 6 (quando a passagem para o servidor próprio ficou pronta). Os preços são indicativos: **confirme no site de cada serviço no dia da compra**, porque mudam.

## Resumo

| O quê                                                         | Para quê                                                                                                          | Custo (orientação)                                                                                                          | Quando                                            |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| **Endereço próprio da app** (domínio, por exemplo `caixa.ao`) | O site, a app e a API ficam todos no mesmo endereço. Tem de ser o definitivo antes das lojas reais.                 | `.ao`: entre cerca de 20.000 e 40.000 Kz por ano, conforme o registador (pedem NIF ou BI). `.com`: cerca de 10 a 15 USD/ano. | **Primeiro**, antes de tudo.                      |
| **Servidor** (VPS, 1 vCPU / 1–2 GB)                           | Corre os dois contentores Docker da plataforma (site+app e API). É a máquina das lojas reais.                       | Entre cerca de 5 e 15 USD por mês (Hetzner, DigitalOcean, OVH, Azure…).                                                     | Antes da primeira loja real a usar contas.        |
| **Base de dados** (Neon, plano Free ou Launch)                | Postgres gerido: contas por loja, sincronização dos telemóveis e o painel do piloto. Cópias automáticas incluídas.  | Free: suficiente para ligar e testar. Launch: a partir de cerca de 19 USD/mês, com mais ramos e retenção.                    | Junto com o servidor.                             |
| **Envio de e-mails** (Resend)                                 | Verificação de e-mail, recuperação de palavra-passe e magic link.                                                  | Grátis até 3.000 e-mails/mês (plano Free).                                                                                   | Junto com a base de dados.                        |
| **Certificado HTTPS** (Let's Encrypt, gratuito)               | Ligação segura (obrigatória: a app só comunica por origem segura).                                                 | Grátis, renovado sozinho com o certbot.                                                                                      | Depois de o domínio apontar para o servidor.      |
| SMS (entrar com o número de telefone)                         | Mais simples para quem não usa e-mail.                                                                            | Pago por mensagem.                                                                                                           | **Não agora**: só com a sua aprovação, mais tarde. |

## Como está montado (ver `docker-compose.yml` na raiz)

```
nao-telemovel  →  nginx (contentor "web")  →  ficheiros do site e da app (/ e /app)
                        └── /api  →  API NestJS (contentor "api")  →  Neon (Postgres, remoto)
```

- **Uma só origem:** o nginx serve as páginas e encaminha `/api` para a API. É por isso que não há CORS e o `connect-src 'self'` da app se mantém verdadeiro.
- **Dois contentores, nada mais:** não há Redis, nem fila, nem armazenamento de ficheiros — a base de dados é a do Neon e as variáveis todas estão em `back/.env`.
- **Levantar na máquina:**

  ```bash
  git clone <repositorio> && cd caixa
  cp back/.env.example back/.env   # preencher (ver abaixo)
  docker compose up -d --build
  ```

- **Saúde:** `docker compose ps` (o contentor da API tem healthcheck em `/api/health`); a documentação da API fica em `/docs`.

## `back/.env` em produção

| Variável             | Valor em produção                                                            |
| -------------------- | ---------------------------------------------------------------------------- |
| `DATABASE_URL`       | ligação do Neon (o projecto novo, **sem** dados do projecto antigo)           |
| `BETTER_AUTH_SECRET` | gerado: `openssl rand -base64 32`                                            |
| `BETTER_AUTH_URL`    | `https://<dominio>`                                                          |
| `FRONT_URL`          | `https://<dominio>` (os links de e-mail apontam para aqui)                    |
| `CORS_ORIGINS`       | `https://<dominio>` (em produção é a mesma origem)                            |
| `RESEND_API_KEY`     | chave do Resend                                                              |
| `RESEND_FROM`        | domínio verificado no Resend (ex.: `Caixa <avisos@caixa.ao>`)                 |
| `GOOGLE_CLIENT_*`    | opcionais (entrar com Google)                                                |
| `ADMIN_EMAIL`/`ADMIN_PASSWORD` | conta do administrador criada pelo seed                           |

## Onde ficam os dados (a região)

- O Neon **não tem região em África**. As mais perto são na Europa (Frankfurt, Paris, Londres, Irlanda…) e em São Paulo.
- **Proposta: Europa, numa região da União Europeia** (por exemplo Frankfurt), por causa das regras de protecção de dados da União Europeia (RGPD). A sincronização corre em segundo plano: a distância não se nota ao vender.
- **Lei n.º 22/11 (protecção de dados, Angola):**
  - enviar dados para um país com protecção adequada exige **notificar** a Agência de Protecção de Dados (APD);
  - para um país sem protecção adequada é preciso **autorização prévia** da APD.
  - Há uma proposta de lei nova (versão de 2025) que pode mudar isto.
  - **Confirmar com o advogado antes de pôr dados reais na nuvem.**
  - A Política de privacidade tem de passar a dizer que os nomes e telefones dos clientes vão para o servidor.

## Ordem sugerida

1. **Escolher e comprar o endereço.**
2. **Rever com o advogado:** a Política de privacidade e a notificação (ou autorização) da APD.
3. **Comprar o servidor** e apontar o domínio para ele (A/AAAA no registador).
4. **Criar a conta no Neon** (em nome do fundador ou da empresa, com a sua própria palavra-passe), escolher a região e copiar a ligação para `back/.env`.
5. **Criar a conta no Resend** e verificar o domínio de envio.
6. **Levantar a stack** (`docker compose up -d --build`), pôr o HTTPS (certbot) e correr as migrações/seed (`npx prisma migrate deploy && npx prisma db seed` dentro do contentor da API).
7. **Depois:** o painel do piloto e as contas por loja já funcionam pela API (`/api/admin/*`).

## Fontes (consultadas na Fase 6)

- Preços do Neon: [neon.com/pricing](https://neon.com/pricing).
- Let's Encrypt / certbot: [certbot.eff.org](https://certbot.eff.org/).
- Resend (planos): [resend.com/pricing](https://resend.com/pricing).
- Domínios `.ao`: [DNS.AO](https://dns.ao/ao/noticias/comunicado-venda-de-novos-dominios/), [registar.ao](https://www.registar.ao/dominios/ao?language=english), [novaweb.ao](https://novaweb.ao/dominios), [angoweb.ao](https://angoweb.ao/cart.php?gid=registerdomain).
- Lei n.º 22/11: [lex.ao](https://lex.ao/docs/assembleia-nacional/2011/lei-n-o-22-11-de-17-de-junho/); proposta de 2025: [angolex.com](https://www.angolex.com/paginas/projecto-lei/proposta-de-lei-de-proteccao-de-dados-pessoais-versao-2025a.html).
