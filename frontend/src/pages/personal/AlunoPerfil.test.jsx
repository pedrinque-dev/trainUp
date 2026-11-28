import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "../../components/Toast";
import api from "../../services/api";
import AlunoPerfil from "./AlunoPerfil";

function renderPerfil() {
  return render(
    <MemoryRouter initialEntries={["/personal/alunos/2"]}>
      <ToastProvider>
        <Routes>
          <Route path="/personal/alunos/:id" element={<AlunoPerfil />} />
          <Route path="/personal/alunos" element={<p>lista de alunos</p>} />
        </Routes>
      </ToastProvider>
    </MemoryRouter>
  );
}

function mockInitial(aluno = { id: 2, name: "Ana Souza", email: "aluno@trainup.com", role: "aluno", goal: "ganho_massa" }) {
  return vi.spyOn(api, "get").mockImplementation((url) => {
    if (url === "/users/2") return Promise.resolve({ data: aluno });
    return Promise.resolve({ data: [] });
  });
}

describe("AlunoPerfil (edição de aluno - TD02)", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("abre o modal de edição e envia nome e objetivo via PUT /users/{id} sem alterar senha", async () => {
    let current = { id: 2, name: "Ana Souza", email: "aluno@trainup.com", role: "aluno", goal: "ganho_massa" };
    vi.spyOn(api, "get").mockImplementation((url) => {
      if (url === "/users/2") return Promise.resolve({ data: current });
      return Promise.resolve({ data: [] });
    });
    const put = vi.spyOn(api, "put").mockImplementation(async (_, body) => {
      current = { ...current, ...body };
      return { data: current };
    });

    renderPerfil();
    expect(await screen.findByRole("heading", { name: /Ana Souza/ })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /Editar/i }));
    expect(screen.getByRole("dialog", { name: "Editar aluno" })).toBeInTheDocument();

    const nome = screen.getByLabelText("Nome");
    await userEvent.clear(nome);
    await userEvent.type(nome, "Ana Clara");
    await userEvent.selectOptions(screen.getByLabelText("Objetivo"), "emagrecimento");
    await userEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));

    expect(put).toHaveBeenCalledWith("/users/2", { name: "Ana Clara", goal: "emagrecimento" });
    expect(await screen.findByText("Dados do aluno atualizados")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(await screen.findByRole("heading", { name: /Ana Clara/ })).toBeInTheDocument();
  });

  it("envia a nova senha quando preenchida no modal de edição", async () => {
    mockInitial();
    const put = vi.spyOn(api, "put").mockResolvedValue({ data: { id: 2, name: "Ana Souza", email: "aluno@trainup.com", role: "aluno", goal: "ganho_massa" } });

    renderPerfil();
    await screen.findByRole("heading", { name: /Ana Souza/ });
    await userEvent.click(screen.getByRole("button", { name: /Editar/i }));
    await userEvent.type(screen.getByLabelText("Nova senha (opcional)"), "NovaSenha123");
    await userEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));

    expect(put).toHaveBeenCalledWith("/users/2", { name: "Ana Souza", goal: "ganho_massa", password: "NovaSenha123" });
    expect(await screen.findByText("Dados do aluno atualizados")).toBeInTheDocument();
  });

  it("exibe erro da API e mantém o modal aberto quando a validação falha", async () => {
    mockInitial();
    vi.spyOn(api, "put").mockRejectedValue({
      response: { status: 422, data: { detail: [{ msg: "Value error, A senha deve conter letras e números" }] } },
    });

    renderPerfil();
    await screen.findByRole("heading", { name: /Ana Souza/ });
    await userEvent.click(screen.getByRole("button", { name: /Editar/i }));
    await userEvent.type(screen.getByLabelText("Nova senha (opcional)"), "12345678");
    await userEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));

    expect(await screen.findByText("A senha deve conter letras e números")).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Editar aluno" })).toBeInTheDocument();
  });
});
