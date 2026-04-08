export interface GroceryItem {
  id: string;
  name: string;
  price: number;
  category: 'pulses' | 'vegetables' | 'fruits' | 'cold-drinks' | 'snacks' | 'sweets';
  image: string;
  unit: string;
  discount?: number;
}

export interface CartItem extends GroceryItem {
  quantity: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  monthlyBudget: number;
}

export interface ShoppingList {
  id: string;
  name: string;
  items: CartItem[];
  totalAmount: number;
  createdAt: string;
}

export interface SpendingRecord {
  id: string;
  amount: number;
  category: string;
  timestamp: string;
}
