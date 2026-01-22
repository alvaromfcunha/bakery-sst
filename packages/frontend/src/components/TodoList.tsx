import { useState, useEffect } from "react";
import { Plus, Loader2 } from "lucide-react";

import type { Todo } from "@/types/todo";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";

export function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodoContent, setNewTodoContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [updatingTodoId, setUpdatingTodoId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTodos();
  }, []);

  const loadTodos = async (showLoading = true) => {
    try {
      if (showLoading) setIsLoading(true);
      setError(null);
      const fetchedTodos = await api.getTodos();
      setTodos(fetchedTodos);
    } catch (err) {
      setError("Failed to load todos. Please try again.");
      console.error(err);
    } finally {
      if (showLoading) setIsLoading(false);
    }
  };

  const handleCreateTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodoContent.trim()) return;

    try {
      setIsCreating(true);
      setError(null);
      await api.createTodo(newTodoContent);
      setNewTodoContent("");
      await loadTodos(false);
    } catch (err) {
      setError("Failed to create todo. Please try again.");
      console.error(err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleToggleTodo = async (todo: Todo) => {
    try {
      setUpdatingTodoId(todo.id);
      setError(null);
      await api.updateTodo(todo.id, !todo.isCompleted);
      await loadTodos(false);
    } catch (err) {
      setError("Failed to update todo. Please try again.");
      console.error(err);
    } finally {
      setUpdatingTodoId(null);
    }
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Todo List</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <form onSubmit={handleCreateTodo} className="flex gap-2">
              <Input
                value={newTodoContent}
                onChange={(e) => setNewTodoContent(e.target.value)}
                placeholder="Add a new todo..."
                disabled={isLoading || isCreating}
              />
              <Button type="submit" disabled={isLoading || isCreating || !newTodoContent.trim()}>
                {isCreating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                Add
              </Button>
            </form>

            <div className="space-y-2">
              {isLoading && todos.length === 0 ? (
                <p className="text-center text-muted-foreground">Loading todos...</p>
              ) : todos.length === 0 ? (
                <p className="text-center text-muted-foreground">
                  No todos yet. Add one to get started!
                </p>
              ) : (
                todos.map((todo) => (
                  <div
                    key={todo.id}
                    className="flex items-center gap-3 rounded-md border border-border bg-card p-3 transition-colors hover:bg-muted/50"
                  >
                    {updatingTodoId === todo.id ? (
                      <div className="flex h-4 w-4 items-center justify-center">
                        <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                      </div>
                    ) : (
                      <Checkbox
                        checked={todo.isCompleted}
                        onChange={() => handleToggleTodo(todo)}
                        disabled={isLoading || updatingTodoId !== null}
                      />
                    )}
                    <span
                      className={`flex-1 ${
                        todo.isCompleted
                          ? "text-muted-foreground line-through"
                          : "text-foreground"
                      }`}
                    >
                      {todo.content}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="pt-4 text-sm text-muted-foreground">
              {todos.length > 0 && (
                <p>
                  {todos.filter((t) => !t.isCompleted).length} of {todos.length} tasks
                  remaining
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
