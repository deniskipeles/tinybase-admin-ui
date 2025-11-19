
import React from 'react';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { AdminLayout } from './layouts/AdminLayout';

const App = () => {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="tinybase-theme">
      <AuthProvider>
        <AdminLayout />
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
