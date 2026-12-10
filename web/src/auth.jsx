import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "./supabase.js";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const value = {
    user: session?.user ?? null,
    ready,
    login: (email, password, captchaToken) => supabase.auth.signInWithPassword({ email, password, options: { captchaToken } }),
    signup: (email, password, captchaToken) => supabase.auth.signUp({ email, password, options: { captchaToken } }),
    sendReset: (email, captchaToken) => supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + "/reset", captchaToken }),
    setPassword: (password) => supabase.auth.updateUser({ password }),
    logout: () => supabase.auth.signOut(),
    deleteAccount: async () => {
      const { error } = await supabase.rpc("delete_my_account");
      if (!error) await supabase.auth.signOut({ scope: "local" });
      return { error };
    },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
