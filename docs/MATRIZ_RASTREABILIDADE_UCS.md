# Matriz de Rastreabilidade por Unidade Curricular — TrainUp (v1.0.0)

**Projeto:** TrainUp — Projeto Integrador Interdisciplinar II · ADS · SENAI Félix Guisard (Taubaté)
**Referência:** Roteiro (seção 4.1 e entregável 8 da Sprint 3) · [`docs/TrainUp_ERS_v3_0.pdf`](./TrainUp_ERS_v3_0.pdf) (seções 2.4 e 7) · [`docs/RELATORIO_TESTES.md`](./RELATORIO_TESTES.md)
**Situação em:** 28/11/2026

> **Como ler.** Cada linha associa uma Unidade Curricular (UC) ao que foi efetivamente entregue no projeto: requisitos atendidos, artefatos no repositório e evidências verificáveis. A coluna **Lacunas** lista com transparência o que ainda não possui evidência automatizada ou depende de validação manual pela equipe.

**Legenda de situação:** ✅ evidência no repositório · 🟡 evidência parcial · ❌ sem evidência

---

## 1. Visão geral

| # | Unidade Curricular | Situação | Requisitos relacionados | Evidência principal |
| --- | --- | :-: | --- | --- |
| 1 | Ciência de Dados | ✅ | RF13 a RF18, RF27, RN12 a RN15, RNF03 | `services/analytics.py`, `services/reports.py`, `services/report_pdf.py`, testes de evolução/relatórios e `evidencias-api.txt` |
| 2 | Automação Industrial | ✅ | RF22 a RF26 (integrados a RF19–RF21), RN04, RN06, RN07, RN09, RN16, RNF08 | `services/turnstile.py`, `routers/automation.py`, `test_checkin.py`, `evidencias-api.txt` |
| 3 | Computação em Nuvem (AWS) | 🟡 | RNF05 | Instância AWS EC2 (Amazon Linux 2023, `us-east-1`, `code-server` porta `80` e app porta `81`), `MANUAL_INSTALACAO.md`, `instalacao.md`, `14-ec2-code-server.png` (Sprint 2) |
| 4 | Desenvolvimento Back-end | ✅ | RF01 a RF28, RN01 a RN16, RNF01 a RNF03, RNF06 a RNF08 | `backend/` (FastAPI: 51 operações em 40 rotas `/api/v1`), 65 testes (`95,71%`), `docs/api/openapi.json` |
| 5 | Frameworks Front-end | ✅ | RF01 a RF28 (telas), RNF04 | `frontend/` (React 18, Vite 5, Tailwind 3), 69 testes em 10 arquivos (`98,08%`), `vite build`, `docs/evidencias/prints/` |
| 6 | Banco de Dados | ✅ | RNF06, RNF07, RN01 a RN16 | `backend/app/models/` (11 tabelas), `alembic/` (`0001`, `0002`), `BANCO_DE_DADOS.md`, `banco-de-dados.md` (PostgreSQL 16) |
| 7 | Análise e Projeto de Sistemas / Engenharia de Software | ✅ | Todos (RF01–RF28, RNF01–RNF08, RN01–RN16) | `TrainUp_ERS_v3_0.pdf`, `BACKLOG.md`, `CHANGELOG.md`, `RELATORIO_TESTES.md`, `docs/diagramas/`, `docs/prototipos/` |
| 8 | Eletiva I — DevOps | ✅ | RNF05, RNF07 | `.github/workflows/ci.yml`, `docker-compose.yml`, `docker-compose.dev.yml`, Dockerfiles, Nginx, tag `v1.0.0` |
| 9 | Relações Humanas e Cidadania | 🟡 | RN01, RN02, RN14, RN16, RNF04 (contraste AA) | `docs/ATAS.md`, decisões D02 (ética em saúde), D09 (acessibilidade AA), privacidade no vínculo e transparência da simulação |

---

## 2. Detalhamento por UC

### 2.1 Ciência de Dados

| Item | Descrição |
| --- | --- |
| **Contribuição ao projeto** | Cálculo automático de evolução de carga por exercício e por dia (média, máxima, volume e progressão percentual), detecção de recordes pessoais, alertas de estagnação (`STAGNATION_N`), dicas educativas por objetivo e relatório consolidado sob demanda com exportação em PDF. |
| **Requisitos** | RF13 (sessões e evolução), RF14 (estagnação), RF15 (dicas), RF16 (relatório), RF17 (observação do personal), RF18 (PDF), RF27 (painel com alertas); RN12 a RN15; RNF03 (resposta ≤ 3 s). |
| **Back-end** | `backend/app/services/analytics.py`, `services/reports.py`, `services/report_pdf.py`, `services/sessions.py`; `routers/analytics.py`, `routers/reports.py`, `routers/sessions.py`, `routers/dashboard.py`. |
| **Front-end** | `frontend/src/components/charts.jsx`, `components/ReportView.jsx`, `pages/aluno/Evolucao.jsx`, `pages/personal/Relatorios.jsx`, `pages/personal/AlunoPerfil.jsx`, `pages/personal/Overview.jsx`. |
| **Dados** | `backend/app/seed.py`: 5 alunos vinculados com histórico de 8 a 12 semanas (`135` sessões e `1.620` séries em perfis distintos: evolui, estagnado, irregular e moderado) + 1 aluno com vínculo pendente e 1 personal (7 contas ao todo). |
| **Testes** | `test_evolucao_e_desempenho.py`, `test_analytics_reports.py`, `test_progress_sessions.py`, `test_complementares.py` (`test_dicas_por_objetivo_com_aviso`, `test_observacao_do_personal_no_relatorio`, `test_painel_do_personal`); `AlunoPerfil.test.jsx` (CT016–CT023, CT034, CT039 e CT048 em `docs/RELATORIO_TESTES.md`). |
| **Evidências** | `docs/evidencias/backend-pytest.txt`, `backend-pytest-cobertura.txt`, `evidencias-api.txt` (RNF03 em 28/11/2026 com PostgreSQL 16: média `46,7 ms`, máx. `109,1 ms` em 5 chamadas; histórico 24/10 em SQLite: média `18,5 ms`, máx. `51,5 ms`), `prints/08-relatorios_*` e `prints/12-evolucao_*`. |
| **Artefatos de projeto** | `docs/TrainUp_ERS_v3_0.pdf` (seção 2.1 RF13–RF18, RF27 e RN13), `docs/diagramas/05_seq_sessao_treino.png` e `README.md` (seção "Ciência de dados e relatórios"). |
| **Lacunas** | As fórmulas de progressão e estagnação estão descritas no código (`analytics.py`/`reports.py`), na ERS e no README, mas não há um caderno analítico separado dedicado exclusivamente à UC. No front-end, `Evolucao.jsx`, `Relatorios.jsx`, `ReportView.jsx` e `Overview.jsx` ainda não possuem testes unitários próprios (TD06). |

### 2.2 Automação Industrial

| Item | Descrição |
| --- | --- |
| **Contribuição ao projeto** | Catraca virtual (2 unidades: `Catraca 01` e `Catraca 02`) com máquina de estados finitos persistida em banco (`TurnstileFSM`), ciclo `SENSOR → CLP → ATUADOR → SCADA`, mapa de E/S (`I0.0`–`I0.2` e `Q0.0`–`Q0.4`), janela de check-in (`15 min`), tempo de passagem (`10 s`), anti-fraude contra leitura dupla, bloqueio após 3 negativas (`60 s`) com rearme, simulador de 5 cenários e log de auditoria em `access_logs`. Sempre identificada como simulação. |
| **Requisitos** | RF22 (check-in), RF23 (passagem), RF24 (estado e histórico), RF25 (simulador), RF26 (rearme), integrados à agenda (RF19–RF21); RN04, RN06, RN07, RN09, RN16; RNF08 (ciclo < 1 s). |
| **Back-end** | `backend/app/services/turnstile.py`, `routers/automation.py`, `models/access.py`. |
| **Front-end** | `frontend/src/components/Catraca.jsx`, `pages/Automacao.jsx` e cartão de check-in em `pages/aluno/Inicio.jsx` e `pages/Agendamento.jsx`. |
| **Testes** | `test_checkin.py`, `test_users_automacao.py`, `test_security.py` (`test_passagem_so_pelo_aluno_liberado_ou_seu_personal`), `test_schedules.py` (`test_checkin_leva_a_concluido`) e `test_evolucao_e_desempenho.py` (`test_rnf08_ciclo_da_catraca_dentro_de_1_segundo`) — CT026 a CT033 e CT041. |
| **Evidências** | `docs/evidencias/evidencias-api.txt` (RNF08 em 28/11/2026 com PostgreSQL 16: 7 ciclos entre `0` e `2 ms`, requisição real de check-in em `105,5 ms`; histórico 24/10 em SQLite: `0` a `1 ms`) · `docs/evidencias/prints/09-catraca_*`. |
| **Artefatos de projeto** | `docs/diagramas/04_seq_checkin_catraca.png`, diagrama de estados em texto no `README.md` (seção "Catraca virtual"), `docs/prototipos/05-catraca-personal.png` e `docs/ATAS.md` (Ata 04: decisões D03, D04, D05 e D15). |
| **Lacunas** | O diagrama de estados da catraca está apenas em texto no README (sem imagem PNG dedicada). As telas `Automacao.jsx` e `Catraca.jsx` não têm testes de front-end (TD06). O bloqueio concorrente `SELECT FOR UPDATE` só atua no PostgreSQL, não sendo exercitado no `pytest` (SQLite). O painel usa polling a cada 2 s em vez de WebSocket/SSE (TD09). |

### 2.3 Computação em Nuvem (AWS)

| Item | Descrição |
| --- | --- |
| **Provedor e serviços** | **Amazon Web Services (AWS)**: instância **EC2** com Amazon Linux 2023 na região `us-east-1`, **Security Group** restringindo entradas às portas `22` (SSH restrito ao IP da equipe), `80` (`code-server`) e `81` (aplicação TrainUp, sem expor `5432` nem `8000`) e IP público dinâmico. O desenvolvimento e a demonstração em nuvem utilizam `code-server` (VS Code no navegador) e Docker Compose na instância. |
| **Contribuição ao projeto** | Aplicação empacotada em contêineres (`db`, `backend`, `frontend`/Nginx), configurada integralmente por variáveis de ambiente (`.env`), com `SECRET_KEY` obrigatória em produção e exposição única do Nginx (`80:80` no padrão local do repositório; `81:80` na EC2, onde a porta `80` é ocupada pelo `code-server`). |
| **Requisitos** | RNF05 (computação em nuvem e configuração segura por ambiente). |
| **Artefatos** | `docker-compose.yml`, `docker-compose.dev.yml`, `.env.example`, `frontend/nginx.conf`, `backend/app/core/config.py` e `backend/tests/test_configuracao_e_seed.py` (CT046). |
| **Documentação** | `docs/MANUAL_INSTALACAO.md` (seção 2: diagrama Mermaid de implantação; seção 5: 8 variáveis do `.env.example`; seção 6: passo a passo AWS EC2, Security Group, Docker/Compose, porta `81`, `code-server`, IP dinâmico e parada para controle de custos) · `docs/TrainUp_ERS_v3_0.pdf` (seções 1.2.2, 1.2.4, RNF05, D08 e Figura 1) · `README.md`. |
| **Evidências** | `docs/evidencias/prints/14-ec2-code-server.png` (evidência histórica da Sprint 2 na EC2 com `code-server`, os 3 contêineres em execução e a tela de login; naquela etapa o mapeamento era `8081:80`) · `docs/evidencias/instalacao.md` (clone limpo em Docker + PostgreSQL 16 validado localmente em 28/11/2026) · `docs/evidencias/nuvem/README.md` (guia de capturas da v1.0.0). |
| **Lacunas** | **(1)** As novas capturas da `v1.0.0` na AWS EC2 listadas em `docs/evidencias/nuvem/README.md` (console da instância, Security Group, `docker compose ps` com `81:80`, aplicação no ar em `http://<IP_PUBLICO>:81` e health/Swagger) ainda precisam ser anexadas pela equipe. **(2)** O checklist 7.2 de `docs/RELATORIO_TESTES.md` (validação da v1.0.0 na EC2) está pendente de execução manual. **(3)** O diagrama de implantação em `docs/MANUAL_INSTALACAO.md` (Mermaid) e a Figura 1 da ERS cobrem EC2, `code-server`, portas e contêineres, mas não há diagrama visual separado para a camada de Security Group/VPC. **(4)** A ERS 1.2.4 registra estimativa de custos, mas o tipo real da instância provisionada e o comprovante de faturamento/crédito acadêmico no console AWS dependem das capturas manuais. |

### 2.4 Desenvolvimento Back-end

| Item | Descrição |
| --- | --- |
| **Contribuição ao projeto** | API REST em **FastAPI** (**51 operações em 40 caminhos** sob `/api/v1`), com SQLAlchemy 2, Pydantic 2, autenticação JWT revogável por `token_version` (logout, redefinição e `PUT /users/{id}`), bcrypt, rate limit por IP + e-mail e teto por conta (`TRUST_PROXY_HEADERS`), controle de acesso por perfil, fuso local `America/Sao_Paulo` e documentação Swagger/OpenAPI. |
| **Requisitos** | RF01 a RF28; RN01 a RN16; RNF01 (segurança), RNF02 (perfis), RNF03 (≤ 3 s), RNF06 (histórico incremental), RNF07 (camadas e linter), RNF08 (ciclo < 1 s). |
| **Código** | `backend/app/routers/` (11 módulos), `services/` (`analytics`, `reports`, `report_pdf`, `sessions`, `turnstile`), `schemas/`, `core/` (`config`, `security`, `ratelimit`, `types`, `tz`), `database.py`, `main.py`. |
| **Testes** | **65 testes `pytest` aprovados (0 falhas)**, cobertura de **95,71%** (`1.677` instruções, `72` não cobertas; `96%` arredondado) em 11 arquivos de teste (`test_analytics_reports.py`, `test_checkin.py`, `test_complementares.py`, `test_configuracao_e_seed.py`, `test_evolucao_e_desempenho.py`, `test_links.py`, `test_permissions.py`, `test_progress_sessions.py`, `test_schedules.py`, `test_security.py`, `test_users_automacao.py`). |
| **Evidências** | `docs/evidencias/backend-pytest.txt`, `backend-pytest-cobertura.txt`, `pytest_junit.xml`, `backend-ruff.txt` (validado nas regras do CI e no conjunto amplo de regras na Sprint 3) · `docs/api/openapi.json` e 4 prints do Swagger (`docs/api/01-*.png` a `04-*.png`) · `evidencias-api.txt`. |
| **Lacunas** | O workflow de CI executa o Ruff apenas no subconjunto base (`E9,F63,F7,F82,F401`), embora o conjunto amplo (`E,F,W,B,C4,PLW`, ignorando `E501,B008,E731`) tenha passado localmente na Sprint 3. Regras de CRUD simples, autorização e conflito de agenda permanecem nos routers (TD08). A suíte `pytest` executa em SQLite, sem exercitar `SELECT FOR UPDATE` do PostgreSQL. |

### 2.5 Frameworks Front-end

| Item | Descrição |
| --- | --- |
| **Contribuição ao projeto** | SPA em **React 18** com **Vite 5**, **React Router 6**, **Tailwind CSS 3**, **Recharts** (gráficos), `lucide-react` e Axios. Interface responsiva com menu lateral no desktop, barra inferior no celular, contraste AA (`#1A73C8`), retomada automática de sessão de treino após recarregar a página (TD01) e modal de edição do aluno no perfil do personal (TD02, com correção de foco no `Modal`). |
| **Requisitos** | Telas de RF01 a RF28 (ERS v3.0 seção 2.4, coluna "Tela"); RNF04 (usabilidade e responsividade). |
| **Código** | `frontend/src/App.jsx`, `AuthContext.jsx`, `pages/` (`personal/`, `aluno/`, `Agendamento.jsx`, `Automacao.jsx`, `Login.jsx`), `components/` (`ui.jsx`, `Layout.jsx`, `charts.jsx`, `Catraca.jsx`, `ReportView.jsx`, `Toast.jsx`), `services/api.js`, `lib/` (`format.js`, `hooks.js`). |
| **Testes** | **69 testes `vitest` + Testing Library aprovados (0 falhas)** em **10 arquivos** (`App.test.jsx`, `AuthContext.test.jsx`, `Login.test.jsx`, `Treinar.test.jsx`, `AlunoPerfil.test.jsx`, `ui.test.jsx`, `Toast.test.jsx`, `api.test.js`, `hooks.test.jsx`, `format.test.js`) · build de produção `vite build` aprovado (`2451` módulos). |
| **Evidências** | `docs/evidencias/frontend-vitest.txt`, `frontend-vitest-cobertura.txt` (**98,08%** statements, `97,68%` branches), `frontend-build.txt` · 26 capturas em `1440 px` e `375 px` (`docs/evidencias/prints/`, 24/10/2026) · `docs/evidencias/rnf04-overflow.txt` · `docs/prototipos/` (7 arquivos). |
| **Lacunas** | Telas secundárias ainda sem teste unitário (`Agendamento`, `Automacao`, `Treinos`, `Exercicios`, `Alunos`, `Overview`, `Inicio`, `Evolucao`, `Relatorios`/`ReportView` — TD06) e ausência de testes E2E no navegador (TD07). A cobertura de `98,08%` mede o subconjunto configurado em `frontend/vite.config.js`. A verificação de responsividade em `360 / 768 / 1280 px` na v1.0.0 está marcada como `NÃO EXECUTADO` (checklist em `docs/RELATORIO_TESTES.md`, seção 6), assim como o teste de usabilidade com pessoas reais (seção 7.1). |

### 2.6 Banco de Dados

| Item | Descrição |
| --- | --- |
| **Contribuição ao projeto** | Modelo relacional normalizado com **11 tabelas**, chaves estrangeiras ativas tanto em PostgreSQL 16 quanto em SQLite (`PRAGMA foreign_keys=ON`, D13), armazenamento padronizado de datas em UTC (`UTCDateTime`), versionamento de esquema com migrations Alembic, seed idempotente e documentação operacional de criação, reset e backup/restauração. |
| **Requisitos** | RNF06 (histórico incremental), RNF07 (migrations versionadas); suporte estrutural a RN01–RN16 (incluindo regras aplicadas na camada da API, documentadas explicitamente). |
| **Artefatos** | `backend/app/models/` (11 modelos em 8 arquivos), `backend/alembic/versions/0001_baseline.py` e `0002_token_version.py`, `backend/app/database.py`, `backend/app/core/types.py`, `backend/app/seed.py`. |
| **Documentação** | `docs/BANCO_DE_DADOS.md` (dicionário completo gerado dos modelos, relacionamentos, regras fora do banco, criação, reset e backup/restauração com `pg_dump`) · `docs/TrainUp_ERS_v3_0.pdf` (seção 5.3 e Apêndice A) · `docs/diagramas/03_der.png` e `02_classes.png`. |
| **Evidências** | `docs/evidencias/banco-de-dados.md` (validação em 28/11/2026 em PostgreSQL `16.15` vazio via Docker: `alembic_version = 0002`, 11 tabelas do domínio criadas do zero e contagens do seed preservadas após `docker compose restart backend`). |
| **Lacunas** | O `pytest` utiliza SQLite com `Base.metadata.create_all` e não executa as migrations Alembic (validadas à parte em PostgreSQL 16 via Docker). Não há arquivo `alembic.ini`; as migrations são disparadas programaticamente por `run_migrations()` em `backend/app/main.py` (comportamento documentado em `docs/BANCO_DE_DADOS.md`). |

### 2.7 Análise e Projeto de Sistemas / Engenharia de Software

| Item | Descrição |
| --- | --- |
| **Contribuição ao projeto** | Levantamento e especificação completa de requisitos (RF01–RF28, RNF01–RNF08, RN01–RN16), rastreabilidade requisito → implementação → teste, modelagem UML e DER, protótipos, gestão ágil por sprints, controle de mudanças de escopo, backlog final e relatório de testes. |
| **Artefatos** | `docs/TrainUp_ERS_v3_0.pdf` (64 páginas, consolidada em 28/11/2026) · `docs/diagramas/01_casos_de_uso.png`, `02_classes.png`, `03_der.png`, `04_seq_checkin_catraca.png`, `05_seq_sessao_treino.png` · `docs/prototipos/` · `docs/historico/` (`TrainUp_ERS_v1_0.pdf` e `TrainUp_ERS_v2_2.pdf`). |
| **Gestão e qualidade** | `docs/BACKLOG.md` (concluídos por sprint, retirados com justificativa e futuros priorizados), `CHANGELOG.md` (Keep a Changelog), `docs/ATAS.md` (Atas 01 a 06 da Sprint 2), `docs/RELATORIO_TESTES.md` (CT001–CT051) e esta matriz (`docs/MATRIZ_RASTREABILIDADE_UCS.md`). |
| **Rastreabilidade** | ERS v3.0 seção 2.4 (requisito → caso de uso → endpoint → tela → teste) · `docs/RELATORIO_TESTES.md` seção 3 (`CT001`–`CT051`) · `docs/MATRIZ_RASTREABILIDADE_UCS.md` (visão por UC). |
| **Lacunas** | **(1)** `docs/ATAS.md` registra apenas as 6 atas da Sprint 2; não há atas da Sprint 3 no repositório. **(2)** Embora os textos da ERS v3.0 (seções 5.1 e 5.4.1) já incorporem `TD01` e `TD02`, as imagens PNG `docs/diagramas/01_casos_de_uso.png` (sem o caso de uso "Editar aluno") e `docs/diagramas/05_seq_sessao_treino.png` (sem `GET /sessions/active`), bem como o rótulo "Planejada" na imagem da Figura 2 da ERS, ainda preservam a arte da Sprint 2. **(3)** Evidências de participação individual (item 14 da ERS 3.4 / `S3-09`) são entregues fora do repositório. |

### 2.8 Eletiva I — DevOps

| Item | Descrição |
| --- | --- |
| **Contribuição ao projeto** | Pipeline de integração contínua (CI), conteinerização multi-serviço, isolamento de rede, configuração externalizada por ambiente, builds reproduzíveis, release versionada (`v1.0.0`) e documentação operacional de implantação. |
| **Requisitos** | RNF05 (execução em contêineres e nuvem), RNF07 (migrations automatizadas, linter, cobertura mínima de 90% no CI). |
| **Integração contínua** | `.github/workflows/ci.yml` (push em `main`/`master` e PRs) com 3 jobs: **(1) `backend`**: Ruff + `pytest --cov=app --cov-fail-under=90` + upload de `pytest_junit.xml` e `coverage.xml`; **(2) `frontend`**: `npm ci`, `npm run test:coverage` e `npm run build`; **(3) `compose`**: `docker compose config -q` e `docker compose build`. |
| **Contêineres e orquestração** | `docker-compose.yml` (3 serviços, `healthcheck` no `db` e no `backend`, `depends_on` com `service_healthy`, `restart: unless-stopped`, volume `pgdata`, apenas Nginx publicado), `docker-compose.dev.yml` (override local para `:8000` e `:5432`), `backend/Dockerfile` (`python:3.12-slim`, usuário não-root `trainup`), `frontend/Dockerfile` (multi-estágio `node:20-alpine` → `nginx:1.27-alpine`), `frontend/nginx.conf` (gzip, cache de `/assets/`, proxy `/api/` e cabeçalhos de segurança). |
| **Configuração, segredos e entrega** | `.env.example`, `.gitignore` reforçado (`.env.*`, `!.env.example`, `*.sqlite*`, `*.dump`), validação de `SECRET_KEY` (≥ 32 chars) em produção, migrations automáticas na subida da API, tag anotada `v1.0.0`, backup/reset (`pg_dump` / `down -v`) em `docs/BANCO_DE_DADOS.md` e guia completo em `docs/MANUAL_INSTALACAO.md`. |
| **Evidências** | `docs/evidencias/instalacao.md` (clone limpo, `docker compose config -q` saída 0, 3 serviços saudáveis, `/api/health` 200) · `docs/evidencias/banco-de-dados.md` · `docs/evidencias/backend-pytest-cobertura.txt` · `docs/evidencias/frontend-build.txt`. |
| **Lacunas** | **(1)** Não há captura nem link de uma execução verde do workflow no GitHub Actions no repositório (verificação marcada como pendência manual). **(2)** Não há entrega contínua (CD): o deploy na EC2 é manual (`git pull` + `docker compose up -d --build`). **(3)** `frontend/Dockerfile` usa `node:20-alpine`, enquanto `.github/workflows/ci.yml` e `README.md` referenciam Node `22` (divergência menor de versão de build). **(4)** O badge de CI no `README.md` é estático, não vinculado ao status dinâmico do workflow. **(5)** Não há monitoramento nem agregação centralizada de logs, e não há `healthcheck` dedicado no serviço `frontend`. |

### 2.9 Relações Humanas e Cidadania

| Item | Descrição |
| --- | --- |
| **Contribuição ao projeto** | Aplicação prática de ética profissional, responsabilidade social em saúde, privacidade de dados, inclusão digital e trabalho colaborativo em equipe ao longo das decisões de produto do TrainUp. |
| **Ações evidenciadas no projeto** | **(a) Ética e responsabilidade em saúde (D02, RN14, Ata 03):** o módulo de suplementos previsto na Sprint 1 foi removido para evitar recomendação sem habilitação profissional, sendo substituído por dicas educativas gerais com aviso obrigatório para procurar nutricionista ou médico. **(b) Privacidade e proteção de dados (RN01, RN02, Ata 03):** a lista pública de personal trainers foi removida em favor de vínculo por código de convite de 8 caracteres sujeito à aprovação explícita, garantindo controle sobre quem acessa dados pessoais e de treino. **(c) Acessibilidade digital (D09, RNF04, Ata 05):** revisão da paleta de cores para contraste mínimo AA (`#1A73C8` em ações) e layout claro responsivo adaptado a desktop e celular. **(d) Transparência com o usuário (D04, RN16, Ata 04):** a catraca virtual é sempre rotulada como "Simulação", sem induzir o usuário a confundi-la com equipamento físico. **(e) Trabalho em equipe e comunicação (Atas 01 a 06):** divisão clara de papéis, registro transparente de dificuldades e deliberação conjunta de mudanças de escopo. |
| **Evidências no repositório** | `docs/ATAS.md` (Atas 01 a 06) · `CHANGELOG.md` (seções "Removido" e "Corrigido / Segurança") · `docs/BACKLOG.md` (seção 2 — Retirados) · `docs/TrainUp_ERS_v3_0.pdf` (seções 6.1, 6.2 e RN14/RN16) · `frontend/src/pages/aluno/Evolucao.jsx` (aviso educativo) e `frontend/src/pages/Automacao.jsx` (rótulo "Simulação"). |
| **Lacunas** | Não há atas da Sprint 3 no repositório; o teste de usabilidade com pessoas reais (`docs/RELATORIO_TESTES.md`, seção 7.1) e as evidências individuais de participação (`S3-09`) seguem sob responsabilidade manual da equipe. |

---

## 3. Requisitos por UC (visão cruzada)

| Requisito | Ciência de Dados | Automação Industrial | Nuvem (AWS) | Back-end | Front-end | Banco de Dados | Análise / Eng. Software | DevOps | Rel. Humanas |
| --- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| RF01 a RF05, RF28 (acesso, vínculo, sessão) | | | | ● | ● | ● | ● | | ● |
| RF06 a RF10 (alunos, exercícios, fichas) | | | | ● | ● | ● | ● | | |
| RF11, RF12 (sessão de treino e retomada) | ● | | | ● | ● | ● | ● | | |
| RF13 a RF15 (evolução, estagnação, dicas) | ● | | | ● | ● | ● | ● | | ● |
| RF16 a RF18 (relatórios e PDF) | ● | | | ● | ● | ● | ● | | |
| RF19 a RF21 (agenda) | | ● | | ● | ● | ● | ● | | |
| RF22 a RF26 (catraca virtual simulada) | | ● | | ● | ● | ● | ● | | ● |
| RF27 (painel do personal / início) | ● | | | ● | ● | ● | ● | | |
| RNF01, RNF02 (segurança e perfis) | | | | ● | ● | ● | ● | | ● |
| RNF03 (tempo de resposta ≤ 3 s) | ● | | | ● | | ● | ● | | |
| RNF04 (usabilidade, responsividade, AA) | | | | | ● | | ● | | ● |
| RNF05 (computação em nuvem / Docker) | | | ● | ● | | | ● | ● | |
| RNF06 (histórico incremental) | | | | ● | | ● | ● | | |
| RNF07 (manutenibilidade, CI, migrations) | | | | ● | ● | ● | ● | ● | |
| RNF08 (ciclo da catraca < 1 s) | | ● | | ● | | ● | ● | | |
