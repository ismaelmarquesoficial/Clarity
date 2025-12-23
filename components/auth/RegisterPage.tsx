
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Loader2, User, Building, CheckCircle, AlertTriangle } from 'lucide-react';
import { auth, registerNewTenant } from '../../lib/firebase/client';

export const RegisterPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
      name: '',
      shopName: '',
      email: '',
      password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Limpa inputs
      const cleanData = {
          ...formData,
          email: formData.email.trim(),
          name: formData.name.trim(),
          shopName: formData.shopName.trim()
      };

      // Usa a nova função que cria Tenant + User, salva no DB e desloga
      await registerNewTenant(auth, cleanData);
      
      // Navega para o login passando o estado de sucesso
      navigate('/login', { 
        state: { 
          registered: true, 
          email: cleanData.email 
        } 
      });

    } catch (err: any) {
      console.error("Erro ao registrar:", err);
      if (err.code === 'auth/email-already-in-use') {
          setError('Este email já está cadastrado. Tente fazer login.');
      } else if (err.code === 'auth/weak-password') {
          setError('A senha deve ter pelo menos 6 caracteres.');
      } else if (err.message && err.message.includes('Regras de Segurança')) {
          setError('Erro de Configuração do Firebase. Verifique se as Regras do Firestore permitem escrita nas coleções "tenants" e "users".');
      } else {
          setError(err.message || 'Erro ao criar conta. Tente novamente.');
      }
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex font-sans bg-[#F0F4F8]">
      
      {/* Coluna Esquerda - Brand/Visual (Invertido em relação ao Login para dinamismo) */}
      <div className="hidden lg:flex w-5/12 bg-[#00A99D] relative overflow-hidden flex-col items-center justify-center p-12 text-white z-10 order-2">
        {/* Elementos Decorativos de Fundo */}
        <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
            <div className="absolute top-[-20%] right-[-20%] w-[800px] h-[800px] rounded-full border-[60px] border-white blur-3xl"></div>
            <div className="absolute bottom-[-20%] left-[-20%] w-[600px] h-[600px] rounded-full bg-[#0F172A] blur-3xl"></div>
        </div>

        {/* Conteúdo da Marca */}
        <div className="relative z-20 flex flex-col items-center text-center">
             <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-8 border border-white/30">
                <CheckCircle className="w-10 h-10 text-white" />
             </div>
             <h1 className="text-4xl font-bold mb-4 tracking-tight">Comece Grátis</h1>
             <p className="text-white/80 text-lg max-w-sm leading-relaxed font-light mb-8">
                Junte-se a mais de 140 óticas que transformaram sua gestão com o Clarity.
             </p>
             
             <div className="space-y-4 text-left bg-white/10 p-6 rounded-xl border border-white/10 w-full max-w-sm">
                <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-white" />
                    <span className="text-sm font-medium">Controle total de estoque</span>
                </div>
                <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-white" />
                    <span className="text-sm font-medium">CRM Integrado</span>
                </div>
                <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-white" />
                    <span className="text-sm font-medium">Relatórios Financeiros (DRE)</span>
                </div>
             </div>
        </div>
      </div>

      {/* Coluna Direita - Formulário */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 bg-[#F0F4F8] order-1">
        <div className="bg-white w-full max-w-[500px] rounded-[24px] shadow-[0_10px_30px_rgba(0,0,0,0.07)] p-8 sm:p-12 transition-all">
            
            <div className="mb-8">
                <h1 className="text-[26px] font-semibold text-[#1E293B] mb-2 tracking-tight">Crie sua conta</h1>
                <p className="text-[#4A5568] text-base">Preencha os dados abaixo para começar.</p>
            </div>

            <form onSubmit={handleRegister} className="space-y-5">
                
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-[#1E293B] ml-1">Seu Nome</label>
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8] group-focus-within:text-[#00A99D] transition-colors pointer-events-none">
                                <User className="w-5 h-5" />
                            </div>
                            <input 
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                className="w-full bg-[#F0F4F8] text-[#1E293B] text-sm rounded-lg py-3.5 pl-12 pr-4 outline-none border border-transparent focus:bg-white focus:border-[#00A99D]/30 focus:ring-4 focus:ring-[#00A99D]/10 transition-all placeholder-gray-400"
                                placeholder="João Silva"
                                required
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-[#1E293B] ml-1">Nome da Ótica</label>
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8] group-focus-within:text-[#00A99D] transition-colors pointer-events-none">
                                <Building className="w-5 h-5" />
                            </div>
                            <input 
                                type="text"
                                name="shopName"
                                value={formData.shopName}
                                onChange={handleChange}
                                className="w-full bg-[#F0F4F8] text-[#1E293B] text-sm rounded-lg py-3.5 pl-12 pr-4 outline-none border border-transparent focus:bg-white focus:border-[#00A99D]/30 focus:ring-4 focus:ring-[#00A99D]/10 transition-all placeholder-gray-400"
                                placeholder="Ótica Exemplo"
                                required
                            />
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="block text-sm font-medium text-[#1E293B] ml-1">Email Profissional</label>
                    <div className="relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8] group-focus-within:text-[#00A99D] transition-colors pointer-events-none">
                            <Mail className="w-5 h-5" />
                        </div>
                        <input 
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full bg-[#F0F4F8] text-[#1E293B] text-sm rounded-lg py-3.5 pl-12 pr-4 outline-none border border-transparent focus:bg-white focus:border-[#00A99D]/30 focus:ring-4 focus:ring-[#00A99D]/10 transition-all placeholder-gray-400"
                            placeholder="contato@otica.com"
                            required
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="block text-sm font-medium text-[#1E293B] ml-1">Crie uma Senha</label>
                    <div className="relative group">
                         <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8] group-focus-within:text-[#00A99D] transition-colors pointer-events-none">
                            <Lock className="w-5 h-5" />
                        </div>
                        <input 
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            className="w-full bg-[#F0F4F8] text-[#1E293B] text-sm rounded-lg py-3.5 pl-12 pr-4 outline-none border border-transparent focus:bg-white focus:border-[#00A99D]/30 focus:ring-4 focus:ring-[#00A99D]/10 transition-all placeholder-gray-400"
                            placeholder="Mínimo 6 caracteres"
                            required
                            minLength={6}
                        />
                    </div>
                </div>

                {error && (
                    <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg text-red-700 text-sm animate-fade-in flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                        <span className="font-medium">{error}</span>
                    </div>
                )}

                <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full bg-[#00A99D] hover:bg-[#008F85] text-white font-medium h-12 rounded-lg shadow-lg shadow-[#00A99D]/20 hover:shadow-[#00A99D]/30 transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed transform active:scale-[0.99] mt-2"
                >
                    {loading ? (
                        <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span className="ml-2">Criando conta...</span>
                        </>
                    ) : (
                        <>
                            <span>Cadastrar Grátis</span>
                            <ArrowRight className="w-5 h-5" />
                        </>
                    )}
                </button>
            </form>

            <div className="mt-8 text-center pt-6 border-t border-gray-50">
                <p className="text-sm text-[#4A5568]">
                    Já tem uma conta?{' '}
                    <Link to="/login" className="text-[#00A99D] font-semibold hover:text-[#005F60] hover:underline transition-colors">
                        Fazer Login
                    </Link>
                </p>
            </div>
        </div>
      </div>
    </div>
  );
};
