import { Context } from "hono";

import { db } from "../db";
import { todosTable } from "../db/schema";

export const getTodos = async (ctx: Context) => {
  const todos = await db.select().from(todosTable);

  return ctx.json(todos, 200);
};
