import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Wallet, TrendingUp, AlertCircle, Edit2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface BudgetTrackerProps {
  totalBudget: number;
  spentAmount: number;
  remainingAmount: number;
  onUpdateBudget: (newBudget: number) => void;
}

export function BudgetTracker({ totalBudget, spentAmount, remainingAmount, onUpdateBudget }: BudgetTrackerProps) {
  const [newBudget, setNewBudget] = useState(totalBudget.toString());
  const [isOpen, setIsOpen] = useState(false);

  // Sync state with prop
  useEffect(() => {
    setNewBudget(totalBudget.toString());
  }, [totalBudget]);

  const percentage = Math.min((spentAmount / totalBudget) * 100, 100);
  const isOverBudget = spentAmount > totalBudget;

  const handleSave = () => {
    const budget = parseFloat(newBudget);
    if (!isNaN(budget) && budget > 0) {
      onUpdateBudget(budget);
      setIsOpen(false);
    }
  };

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card className="border-l-4 border-l-primary relative">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
          <Wallet className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="text-2xl font-bold">₹{totalBudget.toLocaleString()}</div>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger render={
                <Button variant="outline" size="sm" className="h-7 text-xs gap-1.5">
                  <Edit2 className="h-3 w-3" />
                  Set Budget
                </Button>
              } />
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Update Monthly Budget</DialogTitle>
                  <DialogDescription>
                    Set your preferred monthly spending limit for groceries.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="budget">Monthly Budget (₹)</Label>
                    <Input
                      id="budget"
                      type="number"
                      value={newBudget}
                      onChange={(e) => setNewBudget(e.target.value)}
                      placeholder="Enter amount"
                      autoFocus
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                  <Button onClick={handleSave}>Save Changes</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          <p className="text-xs text-muted-foreground">Monthly allocation</p>
        </CardContent>
      </Card>

      <Card className={cn("border-l-4", isOverBudget ? "border-l-destructive" : "border-l-orange-500")}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Spent Amount</CardTitle>
          <TrendingUp className={cn("h-4 w-4", isOverBudget ? "text-destructive" : "text-muted-foreground")} />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">₹{spentAmount.toLocaleString()}</div>
          <Progress 
            value={percentage} 
            className="h-2 mt-2" 
            indicatorClassName={isOverBudget ? "bg-destructive" : "bg-orange-500"}
          />
        </CardContent>
      </Card>

      <Card className={cn("border-l-4", remainingAmount < 0 ? "border-l-destructive" : "border-l-green-500")}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Remaining</CardTitle>
          {remainingAmount < 0 ? (
            <AlertCircle className="h-4 w-4 text-destructive" />
          ) : (
            <Wallet className="h-4 w-4 text-muted-foreground" />
          )}
        </CardHeader>
        <CardContent>
          <div className={cn("text-2xl font-bold", remainingAmount < 0 && "text-destructive")}>
            ₹{remainingAmount.toLocaleString()}
          </div>
          <div className="flex items-center gap-1.5 mt-1">
            <p className={cn("text-xs font-medium", remainingAmount < 0 ? "text-destructive" : "text-muted-foreground")}>
              {remainingAmount < 0 ? (
                <span className="flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  Over budget by ₹{Math.abs(remainingAmount).toLocaleString()}
                </span>
              ) : (
                "Available to spend"
              )}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
