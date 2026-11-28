# Evidências de Nuvem (AWS EC2)

Esta pasta reúne as capturas de tela que comprovam a implantação e o funcionamento do **TrainUp** na instância **AWS EC2 (Amazon Linux 2023)** (RNF05), a serem anexadas pela equipe antes da entrega final e da Mostra de Projetos.

Na configuração da Sprint 3 confirmada pela equipe:
- **`code-server`:** porta **`80`** (`http://<IP_PUBLICO>`)
- **Aplicação TrainUp (Nginx):** porta **`81`** (`http://<IP_PUBLICO>:81`, mapeamento `81:80` no Docker)

> **Segurança:** antes de commitar novas capturas, verifique se **nenhuma senha, chave privada (`.pem`), token ou arquivo `.env`** aparece visível na imagem. Oculte a senha do `code-server` caso alguma janela de configuração apareça aberta.

## Checklist de capturas a anexar nesta pasta

- [ ] `01-ec2-console-instancia.png` — Console da AWS EC2 mostrando a instância em execução (`Running`), tipo da instância, região (`us-east-1`) e IP público (ou DNS público).
- [ ] `02-ec2-security-group.png` — Regras de entrada (*Inbound rules*) do Security Group, evidenciando que apenas as portas necessárias estão liberadas (`22/TCP` SSH restrito ao IP da equipe, `80/TCP` para `code-server` e `81/TCP` para a aplicação — sem expor `5432` nem `8000` para `0.0.0.0/0`).
- [ ] `03-ec2-docker-ps.png` — Terminal na EC2 exibindo a saída de `docker compose ps` ou `docker ps`, com os 3 contêineres (`db`, `backend` healthy e `frontend`) em execução e o mapeamento `0.0.0.0:81->80/tcp`.
- [ ] `04-ec2-app-no-ar.png` — Navegador acessando a aplicação pelo endereço público da instância (`http://<IP_PUBLICO>:81`), mostrando a tela do TrainUp autenticada ou de login carregada com sucesso.
- [ ] `05-ec2-swagger-health.png` — (Opcional) Verificação de `http://<IP_PUBLICO>:81/api/health` (`{"status":"ok"}`) e `http://<IP_PUBLICO>:81/api/docs` (Swagger) respondendo no endereço público da instância.

## Evidência histórica já existente (Sprint 2)

- [`../prints/14-ec2-code-server.png`](../prints/14-ec2-code-server.png) — Captura do `code-server` (porta `80`) na instância AWS EC2 com os contêineres `db`, `backend` e `frontend` em execução e a tela de login do TrainUp aberta no navegador (na Sprint 2 a aplicação utilizava a porta `8081`; na Sprint 3 foi padronizada na porta `81`).
