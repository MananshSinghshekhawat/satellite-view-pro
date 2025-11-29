import { Home, Grid3x3, Triangle, User, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';

const AppSidebar = () => {
  return (
    <aside className="w-16 bg-sidebar flex flex-col items-center py-6 border-r border-sidebar-border">
      {/* Top Navigation Icons */}
      <div className="flex flex-col items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-primary transition-colors"
          aria-label="Drawing tools"
        >
          <Triangle className="h-5 w-5" />
        </Button>
        
        <Button
          variant="ghost"
          size="icon"
          className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-primary transition-colors"
          aria-label="Home"
        >
          <Home className="h-5 w-5" />
        </Button>
        
        <Button
          variant="ghost"
          size="icon"
          className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-primary transition-colors"
          aria-label="Grid view"
        >
          <Grid3x3 className="h-5 w-5" />
        </Button>
      </div>

      {/* Bottom Icons */}
      <div className="flex flex-col items-center gap-4 mt-auto">
        <Button
          variant="ghost"
          size="icon"
          className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-primary transition-colors"
          aria-label="User profile"
        >
          <User className="h-5 w-5" />
        </Button>
        
        <Button
          variant="ghost"
          size="icon"
          className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-primary transition-colors"
          aria-label="Settings"
        >
          <Settings className="h-5 w-5" />
        </Button>
      </div>
    </aside>
  );
};

export default AppSidebar;
