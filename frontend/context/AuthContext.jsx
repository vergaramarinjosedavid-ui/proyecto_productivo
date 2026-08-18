"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabaseClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null); // fila de la tabla "usuarios"
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Restaura la sesión activa (si existe) al cargar la app
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else setLoading(false);
    });

    // Escucha cambios de sesión (login, logout, refresh de token)
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        if (session) fetchProfile(session.user.id);
        else {
          setProfile(null);
          setLoading(false);
        }
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  async function fetchProfile(userId) {
    const { data, error } = await supabase
      .from("usuarios")
      .select("*")
      .eq("idusuario", userId)
      .single();

    if (!error) setProfile(data);
    setLoading(false);
  }

  // 1. Registro: crea el usuario en auth.users y dispara el correo con el código de 6 dígitos
  async function signUp(nombres, apellidos, email, password) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { nombres, apellidos }, // llega a raw_user_meta_data, usado por el trigger de la BD
      },
    });
    if (error) throw new Error(error.message);
    return data;
  }

  // 2. Verificación del código de 6 dígitos recibido por correo
  async function verifyOtp(email, token) {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: "signup",
    });
    if (error) throw new Error(error.message);
    return data;
  }

  // Reenviar el código si el usuario no lo recibió o expiró
  async function resendOtp(email) {
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
    });
    if (error) throw new Error(error.message);
  }

  // 3. Login normal con email + contraseña
  async function login(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw new Error(error.message);
    return data;
  }

  // 4. Login con Google (solo clientes — los admin_gimnasio siguen usando
  // email/contraseña + clave de admin, porque Google no permite pedir esa
  // clave durante su flujo). Redirige a Google y luego vuelve a
  // /auth/callback, donde se retoma el flujo.
  async function loginWithGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) throw new Error(error.message);
  }
  // 5. Recuperar contraseña: manda un link mágico al correo
  async function resetPassword(email) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw new Error(error.message);
  }

  // 6. Establecer la nueva contraseña (se llama estando ya en /reset-password,
  // con la sesión temporal que Supabase activa al hacer clic en el link)
  async function updatePassword(newPassword) {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw new Error(error.message);
  }

  async function logout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        profile,
        loading,
        signUp,
        verifyOtp,
        resendOtp,
        login,
        loginWithGoogle,
        resetPassword,
        updatePassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de un <AuthProvider>");
  }
  return ctx;
}
