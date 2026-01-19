# Agent Guidelines for bakery-sst

This document provides coding guidelines and conventions for AI agents working on the bakery-sst codebase.

## Project Overview

- **Stack**: SST v3 (AWS Serverless), Hono, TypeScript, Drizzle ORM, Aurora PostgreSQL
- **Runtime**: Node.js 22.18.0
- **Architecture**: Monorepo using npm workspaces
- **Infrastructure**: AWS Lambda (Function URLs), Aurora Serverless with Data API, VPC

## Commands

### Development

```bash
# Run in development mode (hot reload, local environment)
npx sst dev

# Run a command with access to linked resources
npx sst shell <command>

# Install dependencies
npm install
```

### Deployment

```bash
# Preview deployment changes
npx sst diff

# Deploy to AWS
npx sst deploy

# Deploy to specific stage
npx sst deploy --stage production

# Remove deployment
npx sst remove
```

### Database Migrations

```bash
# Generate migration from schema changes
cd packages/backend
npx drizzle-kit generate

# Apply migrations (requires deployed database)
npx sst shell "npx drizzle-kit migrate"

# Access database console
npx drizzle-kit studio
```

### Type Checking

```bash
# Check types in backend package
cd packages/backend
npx tsc --noEmit
```

### Testing

**Currently no test framework is configured.** When adding tests:
- Use Vitest (preferred for SST projects)
- Place tests adjacent to source files as `*.test.ts`
- Run single test: `npx vitest run path/to/file.test.ts`

## Code Style Guidelines

### File Organization

```
packages/backend/src/
├── api.ts              # Main API entry point (Hono app)
├── db/
│   ├── index.ts        # Database client singleton
│   └── schema.ts       # Drizzle table schemas
└── handlers/
    ├── getTodos.ts     # Route handler functions
    ├── createTodo.ts
    └── updateTodo.ts
```

### Naming Conventions

- **Files**: camelCase (`getTodos.ts`, `api.ts`)
- **Variables/Functions**: camelCase (`getTodos`, `createTodo`, `todosTable`)
- **Types/Interfaces**: PascalCase (`Context`, `RDSDataClient`)
- **SST Resources**: PascalCase (`MyApi`, `DBVpc`, `DB`)
- **Database tables**: snake_case in migrations, exported as camelCase with `Table` suffix

### Import Organization

Order imports as follows:

1. External dependencies
2. Empty line
3. Internal modules (relative imports)

```typescript
import { Context } from "hono";
import { eq } from "drizzle-orm";

import { db } from "../db";
import { todosTable } from "../db/schema";
```

### TypeScript Guidelines

**Module System**:
- Use ES Modules (`type: "module"` in package.json)
- File extensions: `.ts` files, no `.js` extensions in imports
- Use `import` and `export`, never `require()`

**Type Safety**:
- Always add explicit types for function parameters
- Prefer type inference for return types
- Use Drizzle's type inference for database types
- Avoid `any`, use `unknown` if type is truly unknown

```typescript
// Good
export const createTodo = async (ctx: Context) => {
  const { content } = await ctx.req.json();
  await db.insert(todosTable).values({ content });
  return ctx.status(201);
};

// Bad - missing type annotation
export const createTodo = async (ctx) => {
  // ...
};
```

### Handler Pattern

All route handlers follow this pattern:

```typescript
import { Context } from "hono";

import { db } from "../db";
import { todosTable } from "../db/schema";

export const handlerName = async (ctx: Context) => {
  // 1. Extract and validate request data
  const data = await ctx.req.json();
  
  // 2. Perform database operations
  const result = await db.select().from(todosTable);
  
  // 3. Return JSON response with status
  return ctx.json(result, 200);
};
```

**Response patterns**:
- JSON with data: `ctx.json(data, statusCode)`
- Status only: `ctx.status(statusCode)`
- Common status codes: 200 (OK), 201 (Created), 400 (Bad Request), 404 (Not Found)

### Database Patterns

**Schema definition**:

```typescript
import { integer, pgTable, varchar, boolean } from "drizzle-orm/pg-core";

export const todosTable = pgTable("todos", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  content: varchar({ length: 255 }).notNull(),
  isCompleted: boolean().notNull().default(false),
});
```

**Database operations**:

```typescript
// Select all
const todos = await db.select().from(todosTable);

// Insert
await db.insert(todosTable).values({ content: "..." });

// Update with filter
await db.update(todosTable)
  .set({ isCompleted: true })
  .where(eq(todosTable.id, todoId));

// Delete
await db.delete(todosTable).where(eq(todosTable.id, todoId));
```

### API Routing Pattern

Define routes using Hono's fluent chaining:

```typescript
import { Hono } from "hono";
import { handle } from "hono/aws-lambda";

import { getTodos } from "./handlers/getTodos";
import { createTodo } from "./handlers/createTodo";

const app = new Hono()
  .get("/todo", getTodos)
  .post("/todo", createTodo)
  .patch("/todo", updateTodo);

export const handler = handle(app);
```

### Infrastructure as Code (SST)

**Resource definition pattern**:

```typescript
// infra/db.ts
const vpc = new sst.aws.Vpc("DBVpc");
export const db = new sst.aws.Aurora("DB", {
  engine: "postgres",
  dataApi: true,
  scaling: {
    min: "0.5 ACU",
    max: "1 ACU",
  },
  vpc
});

// infra/api.ts
import { db } from "./db";

export const myApi = new sst.aws.Function("MyApi", {
  url: true,
  link: [db],  // Links DB resource to function
  handler: "packages/backend/src/api.handler",
});
```

### Error Handling

**Current state**: No error handling implemented. When adding error handling:

```typescript
export const getTodos = async (ctx: Context) => {
  try {
    const todos = await db.select().from(todosTable);
    return ctx.json(todos, 200);
  } catch (error) {
    console.error("Error fetching todos:", error);
    return ctx.json({ error: "Failed to fetch todos" }, 500);
  }
};
```

### Async/Await

- All handlers must be `async` functions
- Always `await` database operations
- No Promise chains - use async/await exclusively
- No callbacks - use async/await or Promises

## Best Practices

1. **Keep handlers focused**: One responsibility per handler
2. **Export database schema**: Always export tables for reuse
3. **Link resources**: Use SST's `link` to connect Lambda functions to resources
4. **Use Resource imports**: Import `Resource` from `sst` to access linked resources
5. **Type safety**: Leverage Drizzle's type inference for database operations
6. **Migrations first**: Generate migrations before schema changes go to production

## Common Patterns

### Adding a New Endpoint

1. Create handler in `packages/backend/src/handlers/`
2. Import handler in `packages/backend/src/api.ts`
3. Add route to Hono app
4. Test with Bruno (add `.bru` file in `bruno/bakery-sst/`)

### Adding a Database Table

1. Define schema in `packages/backend/src/db/schema.ts`
2. Generate migration: `cd packages/backend && npx drizzle-kit generate`
3. Apply migration: `npx sst shell "npx drizzle-kit migrate"`
4. Create handlers that use the new table

## Notes for Agents

- This codebase has NO linting or formatting configuration - maintain consistency with existing code
- No test framework exists - don't assume test commands work
- SST handles all building/bundling - no explicit build step needed
- Database changes require migration files - don't modify the database directly
- Resources are linked at infrastructure level - access via `Resource.ResourceName`
