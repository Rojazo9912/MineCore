'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Try to login first
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      // If login fails, try to sign up automatically (for demo purposes)
      if (signInError.message.includes('Invalid login credentials')) {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });

        if (signUpError) {
          console.warn("SignUp Error (bypassing for demo):", signUpError.message);
        }
      } else {
        console.warn("SignIn Error (bypassing for demo):", signInError.message);
      }
    }

    // Persist user UUID for offline PWA payloads
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { saveUserSession } = await import('@/lib/auth/session');
        saveUserSession(user.id, user.user_metadata?.full_name);
      }
    } catch {
      // Non-blocking — PWA will fall back to placeholder UUID
    }

    window.location.href = '/dashboard';
  };

  return (
    <div className="login-page">
      {/* Background grid */}
      <div className="login-bg-grid" aria-hidden="true" />

      {/* Ambient glow */}
      <div className="login-glow" aria-hidden="true" />

      <div className="login-container animate-fadein">
        {/* Logo */}
        <div className="login-logo">
          <div className="login-logo-icon">⛏️</div>
          <div>
            <div className="login-logo-name">MineCore</div>
            <div className="login-logo-sub">Control Operativo Minero</div>
          </div>
        </div>

        {/* Card */}
        <div className="login-card glass">
          <div className="login-card-header">
            <h1 className="login-title">Iniciar Sesión</h1>
            <p className="login-subtitle">
              Accede al panel de gestión de operaciones
            </p>
          </div>

          {error && (
            <div className="alert danger" role="alert" style={{ marginBottom: 'var(--space-4)' }}>
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="email" className="form-label required">
                Correo electrónico
              </label>
              <input
                id="email"
                type="email"
                className="form-input"
                placeholder="gerente@minaelsol.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label required">
                Contraseña
              </label>
              <input
                id="password"
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>

            <button
              id="btn-login"
              type="submit"
              className="btn btn-primary btn-lg w-full"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner" />
                  Verificando...
                </>
              ) : (
                <>
                  <span>🔐</span>
                  Ingresar al Panel
                </>
              )}
            </button>
          </form>

          <div className="login-divider">
            <span>o</span>
          </div>

          <Link
            href="/app"
            id="btn-field-app"
            className="btn btn-secondary w-full"
          >
            <span>📱</span>
            App de Campo (Jefes de Frente)
          </Link>

          <p className="login-help">
            ¿Problemas para ingresar?{' '}
            <a href="mailto:soporte@antigravity.app" className="login-link">
              Contactar soporte
            </a>
          </p>
        </div>

        {/* Security note */}
        <div className="login-security-note">
          <span>🔒</span>
          <span>Conexión cifrada · Datos aislados por empresa · Offline-first</span>
        </div>
      </div>

      <style>{`
        .login-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--bg-base);
          position: relative;
          overflow: hidden;
          padding: var(--space-6);
        }

        .login-bg-grid {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(245,158,11,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(245,158,11,0.03) 1px, transparent 1px);
          background-size: 48px 48px;
          pointer-events: none;
        }

        .login-glow {
          position: absolute;
          top: -20%;
          left: 50%;
          transform: translateX(-50%);
          width: 600px;
          height: 600px;
          background: radial-gradient(circle, rgba(245,158,11,0.08) 0%, transparent 60%);
          pointer-events: none;
        }

        .login-container {
          width: 100%;
          max-width: 420px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-6);
          position: relative;
          z-index: 1;
        }

        .login-logo {
          display: flex;
          align-items: center;
          gap: var(--space-3);
        }

        .login-logo-icon {
          width: 48px;
          height: 48px;
          background: linear-gradient(135deg, var(--brand-primary), var(--brand-primary-dark));
          border-radius: var(--radius-lg);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          box-shadow: var(--shadow-glow-amber);
        }

        .login-logo-name {
          font-size: var(--text-xl);
          font-weight: var(--font-bold);
          color: var(--text-primary);
          letter-spacing: -0.02em;
        }

        .login-logo-sub {
          font-size: var(--text-xs);
          color: var(--text-muted);
          font-weight: var(--font-medium);
        }

        .login-card {
          width: 100%;
          border-radius: var(--radius-2xl);
          padding: var(--space-8);
          display: flex;
          flex-direction: column;
          gap: var(--space-5);
        }

        .login-card-header {
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
          margin-bottom: var(--space-1);
        }

        .login-title {
          font-size: var(--text-2xl);
          font-weight: var(--font-bold);
          color: var(--text-primary);
          letter-spacing: -0.02em;
        }

        .login-subtitle {
          font-size: var(--text-sm);
          color: var(--text-muted);
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }

        .login-divider {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          color: var(--text-muted);
          font-size: var(--text-xs);
        }

        .login-divider::before,
        .login-divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: var(--bg-border);
        }

        .login-help {
          text-align: center;
          font-size: var(--text-xs);
          color: var(--text-muted);
        }

        .login-link {
          color: var(--brand-primary);
          font-weight: var(--font-medium);
        }

        .login-link:hover {
          text-decoration: underline;
        }

        .login-security-note {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--text-xs);
          color: var(--text-muted);
          opacity: 0.7;
        }
      `}</style>
    </div>
  );
}
