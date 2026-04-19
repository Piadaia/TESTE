import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';

interface SummaryCardsProps {
  income: number;
  expenses: number;
  fixedExpenses: number;
  balance: number;
}

export default function SummaryCards({ income, expenses, fixedExpenses, balance }: SummaryCardsProps) {
  const cards = [
    {
      title: 'Saldo em Conta',
      amount: balance,
      icon: Wallet,
      color: 'text-slate-900',
      trend: '+2.4% este mês',
      trendClass: 'text-emerald-500'
    },
    {
      title: 'Despesas Fixas',
      amount: fixedExpenses,
      icon: Wallet,
      color: 'text-indigo-600',
      trend: 'Comprometido',
      trendClass: 'text-indigo-400'
    },
    {
      title: 'Receitas (Total)',
      amount: income,
      icon: TrendingUp,
      color: 'text-slate-900',
      trend: 'No plano',
      trendClass: 'text-emerald-500'
    },
    {
      title: 'Despesas (Total)',
      amount: expenses,
      icon: TrendingDown,
      color: 'text-rose-500',
      trend: '-12% vs Setembro',
      trendClass: 'text-rose-500'
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => (
        <motion.div
          key={card.title}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="card-theme p-6"
          id={`summary-card-${index}`}
        >
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
            {card.title}
          </p>
          <span className={cn("text-3xl font-extrabold tracking-tight block", card.color)}>
            {formatCurrency(card.amount)}
          </span>
          <div className={cn("mt-2 text-xs font-bold flex items-center gap-1", card.trendClass)}>
            {card.trend}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
