import { Trash2, Plus, Minus, Printer, Download, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { CartItem } from '@/types';
import { jsPDF } from 'jspdf';
import { toast } from 'sonner';

interface CartSheetProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onCheckout: () => void;
  totalBudget: number;
}

export function CartSheet({ isOpen, onClose, items, onUpdateQuantity, onRemoveItem, onCheckout, totalBudget }: CartSheetProps) {
  const total = items.reduce((sum, item) => {
    const price = item.discount ? item.price * (1 - item.discount / 100) : item.price;
    return sum + price * item.quantity;
  }, 0);

  const isOverBudget = total > totalBudget;

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('Smart Grocery Shopping List', 20, 20);
    doc.setFontSize(12);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 30);
    doc.text(`Total Budget: ₹${totalBudget}`, 20, 40);
    doc.text(`Total Amount: ₹${total.toFixed(2)}`, 20, 50);
    
    let y = 70;
    doc.text('Items:', 20, 60);
    items.forEach((item, index) => {
      const price = item.discount ? item.price * (1 - item.discount / 100) : item.price;
      doc.text(`${index + 1}. ${item.name} x ${item.quantity} ${item.unit} - ₹${(price * item.quantity).toFixed(2)}`, 25, y);
      y += 10;
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
    });

    doc.save('shopping-list.pdf');
    toast.success('Shopping list exported as PDF');
  };

  const printList = () => {
    window.print();
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md flex flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            Your Shopping Cart
          </SheetTitle>
          <SheetDescription>
            Manage your items and stay within your ₹{totalBudget} budget.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-grow overflow-hidden mt-6">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-2">
              <ShoppingBag className="h-12 w-12 opacity-20" />
              <p>Your cart is empty</p>
            </div>
          ) : (
            <ScrollArea className="h-full pr-4">
              <div className="space-y-4">
                {items.map((item) => {
                  const price = item.discount ? item.price * (1 - item.discount / 100) : item.price;
                  return (
                    <div key={item.id} className="flex gap-4">
                      <div className="h-16 w-16 rounded-md overflow-hidden border flex-shrink-0 bg-muted">
                        <img 
                          src={item.image} 
                          alt={item.name} 
                          className="h-full w-full object-cover" 
                          referrerPolicy="no-referrer" 
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = `https://picsum.photos/seed/${item.name}/400/300`;
                          }}
                        />
                      </div>
                      <div className="flex-grow">
                        <div className="flex justify-between items-start">
                          <h4 className="font-medium text-sm">{item.name}</h4>
                          <p className="font-semibold text-sm">₹{(price * item.quantity).toFixed(0)}</p>
                        </div>
                        <p className="text-xs text-muted-foreground mb-2">₹{price.toFixed(0)} / {item.unit}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Button 
                              variant="outline" 
                              size="icon" 
                              className="h-7 w-7" 
                              onClick={() => onUpdateQuantity(item.id, -1)}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="text-sm w-4 text-center">{item.quantity}</span>
                            <Button 
                              variant="outline" 
                              size="icon" 
                              className="h-7 w-7" 
                              onClick={() => onUpdateQuantity(item.id, 1)}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={() => onRemoveItem(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          )}
        </div>

        {items.length > 0 && (
          <div className="mt-auto space-y-4 pt-4">
            <Separator />
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>₹{total.toFixed(0)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Budget Limit</span>
                <span>₹{totalBudget}</span>
              </div>
              <div className="flex justify-between font-bold text-lg pt-2">
                <span>Total</span>
                <span className={isOverBudget ? "text-destructive" : "text-primary"}>
                  ₹{total.toFixed(0)}
                </span>
              </div>
              {isOverBudget && (
                <p className="text-xs text-destructive font-medium">
                  Warning: You are ₹{(total - totalBudget).toFixed(0)} over budget!
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" className="gap-2" onClick={exportPDF}>
                <Download className="h-4 w-4" />
                PDF
              </Button>
              <Button variant="outline" className="gap-2" onClick={printList}>
                <Printer className="h-4 w-4" />
                Print
              </Button>
            </div>
            
            <Button className="w-full" size="lg" onClick={onCheckout} disabled={items.length === 0}>
              Checkout & Save List
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
