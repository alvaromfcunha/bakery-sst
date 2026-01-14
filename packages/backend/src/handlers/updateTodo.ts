import { Context } from "hono";

import { db } from "../db";
import { todosTable } from "../db/schema";

export const updateTodo = async (ctx: Context) => {
  const { isCompleted } = await ctx.req.json();

  await db.update(todosTable).set({ isCompleted });

  return ctx.status(200);
};
