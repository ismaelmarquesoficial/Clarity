
import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Loader2, CheckCircle } from 'lucide-react';
import { auth, signInWithEmailAndPassword } from '../../lib/firebase/client';

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Verifica se veio do Registro com mensagem de sucesso
  useEffect(() => {
    if (location.state?.registered) {
        setSuccessMessage('Conta criada com sucesso! Faça login para continuar.');
        if (location.state?.email) {
            setEmail(location.state.email);
        }
        // Limpa o estado do histórico para a mensagem não aparecer se der F5
        window.history.replaceState({}, document.title);
    }
  }, [location]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMessage(''); // Limpa msg de sucesso ao tentar logar

    try {
      // Remove espaços em branco acidentais
      await signInWithEmailAndPassword(auth, email.trim(), password);
      // Sucesso: Redireciona para o dashboard
      navigate('/');
    } catch (err: any) {
      console.error("Erro ao logar:", err);
      
      // Tratamento de erros do Firebase
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
          setError('Email ou senha incorretos. Verifique seus dados.');
      } else if (err.code === 'auth/too-many-requests') {
          setError('Muitas tentativas falhas. Tente novamente mais tarde.');
      } else {
          setError('Ocorreu um erro ao entrar. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex font-sans bg-[#F0F4F8]">
      
      {/* Coluna Esquerda - Brand/Visual (40% - 50%) */}
      <div className="hidden lg:flex w-5/12 bg-[#1E293B] relative overflow-hidden flex-col items-center justify-center p-12 text-white z-10">
        {/* Elementos Decorativos de Fundo */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <div className="absolute top-[-20%] left-[-20%] w-[800px] h-[800px] rounded-full border-[60px] border-[#00A99D] blur-3xl"></div>
            <div className="absolute bottom-[-20%] right-[-20%] w-[600px] h-[600px] rounded-full bg-[#00A99D] blur-3xl"></div>
        </div>

        {/* Conteúdo da Marca */}
        <div className="relative z-20 flex flex-col items-center text-center">
             <div className="w-24 h-24 bg-gradient-to-br from-[#00A99D] to-[#005F60] rounded-2xl flex items-center justify-center shadow-[0_0_15px_rgba(0,169,157,0.3)] mb-8">
                <svg viewBox="0 0 24 24" fill="none" className="w-12 h-12 text-white" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 21a9 9 0 000-18h.01a9 9 0 000 18H12zM9 9a3 3 0 013-3m0 12a3 3 0 01-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
             </div>
             <h1 className="text-4xl font-bold mb-4 tracking-tight">Clarity SaaS</h1>
             <p className="text-gray-400 text-lg max-w-sm leading-relaxed font-light">
                Gestão inteligente e completa para óticas que querem ver além.
             </p>
        </div>
      </div>

      {/* Coluna Direita - Formulário */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 bg-[#F0F4F8]">
        <div className="bg-white w-full max-w-[480px] rounded-[24px] shadow-[0_10px_30px_rgba(0,0,0,0.07)] p-8 sm:p-12 transition-all">
            
            {/* Logo Mobile (Visível apenas em telas pequenas) */}
            <div className="lg:hidden flex justify-center mb-8">
                <div className="w-12 h-12 bg-gradient-to-br from-[#00A99D] to-[#005F60] rounded-xl flex items-center justify-center shadow-lg">
                    <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6 text-white" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 21a9 9 0 000-18h.01a9 9 0 000 18H12zM9 9a3 3 0 013-3m0 12a3 3 0 01-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                </div>
            </div>

            <div className="mb-10 text-center lg:text-left">
                <h1 className="text-[26px] font-semibold text-[#1E293B] mb-2 tracking-tight">Bem-vindo de Volta!</h1>
                <p className="text-[#4A5568] text-base">Faça login para continuar</p>
            </div>

            {/* Mensagem de Sucesso (Registro) */}
            {successMessage && (
                <div className="mb-6 p-4 bg-emerald-50 border-l-4 border-emerald-500 rounded-r-lg text-emerald-800 text-sm flex items-start gap-3 animate-fade-in">
                    <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <span className="font-medium">{successMessage}</span>
                </div>
            )}

            <form onSubmit={handleLogin} className="space-y-6">
                {/* Input Email */}
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-[#1E293B] ml-1">Email</label>
                    <div className="relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8] group-focus-within:text-[#00A99D] transition-colors pointer-events-none">
                            <Mail className="w-5 h-5" />
                        </div>
                        <input 
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-[#F0F4F8] text-[#1E293B] text-sm rounded-lg py-3.5 pl-12 pr-4 outline-none border border-transparent focus:bg-white focus:border-[#00A99D]/30 focus:ring-4 focus:ring-[#00A99D]/10 transition-all placeholder-gray-400"
                            placeholder="exemplo@otica.com"
                            required
                        />
                    </div>
                </div>

                {/* Input Senha */}
                <div className="space-y-2">
                    <div className="flex justify-between items-center ml-1">
                        <label className="block text-sm font-medium text-[#1E293B]">Senha</label>
                    </div>
                    <div className="relative group">
                         <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8] group-focus-within:text-[#00A99D] transition-colors pointer-events-none">
                            <Lock className="w-5 h-5" />
                        </div>
                        <input 
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-[#F0F4F8] text-[#1E293B] text-sm rounded-lg py-3.5 pl-12 pr-4 outline-none border border-transparent focus:bg-white focus:border-[#00A99D]/30 focus:ring-4 focus:ring-[#00A99D]/10 transition-all placeholder-gray-400"
                            placeholder="••••••••"
                            required
                        />
                    </div>
                </div>

                {/* Lembrar-me e Esqueceu Senha */}
                <div className="flex items-center justify-between pt-2">
                    <label className="flex items-center gap-2 cursor-pointer group">
                        <div className="relative flex items-center">
                            <input type="checkbox" className="peer sr-only" />
                            <div className="w-5 h-5 bg-[#F0F4F8] border border-gray-300 rounded peer-checked:bg-[#00A99D] peer-checked:border-[#00A99D] group-hover:border-[#00A99D] transition-all"></div>
                            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white opacity-0 peer-checked:opacity-100 transition-opacity">
                                <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M1 4L3.5 6.5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </div>
                        </div>
                        <span className="text-sm font-medium text-[#4A5568] group-hover:text-[#1E293B] transition-colors">Lembrar-me</span>
                    </label>
                    <a href="#" className="text-sm font-medium text-[#00A99D] hover:text-[#005F60] transition-colors">Esqueceu a senha?</a>
                </div>

                {/* Mensagem de Erro */}
                {error && (
                    <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg text-red-700 text-sm animate-fade-in flex items-center">
                        <span className="font-medium mr-1">Erro:</span> {error}
                    </div>
                )}

                {/* Botão de Submit */}
                <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full bg-[#00A99D] hover:bg-[#008F85] text-white font-medium h-12 rounded-lg shadow-lg shadow-[#00A99D]/20 hover:shadow-[#00A99D]/30 transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed transform active:scale-[0.99]"
                >
                    {loading ? (
                        <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span className="ml-2">Entrando...</span>
                        </>
                    ) : (
                        <>
                            <span>Entrar</span>
                            <ArrowRight className="w-5 h-5" />
                        </>
                    )}
                </button>
            </form>

            <div className="mt-8 text-center pt-6 border-t border-gray-50">
                <p className="text-sm text-[#4A5568]">
                    Não tem uma conta?{' '}
                    <Link to="/register" className="text-[#00A99D] font-semibold hover:text-[#005F60] hover:underline transition-colors">
                        Cadastre-se Grátis
                    </Link>
                </p>
            </div>
        </div>
      </div>
    </div>
  );
};
