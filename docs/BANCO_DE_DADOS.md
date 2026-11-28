# Banco de Dados — TrainUp

Documentação técnica e operacional do banco de dados do **TrainUp**, elaborada diretamente a partir dos modelos SQLAlchemy (`backend/app/models/`) e das migrações Alembic (`backend/alembic/versions/`).

---

## 1. Visão geral

- **SGBD principal (Docker Compose):** PostgreSQL 16 (`postgres:16-alpine`), persistido no volume Docker `pgdata` e acessível apenas na rede interna do Compose por padrão (porta `5432` exposta no host apenas com `docker-compose.dev.yml`).
- **Desenvolvimento local e testes automatizados:** SQLite (`trainup.db` local e `test_trainup.db` nos testes). Em `backend/app/database.py`, a diretiva `PRAGMA foreign_keys=ON` é habilitada em toda conexão SQLite para garantir integridade referencial equivalente à do PostgreSQL (decisão D13).
- **ORM e migrações:** SQLAlchemy 2 + Alembic (`0001_baseline` e `0002_token_version`). Ao iniciar a API (`backend/app/main.py`), `alembic upgrade head` é executado automaticamente.
- **Datas e fuso horário:** Todas as colunas temporais usam o tipo customizado `UTCDateTime` (`TIMESTAMPTZ`), que armazena datas sempre em **UTC** (tanto em PostgreSQL quanto em SQLite). A apresentação e os agrupamentos por dia utilizam o fuso configurado em `TIMEZONE` (`America/Sao_Paulo` por padrão).
- **Diagrama Entidade-Relacionamento (DER):** consulte [`docs/diagramas/03_der.png`](./diagramas/03_der.png).

---

## 2. As 11 tabelas do domínio

Além da tabela interna `alembic_version` (criada e mantida pelo Alembic para rastrear a revisão aplicada), o esquema do TrainUp possui **11 tabelas**:

| # | Tabela | Modelo (`backend/app/models/`) | Finalidade |
| --- | --- | --- | --- |
| 1 | `users` | `user.py` (`User`) | Personal Trainers e Alunos (tabela única com `role` e auto-relacionamento `personal_id`). |
| 2 | `link_requests` | `link.py` (`LinkRequest`) | Solicitações de vínculo aluno → personal aguardando aprovação ou já respondidas. |
| 3 | `exercises` | `workout.py` (`Exercise`) | Catálogo base de exercícios (`owner_id` nulo, somente leitura) e bibliotecas próprias de cada personal. |
| 4 | `workouts` | `workout.py` (`Workout`) | Fichas de treino atribuídas a um aluno por um personal, com dia da semana opcional. |
| 5 | `workout_items` | `workout.py` (`WorkoutItem`) | Exercícios que compõem uma ficha de treino, com séries, repetições e carga-alvo. |
| 6 | `workout_sessions` | `session.py` (`WorkoutSession`) | Sessões de treino iniciadas pelo aluno (agrupam séries executadas; `finished_at` nulo indica sessão em andamento). |
| 7 | `progress` | `progress.py` (`Progress`) | Histórico incremental de séries executadas (repetições, carga em kg e data/hora). |
| 8 | `schedules` | `schedule.py` (`Schedule`) | Aulas agendadas entre personal e aluno e seu ciclo de status até conclusão ou cancelamento. |
| 9 | `report_notes` | `report.py` (`ReportNote`) | Observação/recomendação única do personal exibida no relatório e no PDF do aluno. |
| 10 | `turnstiles` | `access.py` (`Turnstile`) | Estado persistido da máquina de estados de cada catraca virtual. |
| 11 | `access_logs` | `access.py` (`AccessLog`) | Auditoria e log estilo SCADA dos eventos da catraca (tentativas, passagens, timeouts, bloqueios e resets). |

---

## 3. Dicionário de dados

Legenda da coluna **Chave / Restrição**: `PK` = chave primária · `FK` = chave estrangeira · `UQ` = valor único · `IDX` = índice.

### 3.1 `users` (`backend/app/models/user.py`)

| Coluna | Tipo | Nulo | Chave / Restrição | Descrição |
| --- | --- | --- | --- | --- |
| `id` | `INTEGER` | Não | `PK` | Identificador único do usuário. |
| `name` | `VARCHAR(120)` | Não | — | Nome completo do usuário. |
| `email` | `VARCHAR(160)` | Não | `UQ`, `IDX` | E-mail de login (salvo em minúsculas). |
| `hashed_password` | `VARCHAR(200)` | Não | — | Hash bcrypt da senha (nunca em texto plano). |
| `role` | `VARCHAR(10)` | Não | — | Perfil do usuário: `personal` ou `aluno`. |
| `goal` | `VARCHAR(30)` | Sim | — | Objetivo do aluno (`ganho_massa`, `emagrecimento`, `resistencia`, `saude`). Nulo para personal. |
| `personal_id` | `INTEGER` | Sim | `FK → users.id` | Personal Trainer do vínculo ativo do aluno (auto-relacionamento). |
| `invite_code` | `VARCHAR(12)` | Sim | `UQ`, `IDX` | Código de convite de 8 caracteres gerado para contas `personal`. |
| `reset_token_hash` | `VARCHAR(64)` | Sim | `IDX` | Hash SHA-256 do token temporário de recuperação de senha. |
| `reset_expires` | `TIMESTAMPTZ` | Sim | — | Data/hora limite de validade do token de recuperação (UTC). |
| `token_version` | `INTEGER` | Não | Padrão `0` | Versão de sessão JWT; incrementada no logout, na redefinição de senha e na troca de senha via `PUT /users/{id}`. |
| `created_at` | `TIMESTAMPTZ` | Não | Padrão `now_utc` | Data/hora de criação da conta (UTC). |

### 3.2 `link_requests` (`backend/app/models/link.py`)

| Coluna | Tipo | Nulo | Chave / Restrição | Descrição |
| --- | --- | --- | --- | --- |
| `id` | `INTEGER` | Não | `PK` | Identificador da solicitação. |
| `aluno_id` | `INTEGER` | Não | `FK → users.id`, `IDX` | Aluno solicitante. |
| `personal_id` | `INTEGER` | Não | `FK → users.id`, `IDX` | Personal Trainer destinatário. |
| `status` | `VARCHAR(10)` | Não | Padrão `PENDENTE` | Situação da solicitação: `PENDENTE`, `ACEITO`, `RECUSADO` ou `CANCELADO`. |
| `created_at` | `TIMESTAMPTZ` | Não | Padrão `now_utc` | Data/hora da solicitação (UTC). |
| `responded_at` | `TIMESTAMPTZ` | Sim | — | Data/hora da resposta do personal (UTC). |

### 3.3 `exercises` (`backend/app/models/workout.py`)

| Coluna | Tipo | Nulo | Chave / Restrição | Descrição |
| --- | --- | --- | --- | --- |
| `id` | `INTEGER` | Não | `PK` | Identificador do exercício. |
| `name` | `VARCHAR(120)` | Não | — | Nome do exercício. |
| `muscle_group` | `VARCHAR(60)` | Não | Padrão `Geral` | Grupo muscular principal (ex.: Peito, Costas, Pernas). |
| `description` | `VARCHAR(500)` | Não | Padrão `""` | Orientações textuais de execução. |
| `video_url` | `VARCHAR(300)` | Sim | — | Link opcional para vídeo demonstrativo. |
| `owner_id` | `INTEGER` | Sim | `FK → users.id`, `IDX` | Personal dono do exercício; quando nulo, pertence ao catálogo base somente leitura (propriedade derivada `is_base`). |

### 3.4 `workouts` (`backend/app/models/workout.py`)

| Coluna | Tipo | Nulo | Chave / Restrição | Descrição |
| --- | --- | --- | --- | --- |
| `id` | `INTEGER` | Não | `PK` | Identificador da ficha de treino. |
| `name` | `VARCHAR(120)` | Não | — | Nome da ficha (ex.: `Treino A · Superiores`). |
| `personal_id` | `INTEGER` | Não | `FK → users.id` | Personal Trainer autor da ficha. |
| `aluno_id` | `INTEGER` | Não | `FK → users.id`, `IDX` | Aluno destinatário da ficha. |
| `weekday` | `INTEGER` | Sim | — | Dia da semana opcional (`0` = segunda-feira até `6` = domingo); nulo significa válida para qualquer dia. |

### 3.5 `workout_items` (`backend/app/models/workout.py`)

| Coluna | Tipo | Nulo | Chave / Restrição | Descrição |
| --- | --- | --- | --- | --- |
| `id` | `INTEGER` | Não | `PK` | Identificador do item da ficha. |
| `workout_id` | `INTEGER` | Não | `FK → workouts.id` | Ficha de treino à qual o item pertence. |
| `exercise_id` | `INTEGER` | Não | `FK → exercises.id` | Exercício prescrito. |
| `sets` | `INTEGER` | Não | Padrão `3` | Quantidade de séries planejadas. |
| `reps` | `INTEGER` | Não | Padrão `10` | Quantidade de repetições-alvo por série. |
| `target_load` | `FLOAT` | Não | Padrão `0` | Carga-alvo sugerida em kg. |

### 3.6 `workout_sessions` (`backend/app/models/session.py`)

| Coluna | Tipo | Nulo | Chave / Restrição | Descrição |
| --- | --- | --- | --- | --- |
| `id` | `INTEGER` | Não | `PK` | Identificador da sessão de treino. |
| `aluno_id` | `INTEGER` | Não | `FK → users.id`, `IDX` | Aluno que executou a sessão. |
| `workout_id` | `INTEGER` | Sim | `FK → workouts.id` | Ficha executada; nulo indica treino livre (via API). |
| `started_at` | `TIMESTAMPTZ` | Não | Padrão `now_utc` | Início da sessão (UTC). |
| `finished_at` | `TIMESTAMPTZ` | Sim | — | Término da sessão (UTC); nulo indica sessão ainda em andamento (retomável). |

### 3.7 `progress` (`backend/app/models/progress.py`)

| Coluna | Tipo | Nulo | Chave / Restrição | Descrição |
| --- | --- | --- | --- | --- |
| `id` | `INTEGER` | Não | `PK` | Identificador do registro de série. |
| `aluno_id` | `INTEGER` | Não | `FK → users.id`, `IDX` | Aluno que realizou a série. |
| `exercise_id` | `INTEGER` | Não | `FK → exercises.id`, `IDX` | Exercício realizado. |
| `workout_id` | `INTEGER` | Sim | `FK → workouts.id` | Ficha associada (quando executada a partir de uma ficha). |
| `session_id` | `INTEGER` | Sim | `FK → workout_sessions.id`, `IDX` | Sessão de treino à qual a série pertence (nulo em registro avulso via `/progress`). |
| `set_number` | `INTEGER` | Não | Padrão `1` | Número sequencial da série no exercício. |
| `reps` | `INTEGER` | Não | — | Repetições executadas. |
| `load_kg` | `FLOAT` | Não | — | Carga utilizada em kg. |
| `performed_at` | `TIMESTAMPTZ` | Não | Padrão `now_utc` | Data/hora de registro da série (UTC). |

### 3.8 `schedules` (`backend/app/models/schedule.py`)

| Coluna | Tipo | Nulo | Chave / Restrição | Descrição |
| --- | --- | --- | --- | --- |
| `id` | `INTEGER` | Não | `PK` | Identificador da aula agendada. |
| `personal_id` | `INTEGER` | Não | `FK → users.id`, `IDX` | Personal responsável pela aula. |
| `aluno_id` | `INTEGER` | Não | `FK → users.id`, `IDX` | Aluno da aula. |
| `start_time` | `TIMESTAMPTZ` | Não | — | Data/hora de início da aula (UTC). |
| `duration_min` | `INTEGER` | Não | Padrão `60` | Duração prevista da aula em minutos. |
| `status` | `VARCHAR(12)` | Não | Padrão `AGENDADO` | Estado da aula: `AGENDADO`, `CHECKIN`, `CANCELADO` ou `CONCLUIDO`. |
| `checkin_at` | `TIMESTAMPTZ` | Sim | — | Data/hora em que o check-in na catraca foi validado (UTC). |

### 3.9 `report_notes` (`backend/app/models/report.py`)

| Coluna | Tipo | Nulo | Chave / Restrição | Descrição |
| --- | --- | --- | --- | --- |
| `id` | `INTEGER` | Não | `PK` | Identificador da observação. |
| `aluno_id` | `INTEGER` | Não | `FK → users.id`, `UQ` | Aluno a que a observação se refere (máximo 1 registro por aluno). |
| `personal_id` | `INTEGER` | Não | `FK → users.id` | Personal que escreveu/atualizou a observação. |
| `text` | `TEXT` | Não | Padrão `""` | Conteúdo da observação/recomendação (exibido na tela e no PDF). |
| `updated_at` | `TIMESTAMPTZ` | Não | Padrão `now_utc` | Data/hora da última atualização (UTC). |

### 3.10 `turnstiles` (`backend/app/models/access.py`)

| Coluna | Tipo | Nulo | Chave / Restrição | Descrição |
| --- | --- | --- | --- | --- |
| `id` | `INTEGER` | Não | `PK` | Identificador da catraca virtual. |
| `name` | `VARCHAR(80)` | Não | — | Nome da catraca (ex.: `Catraca 01`). |
| `location` | `VARCHAR(120)` | Não | Padrão `""` | Localização/unidade descritiva. |
| `state` | `VARCHAR(24)` | Não | Padrão `TRAVADA` | Estado atual da máquina de estados: `TRAVADA`, `VALIDANDO`, `LIBERADA`, `AGUARDANDO_PASSAGEM` ou `BLOQUEIO`. |
| `state_since` | `TIMESTAMPTZ` | Não | Padrão `now_utc` | Instante da última transição de estado (UTC). |
| `unlock_until` | `TIMESTAMPTZ` | Sim | — | Limite de tempo para confirmação de passagem antes do religamento automático (UTC). |
| `blocked_until` | `TIMESTAMPTZ` | Sim | — | Limite de tempo do estado `BLOQUEIO` antes do rearme automático (UTC). |
| `consecutive_denials` | `INTEGER` | Não | Padrão `0` | Contador de acessos negados consecutivos (entra em `BLOQUEIO` ao atingir `CATRACA_MAX_DENIALS`). |
| `last_aluno_id` | `INTEGER` | Sim | Sem FK (D05) | ID do último aluno validado/liberado nesta catraca. |

### 3.11 `access_logs` (`backend/app/models/access.py`)

| Coluna | Tipo | Nulo | Chave / Restrição | Descrição |
| --- | --- | --- | --- | --- |
| `id` | `INTEGER` | Não | `PK` | Identificador do evento de acesso. |
| `turnstile_id` | `INTEGER` | Sim | `FK → turnstiles.id`, `IDX` | Catraca onde ocorreu o evento. |
| `aluno_id` | `INTEGER` | Sim | `FK → users.id`, `IDX` | Aluno envolvido (nulo em credencial inválida). |
| `personal_id` | `INTEGER` | Sim | `IDX` (sem FK, D05) | Personal associado ao evento para filtragem no painel SCADA. |
| `schedule_id` | `INTEGER` | Sim | Sem FK (D05) | ID da aula relacionada ao check-in (nulo em cenários sem aula/simulados). |
| `event` | `VARCHAR(20)` | Não | Padrão `TENTATIVA` | Tipo do evento: `TENTATIVA`, `PASSAGEM`, `TIMEOUT`, `BLOQUEIO` ou `RESET`. |
| `granted` | `BOOLEAN` | Sim | — | `true` (acesso permitido), `false` (negado) ou nulo (eventos administrativos/temporais como `PASSAGEM`, `TIMEOUT` e `RESET`). |
| `reason` | `VARCHAR(200)` | Não | Padrão `""` | Motivo legível do resultado ou transição. |
| `scenario` | `VARCHAR(20)` | Sim | — | Nome do cenário quando gerado pelo simulador (`valida`, `invalida`, `sem_aula`, `fora_janela`, `dupla`). |
| `simulated` | `BOOLEAN` | Não | Padrão `false` | Indica se o evento foi produzido pelo simulador de sensores (RN16). |
| `cycle_ms` | `INTEGER` | Sim | — | Duração medida do ciclo de validação em milissegundos (RNF08). |
| `detail` | `TEXT` | Não | Padrão `""` | Log técnico linha a linha (SENSOR / CLP / ATUADOR / TIMER / SCADA), visível apenas ao personal. |
| `created_at` | `TIMESTAMPTZ` | Não | Padrão `now_utc`, `IDX` | Instante de registro do evento (UTC). |

---

## 4. Relacionamentos e regras fora do banco

### 4.1 Principais relacionamentos

- `users (1) ── (N) users` via `users.personal_id`: um personal orienta vários alunos; cada aluno possui no máximo um personal ativo (RN01).
- `users (1) ── (N) link_requests`: registra as solicitações enviadas por um aluno (`aluno_id`) para um personal (`personal_id`).
- `users (1) ── (N) exercises`: personal pode criar exercícios próprios (`owner_id`); registros com `owner_id` nulo compõem o catálogo base.
- `users (1) ── (N) workouts` e `workouts (1) ── (1..N) workout_items ── (1) exercises`: uma ficha pertence a um personal e a um aluno e contém itens que apontam para exercícios.
- `users (1) ── (N) workout_sessions` e `workouts (0..1) ── (N) workout_sessions`: cada sessão pertence a um aluno e opcionalmente a uma ficha.
- `workout_sessions (0..1) ── (N) progress`, `exercises (1) ── (N) progress`, `users (1) ── (N) progress`: séries executadas pelo aluno.
- `users (1) ── (N) schedules`: aulas ligando `personal_id` e `aluno_id`.
- `users (1) ── (0..1) report_notes`: restrição `UNIQUE` em `report_notes.aluno_id` garante no máximo uma observação ativa por aluno.
- `turnstiles (1) ── (N) access_logs`: eventos de auditoria vinculados à catraca.

### 4.2 Regras aplicadas na API/aplicação (e NÃO por constraints do banco)

Para manter simplicidade no MVP e portabilidade entre PostgreSQL e SQLite, diversas regras de negócio ficam na camada de validação Pydantic, nos routers e nos serviços:

1. **Mínimo de 1 item por ficha de treino:** no banco, `workouts` pode existir sem linhas em `workout_items`. A obrigatoriedade de pelo menos 1 item é garantida em `WorkoutIn.items` (`Field(min_length=1)` em `backend/app/schemas/workout.py`).
2. **Enumerações como `VARCHAR`:** os domínios de `users.role`, `link_requests.status`, `schedules.status`, `turnstiles.state` e `access_logs.event` não usam `ENUM` nativo do PostgreSQL; são validados pela API e pelos serviços (ex.: `TRANSITIONS` em `schedules.py` e `turnstile.py`).
3. **Unicidade de nome de exercício por biblioteca visível:** não há constraint `UNIQUE` em `exercises.name` porque personais diferentes podem criar exercícios com o mesmo nome. A API bloqueia nomes duplicados (ignorando caixa e espaços) frente ao catálogo base e à própria biblioteca do personal, tanto na criação quanto na edição (`_check_duplicate_name` em `backend/app/routers/workouts.py`).
4. **Limites numéricos e faixas de domínio:** repetições (`1–200`), carga (`0–1000 kg`), `set_number >= 1`, `weekday` (`0–6`), duração da aula (`15–240 min`), tamanho da observação (`<= 2000` caracteres) e política de senha (`8+` caracteres, máximo `72` bytes, letras e números) são validados pelos schemas Pydantic.
5. **Conflito de horário de agenda e transições de status:** impedimento de sobreposição de aulas ativas (`AGENDADO`/`CHECKIN`) do mesmo personal e ciclo de vida `AGENDADO → CHECKIN → CONCLUIDO` / `CANCELADO` são verificados em `backend/app/routers/schedules.py`.
6. **Histórico incremental (`progress` e `access_logs`):** a imutabilidade de séries e logs e o bloqueio de novas séries em sessões finalizadas (`finished_at` preenchido) são aplicados pela API (ausência de rotas `PUT`/`PATCH`/`DELETE` e validação `409` em `/sessions/{id}/sets`).
7. **Referências propositalmente sem FK (decisão D05):** `access_logs.personal_id`, `access_logs.schedule_id` e `turnstiles.last_aluno_id` são colunas inteiras sem chave estrangeira para que o histórico da catraca sobreviva à eventual remoção ou alteração de aulas.
8. **Remoção em cascata de aluno:** `DELETE /api/v1/users/{id}` exclui explicitamente na aplicação as fichas (`workouts` + `workout_items` por `cascade="all, delete-orphan"`), séries (`progress`), sessões (`workout_sessions`), logs (`access_logs`), aulas (`schedules`), observação (`report_notes`) e solicitações (`link_requests`) do aluno antes de remover o registro em `users`.
9. **Serialização concorrente da catraca:** no PostgreSQL, o serviço usa bloqueio de linha (`SELECT ... FOR UPDATE`) ao atualizar `turnstiles`; no SQLite (usado nos testes), esse bloqueio é ignorado pelo banco.

---

## 5. Criação do banco do zero, migrações e seed

### 5.1 Criar o banco do zero com Docker Compose

```bash
cp .env.example .env
# Edite .env e defina SECRET_KEY (mín. 32 caracteres) e POSTGRES_PASSWORD
docker compose up -d --build
```

Ao subir o serviço `backend`, o ciclo de vida (`lifespan` em `backend/app/main.py`) executa automaticamente:
1. `alembic upgrade head` — aplica `0001` (cria as 11 tabelas) e `0002` (garante `users.token_version`).
2. Se `SEED_DEMO=true`, executa `seed(db)`:
   - `ensure_base_data(db)` insere os **32 exercícios do catálogo base** (se ainda não existirem) e as **2 catracas virtuais** (`Catraca 01` e `Catraca 02`), sendo idempotente.
   - Se a tabela `users` estiver **vazia** (`db.query(User).count() == 0`), cria as 7 contas de demonstração, fichas, histórico de 8 a 12 semanas, agendamentos, observação e 18 registros de `access_logs`. Em reinícios subsequentes, o seed **não duplica dados**.
3. Se `SEED_DEMO=false`, executa apenas `ensure_base_data(db)` (sem contas de demonstração).

### 5.2 Executar as migrações manualmente (dentro do contêiner)

O projeto configura o Alembic programaticamente em `backend/app/main.py` (sem arquivo `alembic.ini`). Para executar `upgrade head` manualmente e conferir a revisão aplicada no PostgreSQL:

```bash
# Executar migrações manualmente (idempotente)
docker compose exec backend python -c "from app.main import run_migrations; run_migrations()"

# Conferir a revisão registrada no banco
docker compose exec db psql -U trainup -d trainup -c "SELECT version_num FROM alembic_version;"
```

As evidências de validação das migrações e do seed em banco PostgreSQL vazio ficam em [`docs/evidencias/banco-de-dados.md`](./evidencias/banco-de-dados.md).

---

## 6. Reset do banco de dados

> **Atenção:** o comando abaixo remove os contêineres **e o volume `pgdata`**, apagando **definitivamente** todos os usuários, fichas, históricos, agendamentos e logs armazenados no PostgreSQL.

```bash
docker compose down -v
docker compose up -d --build
```

Na subida seguinte, o banco será recriado vazio, as migrações serão aplicadas novamente e, se `SEED_DEMO=true`, os dados de demonstração serão recriados.

---

## 7. Backup e restauração (`pg_dump` / `psql`)

Com os contêineres em execução (substitua `<POSTGRES_USER>` e `<POSTGRES_DB>` pelos valores do seu `.env`; o padrão em `.env.example` é `trainup`):

### 7.1 Gerar backup lógico (arquivo `.sql`)

```bash
docker compose exec -T db pg_dump -U trainup -d trainup --clean --if-exists > backup_trainup_$(date +%Y%m%d_%H%M).sql
```

No Windows PowerShell:

```powershell
docker compose exec -T db pg_dump -U trainup -d trainup --clean --if-exists | Out-File -Encoding utf8 backup_trainup.sql
```

> Nunca versione arquivos de backup (`.sql` / `.dump`) no repositório Git, pois contêm dados de usuários.

### 7.2 Restaurar a partir de um backup `.sql`

```bash
# Opcional: pare a API durante a restauração para evitar acessos concorrentes
docker compose stop backend

# Restaura o dump no banco PostgreSQL
docker compose exec -T db psql -U trainup -d trainup < backup_trainup.sql

# Sobe a API novamente (executa alembic upgrade head se necessário)
docker compose start backend
```

No Windows PowerShell:

```powershell
docker compose stop backend
Get-Content -Raw backup_trainup.sql | docker compose exec -T db psql -U trainup -d trainup
docker compose start backend
```
