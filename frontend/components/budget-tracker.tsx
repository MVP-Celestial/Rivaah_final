"use client";

import React from "react"

import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pencil, Trash2, Plus, Wallet, TrendingUp, PiggyBank, Loader2 } from "lucide-react";
import { budgetsApi, BudgetItem } from "@/lib/api";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";

export default function BudgetTracker() {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  
  const [budget, setBudget] = useState<number>(1000000);
  const [budgetInput, setBudgetInput] = useState<string>("1000000");
  const [items, setItems] = useState<BudgetItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ category: "", estimated: "", actual: "" });

  // Fetch data on component mount
  useEffect(() => {
    if (isAuthenticated) {
      fetchBudgetData();
    }
  }, [isAuthenticated]);

  const fetchBudgetData = async () => {
    setIsLoading(true);
    
    // Fetch budget settings
    const settingsResponse = await budgetsApi.getBudgetSettings();
    if (settingsResponse.data) {
      setBudget(settingsResponse.data.total_budget);
      setBudgetInput(String(settingsResponse.data.total_budget));
    }

    // Fetch budget items
    const itemsResponse = await budgetsApi.getBudgetItems();
    if (itemsResponse.data) {
      setItems(itemsResponse.data.items);
    } else if (itemsResponse.error) {
      toast({
        title: "Error",
        description: "Failed to load budget items",
        variant: "destructive",
      });
    }
    
    setIsLoading(false);
  };

  const totalEstimated = useMemo(() => items.reduce((s, i) => s + i.estimated, 0), [items]);
  const totalActual = useMemo(() => items.reduce((s, i) => s + i.actual, 0), [items]);
  const remaining = budget - totalActual;

  const handleBudgetChange = async (value: string) => {
    setBudgetInput(value);
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue >= 0) {
      setBudget(numValue);
      
      // Save to backend (debounced effect would be better in production)
      await budgetsApi.updateBudgetSettings(numValue);
    }
  };

  const statusFor = (item: BudgetItem) => {
    if (item.actual > item.estimated) return "over";
    if (item.actual < item.estimated) return "under";
    return "on";
  };

  const openAdd = () => {
    setEditingId(null);
    setForm({ category: "", estimated: "", actual: "" });
    setShowForm(true);
  };

  const openEdit = (item: BudgetItem) => {
    setEditingId(item.id);
    setForm({ 
      category: item.category, 
      estimated: String(item.estimated), 
      actual: String(item.actual) 
    });
    setShowForm(true);
  };

  const saveItem = async () => {
    if (!form.category || !form.estimated || !form.actual) {
      toast({
        title: "Error",
        description: "All fields are required",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    if (editingId) {
      // Update existing item
      const response = await budgetsApi.updateBudgetItem(editingId, {
        category: form.category,
        estimated: +form.estimated,
        actual: +form.actual,
      });

      if (response.data) {
        setItems(items.map(i => i.id === editingId ? response.data!.item : i));
        toast({
          title: "Success",
          description: "Budget item updated successfully",
        });
      } else if (response.error) {
        toast({
          title: "Error",
          description: response.error,
          variant: "destructive",
        });
      }
    } else {
      // Create new item
      const response = await budgetsApi.createBudgetItem({
        category: form.category,
        estimated: +form.estimated,
        actual: +form.actual,
      });

      if (response.data) {
        setItems([response.data.item, ...items]);
        toast({
          title: "Success",
          description: "Budget item added successfully",
        });
      } else if (response.error) {
        toast({
          title: "Error",
          description: response.error,
          variant: "destructive",
        });
      }
    }

    setShowForm(false);
    setIsSubmitting(false);
  };

  const deleteItem = async (id: string) => {
    // Optimistic delete
    const originalItems = [...items];
    setItems(items.filter(i => i.id !== id));

    const response = await budgetsApi.deleteBudgetItem(id);

    if (response.error) {
      // Revert on error
      setItems(originalItems);
      toast({
        title: "Error",
        description: "Failed to delete budget item",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Budget item deleted successfully",
      });
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Please log in to manage your budget.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-8">Budget Tracker</h1>

      <div className="mb-8 p-6 rounded-xl bg-card border border-border shadow-sm">
        <label className="block text-sm font-medium text-foreground mb-2">Set Your Total Budget</label>
        <div className="flex items-center gap-3">
          <span className="text-muted-foreground text-lg">₹</span>
          <Input
            type="number"
            placeholder="Enter your total budget"
            value={budgetInput}
            onChange={(e) => handleBudgetChange(e.target.value)}
            className="max-w-xs text-lg font-medium"
          />
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          All calculations will be based on this budget amount
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <SummaryCard 
          title="Total Budget" 
          value={budget} 
          icon={<Wallet className="w-5 h-5" />}
          variant="default"
        />
        <SummaryCard 
          title="Spent" 
          value={totalActual} 
          icon={<TrendingUp className="w-5 h-5" />}
          variant="spent"
        />
        <SummaryCard 
          title="Remaining" 
          value={remaining} 
          icon={<PiggyBank className="w-5 h-5" />}
          variant="remaining"
        />
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <Loader2 className="w-8 h-8 mx-auto animate-spin text-primary" />
          <p className="text-muted-foreground mt-3">Loading budget...</p>
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-6 py-4 text-left font-semibold text-foreground">Category</th>
                    <th className="px-6 py-4 text-left font-semibold text-foreground">Estimated</th>
                    <th className="px-6 py-4 text-left font-semibold text-foreground">Actual</th>
                    <th className="px-6 py-4 text-left font-semibold text-foreground">Status</th>
                    <th className="px-6 py-4 text-right font-semibold text-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                        No budget items yet. Add your first item below!
                      </td>
                    </tr>
                  ) : (
                    items.map(item => {
                      const status = statusFor(item);
                      return (
                        <tr key={item.id} className="border-t border-border hover:bg-muted/30 transition-colors">
                          <td className="px-6 py-4 text-foreground font-medium">{item.category}</td>
                          <td className="px-6 py-4 text-muted-foreground">₹{item.estimated.toLocaleString("en-IN")}</td>
                          <td className="px-6 py-4 text-muted-foreground">₹{item.actual.toLocaleString("en-IN")}</td>
                          <td className="px-6 py-4">
                            <StatusBadge status={status} />
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex gap-2 justify-end">
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => openEdit(item)}
                                className="h-8 w-8 text-muted-foreground hover:text-primary"
                              >
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => deleteItem(item.id)}
                                className="h-8 w-8 text-muted-foreground hover:text-red-600"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-10 flex justify-center">
            <Button 
              onClick={openAdd} 
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 rounded-full"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Budget Item
            </Button>
          </div>
        </>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-foreground/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card p-6 rounded-xl w-full max-w-md border border-border shadow-xl">
            <h2 className="font-serif text-xl font-semibold text-foreground mb-6">
              {editingId ? "Edit" : "Add"} Budget Item
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Category</label>
                <Input 
                  placeholder="e.g., Photography" 
                  value={form.category} 
                  onChange={e => setForm({ ...form, category: e.target.value })} 
                  disabled={isSubmitting}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Estimated Amount (₹)</label>
                <Input 
                  placeholder="e.g., 100000" 
                  type="number" 
                  value={form.estimated} 
                  onChange={e => setForm({ ...form, estimated: e.target.value })} 
                  disabled={isSubmitting}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Actual Amount (₹)</label>
                <Input 
                  placeholder="e.g., 95000" 
                  type="number" 
                  value={form.actual} 
                  onChange={e => setForm({ ...form, actual: e.target.value })} 
                  disabled={isSubmitting}
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <Button 
                variant="outline" 
                onClick={() => setShowForm(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button 
                onClick={saveItem} 
                disabled={isSubmitting}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ 
  title, 
  value, 
  icon,
  variant 
}: { 
  title: string; 
  value: number; 
  icon: React.ReactNode;
  variant: "default" | "spent" | "remaining";
}) {
  const variantStyles = {
    default: "text-foreground",
    spent: "text-amber-700",
    remaining: "text-emerald-700",
  };

  return (
    <div className="rounded-xl p-6 bg-card border border-border shadow-sm">
      <div className="flex items-center gap-2 text-muted-foreground mb-2">
        {icon}
        <p className="text-sm">{title}</p>
      </div>
      <p className={`text-2xl font-bold ${variantStyles[variant]}`}>
        ₹{value.toLocaleString("en-IN")}
      </p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "over") {
    return (
      <span className="inline-flex px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
        Over Budget
      </span>
    );
  }
  if (status === "under") {
    return (
      <span className="inline-flex px-3 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
        Under Budget
      </span>
    );
  }
  return (
    <span className="inline-flex px-3 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
      On Track
    </span>
  );
}
