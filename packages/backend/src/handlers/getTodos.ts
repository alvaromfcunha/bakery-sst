import { Context } from "hono";

import { todoRepository } from "../db";

export const getTodos = async (ctx: Context) => {
  const todos = await todoRepository.findAll();
  return ctx.json(todos, 200);
};
