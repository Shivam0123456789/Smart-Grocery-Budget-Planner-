import { Plus, Minus, ShoppingCart, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { GroceryItem } from '@/types';
import React, { useState } from 'react';
import { motion } from 'motion/react';

interface GroceryCardProps {
  item: GroceryItem;
  onAddToCart: (item: GroceryItem, quantity: number) => void;
  isOverBudget?: boolean;
}

export const GroceryCard: React.FC<GroceryCardProps> = ({ item, onAddToCart, isOverBudget }) => {
  const [quantity, setQuantity] = useState(1);

  const increment = () => setQuantity((prev) => prev + 1);
  const decrement = () => setQuantity((prev) => (prev > 1 ? prev - 1 : 1));

  const discountedPrice = item.discount 
    ? item.price * (1 - item.discount / 100) 
    : item.price;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="overflow-hidden h-full flex flex-col group border-muted/50 hover:border-primary/50 transition-colors">
        <div className="relative aspect-square overflow-hidden bg-muted">
          <img
            src={item.image}
            alt={item.name}
            className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
            referrerPolicy="no-referrer"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = `https://picsum.photos/seed/${item.name}/400/300`;
            }}
          />
          {item.discount && (
            <Badge className="absolute top-2 left-2 bg-orange-500 hover:bg-orange-600">
              <Tag className="h-3 w-3 mr-1" />
              {item.discount}% OFF
            </Badge>
          )}
          {isOverBudget && (
            <div className="absolute inset-0 bg-destructive/10 backdrop-blur-[1px] flex items-center justify-center">
              <Badge variant="destructive" className="shadow-lg">Budget Warning</Badge>
            </div>
          )}
        </div>
        
        <CardHeader className="p-4 pb-2">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-semibold text-lg leading-tight">{item.name}</h3>
              <p className="text-sm text-muted-foreground">Per {item.unit}</p>
            </div>
            <div className="text-right">
              <p className="font-bold text-lg">₹{discountedPrice.toFixed(0)}</p>
              {item.discount && (
                <p className="text-xs text-muted-foreground line-through">₹{item.price}</p>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-4 pt-0 flex-grow">
          <div className="flex items-center justify-center gap-4 mt-2">
            <Button 
              variant="outline" 
              size="icon" 
              className="h-8 w-8 rounded-full" 
              onClick={decrement}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="font-medium w-4 text-center">{quantity}</span>
            <Button 
              variant="outline" 
              size="icon" 
              className="h-8 w-8 rounded-full" 
              onClick={increment}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>

        <CardFooter className="p-4 pt-0">
          <Button 
            className="w-full gap-2" 
            onClick={() => onAddToCart(item, quantity)}
            disabled={isOverBudget}
          >
            <ShoppingCart className="h-4 w-4" />
            Add to Cart
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
