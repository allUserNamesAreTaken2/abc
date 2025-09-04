import { useAuth } from '@/hooks/use-auth';
import { Bell } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export function MobileHeader() {
  const { creator, user } = useAuth();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const displayName = creator?.stageName || creator?.legalName || 'Creator';

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 gradient-bg rounded-full flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">CH</span>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground">CreatorHub</h1>
            <p className="text-xs text-muted-foreground" data-testid="text-greeting">
              {getGreeting()}, {displayName}!
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <button 
            className="relative p-2 text-muted-foreground hover:text-foreground transition-colors"
            data-testid="button-notifications"
          >
            <Bell className="w-6 h-6" />
            <div className="notification-dot"></div>
          </button>
          <Avatar className="w-8 h-8" data-testid="button-profile">
            <AvatarImage src={creator?.profilePicture} alt="Profile" />
            <AvatarFallback>
              {displayName.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
