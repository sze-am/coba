
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}

const Layout: React.FC<LayoutProps> = ({ children, title, subtitle }) => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="sticky top-0 z-50 bg-[#1a3a5f] text-white shadow-lg px-4 py-3 md:px-8 flex items-center justify-between">
        <div>
          <h1 className="text-lg md:text-xl font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="text-xs text-blue-100/80 font-medium uppercase tracking-wider">{subtitle}</p>}
        </div>
        <div className="hidden md:block">
          <img 
            src="https://picsum.photos/seed/nahwu/40/40" 
            alt="University Logo" 
            className="w-10 h-10 rounded-full border-2 border-white/20"
          />
        </div>
      </header>
      <main className="flex-1 flex flex-col">
        {children}
      </main>
    </div>
  );
};

export default Layout;
