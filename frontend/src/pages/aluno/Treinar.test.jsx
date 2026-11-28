import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "../../components/Toast";
import api from "../../services/api";
import Treinar from "./Treinar";

const WORKOUT = {
  id: 10,
  name: "Treino A · Superiores",
  weekday: null,
  items: [
    {
      id: 101,
      sets: 2,
      reps: 10,
      target_load: 40,
      exercise: { id: 1, name: "Supino reto", muscle_group: "Peito", description: "" },
    },
  ],
};

function renderTreinar() {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <Treinar />
      </ToastProvider>
    </MemoryRouter>
  );
}

describe("Treinar", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("lista as fichas do dia e inicia uma nova sessão quando não há sessão aberta", async () => {
    vi.spyOn(api, "get").mockImplementation((url) => {
      if (url.startsWith("/workouts/today")) return Promise.resolve({ data: [WORKOUT] });
      if (url === "/sessions/active") return Promise.resolve({ data: null });
      return Promise.reject(new Error(`URL inesperada: ${url}`));
    });
    const post = vi.spyOn(api, "post")
      .mockResolvedValueOnce({ data: { id: 7, workout_id: 10, started_at: "2026-11-28T12:00:00Z", finished_at: null } })
      .mockResolvedValueOnce({ data: { saved: 1 } });

    renderTreinar();
    expect(await screen.findByText("Treino A · Superiores")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Iniciar este treino/i }));
    expect(await screen.findByText("0/2 séries")).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith("/sessions", { workout_id: 10 });

    await userEvent.click(screen.getByRole("button", { name: /Concluir série/i }));
    expect(await screen.findByText("1/2 séries")).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith("/sessions/7/sets", {
      logs: [{ exercise_id: 1, workout_id: 10, set_number: 1, reps: 10, load_kg: 40 }],
    });
  });

  it("retoma automaticamente a sessão aberta após recarregar a página preservando séries concluídas (TD01)", async () => {
    vi.spyOn(api, "get").mockImplementation((url) => {
      if (url.startsWith("/workouts/today")) return Promise.resolve({ data: [WORKOUT] });
      if (url === "/sessions/active") {
        return Promise.resolve({
          data: {
            id: 9,
            workout_id: 10,
            started_at: "2026-11-28T12:00:00Z",
            finished_at: null,
            workout: WORKOUT,
            sets: [{ id: 50, exercise_id: 1, workout_id: 10, session_id: 9, set_number: 1, reps: 10, load_kg: 42.5, performed_at: "2026-11-28T12:05:00Z" }],
          },
        });
      }
      return Promise.reject(new Error(`URL inesperada: ${url}`));
    });
    const post = vi.spyOn(api, "post").mockResolvedValueOnce({
      data: {
        session_id: 9,
        workout_id: 10,
        workout_name: "Treino A · Superiores",
        duration_min: 15,
        total_sets: 1,
        total_volume: 425,
        previous_volume: null,
        volume_delta_pct: null,
        exercises: [{ exercise_id: 1, exercise: "Supino reto", sets: 1, volume: 425, max_load: 42.5, record: false }],
        records: [],
      },
    });

    renderTreinar();
    expect(await screen.findByText(/Sessão em andamento retomada/i)).toBeInTheDocument();
    expect(screen.getByText("1/2 séries")).toBeInTheDocument();
    expect(screen.getByText(/10 reps · 42,5 kg/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /Finalizar treino/i }));
    expect(await screen.findByText("Treino concluído")).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith("/sessions/9/finish");
  });
});
