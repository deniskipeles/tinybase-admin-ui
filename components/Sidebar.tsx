
import React from 'react';
import { LayoutDashboard, Database, Table, Settings, LogOut, Folder, Activity, X } from 'lucide-react';
import { ViewState } from '../types';
import { Button } from './ui/Elements';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar = ({ currentView, onChangeView, isOpen, onClose }: SidebarProps) => {
  const { logout } = useAuth();

  const links: { icon: any, label: string, view: ViewState }[] = [
    { icon: LayoutDashboard, label: 'Dashboard', view: 'dashboard' },
    { icon: Database, label: 'Collections', view: 'collections' },
    { icon: Table, label: 'Records', view: 'records' },
    { icon: Folder, label: 'Files', view: 'files' },
    { icon: Activity, label: 'Logs', view: 'logs' },
    { icon: Settings, label: 'Settings', view: 'settings' },
  ];

  const handleLinkClick = (view: ViewState) => {
    onChangeView(view);
    onClose();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <div className={`
        fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-background transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0 md:static md:h-screen md:bg-secondary/30
      `}>
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-6 font-mono text-lg font-bold text-primary">
          <div className="flex items-center gap-2">
            <Database className="h-6 w-6" />
            Tinybase
          </div>
          <button onClick={onClose} className="md:hidden text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4">
          <nav className="space-y-1 px-3">
            {links.map((link) => {
              const isActive = currentView === link.view || (link.view === 'collections' && currentView === 'collections-create');
              return (
                <button
                  key={link.view}
                  onClick={() => handleLinkClick(link.view)}
                  className={`w-full flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isActive 
                      ? 'bg-primary/10 text-primary' 
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  }`}
                >
                  <link.icon className="h-4 w-4" />
                  {link.label}
                </button>
              );
            })}
          </nav>
        </div>
        
        <div className="border-t border-border p-4 shrink-0">
          <Button variant="ghost" className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive" onClick={logout}>
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>
    </>
  );
};
