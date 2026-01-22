import { Context } from "hono";

import { todoRepository } from "../db";

export const updateTodo = async (ctx: Context) => {
  const { id } = ctx.req.param()
  const { isCompleted } = await ctx.req.json();

  await todoRepository.update(Number(id), isCompleted);

  ctx.status(200);
  return ctx.text("updated");
};
