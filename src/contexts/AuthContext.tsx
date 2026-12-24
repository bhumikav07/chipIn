
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type { Session, User } from "@supabase/supabase-js";

import {
  signIn as authSignIn,
  signUp as authSignUp,
  signOut as authSignOut,
  forgotPassword as authForgotPassword,
  resetPassword as authResetPassword,
} from "@/features/auth/services/authService";

import { supabase } from "@/lib/supabaseClient";

const RECOVERY_SESSION_KEY = "chipin_password_recovery";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isPasswordRecovery: boolean;

  signIn: (email: string, password: string) => Promise<void>;
  signUp: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<{
    user: User | null;
    session: Session | null;
  }>;
  signOut: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const [isPasswordRecovery, setIsPasswordRecovery] = useState(
    () =>
      sessionStorage.getItem(RECOVERY_SESSION_KEY) === "true"
  );

  useEffect(() => {
    let mounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!mounted) return;

      if (event === "PASSWORD_RECOVERY") {
        sessionStorage.setItem(RECOVERY_SESSION_KEY, "true");
        setIsPasswordRecovery(true);
      }

      if (event === "SIGNED_OUT") {
        sessionStorage.removeItem(RECOVERY_SESSION_KEY);
        setIsPasswordRecovery(false);
      }

      setSession(newSession);
      setUser(newSession?.user ?? null);
      setLoading(false);
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;

      if (error) {
        console.error("Unable to retrieve session:", error);
      }

      setSession(data.session);
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    sessionStorage.removeItem(RECOVERY_SESSION_KEY);
    setIsPasswordRecovery(false);

    await authSignIn(email, password);
  };

  const signUp = async (
    fullName: string,
    email: string,
    password: string
  ) => {
    return await authSignUp(fullName, email, password);
  };

  const signOut = async () => {
    await authSignOut();

    sessionStorage.removeItem(RECOVERY_SESSION_KEY);
    setIsPasswordRecovery(false);
  };

  const forgotPassword = async (email: string) => {
    await authForgotPassword(email);
  };

  const resetPassword = async (password: string) => {
    await authResetPassword(password);

    sessionStorage.removeItem(RECOVERY_SESSION_KEY);
    setIsPasswordRecovery(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isPasswordRecovery,
        signIn,
        signUp,
        signOut,
        forgotPassword,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within an AuthProvider"
    );
  }

  return context;
}
