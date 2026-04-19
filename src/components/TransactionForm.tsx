import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Category, Transaction } from '../types/finance';
import { cn } from '../lib/utils';

interface TransactionFormProps {
  onAddTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  onUpdateTransaction: (id: string, transaction: Omit<Transaction, 'id'>) => void;
  editingTransaction: Transaction | null;
  setEditingTransaction: (transaction: Transaction | null) => void;
  isSubmitting?: boolean;
}

const CATEGORIES: Category[] = [
  'Alimentação', 'Moradia', 'Transporte', 'Lazer', 'Saúde', 
  'Educação', 'Investimentos', 'Outros', 'Salário', 'Freelance'
];

export default function TransactionForm({ 
  onAddTransaction, 
  onUpdateTransaction, 
  editingTransaction, 
  setEditingTransaction,
  isSubmitting = false
}: TransactionFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [category, setCategory] = useState<Category>('Outros');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isFixed, setIsFixed] = useState(false);

  React.useEffect(() => {
    if (editingTransaction) {
      setDescription(editingTransaction.description);
      setAmount(editingTransaction.amount.toString());
      setType(editingTransaction.type);
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date);
      setIsFixed(editingTransaction.isFixed || false);
      setIsOpen(true);
    }
  }, [editingTransaction]);

  const handleClose = () => {
    setIsOpen(false);
    setEditingTransaction(null);
    setDescription('');
    setAmount('');
    setIsFixed(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount) return;

    const data = {
      description,
      amount: parseFloat(amount),
      type,
      category,
      date,
      isFixed: type === 'expense' ? isFixed : false
    };

    if (editingTransaction) {
      onUpdateTransaction(editingTransaction.id, data);
    } else {
      onAddTransaction(data);
    }

    handleClose();
  };

  return (
    <div className="mb-0">
      <button
        onClick={() => setIsOpen(true)}
        className="w-full py-4 bg-brand-sky text-brand-sidebar rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-brand-sky/90 transition-all shadow-lg shadow-sky-200/20 active:scale-[0.98]"
        id="open-transaction-form"
      >
        <Plus className="w-5 h-5" />
        Nova Transação
      </button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 bg-brand-sidebar/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl w-full max-w-md p-8 relative shadow-2xl border border-slate-200"
              id="transaction-modal"
            >
              <button
                onClick={handleClose}
                className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full transition-colors"
                id="close-transaction-modal"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>

              <h2 className="text-xl font-bold text-brand-sidebar mb-6">
                {editingTransaction ? 'Editar Transação' : 'Agendar Transação'}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="flex p-1 bg-slate-100 rounded-xl mb-2">
                  <button
                    type="button"
                    onClick={() => setType('expense')}
                    className={cn(
                      "flex-1 py-2 px-4 rounded-lg text-xs font-bold transition-all uppercase tracking-wider",
                      type === 'expense' ? "bg-white text-rose-500 shadow-sm" : "text-slate-400"
                    )}
                  >
                    Despesa
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('income')}
                    className={cn(
                      "flex-1 py-2 px-4 rounded-lg text-xs font-bold transition-all uppercase tracking-wider",
                      type === 'income' ? "bg-white text-emerald-500 shadow-sm" : "text-slate-400"
                    )}
                  >
                    Receita
                  </button>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">Identificação</label>
                  <input
                    type="text"
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Ex: Supermercado..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-1 focus:ring-brand-sky focus:outline-none transition-all text-sm font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">Quantia (EUR)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0,00"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-1 focus:ring-brand-sky focus:outline-none transition-all text-sm font-bold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">Categoria</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as Category)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-1 focus:ring-brand-sky focus:outline-none transition-all appearance-none text-xs font-bold"
                    >
                      {CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">Data</label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-1 focus:ring-brand-sky focus:outline-none transition-all text-xs font-bold"
                    />
                  </div>
                </div>

                {type === 'expense' && (
                  <div className="flex items-center gap-2 px-1">
                    <input
                      type="checkbox"
                      id="isFixed"
                      checked={isFixed}
                      onChange={(e) => setIsFixed(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-brand-sky focus:ring-brand-sky"
                    />
                    <label htmlFor="isFixed" className="text-[10px] font-bold text-slate-500 uppercase tracking-widest cursor-pointer select-none">
                      Gasto Fixo Mensal
                    </label>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={cn(
                    "w-full py-4 bg-brand-sidebar text-brand-sky rounded-xl font-bold mt-4 hover:shadow-lg transition-all active:scale-[0.98] uppercase tracking-widest text-xs",
                    isSubmitting && "opacity-50 cursor-not-allowed"
                  )}
                >
                  {isSubmitting ? 'Processando...' : (editingTransaction ? 'Atualizar Dados' : 'Registrar no Dashboard')}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
