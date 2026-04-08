import React, { useState } from 'react';
import { GroceryItem } from '../types';
import { CATEGORIES } from '../constants';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Plus, 
  Trash2, 
  Image as ImageIcon, 
  Upload, 
  AlertCircle,
  Package,
  Search
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface InventoryManagerProps {
  items: GroceryItem[];
  onAddItem: (item: Omit<GroceryItem, 'id'>) => Promise<void>;
  onDeleteItem: (id: string) => Promise<void>;
}

export function InventoryManager({ items, onAddItem, onDeleteItem }: InventoryManagerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newItem, setNewItem] = useState<Omit<GroceryItem, 'id'>>({
    name: '',
    price: 0,
    category: 'fruits',
    image: '',
    unit: 'kg',
    discount: 0
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 800000) { // ~800KB limit for Base64 in Firestore
        toast.error('Image is too large. Please choose an image under 800KB.');
        return;
      }

      setIsUploading(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImagePreview(base64String);
        setNewItem(prev => ({ ...prev, image: base64String }));
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name || newItem.price <= 0 || !newItem.image) {
      toast.error('Please fill in all required fields and provide an image.');
      return;
    }

    try {
      await onAddItem(newItem);
      setNewItem({
        name: '',
        price: 0,
        category: 'fruits',
        image: '',
        unit: 'kg',
        discount: 0
      });
      setImagePreview(null);
      setIsAdding(false);
      toast.success('Item added to inventory!');
    } catch (error) {
      toast.error('Failed to add item.');
    }
  };

  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Inventory Management</h2>
          <p className="text-muted-foreground">Add or remove items from your grocery catalog.</p>
        </div>
        <Button onClick={() => setIsAdding(!isAdding)} className="gap-2">
          <Plus className="h-4 w-4" />
          {isAdding ? 'Cancel' : 'Add New Item'}
        </Button>
      </div>

      {isAdding && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle>Add Custom Item</CardTitle>
            <CardDescription>Create a new item that will be available in your dashboard.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Item Name*</Label>
                  <Input 
                    id="name" 
                    placeholder="e.g. Organic Milk" 
                    value={newItem.name}
                    onChange={e => setNewItem(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="price">Price (₹)*</Label>
                    <Input 
                      id="price" 
                      type="number" 
                      placeholder="0" 
                      value={newItem.price || ''}
                      onChange={e => setNewItem(prev => ({ ...prev, price: parseFloat(e.target.value) }))}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="unit">Unit*</Label>
                    <Input 
                      id="unit" 
                      placeholder="e.g. kg, liter, pack" 
                      value={newItem.unit}
                      onChange={e => setNewItem(prev => ({ ...prev, unit: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="category">Category*</Label>
                    <Select 
                      value={newItem.category} 
                      onValueChange={val => setNewItem(prev => ({ ...prev, category: val }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map(cat => (
                          <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="discount">Discount (%)</Label>
                    <Input 
                      id="discount" 
                      type="number" 
                      placeholder="0" 
                      value={newItem.discount || ''}
                      onChange={e => setNewItem(prev => ({ ...prev, discount: parseFloat(e.target.value) }))}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <Label>Item Image (from Gallery)*</Label>
                <div 
                  className={cn(
                    "border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-6 transition-colors",
                    imagePreview ? "border-primary/50 bg-primary/5" : "border-muted-foreground/20 hover:border-primary/30"
                  )}
                >
                  {imagePreview ? (
                    <div className="relative w-full aspect-video rounded-lg overflow-hidden group">
                      <img 
                        src={imagePreview} 
                        alt="Preview" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Button 
                          type="button" 
                          variant="destructive" 
                          size="sm" 
                          onClick={() => {
                            setImagePreview(null);
                            setNewItem(prev => ({ ...prev, image: '' }));
                          }}
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center space-y-2">
                      <div className="bg-muted p-3 rounded-full w-fit mx-auto">
                        <Upload className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Click to upload image</p>
                        <p className="text-xs text-muted-foreground">PNG, JPG up to 800KB</p>
                      </div>
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="absolute inset-0 opacity-0 cursor-pointer" 
                        onChange={handleImageChange}
                        disabled={isUploading}
                      />
                    </div>
                  )}
                </div>
                <div className="flex items-start gap-2 p-3 rounded-lg bg-orange-500/10 text-orange-600 text-xs">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <p>Images are stored locally in your database. Please keep them small for best performance.</p>
                </div>
                <Button type="submit" className="w-full" disabled={isUploading}>
                  {isUploading ? 'Processing...' : 'Save Item to Inventory'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search inventory..." 
            className="pl-9" 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredItems.map((item) => {
            const isCustom = !item.id.startsWith('f') && !item.id.startsWith('v') && !item.id.startsWith('p') && !item.id.startsWith('cd') && !item.id.startsWith('s') && !item.id.startsWith('sw');
            
            return (
              <Card key={item.id} className="overflow-hidden group">
                <div className="relative aspect-square">
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  {isCustom && (
                    <Button 
                      variant="destructive" 
                      size="icon" 
                      className="absolute top-2 right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => onDeleteItem(item.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                  <div className="absolute bottom-2 left-2">
                    <span className="bg-black/60 text-white text-[10px] px-2 py-0.5 rounded-full backdrop-blur-sm uppercase tracking-wider font-bold">
                      {item.category}
                    </span>
                  </div>
                </div>
                <CardContent className="p-3">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-bold text-sm truncate">{item.name}</h3>
                    <p className="text-sm font-bold text-primary">₹{item.price}</p>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Per {item.unit}</span>
                    {isCustom ? (
                      <span className="flex items-center gap-1 text-primary">
                        <Package className="h-3 w-3" />
                        Custom
                      </span>
                    ) : (
                      <span>Default</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-20 bg-background rounded-xl border border-dashed">
            <p className="text-muted-foreground">No items found in inventory.</p>
          </div>
        )}
      </div>
    </div>
  );
}
