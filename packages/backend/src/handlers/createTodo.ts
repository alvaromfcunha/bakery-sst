import { Context } from "hono";

import { db } from "../db";
import { todosTable } from "../db/schema";

export const createTodo = async (ctx: Context) => {
  const { content } = await ctx.req.json();

  await db.insert(todosTable).values({ content });

  return ctx.status(201);
};
