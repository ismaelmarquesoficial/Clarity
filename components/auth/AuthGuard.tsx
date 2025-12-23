
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Loader2, AlertCircle, Database, Copy, Check } from 'lucide-react';
import { UserRole } from '../../types';

interface AuthGuardProps {
  // Make children optional to ensure reliable prop inference in JSX across different TypeScript/React configurations
  children?: React.ReactNode;
  requiredRole?: UserRole;
}

// Switching to standard function declaration to handle children prop more reliably
export const AuthGuard = ({ children, requiredRole }: AuthGuardProps) => {
  const { user, userData, loading, permissionError } = useAuth();
  const location = useLocation();
  const [copied, setCopied] = React.useState(false);

  // REGRAS CORRETAS E ATUALIZADAS
  const rulesSnippet = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Função auxiliar
    function isAuth() {
      return request.auth != null;
    }

    // Regras para Usuários
    match /users/{userId} {
      allow read, write: if isAuth();
    }
    
    // Regras para Tenants (Óticas)
    match /tenants/{tenantId} {
      allow read, write: if isAuth();
    }

    // Regras para Financeiro (Transactions)
    // Essencial para resolver erro de "insufficient permissions"
    match /transactions/{transactionId} {
      allow read, write: if isAuth();
    }
  }
}`;

  const copyRules = () => {
      navigator.clipboard.writeText(rulesSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#F8FAFC] gap-4">
        <div className="bg-gradient-to-br from-[#00A99D] to-[#005F60] w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-[0_0_15px_rgba(0,169,157,0.3)] animate-pulse">
            <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 21a9 9 0 000-18h.01a9 9 0 000 18H12zM9 9a3 3 0 013-3m0 12a3 3 0 01-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
        </div>
        <div className="flex items-center gap-2 text-[#64748B] text-sm font-medium">
            <Loader2 className="w-4 h-4 animate-spin text-[#00A99D]" />
            Carregando sistema...
        </div>
      </div>
    );
  }

  // Tratamento de Erro de Permissão do Firebase
  if (permissionError) {
      return (
          <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#F8FAFC] p-4 text-center">
              <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 max-w-2xl w-full">
                  <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Database className="w-8 h-8" />
                  </div>
                  
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">Permissões do Banco de Dados</h2>
                  <p className="text-gray-600 text-base mb-6 leading-relaxed max-w-lg mx-auto">
                      Para corrigir o erro <strong>"Missing or insufficient permissions"</strong> e habilitar o módulo financeiro, copie o código abaixo e cole nas Regras do Firestore.
                  </p>

                  <div className="relative group text-left mb-6">
                      <div className="absolute top-0 right-0 p-2 z-10">
                          <button 
                            onClick={copyRules}
                            className="flex items-center gap-2 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded text-xs font-medium transition-colors border border-white/20 backdrop-blur-sm"
                          >
                              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                              {copied ? 'Copiado!' : 'Copiar Regras'}
                          </button>
                      </div>
                      <div className="bg-[#1E293B] text-slate-300 text-xs p-5 rounded-lg font-mono overflow-x-auto border border-slate-700 shadow-inner relative">
                          <pre>{rulesSnippet}</pre>
                      </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <button 
                        onClick={() => window.open('https://console.firebase.google.com/u/0/project/_/firestore/rules', '_blank')}
                        className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
                    >
                        Ir para Console Firebase
                    </button>
                    <button 
                        onClick={() => window.location.reload()}
                        className="px-6 py-2.5 bg-[#00A99D] hover:bg-[#008F85] text-white font-medium rounded-lg transition-colors shadow-lg shadow-[#00A99D]/20"
                    >
                        Já Atualizei, Recarregar
                    </button>
                  </div>
              </div>
          </div>
      );
  }

  // Verifica Autenticação
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Verifica Role
  if (requiredRole && userData) {
      const hasPermission = () => {
          if (userData.role === 'superadmin') return true;
          if (userData.role === requiredRole) return true;
          if (userData.role === 'tenant_admin' && (requiredRole === 'manager' || requiredRole === 'seller')) return true;
          return false;
      };

      if (!hasPermission()) {
          return (
              <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#F8FAFC] p-4 text-center">
                  <div className="bg-red-100 p-4 rounded-full mb-4">
                      <AlertCircle className="w-8 h-8 text-red-600" />
                  </div>
                  <h1 className="text-xl font-bold text-gray-800 mb-2">Acesso Negado</h1>
                  <p className="text-gray-600 max-w-md mb-6">
                      Seu perfil ({userData.role}) não tem permissão para acessar esta área.
                  </p>
                  <button 
                    onClick={() => window.history.back()}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                      Voltar
                  </button>
              </div>
          );
      }
  }

  return <>{children}</>;
};
