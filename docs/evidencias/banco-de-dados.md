# Evidência de Banco de Dados — Migrations (Alembic) e Seed

Validação executada em **28/11/2026** em um clone limpo do repositório (commit `3e1f58d`), utilizando **PostgreSQL 16** (`postgres:16-alpine`) com volume Docker recém-criado e vazio (`Docker 29.8.0` / `Docker Compose v5.5.1`).

---

## 1. Confirmação de banco PostgreSQL vazio antes das migrações

Após subir apenas o serviço `db` em volume novo (`docker compose up -d db`):

```bash
docker compose exec -T db psql -U trainup -d trainup -c "\dt"
```

Saída real:

```text
Did not find any relations.
```

> **Observação sobre o Alembic CLI:** o projeto não usa arquivo `alembic.ini`; as migrações (`0001_baseline` e `0002_token_version`) são configuradas programaticamente em `backend/app/main.py` (`run_migrations()`), que define `script_location` para `backend/alembic` e chama `command.upgrade(cfg, "head")` automaticamente na subida da API. Ao executar `alembic upgrade head` diretamente no contêiner sem `alembic.ini`, o CLI retorna `FAILED: No 'script_location' key found in configuration.`; para execução manual no contêiner, utiliza-se `docker compose exec backend python -c "from app.main import run_migrations; run_migrations()"`.

---

## 2. Aplicação automática das migrações e carga inicial (`SEED_DEMO=true`)

Com o banco vazio, o stack completo foi iniciado (`docker compose up -d --build`) com `APP_ENV=production`, `SECRET_KEY` gerada com 64 caracteres hexadecimais e `SEED_DEMO=true`:

```text
NAME                       IMAGE                    COMMAND                  SERVICE    STATUS                    PORTS
trainup_clean-backend-1    trainup_clean-backend    "uvicorn app.main:ap…"   backend    Up 54 seconds (healthy)   8000/tcp
trainup_clean-db-1         postgres:16-alpine       "docker-entrypoint.s…"   db         Up 18 minutes (healthy)   5432/tcp
trainup_clean-frontend-1   trainup_clean-frontend   "/docker-entrypoint.…"   frontend   Up 20 seconds             0.0.0.0:80->80/tcp, [::]:80->80/tcp
```

Versão do PostgreSQL, tabelas criadas (`\dt`) e revisão Alembic registrada (`alembic_version`):

```text
                                         version                                          
------------------------------------------------------------------------------------------
 PostgreSQL 16.15 on x86_64-pc-linux-musl, compiled by gcc (Alpine 15.2.0) 15.2.0, 64-bit
(1 row)

              List of relations
 Schema |       Name       | Type  |  Owner  
--------+------------------+-------+---------
 public | access_logs      | table | trainup
 public | alembic_version  | table | trainup
 public | exercises        | table | trainup
 public | link_requests    | table | trainup
 public | progress         | table | trainup
 public | report_notes     | table | trainup
 public | schedules        | table | trainup
 public | turnstiles       | table | trainup
 public | users            | table | trainup
 public | workout_items    | table | trainup
 public | workout_sessions | table | trainup
 public | workouts         | table | trainup
(12 rows)

 version_num 
-------------
 0002
(1 row)
```

Consulta de contagem nas **11 tabelas** do domínio imediatamente após a primeira inicialização:

```sql
SELECT 'users' AS tabela, count(*) FROM users
UNION ALL SELECT 'link_requests', count(*) FROM link_requests
UNION ALL SELECT 'exercises', count(*) FROM exercises
UNION ALL SELECT 'workouts', count(*) FROM workouts
UNION ALL SELECT 'workout_items', count(*) FROM workout_items
UNION ALL SELECT 'workout_sessions', count(*) FROM workout_sessions
UNION ALL SELECT 'progress', count(*) FROM progress
UNION ALL SELECT 'schedules', count(*) FROM schedules
UNION ALL SELECT 'report_notes', count(*) FROM report_notes
UNION ALL SELECT 'turnstiles', count(*) FROM turnstiles
UNION ALL SELECT 'access_logs', count(*) FROM access_logs
ORDER BY tabela;
```

Saída real:

```text
      tabela      | count 
------------------+-------
 access_logs      |    18
 exercises        |    32
 link_requests    |     1
 progress         |  1620
 report_notes     |     1
 schedules        |    66
 turnstiles       |     2
 users            |     7
 workout_items    |    40
 workout_sessions |   135
 workouts         |    10
(11 rows)
```

---

## 3. Verificação de idempotência do seed (`SEED_DEMO=true` só popula banco vazio)

O serviço `backend` foi reiniciado mantendo o mesmo volume `pgdata` populado:

```bash
docker compose restart backend
```

Reexecutando exatamente a mesma consulta de contagem nas 11 tabelas após o reinício (`backend` healthy):

```text
      tabela      | count 
------------------+-------
 access_logs      |    18
 exercises        |    32
 link_requests    |     1
 progress         |  1620
 report_notes     |     1
 schedules        |    66
 turnstiles       |     2
 users            |     7
 workout_items    |    40
 workout_sessions |   135
 workouts         |    10
(11 rows)
```

**Resultado:** **APROVADO.** Todas as 11 tabelas foram criadas sem erros pelas migrações Alembic em PostgreSQL vazio, os dados de demonstração (`SEED_DEMO=true`) foram populados corretamente (7 contas, 32 exercícios base, 2 catracas, 10 fichas, 40 itens, 135 sessões, 1.620 séries, 66 agendamentos, 1 observação, 1 solicitação pendente e 18 logs de catraca) e o reinício da API confirmou que o seed não duplica registros quando o banco já possui usuários.
