import { ShoppingCart, LogOut, LayoutDashboard, History, PieChart, PackageSearch, Share2 } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface NavbarProps {
  user: any;
  onLogout: () => void;
  onOpenCart: () => void;
  cartCount: number;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function Navbar({ user, onLogout, onOpenCart, cartCount, activeTab, setActiveTab }: NavbarProps) {
  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    toast.success('App link copied to clipboard!');
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <div 
            className="flex items-center gap-2 cursor-pointer" 
            onClick={() => setActiveTab('dashboard')}
          >
            <div className="bg-primary p-1.5 rounded-lg">
              <ShoppingCart className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold tracking-tight hidden sm:inline-block">SmartGrocery</span>
          </div>
          
          <div className="hidden md:flex items-center gap-1">
            <Button 
              variant={activeTab === 'dashboard' ? 'secondary' : 'ghost'} 
              size="sm"
              onClick={() => setActiveTab('dashboard')}
              className="gap-2"
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </Button>
            <Button 
              variant={activeTab === 'inventory' ? 'secondary' : 'ghost'} 
              size="sm"
              onClick={() => setActiveTab('inventory')}
              className="gap-2"
            >
              <PackageSearch className="h-4 w-4" />
              Inventory
            </Button>
            <Button 
              variant={activeTab === 'history' ? 'secondary' : 'ghost'} 
              size="sm"
              onClick={() => setActiveTab('history')}
              className="gap-2"
            >
              <History className="h-4 w-4" />
              History
            </Button>
            <Button 
              variant={activeTab === 'analytics' ? 'secondary' : 'ghost'} 
              size="sm"
              onClick={() => setActiveTab('analytics')}
              className="gap-2"
            >
              <PieChart className="h-4 w-4" />
              Analytics
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" className="hidden sm:flex gap-2" onClick={handleShare}>
            <Share2 className="h-4 w-4" />
            Share App
          </Button>

          <Button variant="outline" size="icon" className="relative" onClick={onOpenCart}>
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
                {cartCount}
              </span>
            )}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "relative h-8 w-8 rounded-full")}>
              <Avatar className="h-8 w-8">
                <AvatarImage src={user?.photoURL} alt={user?.displayName} />
                <AvatarFallback>{user?.email?.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{user?.displayName || 'User'}</p>
                  <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setActiveTab('dashboard')}>
                <LayoutDashboard className="mr-2 h-4 w-4" />
                <span>Dashboard</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setActiveTab('inventory')}>
                <PackageSearch className="mr-2 h-4 w-4" />
                <span>Inventory</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setActiveTab('history')}>
                <History className="mr-2 h-4 w-4" />
                <span>History</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setActiveTab('analytics')}>
                <PieChart className="mr-2 h-4 w-4" />
                <span>Analytics</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onLogout} className="text-destructive focus:text-destructive">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </nav>
  );
}
