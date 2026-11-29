# Backlog do produto — TrainUp

Backlog final da entrega **Sprint 3 / v1.0.0**. Situação atualizada em **28/11/2026** (referência base: ERS v3.0 e entregas da Sprint 3).

**Legenda de status:** ✅ Concluído · ⏳ Pendente da equipe/Mostra · ❌ Retirado · 💡 Futuro

**Prioridade:** Crítica · Alta · Média · Baixa

---

## 1. CONCLUÍDOS (por Sprint)

### 1.1 Sprint 1 (03/08 a 14/09/2026) — Concepção e Especificação

| Item | Descrição | Status |
| --- | --- | --- |
| S1-01 | Levantamento de requisitos e documento inicial da demanda | ✅ |
| S1-02 | Modelagem de dados e do domínio (diagramas UML e DER em `docs/diagramas/`) | ✅ |
| S1-03 | Protótipo de alta fidelidade (`docs/prototipos/`) | ✅ |
| S1-04 | Estrutura inicial do repositório e primeira versão da ERS (`docs/historico/TrainUp_ERS_v1_0.pdf`) | ✅ |

### 1.2 Sprint 2 (21/09 a 26/10/2026) — Implementação do MVP (RF01–RF28 e RNF01–RNF08)

#### Requisitos funcionais concluídos

| ID | Domínio | Item | Prioridade | Status |
| --- | --- | --- | --- | --- |
| RF01 | Acesso e vínculo | Registrar-se (Personal com código de cadastro ou Aluno) | Alta | ✅ |
| RF02 | Acesso e vínculo | Autenticar-se (login com JWT e rate limit) | Alta | ✅ |
| RF03 | Acesso e vínculo | Recuperar e redefinir senha (token temporário) | Média | ✅ |
| RF04 | Acesso e vínculo | Solicitar vínculo com Personal por código de convite | Alta | ✅ |
| RF05 | Acesso e vínculo | Aprovar ou recusar solicitação de vínculo | Alta | ✅ |
| RF28 | Acesso e vínculo | Encerrar sessão (logout com revogação de JWT) | Alta | ✅ |
| RF06 | Alunos | Cadastrar aluno (pelo Personal) | Alta | ✅ |
| RF07 | Alunos | Consultar, editar e remover alunos *(edição na UI concluída em TD02 na Sprint 3)* | Média | ✅ |
| RF08 | Treinos | Gerenciar exercícios (catálogo base + biblioteca própria) *(duplicidade na edição reforçada em TD04 na Sprint 3)* | Alta | ✅ |
| RF09 | Treinos | Gerenciar fichas de treino | Alta | ✅ |
| RF10 | Treinos | Consultar fichas de treino / ficha do dia *(fuso local corrigido em TD05 na Sprint 3)* | Alta | ✅ |
| RF11 | Treinos | Executar sessão de treino e registrar séries *(retomada após F5 concluída em TD01 na Sprint 3)* | Crítica | ✅ |
| RF12 | Treinos | Finalizar sessão e obter resumo com volume e recordes | Crítica | ✅ |
| RF13 | Ciência de Dados | Consultar sessões, resumos e evolução de carga | Crítica | ✅ |
| RF14 | Ciência de Dados | Consultar alertas de estagnação | Alta | ✅ |
| RF15 | Ciência de Dados | Consultar dicas educativas de nutrição e recuperação | Baixa | ✅ |
| RF16 | Relatórios | Consultar relatório de evolução do aluno (calculado sob demanda) | Crítica | ✅ |
| RF17 | Relatórios | Registrar observação do Personal no relatório | Média | ✅ |
| RF18 | Relatórios | Baixar relatório em PDF (ReportLab) | Alta | ✅ |
| RF27 | Painel | Painel de visão geral do Personal | Média | ✅ |
| RF19 | Agenda | Agendar aula (com validação de conflito de horário) | Alta | ✅ |
| RF20 | Agenda | Consultar agenda e cancelar aula | Alta | ✅ |
| RF21 | Agenda | Concluir aula (Personal) | Média | ✅ |
| RF22 | Catraca virtual | Realizar check-in na catraca (simulação) | Crítica | ✅ |
| RF23 | Catraca virtual | Confirmar passagem na catraca | Alta | ✅ |
| RF24 | Catraca virtual | Consultar estado da catraca e histórico SCADA (`access_logs`) | Alta | ✅ |
| RF25 | Catraca virtual | Simular cenários na catraca (5 cenários, sempre identificados como simulação) | Média | ✅ |
| RF26 | Catraca virtual | Rearmar catraca após bloqueio | Média | ✅ |

#### Requisitos não funcionais atendidos

| ID | Item | Status | Evidência atual (28/11/2026) |
| --- | --- | --- | --- |
| RNF01 | Segurança de autenticação (bcrypt, JWT revogável, rate limit) | ✅ | `backend/tests/test_security.py`, `test_permissions.py` (reforçado por TD03) |
| RNF02 | Controle de acesso por perfil e isolamento entre personais | ✅ | `backend/tests/test_permissions.py`, `frontend/src/App.test.jsx` |
| RNF03 | Tempo de resposta ≤ 3 s | ✅ | `docs/evidencias/evidencias-api.txt` (média `46,7 ms`, máx. `109,1 ms` em PostgreSQL 16) |
| RNF04 | Usabilidade e responsividade | ✅ | `docs/evidencias/prints/` e `rnf04-overflow.txt` (Sprint 2); checklist 360/768/1280 px na v1.0.0 pronto em `docs/RELATORIO_TESTES.md` |
| RNF05 | Computação em Nuvem (Docker Compose + AWS EC2 + `code-server`) | ✅ | `docs/evidencias/instalacao.md`, `docs/MANUAL_INSTALACAO.md`, `docs/evidencias/prints/14-ec2-code-server.png` |
| RNF06 | Histórico de treino e auditoria apenas incremental | ✅ | `docs/api/openapi.json` e `test_complementares.py` |
| RNF07 | Manutenibilidade (camadas, migrations Alembic, linter, cobertura ≥ 90%) | ✅ | `docs/evidencias/banco-de-dados.md`, `backend-ruff.txt`, cobertura `95,71%` |
| RNF08 | Desempenho da catraca (ciclo < 1 s) | ✅ | `docs/evidencias/evidencias-api.txt` (7 ciclos em `0–2 ms` em PostgreSQL 16) |

### 1.3 Sprint 3 (09/11 a 30/11/2026 — v1.0.0) — Estabilização, Débitos Técnicos e Entrega Final

#### Débitos técnicos resolvidos na Sprint 3

| ID | Item | Impacto | Resolução / Commit | Status |
| --- | --- | --- | --- | --- |
| **TD03** | Invalidar JWT ao trocar a senha por `PUT /users/{id}` | Segurança | Incremento de `token_version` em `backend/app/routers/users.py` + testes em `test_security.py` e `test_users_automacao.py` | ✅ |
| **TD01** | Retomar a sessão de treino em andamento após recarregar a página | Usabilidade | Novo endpoint `GET /api/v1/sessions/active` + retomada automática em `frontend/src/pages/aluno/Treinar.jsx` preservando séries concluídas + testes (`test_progress_sessions.py`, `Treinar.test.jsx`) | ✅ |
| **TD05** | `GET /workouts/today` sem `weekday` usava dia em UTC | Fuso horário | Substituído por `today_local().weekday()` em `backend/app/routers/workouts.py` + teste de virada de dia UTC (`test_complementares.py`) | ✅ |
| **TD02** | Tela para editar o cadastro do aluno (`PUT /users/{id}`) | Usabilidade | Botão e modal **Editar** em `frontend/src/pages/personal/AlunoPerfil.jsx` (nome, objetivo e senha opcional) + correção de foco em `Modal` (`ui.jsx`) + testes (`AlunoPerfil.test.jsx`) | ✅ |
| **TD04** | Revalidar nome duplicado na edição de exercício | Qualidade de dados | Validação compartilhada `_check_duplicate_name` aplicada em `PUT /exercises/{id}` (`backend/app/routers/workouts.py`) + teste (`test_complementares.py`) | ✅ |

#### Entregáveis da Sprint 3

| ID | Entregável | Prioridade | Status | Observação |
| --- | --- | --- | --- | --- |
| S3-01 | Estabilização do MVP (TD01–TD05), higiene de código/lint, `.gitignore` e reexportação de `docs/api/openapi.json` | Alta | ✅ | Suítes verdes: 65 back-end (`95,71%`), 69 front-end (`98,08%`), Ruff e build ok |
| S3-02 | Validação do banco em PostgreSQL 16 vazio (`docs/BANCO_DE_DADOS.md`) e relatório/evidências finais de testes (`docs/RELATORIO_TESTES.md`) | Alta | ✅ | Clone limpo + migrations + seed validados em 28/11/2026 |
| S3-03 | Manual de instalação e implantação local + AWS EC2 (`docs/MANUAL_INSTALACAO.md`) e guia de evidências em nuvem | Alta | ✅ | Portas confirmadas na EC2: `80` (`code-server`) e `81` (aplicação) |
| S3-04 | `README.md` completo para entrega final (`v1.0.0`) | Média | ✅ | Atualizado com escopo, equipe, números reais e índice documental |
| S3-07 | Backlog final, itens retirados, limitações e propostas de evolução (`docs/BACKLOG.md` e `CHANGELOG.md`) | Média | ✅ | Consolidado em 28/11/2026 |
| S3-05 | Matriz de rastreabilidade final por Unidade Curricular (`docs/MATRIZ_RASTREABILIDADE_UCS.md`) | Alta | ✅ | Consolidada com evidências reais e lacunas transparentes em 28/11/2026 |
| S3-06 | Atualização da ERS (v2.2 → v3.0: `docs/TrainUp_ERS_v3_0.pdf`) e revisão de diagramas | Alta | ✅ | ERS v3.0 entregue em `docs/` e v2.2 arquivada em `docs/historico/`; PNGs `01_casos_de_uso.png` e `05_seq_sessao_treino.png` ainda preservam arte da Sprint 2 |
| S3-08 | Validação na EC2 (`docs/evidencias/nuvem/`), testes manuais de usabilidade/responsividade, vídeo de contingência e apresentação na Mostra de Projetos (07 a 11/12/2026) | Alta | ⏳ | Checklists prontos em `docs/RELATORIO_TESTES.md` e `docs/evidencias/nuvem/README.md` |
| S3-09 | Evidências de participação individual (`docs/PARTICIPACAO_INDIVIDUAL.pdf`) | Alta | ✅ | Consolidado com os controles de entregáveis das Sprints 1 a 3 e colaboradores do GitHub |

---

## 2. RETIRADOS (mudanças de escopo com decisão registrada)

Itens previstos inicialmente na Sprint 1 que foram removidos ou substituídos por decisões de arquitetura, segurança ou foco no MVP (detalhados em [`CHANGELOG.md`](../CHANGELOG.md), [`docs/ATAS.md`](./ATAS.md) e ERS v2.2 seção 6):

| Item retirado | Substituição / Decisão adotada | Motivo | Referência |
| --- | --- | --- | --- |
| **Evolução física manual** (peso e medidas lançados pelo Personal) | Evolução calculada automaticamente a partir das séries registradas pelo Aluno (carga, repetições, volume, recordes e estagnação) | Gera dados reais pelo uso contínuo, elimina retrabalho do Personal e fortalece o módulo de Ciência de Dados | Ata 02 · ERS 6.1 · `CHANGELOG.md` |
| **Relatórios persistidos como snapshot no banco** | Relatório consolidado calculado sob demanda (mantendo apenas `report_notes` para a observação do Personal) | Evita snapshots desatualizados quando novas sessões ou aulas são registradas | Ata 02 · `CHANGELOG.md` |
| **Tabelas separadas `PersonalTrainer` e `Aluno` + chaves UUID** | Tabela única `users` com coluna `role`, auto-relacionamento `personal_id` e chaves inteiras | Simplifica consultas, migrations Alembic e manutenção do modelo relacional | Ata 02 · `CHANGELOG.md` |
| **Lista pública de Personals (`GET /api/personal-trainers`) e vínculo imediato** | Vínculo por código de convite de 8 caracteres + solicitação `PENDENTE` sujeita à aprovação do Personal (`link_requests`) | Garante privacidade dos profissionais e controle explícito sobre quem entra na carteira de alunos | Ata 03 · RN01 · `CHANGELOG.md` |
| **Serviços, disponibilidade de agenda e confirmação (`PENDENTE → CONFIRMADO`)** | Agenda direta de aulas com fluxo `AGENDADO → CHECKIN → CONCLUIDO/CANCELADO` integrado à catraca | Reduz complexidade fora do núcleo do MVP e integra a agenda diretamente à Automação Industrial | Ata 04 · RN03–RN05 · `CHANGELOG.md` |
| **Módulo de suplementos** | Substituído por **Dicas de nutrição e recuperação** (RF15) com aviso obrigatório para procurar nutricionista ou médico | Mitiga o risco de recomendação de suplementação sem habilitação profissional | Ata 03 · D02 · RN14 · `CHANGELOG.md` |
| **Camada `repository` separada no back-end** | Consultas SQLAlchemy mantidas em `routers/` e `services/` | Evita camada extra sem ganho proporcional ao porte do MVP | `CHANGELOG.md` (Sprint 2) |
| **Tema escuro do protótipo inicial** | Interface clara responsiva com menu lateral (desktop), barra inferior (celular) e contraste AA (`#1A73C8`) | Melhora legibilidade em avaliação/projeção e atende critérios de contraste (D09) | Atas 02 e 05 · D09 · `CHANGELOG.md` |

---

## 3. FUTUROS (fora do MVP ou débitos postergados)

Itens priorizados para versões posteriores à `v1.0.0`, preservando a estabilidade da entrega atual:

| ID | Categoria | Item | Prioridade | Justificativa |
| --- | --- | --- | --- | --- |
| **EV01** | Evolução | Envio e verificação de e-mail via SMTP (recuperação de senha sem depender do log do backend) | Alta | Elimina intervenção operacional na recuperação de senha em uso real |
| **EV04** | Evolução | Hospedagem de produção completa (HTTPS/TLS, domínio próprio, Elastic IP e `SEED_DEMO=false`) | Alta | Requisito para publicação externa segura fora do ambiente acadêmico |
| **TD06** | Qualidade | Testes de front-end das telas restantes de negócio (`Agendamento`, `Automacao`, `Treinos`, `Exercicios`, `Alunos`, `Overview`, `Inicio`, `ReportView`) | Média | `Treinar` e `AlunoPerfil` foram cobertos na Sprint 3; ampliar para o restante da interface |
| **TD07** | Qualidade | Testes ponta a ponta (E2E) no navegador com Playwright/Cypress (incluindo checagem automatizada de responsividade 360/768/1280 px) | Média | Exercitar fluxo real navegador + Nginx + FastAPI + PostgreSQL |
| **EV02** | Escala | Rate limit de login compartilhado em Redis para múltiplas instâncias/workers | Média | Necessário apenas quando houver escala horizontal da API |
| **EV03** | Automação | Integração com leitor físico (RFID/QR) e atuador real de catraca no lugar do simulador | Média | Requer hardware físico fora do escopo do MVP acadêmico |
| **TD08** | Arquitetura | Mover regras remanescentes de CRUD, autorização e conflito de agenda dos routers para `services/` | Baixa | Melhoria de coesão arquitetural sem impacto funcional imediato |
| **TD09** | Desempenho | Substituir polling de 2 s do painel da catraca por WebSocket ou Server-Sent Events (SSE) | Baixa | Reduz requisições periódicas quando houver dezenas de painéis abertos simultaneamente |
| **EV05** | Fora do MVP | Aplicativo móvel nativo (Android / iOS) | Baixa | Explicitamente fora do escopo do MVP (ERS 6.1); PWA/responsivo atende hoje |
| **EV06** | Fora do MVP | Pagamentos e chat interno entre personal e aluno | Baixa | Explicitamente fora do escopo do MVP (ERS 6.1) |

---

## 4. Limitações conhecidas e propostas de evolução (estado final v1.0.0)

Com a resolução de **TD01 a TD05** na Sprint 3, os cinco débitos de usabilidade, fuso horário, integridade e segurança listados na ERS v2.2 foram eliminados. Permanecem como limitações conhecidas e aceitas para a versão `v1.0.0`:

1. **Recuperação de senha sem SMTP:** o token de 30 minutos é emitido no log do servidor (evolução prevista em `EV01`).
2. **Rate limit de login em memória:** funciona perfeitamente em instância única, mas não compartilha estado entre múltiplos workers/contêineres (`EV02`).
3. **Catraca virtual baseada em simulação e polling (2 s):** cumpre a demonstração de automação sem hardware físico, com estado persistido em banco (`SELECT FOR UPDATE` no PostgreSQL); integração com hardware real (`EV03`) e atualização em tempo real via WebSocket/SSE (`TD09`) ficam para evoluções futuras.
4. **Testes automatizados de back-end em SQLite e ausência de E2E:** a suíte `pytest` executa em SQLite (com `PRAGMA foreign_keys=ON`), enquanto migrations e desempenho RNF03/RNF08 foram validados em PostgreSQL 16 via Docker; testes E2E no navegador (`TD07`) e ampliação de testes unitários de telas React (`TD06`) ficam como próximos passos de qualidade.
5. **Publicação acadêmica sem HTTPS/domínio próprio:** na AWS EC2 da disciplina o acesso ocorre via HTTP em IP público dinâmico; para uso comercial/produtivo recomenda-se domínio, certificado TLS (Let's Encrypt/ALB), Elastic IP e `SEED_DEMO=false` (`EV04`).
