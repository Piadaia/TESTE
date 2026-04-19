/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Transaction, BudgetGoal } from './types/finance';
import SummaryCards from './components/SummaryCards';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import FinancialCharts from './components/Charts';
import NotificationSystem, { Notification } from './components/NotificationSystem';
import NotificationSettings, { NotificationPrefs } from './components/NotificationSettings';
import BudgetSettings from './components/BudgetSettings';
import { Wallet, LayoutDashboard, History, Settings, Menu, X, Bell, LogOut, Target } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { useAuth } from './components/FirebaseProvider';
import Login from './components/Login';
import { handleFirestoreError } from './lib/firestoreUtils';
import { 
  db, 
  collection, 
  query, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  setDoc,
  doc, 
  serverTimestamp 
} from './lib/firebase';

// Mock initial data
const INITIAL_DATA: Transaction[] = [
  { id: '1', description: 'Salário Mensal', amount: 5000, type: 'income', category: 'Salário', date: '2026-04-01' },
  { id: '2', description: 'Aluguel', amount: 1500, type: 'expense', category: 'Moradia', date: '2026-04-05' },
  { id: '3', description: 'Mercado Semanal', amount: 450, type: 'expense', category: 'Alimentação', date: '2026-04-10' },
  { id: '4', description: 'Projeto Freelance', amount: 1200, type: 'income', category: 'Freelance', date: '2026-04-12' },
  { id: '5', description: 'Combustível', amount: 200, type: 'expense', category: 'Transporte', date: '2026-04-15' },
];

export default function App() {
  const { familyId, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'transactions'>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isBudgetOpen, setIsBudgetOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgetGoals, setBudgetGoals] = useState<BudgetGoal[]>([]);
  const migrationStarted = useRef(false);
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPrefs>(() => {
    const saved = localStorage.getItem('finanzo_notification_prefs');
    return saved ? JSON.parse(saved) : {
      fixedExpensesEnabled: true,
      budgetAlertsEnabled: true,
      dailySummaryEnabled: false,
      alertThreshold: 80
    };
  });

  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem('finanzo_notifications');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('finanzo_notification_prefs', JSON.stringify(notificationPrefs));
  }, [notificationPrefs]);

  useEffect(() => {
    localStorage.setItem('finanzo_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Sync Transactions from Shared Family Path
  useEffect(() => {
    if (!familyId) return;

    // Sincronizar Transações
    const q = query(collection(db, `families/${familyId}/transactions`));
    const unsubscribeTransactions = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Transaction[];
      setTransactions(data);
    }, (error) => {
      console.error("Firestore sync error:", error);
    });

    // Sincronizar Metas de Orçamento
    const goalsRef = doc(db, `families/${familyId}/settings/budget_goals`);
    const unsubscribeGoals = onSnapshot(goalsRef, (snapshot) => {
      if (snapshot.exists()) {
        setBudgetGoals(snapshot.data().goals || []);
      }
    });

    return () => {
      unsubscribeTransactions();
      unsubscribeGoals();
    };
  }, [familyId]);

  // One-time migration for either of you
  useEffect(() => {
    const migrate = async () => {
      if (familyId && !migrationStarted.current) {
        const saved = localStorage.getItem('finanzo_transactions');
        if (saved) {
          // Prevent double trigger immediately
          migrationStarted.current = true;
          const localData: Transaction[] = JSON.parse(saved);
          
          if (localData.length > 0) {
            // Remove from localStorage BEFORE the loop to prevent re-triggering on fast re-renders
            localStorage.removeItem('finanzo_transactions');
            
            console.log(`Iniciando migração de ${localData.length} transações para a nuvem...`);
            
            for (const t of localData) {
              const { id, ...rest } = t;
              try {
                // Only migrate real user data, skip mock IDs if necessary (but here we'll migrate everything once)
                await addDoc(collection(db, `families/${familyId}/transactions`), {
                  ...rest,
                  createdAt: serverTimestamp(),
                  updatedAt: serverTimestamp()
                });
              } catch (error) {
                console.error("Erro ao migrar transação:", error);
              }
            }
            console.log("Migração concluída com sucesso.");
          }
        }
      }
    };
    migrate();
  }, [familyId]);

  const budgetGoalsMemo = useMemo(() => budgetGoals, [budgetGoals]);

  // Notification Engine
  useEffect(() => {
    const newNotifs: Notification[] = [];
    const today = new Date();
    
    // Check Fixed Expenses
    if (notificationPrefs.fixedExpensesEnabled) {
      transactions.forEach(t => {
        if (t.type === 'expense' && t.isFixed) {
          const expenseDate = new Date(t.date);
          const diffDays = Math.ceil((expenseDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
          
          if (diffDays > 0 && diffDays <= 3) {
            const id = `fixed-${t.id}-${t.date}`;
            if (!notifications.some(n => n.id === id)) {
              newNotifs.push({
                id,
                title: 'Gasto Fixo Próximo',
                message: `${t.description} de € ${t.amount.toFixed(2)} vence em ${diffDays} dia(s).`,
                type: 'warning',
                timestamp: new Date().toISOString(),
                read: false
              });
            }
          }
        }
      });
    }

    // Check Budget Goals
    if (notificationPrefs.budgetAlertsEnabled) {
      const expensesByCategory = transactions
        .filter(t => t.type === 'expense')
        .reduce((acc, t) => {
          acc[t.category] = (acc[t.category] || 0) + t.amount;
          return acc;
        }, {} as Record<string, number>);

      budgetGoalsMemo.forEach(goal => {
        const spent = expensesByCategory[goal.category] || 0;
        const percentage = (spent / goal.limit) * 100;
        
        if (percentage >= notificationPrefs.alertThreshold) {
          const id = `budget-${goal.category}-${percentage >= 100 ? 'exceeded' : 'near'}`;
          if (!notifications.some(n => n.id === id)) {
            newNotifs.push({
              id,
              title: percentage >= 100 ? 'Limite Excedido' : 'Limite Próximo',
              message: `Seus gastos em ${goal.category} atingiram ${percentage.toFixed(0)}% da meta mensal.`,
              type: percentage >= 100 ? 'alert' : 'warning',
              timestamp: new Date().toISOString(),
              read: false
            });
          }
        }
      });
    }

    if (newNotifs.length > 0) {
      setNotifications(prev => [...newNotifs, ...prev]);
    }
  }, [transactions, notificationPrefs, budgetGoals]);

  const dashboardTransactions = useMemo(() => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return [...transactions]
      .filter(t => new Date(t.date) >= thirtyDaysAgo)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions]);

  const summary = useMemo(() => {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);
    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    const fixedExpenses = transactions
      .filter(t => t.type === 'expense' && t.isFixed)
      .reduce((acc, t) => acc + t.amount, 0);
    return {
      income,
      expenses,
      fixedExpenses,
      balance: income - expenses
    };
  }, [transactions]);

  const addTransaction = async (newTransaction: Omit<Transaction, 'id'>) => {
    if (!familyId) return;
    setIsSyncing(true);
    try {
      // Garantir que o documento da família existe para visibilidade no console
      await setDoc(doc(db, 'families', familyId), {
        updatedAt: serverTimestamp()
      }, { merge: true });

      const docRef = await addDoc(collection(db, `families/${familyId}/transactions`), {
        ...newTransaction,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      showToast('Transação salva com sucesso!');
    } catch (error: any) {
      console.error("Erro detalhado do Firebase:", error);
      
      let errorMsg = 'Erro ao salvar transação.';
      if (error?.code === 'permission-denied') {
        errorMsg = 'Acesso Negado: Verifique as Regras no console do Firebase.';
      } else if (error?.message?.includes('offline')) {
        errorMsg = 'Sem conexão ou Banco não inicializado no Firebase.';
      }
      
      showToast(errorMsg, 'error');
      handleFirestoreError(error, 'create', `families/${familyId}/transactions`);
    } finally {
      setIsSyncing(false);
    }
  };

  const updateTransaction = async (id: string, updatedTransaction: Omit<Transaction, 'id'>) => {
    if (!familyId) return;
    setIsSyncing(true);
    try {
      const docRef = doc(db, `families/${familyId}/transactions`, id);
      await updateDoc(docRef, {
        ...updatedTransaction,
        updatedAt: serverTimestamp()
      });
      showToast('Transação atualizada!');
    } catch (error) {
      handleFirestoreError(error, 'update', `families/${familyId}/transactions/${id}`);
      showToast('Erro ao atualizar.', 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  const deleteTransaction = async (id: string) => {
    if (!familyId) return;
    try {
      const docRef = doc(db, `families/${familyId}/transactions`, id);
      await deleteDoc(docRef);
    } catch (error) {
      handleFirestoreError(error, 'delete', `families/${familyId}/transactions/${id}`);
    }
  };

  const updateBudgetGoals = async (newGoals: BudgetGoal[]) => {
    if (!familyId) return;
    try {
      const goalsRef = doc(db, `families/${familyId}/settings/budget_goals`);
      await setDoc(goalsRef, { goals: newGoals });
      showToast('Metas atualizadas!');
    } catch (error) {
      console.error("Erro ao salvar metas:", error);
      showToast('Erro ao salvar metas.', 'error');
    }
  };

  const NavContent = () => (
    <>
      <div className="flex items-center gap-3 text-brand-sky font-bold text-xl mb-10">
        <div className="w-8 h-8 rounded bg-brand-sky/20 flex items-center justify-center">
          <Wallet className="w-5 h-5 text-brand-sky" />
        </div>
        <span>FinançasPro</span>
      </div>
      
      <nav className="flex-1 space-y-2">
        <button 
          onClick={() => { setActiveTab('dashboard'); setIsMobileMenuOpen(false); }} 
          className={cn(
            "w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all group",
            activeTab === 'dashboard' ? "bg-brand-sidebar-active text-brand-sky" : "text-slate-400 hover:text-slate-100 hover:bg-brand-sidebar-active/50"
          )}
        >
          <LayoutDashboard size={20} />
          Dashboard
        </button>
        <button 
          onClick={() => { setActiveTab('transactions'); setIsMobileMenuOpen(false); }} 
          className={cn(
            "w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all group",
            activeTab === 'transactions' ? "bg-brand-sidebar-active text-brand-sky" : "text-slate-400 hover:text-slate-100 hover:bg-brand-sidebar-active/50"
          )}
        >
          <History size={20} />
          Transações
        </button>
        <button 
          onClick={() => { setActiveTab('dashboard'); setIsBudgetOpen(true); setIsMobileMenuOpen(false); }} 
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-brand-sidebar-active/50 font-bold text-sm transition-all group"
        >
          <Target size={20} />
          Metas Mensais
        </button>
        <button 
          onClick={() => { setIsMobileMenuOpen(false); setIsSettingsOpen(true); }}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-brand-sidebar-active/50 font-medium text-sm transition-all group"
        >
          <Settings size={20} />
          Configurações
        </button>

        <button 
          onClick={logout}
          className="w-full lg:hidden flex items-center gap-3 px-4 py-3 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 font-bold text-sm transition-all group mt-auto"
        >
          <LogOut size={20} />
          Sair da Conta
        </button>
      </nav>

      <div className="mt-6 p-4 bg-brand-sidebar-active rounded-xl border border-slate-800/50">
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Patrimônio Líquido</p>
        <p className="text-lg font-bold text-brand-sky">
          {new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(summary.balance)}
        </p>
      </div>
    </>
  );

  if (!familyId) return <Login />;

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-brand-slate-bg font-sans text-brand-text overflow-hidden">
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden lg:flex w-[240px] bg-brand-sidebar text-slate-50 p-8 flex-col shrink-0">
        <NavContent />
      </aside>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-brand-sidebar/60 backdrop-blur-sm z-50 lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 w-[280px] bg-brand-sidebar text-slate-50 p-8 flex flex-col z-50 lg:hidden"
            >
              <button 
                onClick={() => setIsMobileMenuOpen(false)}
                className="absolute top-6 right-6 p-2 text-slate-400 hover:text-white"
              >
                <X size={24} />
              </button>
              <NavContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between p-4 bg-white border-b border-brand-border sticky top-0 z-30">
          <button 
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 text-brand-sidebar hover:bg-slate-100 rounded-lg transition-all"
          >
            <Menu size={24} />
          </button>
          
          <div className="flex items-center gap-2 text-brand-sidebar font-bold">
            <Wallet className="w-5 h-5 text-brand-sky" />
            <span>FinançasPro</span>
          </div>

          <img 
            src="https://picsum.photos/seed/user/100/100" 
            className="w-8 h-8 rounded-lg" 
            alt="Avatar" 
            referrerPolicy="no-referrer"
          />
        </header>

        <div className="p-6 lg:p-12">
          <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
            <div>
              <motion.h1 
                key={activeTab}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-2xl font-bold text-brand-sidebar capitalize"
              >
                {activeTab === 'dashboard' ? 'Visão Geral' : 'Histórico Completo'}
              </motion.h1>
              <p className="text-brand-muted text-sm font-medium">Outubro, 2023</p>
            </div>
            
            <div className="flex items-center gap-4">
              <NotificationSystem 
                notifications={notifications}
                onMarkAsRead={(id) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))}
                onClearAll={() => setNotifications([])}
              />
              
              <div className="hidden sm:flex items-center gap-4">
                <div className="text-right flex flex-col justify-center">
                  <p className="text-xs text-brand-sky font-bold uppercase tracking-widest">Painel da Família</p>
                  <p className="text-sm font-bold text-brand-sidebar">{familyId}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-brand-sky/20 flex items-center justify-center border-2 border-white shadow-sm">
                  <Wallet className="w-5 h-5 text-brand-sky" />
                </div>
                <button 
                  onClick={logout}
                  className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                  title="Trocar Código"
                >
                  <LogOut size={20} />
                </button>
              </div>
            </div>
          </header>

          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: 50, x: '-50%' }}
                animate={{ opacity: 1, y: 0, x: '-50%' }}
                exit={{ opacity: 0, y: 50, x: '-50%' }}
                className={cn(
                  "fixed bottom-10 left-1/2 -translate-x-1/2 px-6 py-3 rounded-2xl shadow-2xl z-[100] font-bold text-sm border-2",
                  toast.type === 'success' ? "bg-emerald-500 text-white border-emerald-400" : "bg-rose-500 text-white border-rose-400"
                )}
              >
                {toast.message}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="max-w-6xl mx-auto space-y-8">
            <AnimatePresence mode="wait">
              {activeTab === 'dashboard' ? (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-8"
                >
                  {/* Global Summary Cards */}
                  <SummaryCards 
                    income={summary.income} 
                    expenses={summary.expenses} 
                    fixedExpenses={summary.fixedExpenses}
                    balance={summary.balance} 
                  />

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-8">
                      {/* Interactive Charts */}
                      <FinancialCharts transactions={transactions} />
                      
                      <TransactionList 
                        transactions={dashboardTransactions} 
                        onDeleteTransaction={deleteTransaction} 
                        onEditTransaction={setEditingTransaction}
                        title="Transações (30 dias)"
                      />
                    </div>

                    <div className="lg:col-span-1 space-y-8">
                      <TransactionForm 
                        onAddTransaction={addTransaction} 
                        onUpdateTransaction={updateTransaction}
                        editingTransaction={editingTransaction}
                        setEditingTransaction={setEditingTransaction}
                        isSubmitting={isSyncing}
                      />
                      
                      {/* Budget Goals - Theme style */}
                      <div className="card-theme p-6">
                        <div className="flex items-center justify-between mb-6">
                          <h3 className="font-bold text-slate-700 uppercase tracking-wider text-sm">Metas de Orçamento</h3>
                          <button 
                            onClick={() => setIsBudgetOpen(true)}
                            className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-brand-sky transition-all"
                            title="Editar Metas"
                          >
                            <Settings size={14} />
                          </button>
                        </div>
                        
                        <div className="space-y-6">
                          {budgetGoals.length === 0 ? (
                            <div className="text-center py-4 space-y-3">
                              <p className="text-[10px] text-slate-400 font-bold uppercase">Nenhuma meta definida</p>
                              <button 
                                onClick={() => setIsBudgetOpen(true)}
                                className="text-[10px] bg-brand-sky/10 text-brand-sky px-4 py-2 rounded-lg font-black uppercase tracking-widest hover:bg-brand-sky/20 transition-all"
                              >
                                Configurar Agora
                              </button>
                            </div>
                          ) : (
                            budgetGoals.map(goal => {
                              const spent = transactions
                                .filter(t => t.type === 'expense' && t.category === goal.category)
                                .reduce((acc, t) => acc + t.amount, 0);
                              const percentage = Math.min((spent / goal.limit) * 100, 100);
                              const isOver = spent > goal.limit;

                              return (
                                <div key={goal.category} className="space-y-2">
                                  <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase">
                                    <span>{goal.category}</span>
                                    <span className={cn(isOver ? "text-rose-500" : "text-slate-500")}>
                                      € {spent.toFixed(0)} / € {goal.limit.toFixed(0)}
                                    </span>
                                  </div>
                                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                    <motion.div 
                                      initial={{ width: 0 }}
                                      animate={{ width: `${percentage}%` }}
                                      className={cn(
                                        "h-full rounded-full transition-all duration-1000",
                                        percentage > 100 ? "bg-rose-500" : percentage > 80 ? "bg-amber-400" : "bg-brand-sky"
                                      )}
                                    ></motion.div>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>

                      {/* Quick Info */}
                      <div className="bg-brand-sidebar rounded-2xl p-6 text-white overflow-hidden relative shadow-xl">
                        <div className="relative z-10">
                          <h4 className="font-bold text-lg mb-2 text-brand-sky">Dica Financeira</h4>
                          <p className="text-slate-400 text-xs leading-relaxed mb-4">
                            Tente manter suas despesas fixas abaixo de 50% da sua renda total para garantir saúde financeira.
                          </p>
                          <button className="text-[10px] font-bold uppercase tracking-widest bg-white/10 hover:bg-brand-sky/20 hover:text-brand-sky px-4 py-2 rounded-lg transition-all">
                            Explorar Mentor
                          </button>
                        </div>
                        <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-brand-sky/10 rounded-full blur-2xl" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="transactions"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <TransactionList 
                    transactions={transactions} 
                    onDeleteTransaction={deleteTransaction} 
                    onEditTransaction={setEditingTransaction}
                  />
                  <div className="fixed bottom-8 right-8 lg:hidden">
                    <TransactionForm 
                      onAddTransaction={addTransaction} 
                      onUpdateTransaction={updateTransaction}
                      editingTransaction={editingTransaction}
                      setEditingTransaction={setEditingTransaction}
                      isSubmitting={isSyncing}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <NotificationSettings 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        prefs={notificationPrefs}
        onUpdatePrefs={setNotificationPrefs}
      />

      <BudgetSettings 
        isOpen={isBudgetOpen}
        onClose={() => setIsBudgetOpen(false)}
        goals={budgetGoals}
        onUpdateGoals={updateBudgetGoals}
      />
    </div>
  );
}
