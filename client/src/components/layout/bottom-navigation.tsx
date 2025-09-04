import { useLocation } from 'wouter';
import { Home, Search, DollarSign, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const navigationItems = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/campaigns', label: 'Explore', icon: Search },
  { path: '/payments', label: 'Payments', icon: DollarSign },
  { path: '/profile', label: 'Profile', icon: User },
];

export function BottomNavigation() {
  const [location, setLocation] = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-t border-border">
      <div className="flex items-center justify-around py-2">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;
          
          return (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className={cn(
                "flex flex-col items-center space-y-1 py-2 px-4 transition-colors",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
              data-testid={`nav-${item.label.toLowerCase()}`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
