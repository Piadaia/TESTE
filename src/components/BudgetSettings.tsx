import React, { useState } from 'react';
import { Target, X, Plus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Category, BudgetGoal } from '../types/finance';
import { cn } from '../lib/utils';

interface BudgetSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  goals: BudgetGoal[];
  onUpdateGoals: (goals: BudgetGoal[]) => void;
}

const CATEGORIES: Category[] = [
  'Alimentação', 'Moradia', 'Transporte', 'Lazer', 'Saúde', 
  'Educação', 'Investimentos', 'Outros', 'Salário', 'Freelance'
];

export default function BudgetSettings({ isOpen, onClose, goals, onUpdateGoals }: BudgetSettingsProps) {
  const [newCategory, setNewCategory] = useState<Category>('Alimentação');
  const [newLimit, setNewLimit] = useState('');

  const handleAddGoal = () => {
    if (!newLimit || parseFloat(newLimit) <= 0) return;
    
    // Check if category already has a goal
    const existingIndex = goals.findIndex(g => g.category === newCategory);
    if (existingIndex >= 0) {
      const updated = [...goals];
      updated[existingIndex] = { category: newCategory, limit: parseFloat(newLimit) };
      onUpdateGoals(updated);
    } else {
      onUpdateGoals([...goals, { category: newCategory, limit: parseFloat(newLimit) }]);
    }
    setNewLimit('');
  };

  const removeGoal = (category: Category) => {
    onUpdateGoals(goals.filter(g => g.category !== category));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-brand-sidebar/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-slate-200"
          >
            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center border-2 border-amber-100">
                  <Target className="w-6 h-6 text-amber-500" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-brand-sidebar uppercase tracking-tight">Metas de Orçamento</h2>
                  <p className="text-xs text-brand-muted font-bold uppercase tracking-widest">Defina limites mensais por categoria</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-white rounded-xl transition-all shadow-sm border border-transparent hover:border-slate-100"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="p-8 space-y-8 max-h-[60vh] overflow-y-auto">
              {/* Form to add/update goal */}
              <div className="p-5 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-4">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Definir Nova Meta</h4>
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as Category)}
                    className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:ring-1 focus:ring-brand-sky appearance-none"
                  >
                    {CATEGORIES.filter(c => c !== 'Salário' && c !== 'Freelance').map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">€</span>
                    <input
                      type="number"
                      placeholder="Limite"
                      value={newLimit}
                      onChange={(e) => setNewLimit(e.target.value)}
                      className="w-full pl-8 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:ring-1 focus:ring-brand-sky"
                    />
                  </div>
                </div>
                <button
                  onClick={handleAddGoal}
                  className="w-full py-2 bg-brand-sidebar text-brand-sky rounded-xl text-[10px] font-black uppercase tracking-widest transition-all hover:bg-brand-sidebar-active flex items-center justify-center gap-2"
                >
                  <Plus size={14} />
                  Salvar Meta
                </button>
              </div>

              {/* List of existing goals */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-1">Metas Ativas</h4>
                {goals.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-4 text-center">Nenhuma meta definida ainda.</p>
                ) : (
                  <div className="space-y-3">
                    {goals.map((goal) => (
                      <div key={goal.category} className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-2xl shadow-sm hover:border-amber-200 transition-all group">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center group-hover:bg-amber-50">
                            <Target className="w-5 h-5 text-slate-400 group-hover:text-amber-500" />
                          </div>
                          <div>
                            <p className="text-sm font-black text-brand-sidebar uppercase tracking-tight">{goal.category}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Limite Mensal: <span className="text-brand-sidebar">€ {goal.limit.toFixed(2)}</span></p>
                          </div>
                        </div>
                        <button
                          onClick={() => removeGoal(goal.category)}
                          className="p-2 text-slate-300 hover:text-rose-500 transition-all"
                          title="Remover Meta"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-8 bg-slate-50/50 border-t border-slate-100 flex justify-end">
              <button
                onClick={onClose}
                className="px-8 py-3 bg-brand-sidebar text-brand-sky rounded-xl font-black text-[11px] uppercase tracking-widest hover:shadow-lg transition-all active:scale-[0.98]"
              >
                Concluir
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
