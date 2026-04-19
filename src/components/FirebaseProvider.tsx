import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth, googleProvider, signInWithPopup, signOut, signInWithEmailAndPassword } from '../lib/firebase';
import { Loader2 } from 'lucide-react';

interface AuthContextType {
  familyId: string | null;
  loading: boolean;
  loginWithCode: (code: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  familyId: null,
  loading: true,
  loginWithCode: () => {},
  logout: () => {},
});

export const useAuth = () => useContext(AuthContext);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [familyId, setFamilyId] = useState<string | null>(() => {
    return localStorage.getItem('finanzo_family_id');
  });
  const [loading, setLoading] = useState(false);

  const loginWithCode = (code: string) => {
    // Basic validation: permit most characters but ensure it's not empty and reasonable length
    const sanitizedCode = code.trim().toLowerCase();
    
    if (sanitizedCode.length < 3) {
      throw new Error("O código deve ter pelo menos 3 caracteres.");
    }

    if (sanitizedCode.includes('/')) {
      throw new Error("O código não pode conter o caractere '/'");
    }

    localStorage.setItem('finanzo_family_id', sanitizedCode);
    setFamilyId(sanitizedCode);
  };

  const logout = () => {
    localStorage.removeItem('finanzo_family_id');
    setFamilyId(null);
  };

  if (loading) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-slate-50 gap-4">
        <Loader2 className="w-10 h-10 text-brand-sky animate-spin" />
        <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Sincronizando Banco de Dados...</p>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ familyId, loading, loginWithCode, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
