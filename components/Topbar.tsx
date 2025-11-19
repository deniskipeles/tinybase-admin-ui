
import React, { useState, useEffect } from 'react';
import { Search, Bell, Activity, Menu, Sun, Moon } from 'lucide-react';
import { Input, Button } from './ui/Elements';
import { useAuth } from '../context/AuthContext';
import { useRealtime } from '../hooks/useRealtime';
import { useTheme } from '../context/ThemeContext';

interface TopbarProps {
  onMenuClick: () => void;
}

export const Topbar = ({ onMenuClick }: TopbarProps) => {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const lastEvent = useRealtime();
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    if (lastEvent) {
      setShowToast(true);
      const timer = setTimeout(() => setShowToast(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [lastEvent]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-4 border-b border-border bg-background/80 px-4 md:px-6 backdrop-blur transition-colors">
      <Button variant="ghost" size="icon" className="md:hidden -ml-2" onClick={onMenuClick}>
        <Menu className="h-5 w-5" />
      </Button>

      <div className="relative flex-1 md:max-w-md">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search..." className="pl-9 bg-secondary/50 border-none focus:ring-1 focus:ring-primary" />
      </div>
      
      <div className="flex flex-1 justify-end items-center gap-2 md:gap-4">
        {showToast && lastEvent && (
          <div className="animate-in fade-in slide-in-from-top-2 absolute top-20 right-6 z-50 rounded-md bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 text-sm text-emerald-500 flex items-center gap-2 shadow-lg backdrop-blur-sm hidden md:flex">
            <Activity className="h-3 w-3" />
            {lastEvent.msg}
          </div>
        )}
        
        <Button variant="ghost" size="icon" onClick={toggleTheme} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
          {theme === 'dark' ? (
            <Sun className="h-5 w-5 text-muted-foreground hover:text-foreground" />
          ) : (
            <Moon className="h-5 w-5 text-muted-foreground hover:text-foreground" />
          )}
        </Button>

        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5 text-muted-foreground" />
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-destructive"></span>
        </Button>
        <div className="flex items-center gap-2 text-sm">
          <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold border border-primary/10">
            {user?.email?.[0].toUpperCase() || 'U'}
          </div>
          <span className="hidden md:inline-block text-muted-foreground">{user?.email}</span>
        </div>
      </div>
    </header>
  );
};
