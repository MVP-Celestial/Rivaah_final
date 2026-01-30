"use client";

import React from "react"

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2, ListTodo, CheckCircle2, Circle, Loader2 } from "lucide-react";
import { tasksApi, Task } from "@/lib/api";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";

export default function TodoList() {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch tasks on component mount
  useEffect(() => {
    if (isAuthenticated) {
      fetchTasks();
    }
  }, [isAuthenticated]);

  const fetchTasks = async () => {
    setIsLoading(true);
    const response = await tasksApi.getTasks();
    if (response.data) {
      setTasks(response.data.tasks);
    } else if (response.error) {
      toast({
        title: "Error",
        description: "Failed to load tasks",
        variant: "destructive",
      });
    }
    setIsLoading(false);
  };

  const addTask = async () => {
    if (input.trim() === "") return;

    setIsSubmitting(true);
    const response = await tasksApi.createTask({ text: input, completed: false });
    
    if (response.data) {
      setTasks([response.data.task, ...tasks]);
      setInput("");
      toast({
        title: "Success",
        description: "Task added successfully",
      });
    } else if (response.error) {
      toast({
        title: "Error",
        description: response.error,
        variant: "destructive",
      });
    }
    setIsSubmitting(false);
  };

  const toggleTask = async (task: Task) => {
    // Optimistic update
    setTasks(tasks.map((t) => (t.id === task.id ? { ...t, completed: !t.completed } : t)));

    const response = await tasksApi.updateTask(task.id, { completed: !task.completed });
    
    if (response.error) {
      // Revert on error
      setTasks(tasks.map((t) => (t.id === task.id ? { ...t, completed: task.completed } : t)));
      toast({
        title: "Error",
        description: "Failed to update task",
        variant: "destructive",
      });
    }
  };

  const deleteTask = async (id: string) => {
    // Optimistic delete
    const originalTasks = [...tasks];
    setTasks(tasks.filter((task) => task.id !== id));

    const response = await tasksApi.deleteTask(id);
    
    if (response.error) {
      // Revert on error
      setTasks(originalTasks);
      toast({
        title: "Error",
        description: "Failed to delete task",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Task deleted successfully",
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !isSubmitting) {
      addTask();
    }
  };

  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;

  if (!isAuthenticated) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Please log in to manage your tasks.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground">
          Wedding To-Do List
        </h1>
        <p className="text-muted-foreground text-lg">
          Keep track of all your wedding tasks in one place
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-full">
                <ListTodo className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Tasks</p>
                <p className="text-2xl font-bold text-foreground">{totalCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-500/10 rounded-full">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-emerald-600">{completedCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-500/10 rounded-full">
                <Circle className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Remaining</p>
                <p className="text-2xl font-bold text-amber-600">{totalCount - completedCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add Task */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="font-serif text-xl text-foreground">Add New Task</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Input
              type="text"
              placeholder="Enter a new task..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isSubmitting}
              className="flex-1 bg-background border-border focus:ring-primary"
            />
            <Button 
              onClick={addTask} 
              disabled={isSubmitting}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              Add Task
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Task List */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="font-serif text-xl text-foreground">Your Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <Loader2 className="w-8 h-8 mx-auto animate-spin text-primary" />
              <p className="text-muted-foreground mt-3">Loading tasks...</p>
            </div>
          ) : tasks.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <ListTodo className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No tasks yet. Add your first wedding task above!</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {tasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center gap-4 p-4 rounded-lg border border-border bg-background hover:bg-muted/50 transition-colors group"
                >
                  <Checkbox
                    checked={task.completed}
                    onCheckedChange={() => toggleTask(task)}
                    className="border-primary data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                  />
                  <span
                    className={`flex-1 text-foreground cursor-pointer transition-all ${
                      task.completed ? "line-through text-muted-foreground" : ""
                    }`}
                    onClick={() => toggleTask(task)}
                  >
                    {task.text}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteTask(task.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span className="sr-only">Delete task</span>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Progress */}
      {totalCount > 0 && (
        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium text-foreground">
                  {Math.round((completedCount / totalCount) * 100)}%
                </span>
              </div>
              <div className="h-3 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: `${(completedCount / totalCount) * 100}%` }}
                />
              </div>
              <p className="text-sm text-muted-foreground text-center">
                {completedCount} of {totalCount} tasks completed
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
