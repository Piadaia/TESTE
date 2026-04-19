import React, { useState } from 'react';
import { useAuth } from './FirebaseProvider';
import { Wallet, LogIn, Key, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function Login() {
  const { loginWithCode } = useAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    try {
      loginWithCode(code);
    } catch (err: any) {
      setError(err.message || 'Erro ao entrar.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-3xl shadow-xl p-10 border border-slate-100"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-brand-sky/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Wallet className="w-8 h-8 text-brand-sky" />
          </div>
          <h1 className="text-2xl font-black text-brand-sidebar mb-2 tracking-tight">Finanças Compartilhadas</h1>
          <p className="text-slate-500 text-sm leading-relaxed px-4">
            Digite o Código Secreto de vocês para sincronizar as transações.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">Código da Família</label>
            <div className="relative">
              <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Ex: familia-silva"
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl text-lg focus:outline-none focus:ring-2 focus:ring-brand-sky/20 focus:border-brand-sky transition-all font-black text-brand-sidebar tracking-wider placeholder:text-slate-300 uppercase"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-100 rounded-lg text-rose-600 text-xs font-bold">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-4 bg-brand-sidebar text-brand-sky rounded-xl font-bold flex items-center justify-center gap-3 hover:shadow-lg transition-all active:scale-[0.98] uppercase tracking-widest text-xs"
          >
            <LogIn className="w-4 h-4" />
            Entrar no Painel
          </button>
        </form>

        <div className="mt-8 p-4 bg-amber-50 rounded-xl border border-amber-100">
          <p className="text-[10px] text-amber-700 font-medium leading-normal text-center italic">
            "Dica: Usem o mesmo código no telemóvel de ambos para verem os mesmos gastos."
          </p>
        </div>
      </motion.div>
    </div>
  );
}
