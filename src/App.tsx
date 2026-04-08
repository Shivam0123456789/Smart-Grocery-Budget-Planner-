import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Login } from './components/Login';
import { BudgetTracker } from './components/BudgetTracker';
import { GroceryCard } from './components/GroceryCard';
import { CartSheet } from './components/CartSheet';
import { Analytics } from './components/Analytics';
import { History } from './components/History';
import { InventoryManager } from './components/InventoryManager';
import { CATEGORIES, GROCERY_ITEMS } from './constants';
import { GroceryItem, CartItem, ShoppingList, UserProfile } from './types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Search, Filter, SlidersHorizontal, Tag, TrendingUp, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './lib/firebase';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, onSnapshot, query, orderBy, addDoc, deleteDoc } from 'firebase/firestore';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [history, setHistory] = useState<ShoppingList[]>([]);
  const [customItems, setCustomItems] = useState<GroceryItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Auth State Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        // Fetch or create user profile
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        try {
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            setUserProfile(userDoc.data() as UserProfile);
          } else {
            const newProfile: UserProfile = {
              uid: firebaseUser.uid,
              email: firebaseUser.email || '',
              monthlyBudget: 1000,
            };
            await setDoc(userDocRef, newProfile);
            setUserProfile(newProfile);
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `users/${firebaseUser.uid}`);
        }
      } else {
        setUserProfile(null);
        setHistory([]);
        setCustomItems([]);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Real-time Listeners (History & Custom Items)
  useEffect(() => {
    if (!user) return;

    // History Listener
    const historyRef = collection(db, 'users', user.uid, 'lists');
    const qHistory = query(historyRef, orderBy('createdAt', 'desc'));
    const unsubHistory = onSnapshot(qHistory, (snapshot) => {
      const lists = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ShoppingList));
      setHistory(lists);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/lists`);
    });

    // Custom Items Listener
    const inventoryRef = collection(db, 'users', user.uid, 'inventory');
    const unsubInventory = onSnapshot(inventoryRef, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as GroceryItem));
      setCustomItems(items);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/inventory`);
    });

    return () => {
      unsubHistory();
      unsubInventory();
    };
  }, [user]);

  const allGroceryItems = [...GROCERY_ITEMS, ...customItems];

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      toast.success('Signed in successfully!');
    } catch (error) {
      toast.error('Failed to sign in');
      console.error(error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.info('Logged out successfully');
    } catch (error) {
      toast.error('Failed to log out');
    }
  };

  const handleAddItem = async (item: Omit<GroceryItem, 'id'>) => {
    if (!user) return;
    try {
      const inventoryRef = collection(db, 'users', user.uid, 'inventory');
      await addDoc(inventoryRef, item);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}/inventory`);
      throw error;
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!user) return;
    try {
      const itemRef = doc(db, 'users', user.uid, 'inventory', id);
      await deleteDoc(itemRef);
      toast.success('Item removed from inventory');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/inventory/${id}`);
    }
  };

  const addToCart = (item: GroceryItem, quantity: number) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i);
      }
      return [...prev, { ...item, quantity }];
    });
    toast.success(`Added ${quantity} ${item.name} to cart`);
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart((prev) => prev.map((item) => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
    toast.info('Item removed from cart');
  };

  const handleCheckout = async () => {
    if (!user) return;

    const total = cart.reduce((sum, item) => {
      const price = item.discount ? item.price * (1 - item.discount / 100) : item.price;
      return sum + price * item.quantity;
    }, 0);

    const newList = {
      id: Math.random().toString(36).substr(2, 9),
      name: `List ${history.length + 1}`,
      items: cart.map(item => ({ ...item })), // Deep copy
      totalAmount: total,
      createdAt: new Date().toISOString(),
    };

    try {
      const historyRef = collection(db, 'users', user.uid, 'lists');
      await addDoc(historyRef, newList);
      
      setCart([]);
      setIsCartOpen(false);
      toast.success('Shopping list saved successfully!');
      setActiveTab('history');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}/lists`);
    }
  };

  const handleUpdateBudget = async (newBudget: number) => {
    if (!user) return;
    try {
      const userDocRef = doc(db, 'users', user.uid);
      await setDoc(userDocRef, { monthlyBudget: newBudget }, { merge: true });
      setUserProfile((prev) => prev ? { ...prev, monthlyBudget: newBudget } : null);
      toast.success('Budget updated successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const filteredItems = allGroceryItems.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const cartTotal = cart.reduce((sum, item) => {
    const price = item.discount ? item.price * (1 - item.discount / 100) : item.price;
    return sum + price * item.quantity;
  }, 0);

  const spentThisMonth = history
    .filter(list => new Date(list.createdAt).getMonth() === new Date().getMonth())
    .reduce((sum, list) => sum + list.totalAmount, 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !userProfile) {
    return (
      <>
        <Login onLogin={handleLogin} />
        <Toaster position="top-center" />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20 flex flex-col">
      <Navbar 
        user={user} 
        onLogout={handleLogout} 
        onOpenCart={() => setIsCartOpen(true)} 
        cartCount={cart.length}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <main className="flex-grow container mx-auto px-4 py-8 max-w-7xl">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold tracking-tight">Grocery Dashboard</h1>
                <p className="text-muted-foreground">Manage your budget and discover fresh groceries.</p>
              </div>

              <BudgetTracker 
                totalBudget={userProfile.monthlyBudget} 
                spentAmount={spentThisMonth + cartTotal} 
                remainingAmount={userProfile.monthlyBudget - (spentThisMonth + cartTotal)} 
                onUpdateBudget={handleUpdateBudget}
              />

              <div className="grid gap-6 md:grid-cols-2">
                <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white border-none">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Tag className="h-5 w-5" />
                      Today's Best Deals
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {allGroceryItems.filter(item => item.discount).map(item => (
                        <div key={item.id} className="flex items-center justify-between bg-white/10 p-3 rounded-lg backdrop-blur-sm">
                          <div className="flex items-center gap-3">
                            <img src={item.image} alt={item.name} className="h-10 w-10 rounded object-cover" referrerPolicy="no-referrer" />
                            <div>
                              <p className="font-medium">{item.name}</p>
                              <p className="text-xs opacity-80">Save {item.discount}% today</p>
                            </div>
                          </div>
                          <Button 
                            variant="secondary" 
                            size="sm" 
                            className="h-8"
                            onClick={() => addToCart(item, 1)}
                          >
                            Add
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-none">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5" />
                      Budget Insights
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="bg-white/10 p-4 rounded-lg backdrop-blur-sm">
                        <p className="text-sm opacity-80 mb-1">Estimated Savings</p>
                        <p className="text-2xl font-bold">
                          ₹{history.reduce((totalSavings, list) => {
                            const listSavings = list.items.reduce((itemSavings, item) => {
                              const discount = item.discount || 0;
                              return itemSavings + (item.price * discount / 100) * item.quantity;
                            }, 0);
                            return totalSavings + listSavings;
                          }, 0).toFixed(0)}
                        </p>
                        <p className="text-xs opacity-60 mt-1">Total saved through discounts</p>
                      </div>
                      <div className="bg-white/10 p-4 rounded-lg backdrop-blur-sm">
                        <p className="text-sm opacity-80 mb-1">Most Purchased Category</p>
                        <p className="text-2xl font-bold capitalize">
                          {((Object.entries(
                            history.flatMap(l => l.items).reduce((acc, item) => {
                              acc[item.category] = (acc[item.category] || 0) + 1;
                              return acc;
                            }, {} as Record<string, number>)
                          ) as [string, number][]).sort((a, b) => b[1] - a[1])[0]?.[0] || 'None')}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-background p-4 rounded-xl border shadow-sm">
                <div className="relative w-full md:max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search items..." 
                    className="pl-9" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                
                <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
                  <Button 
                    variant={selectedCategory === 'all' ? 'default' : 'outline'} 
                    size="sm"
                    onClick={() => setSelectedCategory('all')}
                  >
                    All
                  </Button>
                  {CATEGORIES.map((cat) => (
                    <Button 
                      key={cat.id}
                      variant={selectedCategory === cat.id ? 'default' : 'outline'} 
                      size="sm"
                      onClick={() => setSelectedCategory(cat.id)}
                      className="whitespace-nowrap"
                    >
                      {cat.name}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredItems.map((item) => (
                  <GroceryCard 
                    key={item.id} 
                    item={item} 
                    onAddToCart={addToCart}
                    isOverBudget={(spentThisMonth + cartTotal + (item.discount ? item.price * (1 - item.discount / 100) : item.price)) > userProfile.monthlyBudget}
                  />
                ))}
              </div>
              
              {filteredItems.length === 0 && (
                <div className="text-center py-20 bg-background rounded-xl border border-dashed">
                  <p className="text-muted-foreground">No items found matching your criteria.</p>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'inventory' && (
            <motion.div
              key="inventory"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <InventoryManager 
                items={allGroceryItems} 
                onAddItem={handleAddItem} 
                onDeleteItem={handleDeleteItem} 
              />
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <History lists={history} />
            </motion.div>
          )}

          {activeTab === 'analytics' && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Analytics history={history.flatMap(list => list.items.map(item => ({
                amount: (item.discount ? item.price * (1 - item.discount / 100) : item.price) * item.quantity,
                category: item.category,
                timestamp: list.createdAt
              })))} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <CartSheet 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        items={cart}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeFromCart}
        onCheckout={handleCheckout}
        totalBudget={userProfile.monthlyBudget - spentThisMonth}
      />

      <Toaster position="top-center" />
      
      <footer className="border-t bg-background py-6 text-center text-sm text-muted-foreground">
        <p>© 2026 SmartGrocery Budget Planner. All rights reserved.</p>
      </footer>
    </div>
  );
}
