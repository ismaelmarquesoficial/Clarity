
import React from 'react';

interface CardProps {
  children?: React.ReactNode;
  className?: string;
  title?: string;
  action?: React.ReactNode;
  // Adicionando suporte para clique em cards (usado no módulo financeiro)
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, className = '', title, action, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`bg-white rounded-xl shadow-soft border border-gray-100 hover:shadow-lg hover:border-gray-200 transition-all duration-300 ease-in-out ${className}`}
    >
      {(title || action) && (
        <div className="px-6 py-5 border-b border-gray-50 flex justify-between items-center">
          {title && <h3 className="font-semibold text-gray-800 text-lg tracking-tight">{title}</h3>}
          {action && <div>{action}</div>}
        </div>
      )}
      <div className="p-6">
        {children}
      </div>
    </div>
  );
};
