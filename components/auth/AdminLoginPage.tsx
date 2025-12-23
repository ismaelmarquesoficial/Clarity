import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, ArrowRight, Loader2, AlertCircle, Mail } from 'lucide-react';
import { auth, signInWithEmailAndPassword, getUserProfile, signOut } from '../../lib/firebase/client';

export const AdminLoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Autentica no Firebase
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // 2. Busca perfil estendido para verificar ROLE no Firestore
      const profile = await getUserProfile(user.uid);

      // 3. Validação de Segurança
      // @ts-ignore
      if (profile?.role !== 'superadmin') {
        await signOut(auth); // Desloga imediatamente
        throw new Error('Acesso negado: Esta área é restrita a Administradores do SaaS.');
      }

      // 4. Sucesso: Redireciona para o dashboard administrativo
      navigate('/admin/dashboard');
      
    } catch (err: any) {
      console.error("Erro ao logar admin:", err);
      // Tratamento de erros comuns do Firebase
      if (err.code === 'auth/invalid-credential') {
          setError('Email ou senha incorretos.');
      } else {
          setError(err.message || 'Erro ao acessar o painel.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex font-sans bg-slate-950 text-slate-200 relative overflow-hidden">
      
      {/* Background Gradients & Effects */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-indigo-900/20 blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-purple-900/20 blur-[100px] pointer-events-none"></div>
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>

      <div className="w-full h-full flex flex-col items-center justify-center relative z-10 p-4">
        
        <div className="w-full max-w-md">
            
            {/* Header Brand */}
            <div className="text-center mb-10">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-700 shadow-2xl shadow-indigo-500/30 mb-6 border border-white/10 ring-1 ring-white/5">
                    <ShieldCheck className="w-10 h-10 text-white" />
                </div>
                <h1 className="text-3xl font-bold text-white tracking-tight mb-2">Admin Console</h1>
                <p className="text-slate-400 text-sm font-medium">Clarity SaaS Management System</p>
            </div>

            {/* Login Card */}
            <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-8 shadow-2xl relative overflow-hidden ring-1 ring-white/5">
                {/* Top Shine Accent */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-50"></div>

                <form onSubmit={handleLogin} className="space-y-5">
                    
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-slate-400 ml-1 uppercase tracking-wider">Email Corporativo</label>
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors pointer-events-none">
                                <Mail className="w-5 h-5" />
                            </div>
                            <input 
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-slate-950/50 text-white text-sm rounded-xl py-3.5 pl-12 pr-4 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all placeholder-slate-600 shadow-inner"
                                placeholder="admin@clarity.com"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-slate-400 ml-1 uppercase tracking-wider">Chave de Acesso</label>
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors pointer-events-none">
                                <Lock className="w-5 h-5" />
                            </div>
                            <input 
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-slate-950/50 text-white text-sm rounded-xl py-3.5 pl-12 pr-4 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all placeholder-slate-600 shadow-inner"
                                placeholder="••••••••••••"
                                required
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-400 text-sm animate-fade-in">
                            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                            <span className="leading-tight font-medium">{error}</span>
                        </div>
                    )}

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold h-12 rounded-xl shadow-lg shadow-indigo-900/20 transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group mt-2"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                <span>Autenticando...</span>
                            </>
                        ) : (
                            <>
                                <span>Acessar Painel</span>
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </button>
                </form>
            </div>

            <div className="mt-8 text-center">
                <p className="text-xs text-slate-600 mb-2">Acesso monitorado e restrito.</p>
                <a href="/#/login" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors flex items-center justify-center gap-1.5 font-medium">
                    <ArrowRight className="w-3 h-3 rotate-180" />
                    Voltar para Login de Tenant
                </a>
            </div>
        </div>
      </div>
    </div>
  );
};