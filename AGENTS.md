# Agent Guidelines for bakery-sst

This document provides coding guidelines and conventions for AI agents working on the bakery-sst codebase.

## Project Overview

- **Stack**: SST v3 (AWS Serverless), Hono, TypeScript, Aurora PostgreSQL Data API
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
# Migrations are SQL files in src/db/migrations/
# Create a new migration file with a numbered prefix
# Example: 002_add_description_to_todos.sql

# Run all migrations (requires deployed database - uses sst shell)
cd packages/backend
npm run migrate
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
│   ├── index.ts        # Exports repositories and entities
│   ├── client.ts       # RDS Data API wrapper
│   ├── migrate.ts      # Migration runner
│   ├── entities/       # TypeScript interfaces
│   │   └── todo.ts
│   ├── repositories/   # Data API repositories
│   │   └── todoRepository.ts
│   └── migrations/     # SQL migration files
│       └── 001_create_todos_table.sql
└── handlers/
    ├── getTodos.ts     # Route handler functions
    ├── createTodo.ts
    └── updateTodo.ts
```

### Naming Conventions

- **Files**: camelCase (`getTodos.ts`, `api.ts`)
- **Variables/Functions**: camelCase (`getTodos`, `createTodo`, `todoRepository`)
- **Types/Interfaces/Classes**: PascalCase (`Context`, `Todo`, `AppDataSource`)
- **SST Resources**: PascalCase (`MyApi`, `DBVpc`, `DB`)
- **Database tables**: snake_case in database, PascalCase entity classes

### Import Organization

Order imports as follows:

1. External dependencies
2. Empty line
3. Internal modules (relative imports)

```typescript
import { Context } from "hono";

import { getTodoRepository } from "../db";
```

### TypeScript Guidelines

**Module System**:
- Use ES Modules (`type: "module"` in package.json)
- File extensions: `.ts` files, no `.js` extensions in imports
- Use `import` and `export`, never `require()`

**Type Safety**:
- Always add explicit types for function parameters
- Prefer type inference for return types
- Avoid `any`, use `unknown` if type is truly unknown

```typescript
// Good
export const createTodo = async (ctx: Context) => {
  const { content } = await ctx.req.json();
  await todoRepository.create(content, false);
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

import { todoRepository } from "../db";

export const handlerName = async (ctx: Context) => {
  // 1. Extract and validate request data
  const data = await ctx.req.json();
  
  // 2. Perform database operations using repository
  const result = await todoRepository.findAll();
  
  // 3. Return JSON response with status
  return ctx.json(result, 200);
};
```

**Response patterns**:
- JSON with data: `ctx.json(data, statusCode)`
- Status only: `ctx.status(statusCode)`
- Common status codes: 200 (OK), 201 (Created), 400 (Bad Request), 404 (Not Found)

### Database Patterns

**Entity definition**:

```typescript
export interface Todo {
  id: number;
  content: string;
  isCompleted: boolean;
}
```

**Database operations** (using Repository pattern):

```typescript
// Select all
const todos = await todoRepository.findAll();

// Select by ID
const todo = await todoRepository.findById(todoId);

// Insert
await todoRepository.create("Todo content", false);

// Update by ID
await todoRepository.update(todoId, true);

// Delete by ID
await todoRepository.delete(todoId);

// Using QueryBuilder for complex queries
const todos = await executeQuery<Todo>({
  sql: 'SELECT id, content, "isCompleted" FROM todos WHERE "isCompleted" = :completed',
  parameters: [
    {
      name: "completed",
      value: { booleanValue: false },
    },
  ],
});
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
    const todos = await todoRepository.findAll();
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
2. **Export entities**: Always export entity classes for reuse across modules
3. **Link resources**: Use SST's `link` to connect Lambda functions to resources
4. **Use Resource imports**: Import `Resource` from `sst` to access linked resources
5. **Type safety**: Leverage TypeScript's type inference for entity and repository operations
6. **Repository pattern**: Always use repositories for database operations, never direct DataSource queries in handlers
7. **Decorators**: Use `!` assertion for entity properties to avoid initialization errors
8. **Migrations**: Use `synchronize: true` in development, create explicit migrations for production

## Common Patterns

### Adding a New Endpoint

1. Create handler in `packages/backend/src/handlers/`
2. Import handler in `packages/backend/src/api.ts`
3. Add route to Hono app
4. Test with Bruno (add `.bru` file in `bruno/bakery-sst/`)

### Adding a Database Table

1. Create entity class in `packages/backend/src/db/entities/`
2. Add entity decorators (`@Entity`, `@Column`, etc.)
3. Export repository getter in `packages/backend/src/db/index.ts`
4. In development, TypeORM auto-creates the table (synchronize mode)
5. For production, generate migration: `npx typeorm migration:generate`
6. Create handlers that use the new repository

## Notes for Agents

- This codebase has NO linting or formatting configuration - maintain consistency with existing code
- No test framework exists - don't assume test commands work
- SST handles all building/bundling - no explicit build step needed
- Resources are linked at infrastructure level - access via `Resource.ResourceName`
- TypeScript compilation may show errors for SST types until `sst dev` generates them
- Database migrations are run manually via `npm run migrate` when needed
