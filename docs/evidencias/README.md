# Evidências de testes

Esta pasta registra as saídas reais dos comandos de teste, lint, build, banco de dados, instalação limpa e medições de requisitos não funcionais.

- **Relatório consolidado (rastreabilidade CT001–CT051, RNFs e limitações):** [`../RELATORIO_TESTES.md`](../RELATORIO_TESTES.md)
- **Histórico de execuções:**
  - **Sprint 2:** front-end em `23/10/2026`; back-end e medições RNF03/RNF04/RNF08 em `24/10/2026` (61 testes de back-end com `95,47%`, 64 de front-end com `97,73%`).
  - **Sprint 3 (v1.0.0):** todas as suítes automatizadas, migrations/seed em PostgreSQL 16, instalação limpa em Docker e medições RNF03/RNF08 reexecutadas em **`28/11/2026`**.

## Testes automatizados (28/11/2026)

| Módulo | Comando | Resultado | Evidência |
| --- | --- | --- | --- |
| Back-end (cobertura + JUnit) | `APP_ENV=test PYTHONPATH=. python -m pytest -v --cov=app --cov-report=term --junitxml=..\docs\evidencias\pytest_junit.xml` (em `backend`) | **65 testes aprovados** (0 falhas); cobertura total de **95,71%** (`1.677` stmts, `72` miss; `96%` arredondado); 1 aviso de depreciação do Starlette | [backend-pytest-cobertura.txt](./backend-pytest-cobertura.txt); [backend-pytest.txt](./backend-pytest.txt); [pytest_junit.xml](./pytest_junit.xml) |
| Back-end (lint CI) | `python -m ruff check app tests --select E9,F63,F7,F82,F401` (em `backend`) | `All checks passed!` | [backend-ruff.txt](./backend-ruff.txt) |
| Front-end (verbose) | `npm test -- --reporter=verbose` (em `frontend`) | **10 arquivos e 69 testes aprovados** (0 falhas) | [frontend-vitest.txt](./frontend-vitest.txt) |
| Front-end (cobertura) | `npm run test:coverage` (em `frontend`) | **10 arquivos e 69 testes aprovados**; cobertura total de **98,08%** statements (`97,68%` branches) | [frontend-vitest-cobertura.txt](./frontend-vitest-cobertura.txt) |
| Front-end (build) | `npm run build` (em `frontend`) | Build de produção concluído com sucesso (`2451` módulos em `15,51 s`) | [frontend-build.txt](./frontend-build.txt) |

## Banco de dados, instalação limpa e requisitos não funcionais

| Item / Requisito | Como reproduzir | Resultado | Evidência |
| --- | --- | --- | --- |
| Banco de dados / RNF07 (migrations + seed) | PostgreSQL 16 vazio via Docker Compose + reinício do `backend` | 11 tabelas + `alembic_version = 0002` criadas do zero; seed idempotente (28/11/2026) | [banco-de-dados.md](./banco-de-dados.md) |
| Instalação limpa / RNF05 (Docker) | Clone novo + `.env` a partir de `.env.example` + `docker compose up -d --build` | 3 serviços no ar, `/api/health` 200, `/api/docs` 200, logins do seed 200 (28/11/2026) | [instalacao.md](./instalacao.md) |
| RNF03 — tempo de resposta (≤ 3 s) | `python docs/evidencias/coletar_evidencias_api.py http://localhost` (Docker + PostgreSQL 16) e `test_rnf03_evolucao_responde_em_ate_3_segundos` | Média **46,7 ms** e máximo **109,1 ms** em 5 chamadas (28/11/2026; em 24/10 no SQLite: média `18,5 ms`, máx. `51,5 ms`) | [evidencias-api.txt](./evidencias-api.txt) |
| RNF08 — ciclo da catraca (< 1 s) | Mesmo script e `test_rnf08_ciclo_da_catraca_dentro_de_1_segundo` | 7 ciclos medidos entre **0 e 2 ms**; requisição real `105,5 ms` (28/11/2026; em 24/10 no SQLite: `0` a `1 ms`) | [evidencias-api.txt](./evidencias-api.txt) |
| RNF04 — responsividade | `python docs/evidencias/capturar_telas.py` (requer Playwright) ou DevTools em 360/768/1280 px | Sprint 3 (360/768/1280 px): **NÃO EXECUTADO** (checklist em `RELATORIO_TESTES.md`). Sprint 2 (24/10/2026): 26 capturas em 1440 px e 375 px com `0 px` de rolagem horizontal | [rnf04-overflow.txt](./rnf04-overflow.txt); [prints/](./prints) |
| RNF05 — ambiente em nuvem (EC2) | Capturas do console EC2, Security Group, `docker ps` e app no ar | Evidência Sprint 2 disponível; checklist Sprint 3 preparado para a equipe | [prints/14-ec2-code-server.png](./prints/14-ec2-code-server.png); [nuvem/README.md](./nuvem/README.md) |

## Ambiente da execução de 28/11/2026

- **Back-end:** Python `3.14.4` (`pytest 9.1.1`, `pytest-cov 7.1.0`).
- **Front-end:** Node.js `v24.15.0` (`npm 11.12.1`, `Vitest 2.1.9`, `Vite 5.4.21`).
- **Docker / Banco:** Docker `29.8.0`, Docker Compose `v5.5.1`, PostgreSQL `16.15` (`postgres:16-alpine`).
- **CI (`.github/workflows/ci.yml`):** Python `3.12` e Node.js `22`.

## Observações

- O back-end emitiu um `StarletteDeprecationWarning` referente ao uso de `httpx` no `starlette.testclient`, sem impacto nos resultados.
- O Vitest emitiu avisos de future flags do React Router (`v7_startTransition` e `v7_relativeSplatPath`), sem impacto nos testes.
