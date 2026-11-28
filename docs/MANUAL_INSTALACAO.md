# Manual de Instalação e Implantação — TrainUp (v1.0.0)

## 1. Resumo

O **TrainUp** é uma plataforma web para gestão de treinos entre Personal Trainers e alunos, composta por interface React (servida por Nginx), API REST em FastAPI e banco de dados PostgreSQL, empacotados em contêineres Docker. Para executar o sistema localmente, basta ter instalados **Git**, **Docker** e **Docker Compose** (plugin `docker compose`). Não é necessário instalar Python, Node.js nem PostgreSQL na máquina anfitriã. Todo o processo — do clone do repositório até o sistema respondendo no navegador com dados de demonstração — leva cerca de **5 a 10 minutos** na primeira execução (tempo do build das imagens) e menos de **1 minuto** nas execuções seguintes. As migrations do banco e o carregamento das contas de demonstração ocorrem automaticamente na inicialização da API.

---

## 2. Arquitetura de implantação

O arquivo [`docker-compose.yml`](../docker-compose.yml) define três serviços em contêineres: `frontend` (Nginx), `backend` (FastAPI) e `db` (PostgreSQL 16). Apenas o Nginx é publicado para fora do Docker; a API (`:8000`) e o banco (`:5432`) ficam isolados na rede interna do Compose.

- **Execução local (padrão do `docker-compose.yml`):** o Nginx é publicado na porta **`80`** do host (`80:80` → `http://localhost`).
- **Implantação na AWS EC2 (Amazon Linux 2023):** a porta **`80`** é ocupada pelo **`code-server`** (`http://<IP_PUBLICO>`), e o Nginx do TrainUp é publicado na porta **`81`** (`81:80` → `http://<IP_PUBLICO>:81`).

```mermaid
flowchart LR
    User["Navegador do Avaliador / Usuário"]

    subgraph Host["Servidor (Local ou AWS EC2 — Amazon Linux)"]
        CS["code-server (EC2 · Porta 80/TCP)"]

        subgraph DockerNet["Docker Compose — Rede Interna"]
            NGINX["frontend · nginx:1.27-alpine (Local 80:80 · EC2 81:80)"]
            API["backend · FastAPI / python:3.12-slim (porta interna 8000)"]
            DB["db · postgres:16-alpine (porta interna 5432)"]
            VOL[("Volume Docker: pgdata")]
        end
    end

    User -->|"Local: http://localhost · EC2: http://IP_PUBLICO:81"| NGINX
    User -.->|"EC2 IDE remota: http://IP_PUBLICO"| CS
    NGINX -->|"Proxy reverso /api/*"| API
    API -->|"SQLAlchemy + Alembic"| DB
    DB --- VOL
```

> **Resumo do isolamento de rede:** somente o contêiner `frontend` tem diretiva `ports` no `docker-compose.yml`. O serviço `backend` usa apenas `expose: ["8000"]` e depende do `healthcheck` do serviço `db`; o `frontend` só sobe após o `healthcheck` da API (`/api/health`) ficar saudável (`healthy`).

---

## 3. Pré-requisitos

Versões reais verificadas na máquina de validação durante a entrega final (**28/11/2026**):

| Ferramenta | Versão testada | Comando para verificar | Onde obter |
| --- | --- | --- | --- |
| **Git** | `2.54.0.windows.1` | `git --version` | [git-scm.com](https://git-scm.com/) |
| **Docker Engine / Desktop** | `29.8.0` (build `88096ef`) | `docker --version` | [docs.docker.com/get-docker](https://docs.docker.com/get-docker/) |
| **Docker Compose (plugin v2+)** | `v5.5.1` | `docker compose version` | Incluído no Docker Desktop ou via plugin `docker-compose-plugin` no Linux |

> **Observação:** em Windows e macOS, mantenha o **Docker Desktop** aberto antes de rodar os comandos. Em Linux/EC2, certifique-se de que o serviço `docker` está ativo e que seu usuário pertence ao grupo `docker`.

---

## 4. Caminho rápido (execução local)

Em um ambiente local com a porta `80` livre, o TrainUp sobe em **5 comandos**:

```bash
# 1. Clonar o repositório
git clone https://github.com/pedrinque-dev/trainUp.git

# 2. Entrar na pasta do projeto
cd trainUp

# 3. Criar o arquivo de variáveis de ambiente a partir do modelo
cp .env.example .env

# 4. Gerar uma SECRET_KEY segura (copie a saída para SECRET_KEY no .env e troque POSTGRES_PASSWORD)
openssl rand -hex 32

# 5. Construir as imagens e subir todos os contêineres em segundo plano
docker compose up -d --build
```

> **Windows PowerShell:** use `Copy-Item .env.example .env` no passo 3. Se o `openssl` não estiver instalado no Windows, gere a chave com Python: `python -c "import secrets; print(secrets.token_hex(32))"`.

### Como acessar (execução local)

Aguarde cerca de 15 a 30 segundos após o build para o banco e a API concluírem o `healthcheck` e as migrations automáticas. Depois acesse:

| Recurso | Endereço local | O que esperar |
| --- | --- | --- |
| **Aplicação web (TrainUp)** | `http://localhost` | Tela de login do TrainUp |
| **Documentação da API (Swagger)** | `http://localhost/api/docs` | Interface Swagger UI (40 rotas, requer `ENABLE_DOCS=true`) |
| **Verificação de saúde (Health)** | `http://localhost/api/health` | JSON `{"status":"ok"}` |

> **Opcional — modo desenvolvimento com portas extras expostas:** se precisar acessar a API diretamente na porta `8000` ou conectar um cliente SQL ao PostgreSQL na porta `5432` no host local, use o override [`docker-compose.dev.yml`](../docker-compose.dev.yml):
>
> ```bash
> docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build
> ```

---

## 5. Variáveis de ambiente

Todas as variáveis abaixo estão declaradas em [`.env.example`](../.env.example). Nunca versione o arquivo `.env` no Git (ele já está bloqueado no `.gitignore`).

| Variável | Obrigatória | Exemplo / Padrão no `.env.example` | O que faz |
| --- | --- | --- | --- |
| `POSTGRES_USER` | Sim | `trainup` | Nome do usuário do banco PostgreSQL (usado pelos serviços `db` e `backend`). |
| `POSTGRES_PASSWORD` | Sim | `troque-esta-senha` | Senha do banco PostgreSQL. Troque antes de subir o ambiente. |
| `POSTGRES_DB` | Sim | `trainup` | Nome da base de dados criada automaticamente na primeira subida. |
| `APP_ENV` | Sim | `production` | Modo da API (`development`, `production` ou `test`). Em `production`, a API **recusa iniciar** se `SECRET_KEY` estiver vazia ou tiver menos de 32 caracteres. |
| `SECRET_KEY` | Sim (em `production`) | *(vazio no modelo)* | Chave secreta usada para assinar os tokens JWT. **Mínimo de 32 caracteres** em produção. |
| `PERSONAL_SIGNUP_CODE` | Não (recomendada) | `troque-este-codigo` | Código exigido no cadastro de novos Personal Trainers (`POST /api/v1/auth/register`). **Se ficar vazio, o cadastro público de novos personais fica desabilitado** (retorna HTTP `403`). |
| `SEED_DEMO` | Não | `true` | Quando `true` e a tabela `users` está vazia, cria as 7 contas de demonstração com histórico realista (e nunca duplica dados em reinícios). **Em uso real fora de demonstração acadêmica, defina `false`.** |
| `ENABLE_DOCS` | Não | `true` | Habilita o Swagger UI (`/api/docs`) e o esquema OpenAPI (`/api/openapi.json`). Pode ser definido como `false` para ocultar a documentação em produção. |

### Destaques importantes de configuração

- **Como gerar `SECRET_KEY`:** execute um dos comandos abaixo e cole o resultado de 64 caracteres hexadecimais em `SECRET_KEY=` no `.env`:
  ```bash
  # Linux / macOS / Git Bash (OpenSSL)
  openssl rand -hex 32

  # Alternativa com Python 3 (Windows / Linux / macOS)
  python3 -c "import secrets; print(secrets.token_hex(32))"
  ```
- **Troca de senha do PostgreSQL após a primeira subida:** as variáveis `POSTGRES_USER`, `POSTGRES_PASSWORD` e `POSTGRES_DB` só inicializam o banco quando o volume `pgdata` está vazio. Se mudar a senha depois, altere a senha dentro do banco ou recrie o volume (`docker compose down -v`).
- **Parâmetros avançados (opcionais):** configurações internas como tempo de expiração do JWT (`ACCESS_TOKEN_EXPIRE_MINUTES=480`), fuso horário (`TIMEZONE=America/Sao_Paulo`), janela de check-in (`CHECKIN_EARLY_MIN=15`), tempo de abertura da catraca (`CATRACA_OPEN_SECONDS=10`), limite de negativas (`CATRACA_MAX_DENIALS=3`) e bloqueio (`CATRACA_BLOCK_SECONDS=60`) possuem valores padrão em [`backend/app/core/config.py`](../backend/app/core/config.py) e não precisam estar no `.env` para a execução padrão.

---

## 6. Implantação na AWS EC2 (Amazon Linux)

Este passo a passo foi escrito para quem nunca configurou uma instância na AWS. Na configuração utilizada pela equipe na Sprint 3 (Amazon Linux 2023), o **`code-server` ocupa a porta `80`** e a **aplicação TrainUp é publicada na porta `81`**.

> **Nota de histórico:** na captura coletada na Sprint 2 ([`docs/evidencias/prints/14-ec2-code-server.png`](./evidencias/prints/14-ec2-code-server.png)), a aplicação havia sido publicada temporariamente na porta `8081`. Na configuração final da Sprint 3 confirmada pela equipe, a instância utiliza **`code-server` na porta `80`** e **aplicação TrainUp na porta `81`**.

### 6.1 Criar a instância e configurar o Security Group

1. Acesse o **Console da AWS** → **EC2** → **Instances** → **Launch instances**.
2. Preencha os campos principais:
   - **Name:** `trainup-ec2` (ou nome de sua preferência).
   - **Application and OS Images (AMI):** **Amazon Linux 2023 AMI** (arquitetura `64-bit (x86)`).
   - **Instance type:** `t3.micro` ou `t2.micro` (ou superior, com pelo menos 1–2 GB de RAM; para build do front-end React + Node com mais folga, `t3.small` ou adicionar swap de 2 GB em `t3.micro`).
   - **Key pair (login):** crie ou selecione um par de chaves `.pem` e guarde o arquivo em local seguro (**nunca** faça upload da chave `.pem` para o Git).
   - **Configure storage:** mínimo recomendado de **15 a 20 GB** (`gp3`) para comportar imagens Docker e o volume do PostgreSQL.
3. Em **Network settings → Firewall (security groups)**, libere **SOMENTE** as portas necessárias nas regras de entrada (*Inbound rules*):

| Tipo / Protocolo | Porta | Origem (*Source*) recomendada | Finalidade |
| --- | --- | --- | --- |
| **SSH (TCP)** | `22` | **My IP** (`<SEU_IP>/32`) | Acesso administrativo via terminal SSH. Nunca deixe `0.0.0.0/0`. |
| **HTTP (TCP)** | `80` | **IP da equipe** (ou `0.0.0.0/0` apenas se necessário durante demonstração) | Acesso ao **`code-server`** (IDE no navegador, protegida por senha). |
| **Custom TCP** | `81` | `0.0.0.0/0` (ou rede da instituição) | Acesso web à **aplicação TrainUp** (Nginx). |

> **Segurança obrigatória:** **NÃO** libere as portas **`5432`** (PostgreSQL) nem **`8000`** (FastAPI) no Security Group. Ambas permanecem restritas à rede interna do Docker.

4. Clique em **Launch instance** e anote o **Public IPv4 address** (`<IP_PUBLICO>`).

### 6.2 Conectar via SSH e instalar Git, Docker e Docker Compose

No seu computador, ajuste a permissão da chave e conecte-se à instância:

```bash
chmod 400 sua-chave.pem
ssh -i sua-chave.pem ec2-user@<IP_PUBLICO>
```

Já dentro da EC2 (Amazon Linux 2023), instale o Git, o Docker e o plugin Docker Compose:

```bash
# 1. Atualizar pacotes e instalar Git e Docker
sudo dnf update -y
sudo dnf install -y git docker

# 2. Habilitar e iniciar o serviço do Docker
sudo systemctl enable --now docker

# 3. Permitir que ec2-user execute comandos docker sem sudo
sudo usermod -aG docker ec2-user
newgrp docker

# 4. Instalar o plugin Docker Compose (v2) para Linux x86_64
sudo mkdir -p /usr/local/lib/docker/cli-plugins
sudo curl -SL "https://github.com/docker/compose/releases/latest/download/docker-compose-linux-$(uname -m)" \
  -o /usr/local/lib/docker/cli-plugins/docker-compose
sudo chmod +x /usr/local/lib/docker/cli-plugins/docker-compose

# 5. Validar as instalações
git --version
docker --version
docker compose version
```

> **Dica para instâncias com 1 GB de RAM (`t2.micro`/`t3.micro`):** se o build do front-end (`vite build`) encerrar por falta de memória, crie um arquivo de swap de 2 GB antes do build:
> ```bash
> sudo dd if=/dev/zero of=/swapfile bs=128M count=16
> sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
> ```

### 6.3 Clonar o projeto, configurar `.env` e publicar na porta 81

```bash
# 1. Clonar o repositório
git clone https://github.com/pedrinque-dev/trainUp.git
cd trainUp

# 2. Criar o .env a partir do modelo
cp .env.example .env

# 3. Gerar SECRET_KEY para preencher no .env
openssl rand -hex 32
```

Edite o `.env` (`nano .env`) definindo `SECRET_KEY`, `POSTGRES_PASSWORD` e `PERSONAL_SIGNUP_CODE` (use `SEED_DEMO=true` e `ENABLE_DOCS=true` para avaliação/demonstração, ou `SEED_DEMO=false` em produção real).

Como a porta **`80`** da EC2 está ocupada pelo `code-server`, ajuste o mapeamento de porta do serviço `frontend` **apenas na instância EC2** (de `"80:80"` para `"81:80"` no `docker-compose.yml`, sem commitar essa mudança no Git):

```bash
# Substitui apenas o mapeamento "80:80" por "81:80" na cópia local da EC2
sed -i 's/"80:80"/"81:80"/' docker-compose.yml

# Confere a alteração antes de subir
git diff docker-compose.yml
```

Agora suba os contêineres:

```bash
docker compose up -d --build
docker compose ps
```

### 6.4 Como acessar a aplicação na EC2

| Recurso | Endereço na AWS EC2 |
| --- | --- |
| **Aplicação TrainUp** | `http://<IP_PUBLICO>:81` |
| **Swagger (se `ENABLE_DOCS=true`)** | `http://<IP_PUBLICO>:81/api/docs` |
| **Health check da API** | `http://<IP_PUBLICO>:81/api/health` |
| **IDE remota (`code-server`)** | `http://<IP_PUBLICO>` (porta `80`) |

### 6.5 Uso e configuração do `code-server` na EC2

A equipe utiliza o **`code-server`** (VS Code no navegador) na porta **`80`** para editar e acompanhar o projeto diretamente na instância na nuvem (RNF05):

- **Acesso:** abra `http://<IP_PUBLICO>` no navegador (ou `http://<IP_PUBLICO>/?folder=/home/ec2-user/trainUp`) e informe a senha configurada.
- **Verificar se o serviço está ativo:**
  ```bash
  systemctl status code-server
  ```
- **Consultar ou alterar a senha (sem expô-la no repositório):**
  O arquivo de configuração fica em `~/.config/code-server/config.yaml`, com estrutura semelhante a:
  ```yaml
  bind-addr: 0.0.0.0:80
  auth: password
  password: <SUA_SENHA>
  cert: false
  ```
  Para consultar a senha atual diretamente no terminal SSH (não cole a saída em arquivos versionados):
  ```bash
  cat ~/.config/code-server/config.yaml
  ```
  Para trocar a senha, edite o campo `password:` com `nano ~/.config/code-server/config.yaml` e reinicie o serviço:
  ```bash
  sudo systemctl restart code-server
  ```

### 6.6 IP público dinâmico e controle de custos

- **IP público muda ao reiniciar a instância:** sem um **Elastic IP** associado, toda vez que a instância EC2 for parada (*Stop*) e iniciada novamente (*Start*), a AWS atribuirá um **novo IP público**. Verifique o novo IP no console EC2 antes de demonstrar ou compartilhar o link `http://<IP_PUBLICO>:81`.
- **Evitar custos após a Mostra de Projetos:** ao encerrar as aulas, testes ou a Mostra de Projetos, acesse o console da AWS EC2, selecione a instância e clique em **Instance state → Stop instance** (não clique em *Terminate*, pois *Terminate* exclui definitivamente a instância e os dados). Enquanto parada, você não paga pelas horas de computação da EC2 (apenas pelo pequeno volume EBS, dentro da franquia ou custo mínimo), e seus arquivos e dados do banco permanecem preservados no disco.

---

## 7. Contas de demonstração (seed) e fluxo para testar

Quando `SEED_DEMO=true` e o banco PostgreSQL inicia vazio, [`backend/app/seed.py`](../backend/app/seed.py) cria o catálogo base de **32 exercícios**, **2 catracas virtuais** (`Catraca 01` e `Catraca 02`) e **7 contas de demonstração** com histórico de 8 a 12 semanas.

**Senha de todas as contas de demonstração:** `trainup123`

| Perfil | Nome | E-mail | Detalhe / Cenário |
| --- | --- | --- | --- |
| **Personal** | Carlos Personal | `personal@trainup.com` | Código de convite para alunos: **`TRAIN123`** |
| **Aluno** | Ana Souza | `aluno@trainup.com` | Evolução consistente (`ganho_massa`); tem aula agendada para hoje (+20 min) |
| **Aluno** | Bruno Lima | `bruno@trainup.com` | **Estagnado** há várias semanas (gera alertas de estagnação e possui observação do personal) |
| **Aluno** | Carla Mendes | `carla@trainup.com` | Frequência irregular (`emagrecimento`) |
| **Aluno** | Diego Ramos | `diego@trainup.com` | Evolução moderada (`saude`) |
| **Aluno** | Elisa Prado | `elisa@trainup.com` | Evolução consistente (`resistencia`) |
| **Aluno** | Fábio Torres | `fabio@trainup.com` | Sem vínculo ainda — possui **solicitação de vínculo pendente** para `personal@trainup.com` |

> **Atenção:** essas contas têm senha pública apenas para demonstração e avaliação. Nunca use `SEED_DEMO=true` em um ambiente de produção real.

### Roteiro rápido de teste funcional (5 a 10 minutos)

1. **Cadastro de aluno, vínculo e edição pelo Personal:**
   - Na tela inicial, clique em **Criar conta** (perfil **Aluno**) e cadastre um aluno de teste.
   - Após entrar como esse aluno, solicite vínculo com o personal usando o código **`TRAIN123`**.
   - Faça logout e entre como `personal@trainup.com` / `trainup123`.
   - Em **Alunos**, aprove a solicitação pendente (também há a de *Fábio Torres* já pronta).
   - Clique no perfil do aluno e depois no botão **Editar** para atualizar nome ou objetivo (recurso `PUT /users/{id}` integrado na Sprint 3).
2. **Execução de treino com retomada após recarregar a página:**
   - Entre como `aluno@trainup.com` / `trainup123` e abra **Treinar**.
   - Inicie uma ficha, registre uma ou mais séries (carga e repetições) e **recarregue a página (`F5`)**.
   - Verifique que o sistema exibe o aviso de sessão retomada e preserva as séries já concluídas.
   - Clique em **Finalizar treino** para ver o resumo (séries, volume total e novos recordes).
   - Opcional: volte como personal (`personal@trainup.com`), abra **Relatórios** para *Bruno Lima* (alertas de estagnação) e clique em **Baixar PDF**.
3. **Catraca virtual (passo a passo curto):**
   - Como personal, abra **Agenda** e agende uma aula para `aluno@trainup.com` no **próximo quarto de hora** (ou utilize a aula de hoje que o seed cria automaticamente para ~20 min após a subida). A janela de check-in abre **15 minutos antes** do horário da aula (`CHECKIN_EARLY_MIN=15`).
   - Entre na área do aluno (`aluno@trainup.com`), clique em **Fazer check-in** (ou abra **Catraca** no perfil do personal): a catraca transita `TRAVADA → VALIDANDO → LIBERADA → AGUARDANDO_PASSAGEM`.
   - **Confirme a passagem em até 10 segundos** (`CATRACA_OPEN_SECONDS=10`) clicando no botão de passagem; se o tempo expirar, o sistema registra timeout e volta para `TRAVADA`.
   - Como personal, na aba **Catraca** (sempre rotulada como simulação), teste o **Simulador** com os cenários `valida`, `invalida`, `sem_aula`, `fora_janela` e `dupla` (leitura dupla antifraude).
   - Por fim, dispare **3 negativas consecutivas** no simulador (ex.: 3x `invalida`) para verificar o acionamento do estado **`BLOQUEIO`** (`CATRACA_MAX_DENIALS=3`, duração padrão 60 s) e clique em **Rearmar** para retornar imediatamente ao estado `TRAVADA`.

---

## 8. Verificação, parada, reset e solução de problemas

### 8.1 Checklist de verificação

- [ ] `docker compose ps` mostra os 3 serviços em execução (`db` como `healthy`, `backend` como `healthy` e `frontend` ativo).
- [ ] `curl http://localhost/api/health` (ou `http://<IP_PUBLICO>:81/api/health` na EC2) retorna `{"status":"ok"}`.
- [ ] `http://localhost` (ou `http://<IP_PUBLICO>:81`) abre a tela de login do TrainUp sem erros no console do navegador.
- [ ] Login com `personal@trainup.com` / `trainup123` abre o painel do Personal com alunos e histórico carregados.
- [ ] `http://localhost/api/docs` (ou `:81/api/docs`) exibe a documentação Swagger com as rotas da API.
- [ ] `docker compose logs --tail=30 backend` não mostra erros de conexão ou exceções não tratadas.

### 8.2 Como parar os contêineres (preservando os dados)

```bash
docker compose down
```

Os contêineres são encerrados, mas o banco de dados permanece salvo no volume Docker `pgdata`. Ao executar `docker compose up -d` novamente, todos os dados continuam intactos.

### 8.3 Como resetar o banco do zero

> **AVISO — PERDA DE DADOS:** o comando abaixo com a flag **`-v`** apaga o volume `pgdata` e **remove permanentemente todos os dados cadastrados** no PostgreSQL. Só execute se quiser recriar o banco completamente limpo (com migrations e seed zerados).

```bash
docker compose down -v
docker compose up -d --build
```

Para procedimentos detalhados de backup (`pg_dump`) e restauração, consulte [`docs/BANCO_DE_DADOS.md`](./BANCO_DE_DADOS.md).

### 8.4 Solução de problemas comuns

| Sintoma / Erro | Causa provável | Como resolver |
| --- | --- | --- |
| `Bind for 0.0.0.0:80 failed: port is already allocated` (ou porta `81`) | Outro serviço já ocupa a porta (ex.: `code-server`, IIS, Apache ou outro Nginx). | Verifique quem usa a porta (`sudo ss -tlnp` no Linux ou `netstat -ano` no Windows). Na EC2, confirme que o `docker-compose.yml` local usa `"81:80"` enquanto o `code-server` usa a `80`. |
| Contêiner `backend` reiniciando com erro `SECRET_KEY é obrigatória em produção` ou `SECRET_KEY muito curta` | `APP_ENV=production` exige `SECRET_KEY` com no mínimo **32 caracteres**. | Gere uma chave com `openssl rand -hex 32`, cole em `SECRET_KEY=` no `.env` e rode `docker compose up -d`. |
| `frontend` demora ou falha esperando `backend` / `db` | O PostgreSQL ainda está inicializando o volume na primeira subida ou a senha do `.env` diverge de um volume `pgdata` antigo. | Aguarde 20–30 s e cheque `docker compose logs db backend`. Se alterou `POSTGRES_PASSWORD` com volume já existente, resete o volume (`docker compose down -v`) ou atualize a senha no banco. |
| Cadastro de Personal retorna **HTTP 403** (`Cadastro de personal desabilitado` ou código inválido) | `PERSONAL_SIGNUP_CODE` está vazio no `.env` ou o código digitado na tela não coincide. | Defina `PERSONAL_SIGNUP_CODE=<codigo>` no `.env`, execute `docker compose up -d backend` e informe esse mesmo código no formulário. |
| Navegador não alcança `http://<IP_PUBLICO>:81` na EC2 | Porta `81/TCP` não foi liberada no Security Group, contêiner não está mapeado em `81:80`, ou o IP público mudou após parar/iniciar a instância. | Confira o IP atual no console da AWS EC2, revise as *Inbound rules* do Security Group (`81/TCP`) e rode `docker compose ps` na EC2. |
| `/api/docs` retorna **HTTP 404** | A variável `ENABLE_DOCS` está definida como `false` no `.env`. | Altere para `ENABLE_DOCS=true` no `.env` e reinicie com `docker compose up -d backend`. |

---

## 9. Evidências de nuvem

Para comprovar a implantação na AWS EC2 na entrega final e na Mostra de Projetos, a equipe deve anexar as capturas de tela reais na pasta [`docs/evidencias/nuvem/`](./evidencias/nuvem/):

1. **Console da AWS EC2** mostrando a instância em estado `Running`, região e detalhes básicos.
2. **Security Group (*Inbound rules*)** comprovando liberação apenas das portas necessárias (`22` restrito ao IP da equipe, `80` para `code-server` e `81` para a aplicação — sem `5432` nem `8000` abertas).
3. **Terminal com `docker compose ps` / `docker ps`** exibindo os 3 contêineres em execução (`db`, `backend` healthy e `frontend` mapeado em `0.0.0.0:81->80/tcp`).
4. **Aplicação no ar pelo IP público** (`http://<IP_PUBLICO>:81`) aberta no navegador (e, opcionalmente, `/api/health` e `/api/docs`).

O checklist completo de arquivos esperados e os cuidados de segurança (não expor senhas, chaves `.pem` ou `.env`) estão documentados em [`docs/evidencias/nuvem/README.md`](./evidencias/nuvem/README.md).
