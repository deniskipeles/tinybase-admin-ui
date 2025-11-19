
import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LoginPage } from '../pages/LoginPage';
import { Sidebar } from '../components/Sidebar';
import { Topbar } from '../components/Topbar';
import { Dashboard } from '../pages/Dashboard';
import { Collections } from '../pages/Collections';
import { RecordsList } from '../pages/RecordsList';
import { FilesPage } from '../pages/FilesPage';
import { SettingsPage } from '../pages/SettingsPage';
import { OverlayDemo } from '../pages/OverlayDemo';
import { CollectionCreator } from '../components/CollectionCreator';
import { ViewState } from '../types';

export const AdminLayout = () => {
  const { user, isLoading } = useAuth();
  const [currentView, setCurrentView] = useState<ViewState>('overlay-demo');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background text-primary">
        <Loader2 className="animate-spin h-8 w-8" />
      </div>
    );
  }

  if (!user) return <LoginPage />;

  const renderView = () => {
    switch(currentView) {
      case 'dashboard': return <Dashboard />;
      case 'collections': return <Collections onCreate={() => setCurrentView('collections-create')} />;
      case 'collections-create': return <CollectionCreator onCancel={() => setCurrentView('collections')} />;
      case 'records': return <RecordsList />;
      case 'files': return <FilesPage />;
      case 'settings': return <SettingsPage />;
      case 'logs': return <Dashboard />; // Reuse dashboard for logs for now
      case 'overlay-demo': return <OverlayDemo />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground font-sans">
      <Sidebar 
        currentView={currentView} 
        onChangeView={setCurrentView} 
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Topbar onMenuClick={() => setIsMobileMenuOpen(true)} />
        <main className="flex-1 overflow-y-auto bg-background/50">
          {renderView()}
        </main>
      </div>
    </div>
  );
};
