# Evidência de Instalação e Execução em Ambiente Limpo

Validação executada em **28/11/2026** a partir de um **clone limpo** do repositório (`https://github.com/pedrinque-dev/trainUp.git`, commit `3e1f58d`), seguindo o fluxo de instalação com `.env` derivado de `.env.example` e Docker Compose.

---

## 1. Ambiente utilizado

- **SO:** Windows (Docker Desktop com contêineres Linux)
- **Git:** `2.54.0.windows.1`
- **Docker:** `29.8.0` (build `88096ef`)
- **Docker Compose:** `v5.5.1`
- **Projeto isolado para o teste:** flag `-p trainup_clean` (volume PostgreSQL novo e vazio, porta `80` do host)

---

## 2. Passos executados

```powershell
# 1. Clone limpo em diretório temporário
git clone https://github.com/pedrinque-dev/trainUp.git trainup-clean
cd trainup-clean

# 2. Configuração de ambiente a partir do modelo
Copy-Item .env.example .env
# Definidos no .env local (não versionado):
#   SECRET_KEY=<chave hexadecimal de 64 caracteres gerada aleatoriamente>
#   POSTGRES_PASSWORD=<senha local de teste>
#   APP_ENV=production, SEED_DEMO=true, ENABLE_DOCS=true

# 3. Validação da sintaxe do Docker Compose
docker compose -p trainup_clean config -q

# 4. Build das imagens e subida dos serviços
docker compose -p trainup_clean up -d --build
docker compose -p trainup_clean ps
```

---

## 3. Saídas reais obtidas

### 3.1 Validação do Compose e status dos contêineres

```text
COMPOSE_CONFIG_EXIT=0

NAME                       IMAGE                    COMMAND                  SERVICE    STATUS                    PORTS
trainup_clean-backend-1    trainup_clean-backend    "uvicorn app.main:ap…"   backend    Up 54 seconds (healthy)   8000/tcp
trainup_clean-db-1         postgres:16-alpine       "docker-entrypoint.s…"   db         Up 18 minutes (healthy)   5432/tcp
trainup_clean-frontend-1   trainup_clean-frontend   "/docker-entrypoint.…"   frontend   Up 20 seconds             0.0.0.0:80->80/tcp, [::]:80->80/tcp
```

> Confirmado: apenas o serviço `frontend` (Nginx) expõe porta no host (`0.0.0.0:80->80/tcp`); `backend` (`8000/tcp`) e `db` (`5432/tcp`) permanecem restritos à rede interna do Compose.

### 3.2 Verificação de saúde, Swagger, OpenAPI e login com contas do seed

```text
GET /api/health: 200 {'status': 'ok'}
GET /api/docs: 200 True
GET /api/openapi.json: 200 paths: 40
POST /api/v1/auth/login (personal@trainup.com): 200 personal Carlos Personal
POST /api/v1/auth/login (aluno@trainup.com): 200 aluno Ana Souza
```

### 3.3 Desempenho contra o ambiente Docker + PostgreSQL 16 (RNF03 e RNF08)

Executando `python docs/evidencias/coletar_evidencias_api.py http://localhost`:

```text
Coleta em 28/11/2026 10:56 contra http://localhost/api/v1

== RNF03 — tempo de resposta de GET /analytics/evolution (limite: 3 s) ==
  chamada 1: HTTP 200, 8 exercícios, 128 pontos, 109.1 ms
  chamada 2: HTTP 200, 8 exercícios, 128 pontos, 50.6 ms
  chamada 3: HTTP 200, 8 exercícios, 128 pontos, 26.6 ms
  chamada 4: HTTP 200, 8 exercícios, 128 pontos, 23.5 ms
  chamada 5: HTTP 200, 8 exercícios, 128 pontos, 23.6 ms
  média 46.7 ms | máximo 109.1 ms | resultado: APROVADO

== RNF08 — ciclo da catraca (limite: 1 s por ciclo) ==
  cenário valida       granted=True  motivo=None                             cycle_ms=0
  cenário invalida     granted=False motivo=credencial não reconhecida       cycle_ms=0
  cenário sem_aula     granted=False motivo=sem agendamento para este aluno  cycle_ms=0
  cenário fora_janela  granted=False motivo=fora da janela: cedo demais (libera às 13:41) cycle_ms=0
  cenário dupla        granted=True  motivo=None                             cycle_ms=0
  cenário dupla        granted=False motivo=check-in já realizado para esta aula (anti-fraude) cycle_ms=2
  check-in real      granted=True transições=['VALIDANDO', 'LIBERADA', 'AGUARDANDO_PASSAGEM']
                     cycle_ms=0 | tempo total da requisição 105.5 ms
  ciclos medidos: 7 | máximo 2 ms | resultado: APROVADO
```

### 3.4 Encerramento e limpeza após o teste

```powershell
docker compose -p trainup_clean down -v
```

**Resultado:** **APROVADO.** O projeto subiu do zero em ambiente limpo sem erros, expôs apenas o Nginx na porta 80, respondeu `/api/health` e `/api/docs`, autenticou as contas de demonstração (`personal@trainup.com` e `aluno@trainup.com`) e cumpriu os limites de desempenho de RNF03 e RNF08 em PostgreSQL 16.
