import { executeQuery, executeStatement } from "../client";
import type { Todo } from "../entities/todo";

export const todoRepository = {
  async findAll(): Promise<Todo[]> {
    return executeQuery<Todo>({
      sql: 'SELECT id, content, "isCompleted" FROM todos',
    });
  },

  async findById(id: number): Promise<Todo | null> {
    const results = await executeQuery<Todo>({
      sql: 'SELECT id, content, "isCompleted" FROM todos WHERE id = :id',
      parameters: [
        {
          name: "id",
          value: { longValue: id },
        },
      ],
    });
    return results[0] || null;
  },

  async create(content: string, isCompleted: boolean = false): Promise<void> {
    await executeStatement({
      sql: 'INSERT INTO todos (content, "isCompleted") VALUES (:content, :isCompleted)',
      parameters: [
        {
          name: "content",
          value: { stringValue: content },
        },
        {
          name: "isCompleted",
          value: { booleanValue: isCompleted },
        },
      ],
    });
  },

  async update(id: number, isCompleted: boolean): Promise<void> {
    await executeStatement({
      sql: 'UPDATE todos SET "isCompleted" = :isCompleted WHERE id = :id',
      parameters: [
        {
          name: "id",
          value: { longValue: id },
        },
        {
          name: "isCompleted",
          value: { booleanValue: isCompleted },
        },
      ],
    });
  },

  async delete(id: number): Promise<void> {
    await executeStatement({
      sql: "DELETE FROM todos WHERE id = :id",
      parameters: [
        {
          name: "id",
          value: { longValue: id },
        },
      ],
    });
  },
};
