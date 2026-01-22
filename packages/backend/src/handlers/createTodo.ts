import { Context } from "hono";

import { todoRepository } from "../db";

export const createTodo = async (ctx: Context) => {
  const { content } = await ctx.req.json();
  await todoRepository.create(content, false);

  ctx.status(201);
  return ctx.text("created");
};
