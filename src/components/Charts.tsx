import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Transaction } from '../types/finance';
import { useMemo } from 'react';

interface ChartsProps {
  transactions: Transaction[];
}

const COLORS = ['#38bdf8', '#94a3b8', '#10b981', '#f43f5e', '#8b5cf6', '#06b6d4', '#ec4899', '#64748b'];

export default function FinancialCharts({ transactions }: ChartsProps) {
  const categoryData = useMemo(() => {
    // ... logic remains same
    const expenses = transactions.filter(t => t.type === 'expense');
    const categories = expenses.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  const monthlyData = useMemo(() => {
    const monthly = transactions.reduce((acc, t) => {
      const month = new Date(t.date).toLocaleString('pt-BR', { month: 'short' });
      if (!acc[month]) {
        acc[month] = { month, receitas: 0, despesas: 0 };
      }
      if (t.type === 'income') acc[month].receitas += t.amount;
      else acc[month].despesas += t.amount;
      return acc;
    }, {} as Record<string, { month: string; receitas: number; despesas: number }>);

    return Object.values(monthly);
  }, [transactions]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Category Breakdown */}
      <div className="card-theme p-6 h-[350px]">
        <h3 className="text-sm font-bold text-slate-700 mb-6 uppercase tracking-wider">Gastos por Categoria</h3>
        {categoryData.length > 0 ? (
          <ResponsiveContainer width="100%" height="80%">
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {categoryData.map((_entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-slate-400 italic">
            Adicione despesas para ver o gráfico
          </div>
        )}
      </div>

      {/* Monthly Trends */}
      <div className="card-theme p-6 h-[350px]">
        <h3 className="text-sm font-bold text-slate-700 mb-6 uppercase tracking-wider">Fluxo de Caixa Mensal</h3>
        {monthlyData.length > 0 ? (
          <ResponsiveContainer width="100%" height="80%">
            <BarChart data={monthlyData} barGap={8}>
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }} />
              <Tooltip 
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="receitas" fill="#38bdf8" radius={[4, 4, 0, 0]} name="Receitas" />
              <Bar dataKey="despesas" fill="#94a3b8" radius={[4, 4, 0, 0]} name="Despesas" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-slate-400 italic">
            Dados insuficientes para o gráfico mensal
          </div>
        )}
      </div>
    </div>
  );
}
