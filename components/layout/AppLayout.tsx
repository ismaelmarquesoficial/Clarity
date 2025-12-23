
import React, { useState } from 'react';
import { Sidebar } from './Sidebar';

interface AppLayoutProps {
  // Make children optional to ensure reliable prop inference in JSX across different TypeScript/React configurations
  children?: React.ReactNode;
  type?: 'tenant' | 'admin';
}

// Switching to standard function declaration to handle children prop more reliably
export const AppLayout = ({ children, type = 'tenant' }: AppLayoutProps) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className="flex min-h-screen bg-light">
      <Sidebar 
        isCollapsed={isSidebarCollapsed} 
        toggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)} 
        type={type}
      />
      <main 
        className={`flex-1 min-w-0 transition-all duration-300 ease-in-out ${
          isSidebarCollapsed ? 'ml-20' : 'ml-64'
        }`}
      >
        {children}
      </main>
    </div>
  );
};
