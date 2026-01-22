import { Hono } from "hono";
import { handle } from "hono/aws-lambda";

import { getTodos } from "./handlers/getTodos";
import { createTodo } from "./handlers/createTodo";
import { updateTodo } from "./handlers/updateTodo";

const app = new Hono();

app.get("/todo", getTodos);
app.post("/todo", createTodo);
app.patch("/todo/:id", updateTodo);

export const handler = handle(app);
