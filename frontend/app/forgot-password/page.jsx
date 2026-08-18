"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "../../context/AuthContext";

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await resetPassword(email);
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h1 className="auth-title">Recuperar contraseña</h1>

        {sent ? (
          <p className="auth-subtitle">
            Si el correo <strong>{email}</strong> tiene una cuenta, te
            enviamos un link para cambiar tu contraseña. Revisa tu bandeja
            de entrada (y spam).
          </p>
        ) : (
          <>
            <p className="auth-subtitle">
              Escribe tu correo y te mandamos un link para restablecerla.
            </p>

            {error && <div className="error-box">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="email">Correo</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <button className="btn-primary" type="submit" disabled={submitting}>
                {submitting ? "Enviando..." : "Enviar link"}
              </button>
            </form>
          </>
        )}

        <p className="auth-footer">
          <Link href="/login">Volver a iniciar sesión</Link>
        </p>
      </div>
    </div>
  );
}