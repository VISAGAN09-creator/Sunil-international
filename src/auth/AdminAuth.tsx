import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged, getIdTokenResult, type User } from "firebase/auth";
import { auth, firebaseConfigured } from "@/lib/firebase";

type AuthState = { user: User | null; isAdmin: boolean; loading: boolean; error: string };
const AuthContext = createContext<AuthState>({ user: null, isAdmin: false, loading: true, error: "" });

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, isAdmin: false, loading: true, error: "" });
  useEffect(() => {
    if (!auth) { setState({ user: null, isAdmin: false, loading: false, error: "Firebase is not configured." }); return; }
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) { if (active) setState({ user: null, isAdmin: false, loading: false, error: "" }); return; }
      try {
        const token = await getIdTokenResult(user, true);
        if (active) setState({ user, isAdmin: user.emailVerified && token.claims.admin === true, loading: false, error: "" });
      } catch {
        if (active) setState({ user, isAdmin: false, loading: false, error: "Could not verify administrator access." });
      }
    });
    return () => { active = false; unsubscribe(); };
  }, []);
  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export const useAdminAuth = () => useContext(AuthContext);
export { firebaseConfigured };
