import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  GitBranch,
  GanttChart,
  FolderKanban,
  PlusCircle,
  BarChart3,
  FileText,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Portfólio', href: '/portfolio', icon: FolderKanban },
  { name: 'Pipeline', href: '/pipeline', icon: GitBranch },
  { name: 'Execução', href: '/execution', icon: GanttChart },
];

const secondaryNavigation = [
  { name: 'Nova Iniciativa', href: '/new', icon: PlusCircle },
  { name: 'Relatórios', href: '/reports', icon: BarChart3 },
  { name: 'Documentos', href: '/documents', icon: FileText },
  { name: 'Usuários', href: '/users', icon: Users },
  { name: 'Configurações', href: '/settings', icon: Settings },
];

interface SidebarProps {
  open?: boolean;
  onClose?: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const NavItem = ({ item, isSecondary = false }: { item: typeof navigation[0]; isSecondary?: boolean }) => {
    const isActive = location.pathname === item.href;
    const Icon = item.icon;

    const content = (
      <NavLink
        to={item.href}
        className={cn(
          'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
          isActive
            ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-sm'
            : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
          collapsed && 'justify-center px-2'
        )}
        onClick={onClose}
      >
        <Icon className={cn('h-5 w-5 flex-shrink-0', isSecondary && 'h-4 w-4')} />
        {!collapsed && <span>{item.name}</span>}
      </NavLink>
    );

    if (collapsed) {
      return (
        <Tooltip key={item.name} delayDuration={0}>
          <TooltipTrigger asChild>{content}</TooltipTrigger>
          <TooltipContent side="right" className="font-medium">
            {item.name}
          </TooltipContent>
        </Tooltip>
      );
    }

    return content;
  };

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed left-0 top-16 z-40 h-[calc(100vh-4rem)] bg-sidebar border-r border-sidebar-border transition-all duration-300 ease-in-out',
          collapsed ? 'w-16' : 'w-64',
          'hidden md:block',
          open && 'block'
        )}
      >
        <div className="flex h-full flex-col">
          <nav className="flex-1 space-y-1 p-3">
            <div className="space-y-1">
              {navigation.map((item) => (
                <NavItem key={item.name} item={item} />
              ))}
            </div>

            <div className="my-4 border-t border-sidebar-border" />

            <div className="space-y-1">
              {secondaryNavigation.map((item) => (
                <NavItem key={item.name} item={item} isSecondary />
              ))}
            </div>
          </nav>

          <div className="border-t border-sidebar-border p-3">
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                'w-full text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                collapsed && 'px-2'
              )}
              onClick={() => setCollapsed(!collapsed)}
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <>
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  <span>Recolher</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
}
