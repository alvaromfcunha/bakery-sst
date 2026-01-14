import { integer, pgTable, varchar, boolean } from "drizzle-orm/pg-core";

export const todosTable = pgTable("todos", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  content: varchar({ length: 255 }).notNull(),
  isCompleted: boolean().notNull().default(false),
});
