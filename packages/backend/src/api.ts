import { Hono } from "hono";
import { handle } from "hono/aws-lambda";

import { getTodos } from "./handlers/getTodos";
import { createTodo } from "./handlers/createTodo";
import { updateTodo } from "./handlers/updateTodo";

const app = new Hono()
  .get("/todo", getTodos)
  .post("/todo", createTodo)
  .patch("/todo", updateTodo);

export const handler = handle(app);
