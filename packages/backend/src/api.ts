import { Hono } from "hono";
import { cors } from "hono/cors";

import { getTodos } from "./handlers/getTodos";
import { createTodo } from "./handlers/createTodo";
import { updateTodo } from "./handlers/updateTodo";

const app = new Hono();

app.use("/*", cors({
  origin: "*",
  allowMethods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowHeaders: ["Content-Type"],
}));

app.get("/health", (c) => c.json({ status: "healthy" }));

app.get("/todo", getTodos);
app.post("/todo", createTodo);
app.patch("/todo/:id", updateTodo);

export default {
  port: process.env.PORT || 3000,
  fetch: app.fetch,
};
