# Relatório de Testes — TrainUp (Sprint 3 / v1.0.0)

Este relatório consolida a estratégia, a execução, a rastreabilidade por requisito e as evidências de testes da entrega final (**Sprint 3 / v1.0.0**) do **TrainUp**. Todos os números abaixo correspondem a execuções reais realizadas em **28/11/2026**, preservando o histórico comparativo da Sprint 2 (23–24/10/2026).

---

## 1. Ambiente, versões e como reproduzir os testes

### 1.1 Versões verificadas nesta execução (28/11/2026)

| Ferramenta | Versão executada localmente | Versão no CI (`.github/workflows/ci.yml`) |
| --- | --- | --- |
| Python | `3.14.4` | `3.12` |
| pytest / pytest-cov | `9.1.1` / `7.1.0` | `>=8.0` / `>=5.0` |
| Node.js / npm | `v24.15.0` / `11.12.1` | `22` |
| Vitest | `2.1.9` | `^2.1.9` |
| Vite | `5.4.21` | `^5.4.8` |
| Docker / Docker Compose | `29.8.0` / `v5.5.1` | Runner `ubuntu-latest` |
| PostgreSQL (contêiner) | `16.15` (`postgres:16-alpine`) | — |
| Git | `2.54.0.windows.1` | `actions/checkout@v4` |

### 1.2 Comandos exatos para rodar os testes

**Back-end (a partir da raiz do repositório):**

```bash
cd backend
pip install -r requirements-dev.txt ruff
ruff check app tests --select E9,F63,F7,F82,F401
APP_ENV=test PYTHONPATH=. python -m pytest -v --cov=app --cov-report=term --junitxml=../docs/evidencias/pytest_junit.xml
```

No Windows PowerShell:

```powershell
cd backend
python -m ruff check app tests --select E9,F63,F7,F82,F401
$env:APP_ENV = "test"; $env:PYTHONPATH = "."
python -m pytest -v --cov=app --cov-report=term --junitxml=..\docs\evidencias\pytest_junit.xml
```

**Front-end (a partir da raiz do repositório):**

```bash
cd frontend
npm ci
npm test -- --reporter=verbose
npm run test:coverage
npm run build
```

**Desempenho da API (RNF03 e RNF08) contra ambiente Docker em execução (`SEED_DEMO=true`):**

```bash
python docs/evidencias/coletar_evidencias_api.py http://localhost
```

---

## 2. Resumo dos resultados reais

### 2.1 Execução final — Sprint 3 (28/11/2026)

| Camada / Verificação | Total | Passou | Falhou | Cobertura / Resultado | Evidência |
| --- | --- | --- | --- | --- | --- |
| Back-end (`pytest`) | **65** | **65** | **0** | **95,71%** (`1.677` stmts, `72` miss; `96%` arredondado) | [`backend-pytest-cobertura.txt`](./evidencias/backend-pytest-cobertura.txt), [`pytest_junit.xml`](./evidencias/pytest_junit.xml) |
| Back-end linter (Ruff — regra CI) | — | Aprovado | 0 | `All checks passed!` (`E9,F63,F7,F82,F401`) | [`backend-ruff.txt`](./evidencias/backend-ruff.txt) |
| Back-end linter (Ruff — regras amplas) | — | Aprovado | 0 | `All checks passed!` (`E,F,W,B,C4,PLW`, ignorando `E501,B008,E731`) | Validado na Fase 2 (commit `3e1f58d`) |
| Front-end (`vitest`, 10 arquivos) | **69** | **69** | **0** | **98,08%** statements · `97,68%` branches · `83,92%` funcs · `98,08%` lines | [`frontend-vitest.txt`](./evidencias/frontend-vitest.txt), [`frontend-vitest-cobertura.txt`](./evidencias/frontend-vitest-cobertura.txt) |
| Front-end build (`vite build`) | — | Aprovado | 0 | `2451 modules transformed`, concluído em `15,51 s` | [`frontend-build.txt`](./evidencias/frontend-build.txt) |
| Docker Compose + PostgreSQL 16 (clone limpo) | — | Aprovado | 0 | `config -q` ok; 3 serviços saudáveis; `alembic_version = 0002`; 11 tabelas; seed idempotente | [`banco-de-dados.md`](./evidencias/banco-de-dados.md), [`instalacao.md`](./evidencias/instalacao.md) |
| RNF03 e RNF08 (Docker + PostgreSQL 16) | 12 medições | Aprovado | 0 | RNF03: média `46,7 ms` / máx. `109,1 ms`; RNF08: máx. `2 ms` (7 ciclos) | [`evidencias-api.txt`](./evidencias/evidencias-api.txt) |
| Responsividade 360 / 768 / 1280 px (Sprint 3) | 15 cenários | — | — | **NÃO EXECUTADO** (ver seção 6) | Checklist pronto na seção 6 |

### 2.2 Comparativo histórico (Sprint 2 → Sprint 3)

| Métrica | Sprint 2 (23–24/10/2026) | Sprint 3 (28/11/2026) | Variação |
| --- | --- | --- | --- |
| Testes de back-end | 61 aprovados (0 falhas) | **65 aprovados** (0 falhas) | +4 testes (TD01, TD03, TD04, TD05) |
| Cobertura de back-end | 95,47% (`1.661` stmts, `78` miss na última coleta de 24/10: `95%`) | **95,71%** (`1.677` stmts, `72` miss; `96%`) | +6 linhas cobertas líquidas |
| Testes de front-end | 64 aprovados em 8 arquivos | **69 aprovados em 10 arquivos** | +5 testes (+2 arquivos: `Treinar.test.jsx`, `AlunoPerfil.test.jsx`) |
| Cobertura de front-end (statements) | 97,73% | **98,08%** | +0,35 p.p. (`ui.jsx` subiu para 100%) |

---

## 3. Rastreabilidade por requisito (RF / RN / RNF → Casos de teste)

Os identificadores `CT001` a `CT046` correspondem aos casos definidos na **seção 7.1 da ERS** ([`docs/TrainUp_ERS_v3_0.pdf`](./TrainUp_ERS_v3_0.pdf); versão histórica da Sprint 2 em [`docs/historico/TrainUp_ERS_v2_2.pdf`](./historico/TrainUp_ERS_v2_2.pdf)). Os casos `CT047` a `CT051` registram os novos testes automatizados adicionados na Sprint 3 para os débitos técnicos `TD01` a `TD05`.

### 3.1 Requisitos Funcionais e Regras de Negócio (`CT001`–`CT035` e `CT047`–`CT051`)

| CT | Requisito / Regra | Descrição do caso de teste | Resultado | Evidência (teste automatizado / arquivo) |
| --- | --- | --- | --- | --- |
| CT001 | RF01 / RN10 | Cadastro de personal exige código válido (403 sem/errado; 201 válido) | Passou | `test_cadastro_de_personal_exige_codigo` (`test_permissions.py`) |
| CT002 | RF01 / RN10 | Senha fraca (422) e e-mail repetido (400) são rejeitados | Passou | `test_senha_fraca_e_rejeitada` (`test_permissions.py`) |
| CT003 | RF02 / RN08 | Limite de tentativas de login (429 após 5 falhas por IP+e-mail) | Passou | `test_rate_limit_do_login` (`test_permissions.py`) |
| CT004 | RF02 / RN08 / RNF01 | Teto de tentativas por e-mail mesmo com IP forjado (`X-Real-IP`) | Passou | `test_rate_limit_por_email_ignora_ip_forjado` (`test_security.py`) |
| CT005 | RF02 / RN08 / RNF01 | `X-Real-IP` ignorado sem proxy confiável (`TRUST_PROXY_HEADERS=false`) | Passou | `test_x_real_ip_ignorado_sem_proxy_confiavel` (`test_security.py`) |
| CT006 | RF03 / RN10 | Recuperação de senha com e-mail inexistente, token inválido (400) e senha fraca (422) | Passou | `test_recuperar_senha_token_invalido_e_senha_fraca` (`test_complementares.py`) |
| CT007 | RF03 / RNF01 | Redefinição de senha via token derruba JWT anteriores (401) | Passou | `test_troca_de_senha_derruba_sessoes_antigas` (`test_security.py`) |
| CT008 | RF04, RF05 / RN01 | Vínculo por código de convite exige aprovação do personal | Passou | `test_fluxo_de_vinculo_com_aprovacao` (`test_links.py`) |
| CT009 | RF05 / RN01 | Recusar solicitação mantém o aluno sem vínculo | Passou | `test_recusar_nao_vincula` (`test_links.py`) |
| CT010 | RF06, RF07 / RN02 | Personal não acessa aluno de outro personal (404); aluno não cadastra aluno (403) | Passou | `test_personal_nao_acessa_aluno_de_outro` (`test_permissions.py`), `test_usuarios_de_outro_personal_sao_invisiveis` (`test_users_automacao.py`) |
| CT011 | RF07 | Remoção de aluno apaga dados em cascata (204); conta personal retorna 400 | Passou | `test_remover_aluno_apaga_dados_e_nao_remove_personal` (`test_complementares.py`), `test_remover_aluno_apaga_historico_completo` (`test_users_automacao.py`) |
| CT012 | RF08 / RN02, RN11 | Aluno não cria exercício (403); catálogo base é somente leitura (403) | Passou | `test_aluno_nao_cria_exercicio_nem_edita_catalogo_base` (`test_permissions.py`) |
| CT013 | RF08 / RN11 | Biblioteca própria de exercícios: criação (201), duplicidade (400) e exclusão em uso (409) | Passou | `test_biblioteca_propria_de_exercicios` (`test_complementares.py`) |
| CT014 | RF09, RF10 | CRUD de fichas de treino e ficha do dia por `weekday` com fallback | Passou | `test_ficha_de_treino_crud_e_ficha_do_dia` (`test_complementares.py`) |
| CT015 | RF09 / RN02 | Ficha só pode ser criada para aluno vinculado (404 para outro personal) | Passou | `test_ficha_so_para_aluno_vinculado` (`test_complementares.py`) |
| CT016 | RF11, RF12 / RN13 | Execução de sessão, registro de séries e resumo com volume e recorde | Passou | `test_sessao_de_treino_resumo_com_recorde` (`test_analytics_reports.py`), `test_sessao_fluxo_completo_listagem_e_resumo` (`test_progress_sessions.py`) |
| CT017 | RF11, RF12 / RN12 / RNF06 | Série fora dos limites (422), série em sessão finalizada (409) e finalização idempotente | Passou | `test_serie_em_sessao_finalizada_e_rejeitada` (`test_complementares.py`), `test_registro_avulso_valida_entrada_e_perfil` (`test_progress_sessions.py`) |
| CT018 | RF14 / RN13 | Cálculo correto da contagem de sessões sem recorde (`stagnation_streak`) | Passou | `test_streak_de_estagnacao` (`test_analytics_reports.py`) |
| CT019 | RF14 / RN13 | Alerta de estagnação para aluno sem recorde recente | Passou | `test_alerta_de_estagnacao` (`test_analytics_reports.py`) |
| CT020 | RF15 / RN14 | Dicas educativas por objetivo acompanhadas de aviso obrigatório | Passou | `test_dicas_por_objetivo_com_aviso` (`test_complementares.py`) |
| CT021 | RF16, RF18 | Geração de relatório consolidado em JSON e exportação em PDF (`%PDF`) | Passou | `test_relatorio_json_e_pdf` (`test_analytics_reports.py`) |
| CT022 | RF16 / RN02 | Aluno só acessa o próprio relatório (403 para outro aluno) | Passou | `test_aluno_so_ve_o_proprio_relatorio` (`test_permissions.py`) |
| CT023 | RF17 | Observação do personal no relatório (limite 2.000 chars → 422; aluno → 403) | Passou | `test_observacao_do_personal_no_relatorio` (`test_complementares.py`) |
| CT024 | RF19 / RN03 | Conflito de agenda bloqueia aulas sobrepostas (409) | Passou | `test_conflito_de_agenda` (`test_schedules.py`) |
| CT025 | RF20 / RN04, RN05 | Transições de status da aula (`CHECKIN` manual 422; aluno só cancela 403; final não reverte 409) | Passou | `test_transicoes_de_status` (`test_schedules.py`) |
| CT026 | RF21, RF22 / RN04 | Após check-in pela catraca, personal conclui a aula (`CHECKIN → CONCLUIDO`) | Passou | `test_checkin_leva_a_concluido` (`test_schedules.py`) |
| CT027 | RF22 / RN06, RN09 | Check-in na janela libera catraca (`VALIDANDO → LIBERADA → AGUARDANDO_PASSAGEM`) | Passou | `test_checkin_dentro_da_janela_libera_a_catraca` (`test_checkin.py`) |
| CT028 | RF22 / RN06 | Segundo check-in da mesma aula é negado (anti-fraude) | Passou | `test_segundo_checkin_da_mesma_aula_e_negado` (`test_checkin.py`) |
| CT029 | RF22 / RN06 | Check-in fora da janela é negado e catraca permanece `TRAVADA` | Passou | `test_fora_da_janela_e_negado` (`test_checkin.py`) |
| CT030 | RF23 / RN02 | Confirmação de passagem restrita ao aluno liberado ou seu personal (403 outros; 409 sem pendência) | Passou | `test_passagem_so_pelo_aluno_liberado_ou_seu_personal` (`test_security.py`) |
| CT031 | RF24, RF25 / RN16 | Simulador de cenários (`valida`, `invalida`, `sem_aula`, `fora_janela`, `dupla`) e logs/estatísticas | Passou | `test_simulador_cenarios` (`test_checkin.py`), `test_status_estatisticas_e_catracas` e `test_logs_filtros_e_privacidade` (`test_users_automacao.py`) |
| CT032 | RF25 / RN02 | Aluno não pode acionar o simulador (403) | Passou | `test_aluno_nao_usa_simulador` (`test_checkin.py`) |
| CT033 | RF22, RF26 / RN07 | Bloqueio após 3 negativas seguidas e rearme manual (`BLOQUEIO → TRAVADA`) | Passou | `test_bloqueio_apos_negativas_seguidas_e_rearme` (`test_checkin.py`), `test_reset_fora_de_bloqueio_e_aluno_sem_permissao` (`test_users_automacao.py`) |
| CT034 | RF27 | Painel de visão geral do personal (200 personal; 403 aluno) | Passou | `test_painel_do_personal` (`test_complementares.py`) |
| CT035 | RF28 / RNF01 | Logout revoga token JWT (401 no token antigo; novo login gera token válido) | Passou | `test_logout_revoga_o_token` (`test_security.py`) |
| **CT047** | **RF07 / RNF01 (TD03)** | Troca de senha via `PUT /users/{id}` (pelo próprio aluno ou pelo personal) revoga JWT antigo do usuário (401) sem invalidar sessão do personal | Passou | `test_troca_de_senha_por_put_users_revoga_token_antigo` (`test_security.py`), `test_atualizar_usuario_nome_objetivo_e_senha` (`test_users_automacao.py`) |
| **CT048** | **RF11, RF12 (TD01)** | Consulta da sessão em andamento (`GET /sessions/active`) com isolamento por aluno e retomada automática na tela `Treinar` preservando séries concluídas após recarregar a página | Passou | `test_sessao_ativa_retoma_series_e_limpa_ao_finalizar` (`test_progress_sessions.py`), `Treinar.test.jsx` (2 testes) |
| **CT049** | **RF10 / RN15 (TD05)** | `GET /workouts/today` sem parâmetro `weekday` usa o dia local em `America/Sao_Paulo` (mesmo quando UTC já virou de dia) | Passou | `test_ficha_do_dia_sem_weekday_usa_fuso_local` (`test_complementares.py`) |
| **CT050** | **RF07 (TD02)** | Edição de nome, objetivo e senha opcional do aluno na tela de perfil do personal (`PUT /users/{id}`) e exibição de erro da API | Passou | `AlunoPerfil.test.jsx` (3 testes) |
| **CT051** | **RF08 / RN11 (TD04)** | Edição de exercício (`PUT /exercises/{id}`) permite manter o próprio nome e rejeita (400) duplicidade contra a própria biblioteca ou catálogo base | Passou | `test_editar_exercicio_revalida_nome_duplicado` (`test_complementares.py`) |

### 3.2 Requisitos Não Funcionais (`CT036`–`CT046`)

| CT | Requisito | Descrição do caso de teste | Resultado | Evidência |
| --- | --- | --- | --- | --- |
| CT036 | RNF04 / RN15 | Suíte Vitest (10 arquivos, 69 testes): datas/fuso `America/Sao_Paulo`, hooks, API, AuthContext, rotas por perfil, UI, Toast, Login, Treinar e Perfil do Aluno | Passou | [`frontend-vitest.txt`](./evidencias/frontend-vitest.txt), [`frontend-vitest-cobertura.txt`](./evidencias/frontend-vitest-cobertura.txt) |
| CT037 | RNF01 | Segurança de autenticação (401 sem token, 422 senha fraca, 429 rate limit por IP+e-mail e por conta, revogação no logout, reset e `PUT /users/{id}`) | Passou | `test_permissions.py`, `test_security.py` (`backend-pytest-cobertura.txt`) |
| CT038 | RNF02 | Controle de acesso por perfil (403/404 entre alunos e personais) | Passou | `test_permissions.py`, `test_security.py`, `test_users_automacao.py` |
| CT039 | RNF03 | Tempo de resposta de `GET /analytics/evolution` ≤ 3 s | Passou | `test_rnf03_evolucao_responde_em_ate_3_segundos` e [`evidencias-api.txt`](./evidencias/evidencias-api.txt) (média `46,7 ms`, máx. `109,1 ms` em PostgreSQL) |
| CT040 | RNF06 | Histórico incremental (`progress` e `access_logs` sem rotas PUT/PATCH/DELETE; 409 em sessão finalizada) | Passou | `test_serie_em_sessao_finalizada_e_rejeitada`, [`docs/api/openapi.json`](./api/openapi.json) |
| CT041 | RNF08 | Máquina de estados da catraca e tempo de ciclo < 1 s | Passou | `test_checkin.py`, `test_rnf08_ciclo_da_catraca_dentro_de_1_segundo` e [`evidencias-api.txt`](./evidencias/evidencias-api.txt) (`0` a `2 ms` em 7 ciclos) |
| CT042 | RNF01 | Hash bcrypt (`$2b$`) em todas as senhas do seed | Passou | `test_senhas_do_seed_estao_em_bcrypt` (`test_configuracao_e_seed.py`) |
| CT043 | RNF07 | Migrations Alembic (`0001` e `0002`) em banco PostgreSQL 16 vazio + idempotência do seed | Passou | [`banco-de-dados.md`](./evidencias/banco-de-dados.md) (`alembic_version = 0002`, 11 tabelas) |
| CT044 | RNF07 | Build de produção do front-end (`vite build`) e análise estática (`ruff`) | Passou | [`frontend-build.txt`](./evidencias/frontend-build.txt), [`backend-ruff.txt`](./evidencias/backend-ruff.txt) |
| CT045 | RNF04 | Mensagem de erro de login (`Login.test.jsx`) e responsividade sem rolagem horizontal | Parcial (Sprint 3: 360/768/1280 px **NÃO EXECUTADO**; Sprint 2: 1440/375 px Passou) | `Login.test.jsx`; [`rnf04-overflow.txt`](./evidencias/rnf04-overflow.txt) (24/10/2026); checklist na seção 6 |
| CT046 | RNF05 | Configuração segura em produção (`SECRET_KEY` obrigatória ≥ 32 chars), exposição única do Nginx e ambiente em nuvem (EC2 + Docker Compose) | Passou (local/Docker); EC2 Sprint 3 pendente de validação manual | `test_configuracao_e_seed.py`, [`instalacao.md`](./evidencias/instalacao.md), [`14-ec2-code-server.png`](./evidencias/prints/14-ec2-code-server.png), seção 7 |

> **Nota sobre RF13 (`GET /analytics/evolution`):** além do CT039, os cálculos de média de carga e progressão percentual são verificados por `test_evolucao_calcula_media_e_progressao` e `test_evolucao_sem_dados_e_sem_aluno_id` (`backend/tests/test_evolucao_e_desempenho.py`), ambos aprovados na execução de 28/11/2026.

---

## 4. Verificação dos Requisitos Não Funcionais (procedimento e métricas reais)

| RNF | Procedimento real executado em 28/11/2026 | Critério de aceite | Métrica real medida | Situação |
| --- | --- | --- | --- | --- |
| **RNF01** (Segurança) | Suíte `pytest` (`test_security.py`, `test_permissions.py`, `test_configuracao_e_seed.py`, `test_users_automacao.py`). | Hash bcrypt `$2b$`; 401 sem token/revogado; 422 senha fraca; 429 rate limit; revogação em logout, reset e `PUT /users/{id}`. | 100% dos cenários aprovados (incluindo novo teste de revogação no `PUT /users/{id}`). | **APROVADO** |
| **RNF02** (Acesso por perfil) | Suíte `pytest` (`test_permissions.py`, `test_security.py`, `test_progress_sessions.py`, `test_users_automacao.py`) + `App.test.jsx` (12 testes de rotas). | Isolamento total entre alunos e entre personais (403/404); redirecionamento de rotas no front-end. | 100% dos cenários aprovados (incluindo isolamento em `GET /sessions/active`). | **APROVADO** |
| **RNF03** (Tempo de resposta) | `python docs/evidencias/coletar_evidencias_api.py http://localhost` contra Docker Compose (Nginx + FastAPI + PostgreSQL 16 com `SEED_DEMO=true`, 8 exercícios, 128 pontos) + `test_rnf03_evolucao_responde_em_ate_3_segundos`. | Resposta ≤ `3.000 ms` em todas as chamadas. | 5 chamadas: `109,1 ms`, `50,6 ms`, `26,6 ms`, `23,5 ms`, `23,6 ms` (**média `46,7 ms`**, **máx. `109,1 ms`**). *(Em 24/10 no SQLite: média `18,5 ms`, máx. `51,5 ms`.)* | **APROVADO** |
| **RNF04** (Usabilidade / Responsividade) | `Login.test.jsx`, `ui.test.jsx`, `Treinar.test.jsx`, `AlunoPerfil.test.jsx`; tentativa de inspeção automatizada em 360/768/1280 px sem conexão ao Chrome DevTools. | Mensagens claras de erro/sucesso; 0 px de rolagem horizontal; layout íntegro. | Testes unitários/componentes aprovados (69/69). Verificação 360/768/1280 px: **NÃO EXECUTADO** nesta rodada (ver seção 6). Histórico Sprint 2 (24/10): 26 capturas em 1440 px e 375 px com `0 px` de excesso. | **PARCIAL** (pendente 360/768/1280 px + usabilidade humana) |
| **RNF05** (Nuvem / Docker) | Clone limpo + `.env` + `docker compose up -d --build` + `test_configuracao_e_seed.py`. | `SECRET_KEY` ≥ 32 chars exigida em produção; apenas Nginx exposto; stack funcional em Docker e EC2. | `docker compose config -q` ok; apenas `0.0.0.0:80->80/tcp` exposta; testes de `SECRET_KEY` aprovados. Validação da v1.0.0 na instância AWS EC2: **NÃO EXECUTADO** aqui (pendente na seção 7). | **APROVADO** (Docker/config) / **PENDENTE** (EC2 v1.0.0) |
| **RNF06** (Histórico incremental) | `test_serie_em_sessao_finalizada_e_rejeitada` + inspeção do `docs/api/openapi.json` (40 paths). | Zero endpoints de `PUT`/`PATCH`/`DELETE` em `progress` e `access_logs`; 409 em sessão finalizada. | Confirmado no `openapi.json` e no teste automatizado (`409 Conflict`). | **APROVADO** |
| **RNF07** (Manutenibilidade) | Validação de migrations em PostgreSQL 16 vazio (`alembic_version = 0002`), Ruff e `vite build`. | Migrations aplicadas sem erro do zero; linter e build aprovados; cobertura ≥ 90% no back-end. | Migrations `0001` e `0002` ok; Ruff ok; build ok; back-end `95,71%` (≥ 90%). | **APROVADO** |
| **RNF08** (Desempenho da catraca) | `python docs/evidencias/coletar_evidencias_api.py http://localhost` (5 cenários simulados + check-in real em PostgreSQL 16) + `test_rnf08_ciclo_da_catraca_dentro_de_1_segundo`. | Cada ciclo < `1.000 ms`; transições válidas persistidas. | 7 ciclos medidos: `cycle_ms` entre **`0 ms` e `2 ms`** (tempo total da requisição HTTP real: `105,5 ms`). *(Em 24/10 no SQLite: `0` a `1 ms`.)* | **APROVADO** |

---

## 5. Teste de instalação e execução em ambiente limpo

Em **28/11/2026**, o sistema foi clonado do zero a partir de `https://github.com/pedrinque-dev/trainUp.git` (commit `3e1f58d`) em um diretório temporário isolado, configurado com `.env` criado a partir de `.env.example` e iniciado com `docker compose up -d --build` sobre um volume PostgreSQL novo e vazio.

- **Evidência completa de instalação (comandos e saídas reais):** [`docs/evidencias/instalacao.md`](./evidencias/instalacao.md)
- **Evidência completa de banco de dados (migrations e idempotência do seed):** [`docs/evidencias/banco-de-dados.md`](./evidencias/banco-de-dados.md)

**Resumo verificado:**
- `docker compose config -q`: saída `0`
- Serviços: `db` (`healthy`), `backend` (`healthy`), `frontend` (`0.0.0.0:80->80/tcp`)
- `GET http://localhost/api/health`: `200 {"status": "ok"}`
- `GET http://localhost/api/docs`: `200` (Swagger UI carregado) · `GET http://localhost/api/openapi.json`: `200` (40 paths)
- `POST http://localhost/api/v1/auth/login` com `personal@trainup.com` e `aluno@trainup.com` (`trainup123`): `200 OK`

---

## 6. Teste de responsividade (360 px, 768 px e 1280 px)

> **Status na Sprint 3 (28/11/2026): NÃO EXECUTADO.** O navegador automatizado (`chrome_devtools` MCP) não conseguiu conectar ao Chrome durante a execução e o pacote `playwright` não está instalado nesta máquina.

Para manter a rastreabilidade histórica, a verificação automatizada anterior (**Sprint 2 — 24/10/2026**) registrou 26 capturas de 13 telas em `1440 px` e `375 px` com `0 px` de rolagem horizontal em todas elas ([`docs/evidencias/rnf04-overflow.txt`](./evidencias/rnf04-overflow.txt) e [`docs/evidencias/prints/`](./evidencias/prints)).

### Checklist pronto para preenchimento pela equipe (v1.0.0)

Como verificar no navegador (DevTools → *Device Toolbar* `Ctrl+Shift+M`, testando `scrollWidth - clientWidth === 0` no console):

| Tela | Rota | 360 px (celular pequeno) | 768 px (tablet) | 1280 px (desktop) | Observações |
| --- | --- | --- | --- | --- | --- |
| Login | `/login` | NÃO EXECUTADO | NÃO EXECUTADO | NÃO EXECUTADO | |
| Início (Aluno) | `/aluno` | NÃO EXECUTADO | NÃO EXECUTADO | NÃO EXECUTADO | |
| Treinar (Aluno — incluindo retomada TD01) | `/aluno/treinar` | NÃO EXECUTADO | NÃO EXECUTADO | NÃO EXECUTADO | |
| Agenda | `/agendamento` | NÃO EXECUTADO | NÃO EXECUTADO | NÃO EXECUTADO | |
| Catraca (Personal) | `/automacao` | NÃO EXECUTADO | NÃO EXECUTADO | NÃO EXECUTADO | |
| Perfil do Aluno — modal Editar (TD02) | `/personal/alunos/2` | NÃO EXECUTADO | NÃO EXECUTADO | NÃO EXECUTADO | |

---

## 7. Testes manuais que dependem da equipe

Os itens abaixo dependem de pessoas reais, acesso à conta AWS da equipe ou gravação em vídeo e devem ser preenchidos pela equipe antes da entrega final / Mostra de Projetos.

### 7.1 Teste de usabilidade com pessoas reais

| Participante (perfil simulado) | Data | Fluxo executado (ex.: cadastro, vínculo, treino + F5, check-in, relatório PDF) | Concluiu sem ajuda? | Dificuldades observadas | Melhorias sugeridas |
| --- | --- | --- | --- | --- | --- |
| Participante 1 ( ) Personal ( ) Aluno | ____/____/2026 | | ( ) Sim ( ) Não | | |
| Participante 2 ( ) Personal ( ) Aluno | ____/____/2026 | | ( ) Sim ( ) Não | | |
| Participante 3 ( ) Personal ( ) Aluno | ____/____/2026 | | ( ) Sim ( ) Não | | |

### 7.2 Execução e verificação na AWS EC2 (v1.0.0)

- [ ] `git pull origin main` na instância EC2 para trazer a versão `v1.0.0` (ou `git checkout v1.0.0`).
- [ ] `docker compose up -d --build` concluído sem erros na EC2.
- [ ] `docker compose ps` mostrando `db` (`healthy`), `backend` (`healthy`) e `frontend` no ar.
- [ ] Aplicação acessível pelo navegador em `http://<IP_PUBLICO>:<PORTA_DA_APLICACAO>`.
- [ ] Fluxo rápido validado na nuvem (login personal, edição de aluno, treino com F5 para retomada, check-in na catraca, download de PDF).
- [ ] Capturas de tela anexadas em [`docs/evidencias/nuvem/`](./evidencias/nuvem/README.md) sem expor senhas/segredos.

### 7.3 Vídeo de contingência para a Mostra de Projetos

- [ ] Gravação em tela cheia (1080p, áudio claro ou legendas) demonstrando o fluxo completo de ponta a ponta (login personal → vínculo/edição de aluno → ficha de treino → execução pelo aluno com recarregamento/retomada → evolução e relatório PDF → agenda e check-in na catraca virtual com simulador e bloqueio/rearme).
- [ ] Arquivo salvo localmente (e em pen drive/nuvem offline) como contingência caso falte internet no dia da Mostra.
- [ ] Link ou referência interna registrada pela equipe: `________________________________________`.

---

## 8. Limitações conhecidas dos testes

1. **Banco dos testes automatizados (`SQLite` vs `PostgreSQL`):** a suíte `pytest` executa sobre SQLite (`test_trainup.db`) com `Base.metadata.create_all` na fixture (`backend/tests/conftest.py`). Com isso, o bloqueio concorrente de linha (`SELECT ... FOR UPDATE`) da catraca e a execução das migrações Alembic não são exercitados durante o `pytest`. A aplicação das migrações e o comportamento em PostgreSQL 16 foram validados à parte via Docker Compose ([`banco-de-dados.md`](./evidencias/banco-de-dados.md) e [`evidencias-api.txt`](./evidencias/evidencias-api.txt)), porém testes de carga concorrente simultânea na catraca em PostgreSQL não foram automatizados.
2. **Ausência de testes ponta a ponta (E2E) no navegador:** o projeto possui testes de integração de API (`pytest` + `TestClient`) e testes unitários/de componente no front-end (`Vitest` + Testing Library com chamadas HTTP simuladas), mas não possui suíte E2E automatizada (Playwright/Cypress) exercitando navegador + Nginx + FastAPI + PostgreSQL em conjunto.
3. **Escopo da cobertura no front-end:** o relatório v8 (`98,08%`) mede os arquivos listados em `test.coverage.include` no `frontend/vite.config.js` (`App.jsx`, `AuthContext.jsx`, `ui.jsx`, `Toast.jsx`, `Login.jsx`, `lib/**`, `services/**`). Na Sprint 3 foram adicionados testes de componente para `Treinar.jsx` e `AlunoPerfil.jsx`, mas telas como `Agendamento.jsx`, `Automacao.jsx`, `Treinos.jsx`, `Exercicios.jsx`, `Alunos.jsx`, `Overview.jsx`, `Inicio.jsx` e `ReportView.jsx` ainda não possuem testes unitários próprios (registrado em `TD06` no backlog).
4. **Responsividade na Sprint 3 (`360 / 768 / 1280 px`):** não executada nesta rodada por indisponibilidade do navegador automatizado (marcada como `NÃO EXECUTADO` na seção 6); as últimas capturas automatizadas disponíveis são de 24/10/2026 (`1440 px` e `375 px`, antes da adição do botão "Editar" em `AlunoPerfil` e da faixa de sessão retomada em `Treinar`).
5. **Aviso de depreciação em dependência de teste:** o `pytest` emite um `StarletteDeprecationWarning` interno do `fastapi.testclient` referente ao uso de `httpx` no lugar de `httpx2`, sem impacto funcional nos testes.
6. **Validações dependentes da equipe:** testes de usabilidade com usuários reais, verificação da `v1.0.0` na instância AWS EC2, checagem do workflow do GitHub Actions e gravação do vídeo de contingência dependem de execução manual pela equipe.
