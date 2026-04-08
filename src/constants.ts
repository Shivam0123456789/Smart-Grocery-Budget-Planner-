import { GroceryItem } from './types';

export const GROCERY_ITEMS: GroceryItem[] = [
  // Fruits
  { id: 'f1', name: 'Apples', price: 120, category: 'fruits', image: 'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?q=80&w=400&h=300&auto=format&fit=crop', unit: 'kg' },
  { id: 'f3', name: 'Oranges', price: 80, category: 'fruits', image: 'https://images.unsplash.com/photo-1557800636-894a64c1696f?q=80&w=400&h=300&auto=format&fit=crop', unit: 'kg' },
  { id: 'f4', name: 'Mangoes', price: 200, category: 'fruits', image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?q=80&w=400&h=300&auto=format&fit=crop', unit: 'kg', discount: 10 },

  // Vegetables
  { id: 'v1', name: 'Tomatoes', price: 40, category: 'vegetables', image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?q=80&w=400&h=300&auto=format&fit=crop', unit: 'kg' },
  { id: 'v2', name: 'Potatoes', price: 30, category: 'vegetables', image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?q=80&w=400&h=300&auto=format&fit=crop', unit: 'kg' },
  { id: 'v3', name: 'Spinach', price: 20, category: 'vegetables', image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?q=80&w=400&h=300&auto=format&fit=crop', unit: 'bunch' },
  { id: 'v4', name: 'Carrots', price: 50, category: 'vegetables', image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?q=80&w=400&h=300&auto=format&fit=crop', unit: 'kg' },

  // Pulses
  { id: 'p1', name: 'Red Lentils', price: 110, category: 'pulses', image: 'https://images.unsplash.com/photo-1515942400420-2b98fed1f515?q=80&w=400&h=300&auto=format&fit=crop', unit: 'kg' },

  // Cold Drinks
  { id: 'cd1', name: 'Cola', price: 45, category: 'cold-drinks', image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?q=80&w=400&h=300&auto=format&fit=crop', unit: '500ml' },
  { id: 'cd2', name: 'Orange Soda', price: 40, category: 'cold-drinks', image: 'https://images.unsplash.com/photo-1624517452488-04869289c4ca?q=80&w=400&h=300&auto=format&fit=crop', unit: '500ml' },
  { id: 'cd3', name: 'Lemonade', price: 35, category: 'cold-drinks', image: 'https://images.unsplash.com/photo-1534353473418-4cfa6c56fd38?q=80&w=400&h=300&auto=format&fit=crop', unit: '500ml' },

  // Snacks

  // Sweets
  { id: 'sw1', name: 'Chocolate Bar', price: 80, category: 'sweets', image: 'https://images.unsplash.com/photo-1511381939415-e44015466834?q=80&w=400&h=300&auto=format&fit=crop', unit: 'bar' },
  { id: 'sw3', name: 'Cookies', price: 60, category: 'sweets', image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?q=80&w=400&h=300&auto=format&fit=crop', unit: 'pack' },
];

export const CATEGORIES = [
  { id: 'fruits', name: 'Fruits', icon: 'Apple' },
  { id: 'vegetables', name: 'Vegetables', icon: 'Leaf' },
  { id: 'pulses', name: 'Pulses', icon: 'Wheat' },
  { id: 'cold-drinks', name: 'Cold Drinks', icon: 'CupSoda' },
  { id: 'snacks', name: 'Snacks', icon: 'Cookie' },
  { id: 'sweets', name: 'Sweets', icon: 'Candy' },
];
