# TrainUp

O acompanhamento de treinos entre Personal Trainers e alunos costuma ficar espalhado em planilhas, mensagens e anotações manuais, dificultando enxergar progressão de carga, estagnação e assiduidade. O **TrainUp** centraliza esse fluxo em uma plataforma web única: gestão de alunos e fichas, execução de treinos com registro de séries, análise automática de evolução, relatórios em PDF, agenda de aulas e controle de acesso por catraca virtual simulada.

![Status](https://img.shields.io/badge/Status-Sprint%203%20%2F%20v1.0.0-1A73C8)
![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?logo=githubactions&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)

---

## Sumário

- [Escopo do MVP](#escopo-do-mvp)
- [Funcionalidades](#funcionalidades)
- [Stack](#stack)
- [Arquitetura](#arquitetura)
- [Início rápido (Docker)](#início-rápido-docker)
- [Desenvolvimento local](#desenvolvimento-local)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Contas de demonstração](#contas-de-demonstração)
- [Catraca virtual](#catraca-virtual)
- [Ciência de dados e relatórios](#ciência-de-dados-e-relatórios)
- [API](#api)
- [Testes e CI](#testes-e-ci)
- [Segurança](#segurança)
- [Limitações conhecidas](#limitações-conhecidas)
- [Documentação](#documentação)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Equipe e sobre o projeto](#equipe-e-sobre-o-projeto)

---

## Escopo do MVP

O MVP (**v1.0.0**) entrega de ponta a ponta o ciclo completo da academia integrada às disciplinas do curso:

- **Incluído no MVP:** autenticação JWT com dois perfis (`personal` e `aluno`), vínculo por código de convite com aprovação, gestão de alunos, catálogo e fichas de treino, execução de sessões com retomada após recarregar a página, cálculo automático de evolução de carga e estagnação (Ciência de Dados), relatórios consolidados com exportação em PDF, agenda de aulas, catraca virtual simulada com máquina de estados persistida e painel estilo SCADA (Automação Industrial), empacotamento Docker Compose e implantação em nuvem AWS EC2 (Computação em Nuvem).
- **Explicitamente fora do MVP:** pagamentos, chat interno, hardware físico de catraca (RFID/QR), aplicativo móvel nativo e envio real de e-mails (SMTP).

---

## Funcionalidades

### Personal Trainer
- Painel geral com visão dos alunos vinculados, solicitações pendentes e operação do dia
- Gestão de alunos: cadastro, **edição de dados no perfil do aluno**, remoção em cascata e **aprovação/recusa de solicitações de vínculo**
- Catálogo base de 32 exercícios (somente leitura) + biblioteca própria por personal (com validação de duplicidade na criação e na edição) e montagem de fichas de treino
- Agenda de aulas com bloqueio de conflito de horário e controle de status (`AGENDADO → CHECKIN → CONCLUIDO` ou `CANCELADO`)
- Perfil individual do aluno com gráficos de evolução de cargas
- **Alertas de estagnação** quando o aluno fica `N` sessões sem bater recorde de carga
- **Relatórios** de evolução por período com observação do personal e exportação em **PDF**
- Monitoramento da **catraca virtual** (logs SCADA, estatísticas do dia, simulador de 5 cenários e rearme após bloqueio)

### Aluno
- Início com a ficha do dia (no fuso `America/Sao_Paulo`) e próximos agendamentos
- Execução do treino com registro de séries (carga e repetições), resumo final com recordes e **retomada automática da sessão em andamento caso a página seja recarregada**
- Gráficos de **evolução** por exercício
- Solicitação de vínculo com um personal usando código de convite de 8 caracteres
- **Check-in** na catraca virtual para liberar acesso à aula agendada e confirmação de passagem
- Dicas educativas de nutrição e recuperação conforme o objetivo (ganho de massa, emagrecimento, resistência, saúde), sempre acompanhadas de aviso para orientação profissional

### Geral
- Autenticação JWT com revogação de tokens no logout, na redefinição de senha e na troca de senha via edição de usuário
- Controle de acesso estrito por perfil (`personal` / `aluno`) e isolamento entre personais
- Datas gravadas em UTC no banco e exibidas/agrupadas no fuso `America/Sao_Paulo`

---

## Stack

| Camada | Tecnologias |
| --- | --- |
| **Backend** | Python 3.12, FastAPI, SQLAlchemy 2, Alembic, Pydantic 2, python-jose (JWT), bcrypt, ReportLab (PDF) |
| **Frontend** | React 18, Vite 5, React Router 6, Tailwind CSS 3, Recharts, Axios, lucide-react |
| **Banco de dados** | PostgreSQL 16 (Docker) · SQLite (desenvolvimento local e testes automatizados) |
| **Infraestrutura** | Docker Compose, Nginx 1.27 (reverse proxy + SPA estática), AWS EC2 (Amazon Linux 2023 + `code-server`) |
| **Qualidade** | pytest + pytest-cov, Vitest + Testing Library, Ruff, GitHub Actions |

---

## Arquitetura

```text
 Navegador ──► Nginx :80 (EC2 :81) ──┬──► /        → SPA React (build estático)
                                     └──► /api/*   → FastAPI :8000 (rede interna)
                                                        │
                                                        └──► PostgreSQL :5432 (rede interna)
```

Por padrão (`docker-compose.yml`), **somente o Nginx é exposto** (`80:80` no ambiente local; na instância AWS EC2, `code-server` ocupa a porta `80` e o TrainUp é publicado na porta `81`). Backend e banco ficam isolados na rede interna do Compose. As migrações do Alembic (`0001_baseline` e `0002_token_version`) rodam automaticamente na inicialização da API.

---

## Início rápido (Docker)

> Para o passo a passo completo — incluindo implantação na **AWS EC2 (Amazon Linux)**, configuração de Security Group, uso do `code-server`, roteiro de teste e solução de problemas — consulte o **[Manual de Instalação (`docs/MANUAL_INSTALACAO.md`)](./docs/MANUAL_INSTALACAO.md)**.

Pré-requisitos: [Git](https://git-scm.com/) e [Docker](https://docs.docker.com/get-docker/) com Docker Compose (testado com Git `2.54.0`, Docker `29.8.0` e Docker Compose `v5.5.1`).

```bash
# 1. Clone e acesse o repositório
git clone https://github.com/pedrinque-dev/trainUp.git
cd trainUp

# 2. Configure o ambiente a partir do modelo
cp .env.example .env
#    edite o .env e defina, no mínimo, SECRET_KEY e POSTGRES_PASSWORD
openssl rand -hex 32     # use a saída como SECRET_KEY

# 3. Suba os serviços
docker compose up -d --build
```

Acesse:

| Recurso | URL local | URL na EC2 |
| --- | --- | --- |
| Aplicação | `http://localhost` | `http://<IP_PUBLICO>:81` |
| Swagger (se `ENABLE_DOCS=true`) | `http://localhost/api/docs` | `http://<IP_PUBLICO>:81/api/docs` |
| Health check | `http://localhost/api/health` | `http://<IP_PUBLICO>:81/api/health` |

Para expor também a API (`:8000`) e o banco (`:5432`) no host durante o desenvolvimento:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build
```

Para parar os contêineres preservando os dados (`-v` apaga permanentemente o volume do banco):

```bash
docker compose down
```

---

## Desenvolvimento local

Sem Docker, o backend usa SQLite (`trainup.db`) por padrão.

### Backend

Pré-requisito: Python 3.12+.

```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload
```

API em `http://127.0.0.1:8000` · documentação em `http://127.0.0.1:8000/api/docs`.

### Frontend

Pré-requisito: Node.js 22+.

```bash
cd frontend
npm ci
npm run dev
```

App em `http://localhost:5173` (o Vite faz proxy de `/api` para `http://localhost:8000`).

### Atalhos para Windows

Os scripts `run_backend.bat` e `run_frontend.bat` (na raiz) criam o ambiente virtual, instalam as dependências e iniciam cada serviço com um duplo clique.

---

## Variáveis de ambiente

Definidas no arquivo `.env` (modelo completo em [`.env.example`](./.env.example) e detalhamento em [`docs/MANUAL_INSTALACAO.md`](./docs/MANUAL_INSTALACAO.md)):

| Variável | Descrição | Padrão |
| --- | --- | --- |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | Credenciais do PostgreSQL | `trainup` |
| `APP_ENV` | `development`, `production` ou `test`. Em `production`, a API **não inicia** sem `SECRET_KEY` (mín. 32 caracteres) | `development` |
| `SECRET_KEY` | Chave de assinatura dos JWT. Gere com `openssl rand -hex 32` | — |
| `PERSONAL_SIGNUP_CODE` | Código exigido para cadastrar novos Personal Trainers. Vazio desabilita o cadastro público de personal | — |
| `SEED_DEMO` | Cria contas e dados de demonstração quando o banco inicia vazio. **Use `false` em produção real** | `true` |
| `ENABLE_DOCS` | Habilita Swagger e OpenAPI em `/api/docs` | `true` |

Opções adicionais do backend (em `backend/app/core/config.py`) incluem: `ACCESS_TOKEN_EXPIRE_MINUTES`, `CORS_ORIGINS`, `TIMEZONE`, `LOGIN_MAX_ATTEMPTS`, `LOGIN_MAX_ATTEMPTS_PER_EMAIL`, `LOGIN_WINDOW_SECONDS`, `STAGNATION_N`, `CHECKIN_EARLY_MIN`, `CATRACA_OPEN_SECONDS`, `CATRACA_MAX_DENIALS` e `CATRACA_BLOCK_SECONDS`.

---

## Contas de demonstração

Com `SEED_DEMO=true`, a API popula o banco vazio com 32 exercícios base, 2 catracas, um personal, 6 alunos com históricos distintos (evolui, estagnado, irregular, moderado e solicitação pendente) e agendamentos.

Senha de todas as contas: **`trainup123`**

| Perfil | E-mail | Observação |
| --- | --- | --- |
| Personal | `personal@trainup.com` | Carlos Personal · Código de convite: `TRAIN123` |
| Aluno | `aluno@trainup.com` | Ana Souza: evolui bem (aula agendada para hoje) |
| Aluno | `bruno@trainup.com` | Bruno Lima: estagnado (gera alertas e observação no relatório) |
| Aluno | `carla@trainup.com` | Carla Mendes: frequência irregular |
| Aluno | `diego@trainup.com` | Diego Ramos: evolução moderada |
| Aluno | `elisa@trainup.com` | Elisa Prado: evolui bem |
| Aluno | `fabio@trainup.com` | Fábio Torres: com solicitação de vínculo pendente |

> Estas contas têm senha pública apenas para demonstração acadêmica. Em ambientes reais, defina `SEED_DEMO=false`.

---

## Catraca virtual

Módulo que simula automação industrial com uma **máquina de estados persistida no banco**, suportando múltiplas catracas e múltiplos workers:

```text
TRAVADA ──► VALIDANDO ──► LIBERADA ──► AGUARDANDO_PASSAGEM ──► TRAVADA
   │             │
   │             └──────► TRAVADA (acesso negado)
   └──► BLOQUEIO ──► TRAVADA (rearme manual ou expiração)
```

- **Ciclo:** SENSOR (leitura da credencial) → CLP (validação do agendamento) → ATUADOR (trava e LEDs) → SCADA (registro de log)
- **Janela de check-in:** libera a partir de 15 minutos antes da aula (`CHECKIN_EARLY_MIN`), com 10 segundos para confirmar passagem (`CATRACA_OPEN_SECONDS`)
- **Proteção:** após 3 negativas consecutivas (`CATRACA_MAX_DENIALS`), entra em `BLOQUEIO` por 60 s (`CATRACA_BLOCK_SECONDS`) ou até rearme manual pelo personal
- **Simulador de cenários:** `valida`, `invalida`, `sem_aula`, `fora_janela` e `dupla` (sempre rotulados como simulação)
- **Auditoria:** todos os eventos ficam registrados em `access_logs` com rastro das transições e tempo de ciclo

---

## Ciência de dados e relatórios

- **Evolução:** por exercício e por dia, carga média, carga máxima, volume (carga × repetições) e percentual de progressão
- **Estagnação:** alerta quando a carga máxima não bate recorde há `N` sessões (`STAGNATION_N`, padrão 3), com sugestão de ajuste da ficha
- **Dicas educativas:** conteúdo orientado ao objetivo do aluno, com aviso para acompanhamento nutricional/médico
- **Relatórios:** consolidado sob demanda por período com frequência nas aulas, evolução, exercícios estagnados, observação do personal e exportação em **PDF**

---

## API

Todos os endpoints ficam sob `/api/v1` (**40 rotas** documentadas em [`docs/api/openapi.json`](./docs/api/openapi.json) e em `/api/docs`).

| Grupo | Prefixo | Descrição |
| --- | --- | --- |
| Autenticação | `/auth` | Cadastro, login, `me`, logout, recuperação e redefinição de senha |
| Usuários | `/users` | CRUD de usuários (edição de aluno e revogação de JWT ao alterar senha) |
| Vínculos | `/links` | Solicitação, listagem e aprovação/recusa de vínculo aluno-personal |
| Treinos | `/exercises`, `/workouts` | Exercícios (catálogo base + biblioteca própria) e fichas de treino (`/workouts/today` no fuso local) |
| Agendamentos | `/schedules` | Criação, listagem e atualização de status |
| Execução | `/progress`, `/sessions` | Registro de séries, sessões de treino e retomada da sessão aberta (`/sessions/active`) |
| Ciência de dados | `/analytics` | `evolution`, `stagnation`, `tips` |
| Relatórios | `/reports` | Relatório por aluno, PDF e observações |
| Catraca | `/automacao` | `turnstiles`, `status`, `checkin`, `simulate`, `passagem`, `reset`, `logs` |
| Painel | `/dashboard` | Visão geral do personal |

---

## Testes e CI

### Resultados reais da última execução (28/11/2026)

| Verificação | Resultado | Detalhe |
| --- | --- | --- |
| **Back-end (`pytest`)** | **65 passaram · 0 falharam** | Cobertura de **95,71%** (`1.677` statements, `72` não cobertos; `96%` arredondado) |
| **Back-end linter (`ruff`)** | **Aprovado** | `All checks passed!` (regras do CI e regras ampliadas) |
| **Front-end (`vitest`)** | **69 passaram · 0 falharam** (10 arquivos) | Cobertura de **98,08%** statements (`97,68%` branches, `83,92%` funcs) |
| **Front-end build (`vite build`)** | **Aprovado** | `2451 modules transformed` em `15,51 s` |
| **Docker + PostgreSQL 16 (clone limpo)** | **Aprovado** | `alembic_version = 0002`, 11 tabelas, seed idempotente, RNF03 média `46,7 ms`, RNF08 `0–2 ms` |

Relatório completo, rastreabilidade por caso de teste (`CT001`–`CT051`) e limitações dos testes em [`docs/RELATORIO_TESTES.md`](./docs/RELATORIO_TESTES.md).

### Como rodar os testes

**Backend:**

```bash
cd backend
pip install -r requirements-dev.txt ruff
ruff check app tests --select E9,F63,F7,F82,F401
APP_ENV=test PYTHONPATH=. python -m pytest -q --cov=app --cov-report=term-missing
```

**Frontend:**

```bash
cd frontend
npm ci
npm test                 # execução única
npm run test:coverage    # com cobertura
npm run build            # build de produção
```

O workflow [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) executa em push/PR: (1) Ruff + `pytest` com cobertura mínima de **90%**, (2) `vitest` com cobertura + `vite build`, (3) `docker compose config` + build das imagens.

---

## Segurança

- Senhas armazenadas com hash **bcrypt**
- **JWT** com `token_version`: logout, redefinição de senha e troca de senha via `PUT /users/{id}` invalidam imediatamente tokens anteriores
- **Rate limit de login** por IP + e-mail e teto global por e-mail (`X-Real-IP` aceito apenas atrás do Nginx via `TRUST_PROXY_HEADERS`)
- Cadastro de personal protegido por `PERSONAL_SIGNUP_CODE`
- API e banco isolados na rede interna do Docker por padrão; contêiner do backend executa como usuário não-root
- Cabeçalhos de segurança no Nginx (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) e validação obrigatória de `SECRET_KEY` (≥ 32 caracteres) em `APP_ENV=production`

---

## Limitações conhecidas

1. **Recuperação de senha sem envio de e-mail:** o token temporário (30 min) é exibido no log do backend; integração SMTP está planejada em `EV01`.
2. **Rate limit em memória:** adequado para instância única; cenários com múltiplas réplicas exigem Redis (`EV02`).
3. **Catraca virtual simulada com polling:** o painel consulta o status a cada 2 s; WebSocket/SSE (`TD09`) e leitor físico RFID/QR (`EV03`) são evoluções futuras.
4. **Escopo dos testes automatizados:** `pytest` roda em SQLite (migrations e RNF03/RNF08 em PostgreSQL 16 foram validados via Docker), sem suíte E2E no navegador (`TD07`) e com telas secundárias de front-end pendentes de testes unitários (`TD06`).
5. **Ambiente acadêmico HTTP:** a demonstração na EC2 opera sobre HTTP sem domínio/TLS próprios; produção real requer HTTPS e `SEED_DEMO=false` (`EV04`).

---

## Documentação

| Documento | Local |
| --- | --- |
| Manual de Instalação e Implantação (Local + AWS EC2) | [`docs/MANUAL_INSTALACAO.md`](./docs/MANUAL_INSTALACAO.md) |
| Documentação do Banco de Dados (11 tabelas, DER, backup/reset) | [`docs/BANCO_DE_DADOS.md`](./docs/BANCO_DE_DADOS.md) |
| Relatório de Testes e Rastreabilidade (`CT001`–`CT051`) | [`docs/RELATORIO_TESTES.md`](./docs/RELATORIO_TESTES.md) |
| Matriz de Rastreabilidade por Unidade Curricular | [`docs/MATRIZ_RASTREABILIDADE_UCS.md`](./docs/MATRIZ_RASTREABILIDADE_UCS.md) |
| Backlog do Produto (Concluídos, Retirados e Futuros) | [`docs/BACKLOG.md`](./docs/BACKLOG.md) |
| Registro de Mudanças e Decisões (Changelog) | [`CHANGELOG.md`](./CHANGELOG.md) |
| Atas de Reunião da Equipe | [`docs/ATAS.md`](./docs/ATAS.md) |
| Evidências de Participação Individual | [`docs/PARTICIPACAO_INDIVIDUAL.pdf`](./docs/PARTICIPACAO_INDIVIDUAL.pdf) |
| Especificação de Requisitos de Software (ERS v3.0) | [`docs/TrainUp_ERS_v3_0.pdf`](./docs/TrainUp_ERS_v3_0.pdf) |
| ERS v2.2 (Sprint 2 — histórico) | [`docs/historico/TrainUp_ERS_v2_2.pdf`](./docs/historico/TrainUp_ERS_v2_2.pdf) |
| ERS v1.0 (Sprint 1 — histórico) | [`docs/historico/TrainUp_ERS_v1_0.pdf`](./docs/historico/TrainUp_ERS_v1_0.pdf) |
| Documentação da API (Swagger/OpenAPI exportado e prints) | [`docs/api/`](./docs/api) |
| Diagramas UML e DER | [`docs/diagramas/`](./docs/diagramas) |
| Protótipos das Telas | [`docs/prototipos/`](./docs/prototipos) |
| Evidências de Testes, Instalação, Banco e Nuvem | [`docs/evidencias/`](./docs/evidencias) |

---

## Estrutura do projeto

```text
trainUp/
├── backend/
│   ├── alembic/              # migrações do banco (0001_baseline, 0002_token_version)
│   ├── app/
│   │   ├── core/             # config, segurança, rate limit, fuso horário
│   │   ├── models/           # 11 modelos SQLAlchemy
│   │   ├── routers/          # endpoints da API (/api/v1)
│   │   ├── schemas/          # schemas Pydantic
│   │   ├── services/         # regras de negócio (analytics, relatórios, PDF, catraca)
│   │   ├── main.py           # aplicação FastAPI e disparo das migrations
│   │   └── seed.py           # catálogo base e dados de demonstração
│   ├── tests/                # 65 testes pytest
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/       # UI, layout, gráficos, catraca
│   │   ├── pages/            # telas (personal/, aluno/, agendamento, automação, login)
│   │   ├── services/         # cliente da API
│   │   └── lib/              # utilitários e hooks
│   ├── nginx.conf
│   └── Dockerfile
├── docs/
│   ├── MANUAL_INSTALACAO.md  # guia passo a passo (Docker local + AWS EC2)
│   ├── BANCO_DE_DADOS.md     # dicionário de dados, migrations, backup e reset
│   ├── RELATORIO_TESTES.md   # resultados reais, rastreabilidade e checklists
│   ├── MATRIZ_RASTREABILIDADE_UCS.md # integração das unidades curriculares
│   ├── BACKLOG.md            # concluídos, retirados e evolução futura
│   ├── ATAS.md               # atas de reunião da equipe
│   ├── PARTICIPACAO_INDIVIDUAL.pdf # evidências de participação individual
│   ├── TrainUp_ERS_v3_0.pdf  # especificação de requisitos (v3.0)
│   ├── historico/            # versões anteriores da ERS (v1.0 e v2.2)
│   ├── api/                  # Swagger: prints e openapi.json (40 rotas)
│   ├── diagramas/            # casos de uso, classes, DER, sequência
│   ├── evidencias/           # testes, cobertura, instalação, banco, prints e nuvem/
│   └── prototipos/
├── .github/workflows/ci.yml
├── docker-compose.yml
├── docker-compose.dev.yml
├── .env.example
├── CHANGELOG.md
├── run_backend.bat
└── run_frontend.bat
```

---

## Equipe e sobre o projeto

**Status:** **Sprint 3 / v1.0.0** (entrega final — Projeto Integrador Interdisciplinar II).

O TrainUp é um **Projeto Integrador** desenvolvido no curso de **Análise e Desenvolvimento de Sistemas (ADS)** da **Faculdade de Tecnologia SENAI Félix Guisard (Taubaté)**, sob orientação do **Prof. Wesley Fioreze**, com finalidade exclusivamente acadêmica e educacional.

### Integrantes
- Ana Carolina Gonçalves
- Bárbara Yasmin Pimenta dos Santos Tobias
- Luana Gabrielle Ferreira Guedes Paes
- Pedro Augusto Lombardi da Costa
- Ruan Monteiro Brito

## Licença

Este projeto não possui licença de uso definida. Por ser um trabalho acadêmico, não é destinado a uso comercial.
