# Changelog — TrainUp

Registro das mudanças de escopo, decisões e correções do projeto, por Sprint.
Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).
Detalhamento e justificativas da Sprint 2: ERS v2.2, seção 6.

---

## [1.0.0] — Sprint 3 (09/11 a 30/11/2026)

Estabilização final do MVP, resolução dos débitos técnicos prioritários (`TD01`–`TD05`), validação em ambiente limpo com Docker + PostgreSQL 16 e entrega completa da documentação operacional e de testes (consolidado em 28/11/2026).

### Adicionado
- **Retomada de sessão de treino em andamento (`TD01`):** novo endpoint `GET /api/v1/sessions/active` (schema `ActiveSessionOut`) e restauração automática da sessão aberta e das séries concluídas em `frontend/src/pages/aluno/Treinar.jsx` ao recarregar a página, com aviso visual e testes (`test_progress_sessions.py` e `Treinar.test.jsx`).
- **Edição de aluno pelo Personal (`TD02`):** botão e modal **Editar** no perfil do aluno (`frontend/src/pages/personal/AlunoPerfil.jsx`) integrado a `PUT /api/v1/users/{id}` para atualizar nome, objetivo e senha opcional, acompanhado de `AlunoPerfil.test.jsx`.
- **Manual de instalação e implantação:** [`docs/MANUAL_INSTALACAO.md`](./docs/MANUAL_INSTALACAO.md) (execução local em até 5 comandos, diagrama Mermaid, tabela das 8 variáveis do `.env.example`, passo a passo AWS EC2 Amazon Linux com `code-server` na porta `80` e aplicação na porta `81`, roteiro de demonstração e solução de problemas) e [`docs/evidencias/nuvem/README.md`](./docs/evidencias/nuvem/README.md).
- **Documentação e validação do banco de dados:** [`docs/BANCO_DE_DADOS.md`](./docs/BANCO_DE_DADOS.md) (dicionário completo das 11 tabelas gerado dos modelos, regras na API, criação, reset e backup/restauração `pg_dump`) e evidência de migrations/seed idempotente em PostgreSQL 16 vazio ([`docs/evidencias/banco-de-dados.md`](./docs/evidencias/banco-de-dados.md)).
- **Relatório final de testes e evidência de instalação limpa:** [`docs/RELATORIO_TESTES.md`](./docs/RELATORIO_TESTES.md) (rastreabilidade `CT001`–`CT051`, medições RNF03/RNF08 em PostgreSQL 16, checklists manuais e limitações) e [`docs/evidencias/instalacao.md`](./docs/evidencias/instalacao.md).
- **Cobertura ampliada:** 65 testes de back-end (**95,71%** de cobertura; 0 falhas) e 69 testes de front-end em 10 arquivos (**98,08%** statements; 0 falhas), com build Vite e linter Ruff aprovados.

### Alterado
- Especificação OpenAPI reexportada em [`docs/api/openapi.json`](./docs/api/openapi.json) (40 rotas, incluindo `GET /api/v1/sessions/active`).
- [`README.md`](./README.md) e [`docs/BACKLOG.md`](./docs/BACKLOG.md) atualizados para a entrega final `Sprint 3 / v1.0.0`, consolidando itens concluídos, retirados (com justificativas) e evoluções futuras.
- Evidências em `docs/evidencias/` atualizadas com resultados reais de 28/11/2026 (mantendo histórico comparativo de 24/10/2026).
- Documentação da AWS EC2 padronizada conforme configuração confirmada pela equipe na Sprint 3: `code-server` na porta `80` e aplicação TrainUp na porta `81` (o padrão local do `docker-compose.yml` permanece `80:80`).
- `.gitignore` reforçado para cobrir variações `.env.*` (preservando `.env.example`), bancos `*.sqlite`/`*.sqlite3` e arquivos `*.dump`.

### Corrigido / Segurança
- **Revogação de JWT ao trocar senha (`TD03`):** `PUT /api/v1/users/{id}` passou a incrementar `token_version` quando a senha é alterada, invalidando imediatamente tokens antigos (`401`) com teste dedicado em `test_security.py`.
- **Fuso horário na ficha do dia (`TD05`):** `GET /api/v1/workouts/today` sem parâmetro `weekday` passou a utilizar `today_local().weekday()` (`America/Sao_Paulo`) no lugar de UTC, com teste de virada de dia em `test_complementares.py`.
- **Duplicidade ao editar exercício (`TD04`):** `PUT /api/v1/exercises/{id}` passou a aplicar a mesma validação de nome duplicado da criação (contra catálogo base e biblioteca própria), com teste em `test_complementares.py`.
- **Foco do componente `Modal`:** corrigida perda de foco ao digitar em inputs dentro de modais no front-end (`frontend/src/components/ui.jsx`), mantendo o efeito de foco vinculado apenas à abertura do modal.
- **Higiene de código e lint:** removidos imports não usados no front-end e corrigidos avisos do Ruff no back-end (encadeamento de exceções `B904`, código morto e formatação).

---

## [Sprint 2] — 21/09 a 26/10/2026

Converte a especificação da Sprint 1 no que foi efetivamente construído.

### Adicionado
- Fluxo principal de ponta a ponta: cadastro → treino → evolução → indicadores → relatório.
- Catraca virtual com máquina de estados persistida, 2 catracas, entradas e saídas de CLP, simulador de 5 cenários, painel SCADA e histórico (`access_logs`) — RF22 a RF26. Sempre identificada como simulação.
- Código de convite de 8 caracteres e aprovação do Personal para o vínculo (`link_requests`).
- Código de cadastro do ambiente (`PERSONAL_SIGNUP_CODE`) para criar contas de Personal.
- Catálogo base de 32 exercícios (somente leitura) e biblioteca própria por Personal; fichas com dia da semana.
- Relatório de evolução calculado sob demanda, com observação do Personal e exportação em PDF (reportlab).
- Visão geral do Personal e Início do Aluno (RF27).
- Dicas de nutrição e recuperação (RF15).
- Migrations Alembic (`0001_baseline`, `0002_token_version`) executadas na subida da API.
- Seed de demonstração com 7 contas e históricos distintos (`SEED_DEMO`).
- Docker Compose (db, backend, frontend/nginx), `.env.example` e Swagger em `/api/docs` (`ENABLE_DOCS`).
- Integração contínua (GitHub Actions): ruff, pytest, vitest, build e `docker compose`.
- 61 testes de backend (cobertura 95,47%) e 64 de frontend (cobertura 97,73%), com saídas em `docs/evidencias/`.
- Ambiente de desenvolvimento em AWS EC2 com code-server (RNF05).
- Atas de reunião da Sprint 2 em `docs/ATAS.md`.

### Alterado
- **Núcleo do MVP:** a evolução deixou de ser registrada manualmente pelo Personal (peso, medidas) e passou a ser calculada das séries executadas pelo Aluno (carga, repetições, volume, recordes, estagnação).
- **Relatórios:** deixaram de ser persistidos como snapshot e passaram a ser calculados sob demanda.
- **Modelo de usuário:** tabela única `users` com `role`, chaves inteiras e vínculo por `personal_id`.
- **Vínculo:** deixou de ser imediato por lista pública de Personals; agora exige solicitação PENDENTE e aprovação.
- **Agenda:** serviços e disponibilidade removidos; aulas seguem AGENDADO → CHECKIN → CONCLUIDO ou CANCELADO.
- **Autenticação:** JWT com `sub`, `role` e versão do token, bcrypt direto, rate limit por IP/e-mail, logout com revogação e recuperação de senha por token de 30 minutos.
- **API:** versionada em `/api/v1`, em camadas routers / services / models / schemas.
- **Banco:** 11 tabelas com chaves inteiras; SQLite em testes e desenvolvimento local, PostgreSQL no Compose.
- **Interface:** tema escuro do protótipo substituído por interface clara, responsiva, com contraste AA (menu lateral no desktop, barra inferior no celular).
- **Ambiente EC2:** como a porta 80 é ocupada pelo code-server, o front-end é publicado na porta 8081 apenas na instância (RNF05 do ERS atualizado). O padrão do projeto continua sendo a porta 80.

### Removido
- Lista pública de Personals (`GET /api/personal-trainers`).
- Serviços, disponibilidade e agendamento com confirmação.
- Suplementos (substituídos por dicas educativas com aviso para procurar nutricionista).
- Camada `repository` (consultas via SQLAlchemy nos routers e serviços).

### Corrigido / Segurança
- Datas gravadas em UTC e exibidas em America/Sao_Paulo, com conversão explícita (D01).
- `X-Real-IP` aceito só atrás do nginx (`TRUST_PROXY_HEADERS`) e teto de falhas por e-mail, evitando burlar o limite de login (D12).
- `PRAGMA foreign_keys=ON` no SQLite, igualando o comportamento ao PostgreSQL (D13).
- `POST /automacao/passagem` restrito ao aluno liberado ou ao seu Personal (D15).
- API não inicia em produção sem `SECRET_KEY` de pelo menos 32 caracteres.
- Cores da marca ajustadas para contraste AA em botões e textos (D09).

### Fora do escopo (mantido)
- Pagamentos, chat, hardware real de catraca, aplicativo nativo, envio e verificação de e-mail.

---

## [Sprint 1] — 03/08 a 14/09/2026

### Adicionado
- Levantamento de requisitos, modelagem de dados e do domínio.
- Diagramas UML e protótipo de alta fidelidade (tema escuro).
- Repositório do projeto e documento inicial da demanda.
- Primeira versão da ERS.
