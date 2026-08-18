"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../context/AuthContext";

// Supabase detecta la sesión automáticamente desde la URL al cargar esta
// página (detectSessionInUrl está activo por defecto en supabaseClient.js),
// lo cual dispara onAuthStateChange en AuthContext. Solo esperamos a que
// "loading" termine y redirigimos según si quedó sesión activa o no.
export default function AuthCallbackPage() {
  const { session, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      router.replace(session ? "/dashboard" : "/login");
    }
  }, [loading, session, router]);

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h1 className="auth-title">Conectando...</h1>
        <p className="auth-subtitle">Estamos validando tu sesión de Google.</p>
      </div>
    </div>
  );
}
