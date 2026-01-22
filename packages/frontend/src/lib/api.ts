import type { Todo } from "@/types/todo";

const API_URL = import.meta.env.VITE_API_URL.replace(/\/?$/, "");

export const api = {
  async getTodos(): Promise<Todo[]> {
    const response = await fetch(`${API_URL}/todo`);
    if (!response.ok) {
      throw new Error("Failed to fetch todos");
    }
    return response.json();
  },

  async createTodo(content: string): Promise<void> {
    const response = await fetch(`${API_URL}/todo`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ content }),
    });
    if (!response.ok) {
      throw new Error("Failed to create todo");
    }
  },

  async updateTodo(id: number, isCompleted: boolean): Promise<void> {
    const response = await fetch(`${API_URL}/todo/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ isCompleted }),
    });
    if (!response.ok) {
      throw new Error("Failed to update todo");
    }
  },
};
