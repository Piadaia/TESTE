import { Trash2, Search, Filter, Pencil } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Transaction } from '../types/finance';
import { formatCurrency, formatDate, cn } from '../lib/utils';
import { useState } from 'react';

interface TransactionListProps {
  transactions: Transaction[];
  onDeleteTransaction: (id: string) => void;
  onEditTransaction: (transaction: Transaction) => void;
  title?: string;
}

export default function TransactionList({ transactions, onDeleteTransaction, onEditTransaction, title = "Últimas Transações" }: TransactionListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredTransactions = transactions
    .filter(t => 
      t.description.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (filterType === 'all' || t.type === filterType)
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="card-theme overflow-hidden flex flex-col h-full min-h-0">
      <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider">{title}</h2>
        
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-brand-sky transition-all"
            />
          </div>
          
          <div className="flex p-0.5 bg-slate-100 rounded-lg shrink-0">
            <button
              onClick={() => setFilterType('all')}
              className={cn(
                "px-2 py-1 rounded-md text-[10px] font-bold transition-all uppercase tracking-tighter",
                filterType === 'all' ? "bg-white text-brand-sidebar shadow-sm" : "text-slate-500"
              )}
            >
              All
            </button>
            <button
              onClick={() => setFilterType('income')}
              className={cn(
                "px-2 py-1 rounded-md text-[10px] font-bold transition-all uppercase tracking-tighter",
                filterType === 'income' ? "bg-white text-emerald-500 shadow-sm" : "text-slate-500"
              )}
            >
              In
            </button>
            <button
              onClick={() => setFilterType('expense')}
              className={cn(
                "px-2 py-1 rounded-md text-[10px] font-bold transition-all uppercase tracking-tighter",
                filterType === 'expense' ? "bg-white text-rose-500 shadow-sm" : "text-slate-500"
              )}
            >
              Out
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-y-auto max-h-[400px]">
        <div className="divide-y divide-slate-50">
          <AnimatePresence initial={false}>
            {filteredTransactions.map((transaction) => (
              <motion.div
                key={transaction.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="px-5 py-3.5 flex items-center justify-between hover:bg-slate-50/50 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-9 h-9 rounded-lg flex items-center justify-center shrink-0 shadow-sm",
                    transaction.type === 'income' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                  )}>
                    <Filter className="w-4 h-4 opacity-70" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-brand-sidebar leading-tight">{transaction.description}</p>
                    <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wide">
                      {transaction.category} • {formatDate(transaction.date)}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 sm:gap-3">
                  <span className={cn(
                    "text-sm font-extrabold mr-1",
                    transaction.type === 'income' ? "text-emerald-500" : "text-slate-900"
                  )}>
                    {transaction.type === 'income' ? '+' : '-'} {formatCurrency(transaction.amount)}
                  </span>
                  <div className="flex items-center transition-all shrink-0">
                    <AnimatePresence mode="wait">
                      {confirmDeleteId === transaction.id ? (
                        <motion.div 
                          key="confirm"
                          initial={{ opacity: 0, scale: 0.9, x: 20 }}
                          animate={{ opacity: 1, scale: 1, x: 0 }}
                          exit={{ opacity: 0, scale: 0.9, x: 20 }}
                          className="flex items-center gap-1 bg-rose-50 rounded-lg p-0.5 border border-rose-100 shadow-sm"
                        >
                          <button 
                            onClick={() => {
                              onDeleteTransaction(transaction.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-1 bg-rose-500 text-white text-[9px] font-black uppercase rounded-md hover:bg-rose-600 transition-colors"
                          >
                            Sim
                          </button>
                          <button 
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 text-slate-500 text-[9px] font-black uppercase rounded-md hover:bg-white hover:shadow-sm transition-all"
                          >
                            Não
                          </button>
                        </motion.div>
                      ) : (
                        <motion.div 
                          key="actions"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex items-center lg:opacity-0 lg:group-hover:opacity-100 transition-all"
                        >
                          <button
                            onClick={() => onEditTransaction(transaction)}
                            className="p-1.5 text-slate-300 hover:text-brand-sky transition-colors outline-none"
                            title="Editar"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(transaction.id)}
                            className="p-1.5 text-slate-300 hover:text-rose-500 transition-colors outline-none"
                            title="Excluir"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {filteredTransactions.length === 0 && (
            <div className="px-5 py-10 text-center text-slate-400 text-xs font-medium italic">
              Nenhuma transação encontrada.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
