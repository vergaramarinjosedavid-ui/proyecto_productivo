"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";

// Calcula si la suscripción sigue activa: tiempo_registrado + tiempo_duracion_inscripcion > ahora
function getSubscriptionStatus(profile) {
  if (!profile?.tiempo_registrado || !profile?.tiempo_duracion_inscripcion) {
    return null;
  }

  // tiempo_duracion_inscripcion llega como algo tipo "30 days" o "{days: 30}" según el driver
  const start = new Date(profile.tiempo_registrado);
  const intervalStr = String(profile.tiempo_duracion_inscripcion);
  const daysMatch = intervalStr.match(/(\d+)\s*day/);
  const days = daysMatch ? parseInt(daysMatch[1], 10) : 0;

  const end = new Date(start);
  end.setDate(end.getDate() + days);

  return {
    end,
    active: end.getTime() > Date.now(),
  };
}

export default function DashboardPage() {
  const { user, profile, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="auth-wrapper">
        <p className="auth-subtitle">Cargando...</p>
      </div>
    );
  }

  const subscription = getSubscriptionStatus(profile);

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h1 className="auth-title">
          Hola, {profile?.nombres || "usuario"} 👋
        </h1>
        <p className="auth-subtitle">Has iniciado sesión correctamente.</p>

        <div style={{ fontSize: 13, color: "var(--text-dim)", lineHeight: 1.8 }}>
          <p>Email: {profile?.correo}</p>
          <p>Apellidos: {profile?.apellidos}</p>
          <p>Tipo de usuario: {profile?.tipo_usuario}</p>
          {subscription && (
            <p>
              Suscripción:{" "}
              <strong style={{ color: subscription.active ? "#5bd48f" : "#ff6b6b" }}>
                {subscription.active ? "Activa" : "Vencida"}
              </strong>{" "}
              (vence el {subscription.end.toLocaleDateString()})
            </p>
          )}
        </div>

        <button className="btn-primary" onClick={logout} style={{ marginTop: 16 }}>
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}
