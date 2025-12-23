
import React, { createContext, useContext, useState, useEffect } from "react";
import { auth, onAuthStateChanged, getUserProfile, signOut as firebaseSignOut } from "../lib/firebase/client";
import { UserProfile } from "../types";

interface AuthContextType {
  user: any | null; // Objeto Auth do Firebase
  userData: UserProfile | null; // Dados estendidos do Firestore (Role, Tenant)
  loading: boolean;
  logout: () => Promise<void>;
  isSuperAdmin: boolean;
  isAdmin: boolean; // Tenant Admin
  permissionError?: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userData: null,
  loading: true,
  logout: async () => {},
  isSuperAdmin: false,
  isAdmin: false,
});

// Make children optional to ensure reliable prop inference in JSX across different TypeScript/React configurations
export function AuthProvider({ children }: { children?: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [userData, setUserData] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [permissionError, setPermissionError] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        setPermissionError(false);
        
        // Busca dados do perfil (Tenant, Role) no Firestore Real
        try {
            const profile = await getUserProfile(firebaseUser.uid);
            
            // @ts-ignore
            if (profile && profile.error === 'permission-denied') {
                console.error("Erro Crítico: Permissão negada ao ler perfil.");
                setPermissionError(true);
                setUserData(null);
            } else if (profile) {
                // @ts-ignore
                setUserData(profile);
            } else {
                console.warn("Perfil de usuário não encontrado no Firestore.");
                setUserData(null);
            }
        } catch (error) {
            console.error("Erro ao buscar perfil:", error);
            setUserData(null);
        }
      } else {
        setUser(null);
        setUserData(null);
        setPermissionError(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    await firebaseSignOut(auth);
    setUser(null);
    setUserData(null);
    setPermissionError(false);
  };

  // Helpers de permissão
  const isSuperAdmin = userData?.role === 'superadmin';
  const isAdmin = userData?.role === 'tenant_admin' || isSuperAdmin; // Superadmin também é admin

  const value = {
    user,
    userData,
    loading,
    logout,
    isSuperAdmin,
    isAdmin,
    permissionError
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
