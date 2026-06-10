'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { saveUserSession } from '@/lib/auth/session';

const profiles = [
  { id: 'a123e456-e89b-12d3-a456-426614174001', name: 'R. Mamani', role: 'Jefe de Frente' },
  { id: 'b123e456-e89b-12d3-a456-426614174002', name: 'C. López', role: 'Jefe de Frente' },
  { id: 'c123e456-e89b-12d3-a456-426614174003', name: 'M. Quispe', role: 'Supervisor' },
  { id: 'd123e456-e89b-12d3-a456-426614174004', name: 'H. Torres', role: 'Operador Jumbo' },
];

export default function PwaLoginPage() {
  const router = useRouter();
  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [pin, setPin] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }));
      setCurrentDate(now.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handlePinClick = (digit: string) => {
    if (typeof window !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(40);
    }
    if (pin.length < 4) {
      setPin(prev => prev + digit);
    }
  };

  const handleClearPin = () => {
    if (typeof window !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(20);
    }
    setPin('');
  };

  const handleLogin = () => {
    if (pin.length === 4) {
      if (typeof window !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([60, 30, 60]);
      }
      
      const activeProfile = profiles.find(p => p.id === selectedUser);
      if (activeProfile) {
        saveUserSession(activeProfile.id, activeProfile.name);
      }

      setLoading(true);
      // Simulate auth delay and selfie capture
      setTimeout(() => {
        router.push('/app/turno');
      }, 1500);
    }
  };

  return (
    <div className="pwa-login-container">
      <div className="text-center mb-8 mt-4 animate-fadein">
        <div className="text-5xl font-mono font-bold text-primary tracking-tight">{currentTime}</div>
        <div className="text-sm text-muted capitalize">{currentDate}</div>
      </div>

      {!selectedUser ? (
        <div className="w-full max-w-md animate-fadein">
          <h2 className="text-center text-lg font-bold mb-6 text-secondary">¿Quién ingresa al turno?</h2>
          <div className="grid-2" style={{ gap: '16px' }}>
            {profiles.map((p) => (
              <button
                key={p.id}
                className="profile-card"
                onClick={() => setSelectedUser(p.id)}
              >
                <div className="profile-avatar">
                  {p.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="text-left">
                  <div className="font-bold text-primary">{p.name}</div>
                  <div className="text-xs text-muted">{p.role}</div>
                </div>
              </button>
            ))}
          </div>
          <div className="mt-8 text-center">
            <button className="btn btn-ghost text-sm text-muted">Soy otro usuario...</button>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-sm flex-col items-center animate-slidein">
          <button 
            className="btn btn-ghost text-xs text-muted mb-6 flex items-center gap-1"
            onClick={() => { setSelectedUser(null); setPin(''); }}
          >
            ← Volver a selección
          </button>

          <div className="text-center mb-6">
            <div className="profile-avatar mx-auto mb-2" style={{ width: '64px', height: '64px', fontSize: '24px' }}>
              {profiles.find(p => p.id === selectedUser)?.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="font-bold text-lg text-primary">{profiles.find(p => p.id === selectedUser)?.name}</div>
            <div className="text-sm text-muted">Ingresa tu PIN de 4 dígitos</div>
          </div>

          <div className="pin-dots mb-8">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className={`pin-dot ${i < pin.length ? 'filled' : ''}`} />
            ))}
          </div>

          <div className="pin-pad">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'].map((key) => (
              <button
                key={key}
                className={`pin-btn ${key === 'C' ? 'text-red' : key === 'OK' ? 'text-green font-bold bg-subtle' : ''}`}
                onClick={() => {
                  if (key === 'C') handleClearPin();
                  else if (key === 'OK') handleLogin();
                  else handlePinClick(key);
                }}
                disabled={loading || (key === 'OK' && pin.length < 4)}
              >
                {key}
              </button>
            ))}
          </div>

          {loading && (
            <div className="mt-6 flex flex-col items-center gap-2 text-amber animate-fadein">
              <span className="text-2xl">📷</span>
              <span className="text-sm font-semibold">Capturando evidencia...</span>
            </div>
          )}

          {!loading && (
            <div className="mt-6 text-center text-xs text-muted max-w-[200px]">
              Al presionar OK, se registrará una selfie automática como evidencia de tu acceso al turno.
            </div>
          )}
        </div>
      )}

      <div className="mt-auto pt-6 text-center text-[10px] text-muted opacity-50 font-mono">
        v1.0.0 — Offline Ready
      </div>

      <style>{`
        .pwa-login-container {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 32px 24px;
          background-color: var(--bg-base);
          background-image: radial-gradient(circle at top, rgba(245, 158, 11, 0.05) 0%, transparent 60%);
        }

        .profile-card {
          background: var(--bg-surface);
          border: 1px solid var(--bg-border);
          border-radius: var(--radius-xl);
          padding: 16px;
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .profile-card:active {
          transform: scale(0.96);
          background: var(--bg-subtle);
          border-color: var(--brand-primary);
        }

        .profile-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--bg-border), var(--bg-subtle));
          color: var(--text-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 16px;
          border: 2px solid var(--bg-base);
          box-shadow: 0 4px 10px rgba(0,0,0,0.5);
        }

        .pin-dots {
          display: flex;
          justify-content: center;
          gap: 16px;
        }

        .pin-dot {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          border: 2px solid var(--bg-border);
          transition: all 0.2s;
        }

        .pin-dot.filled {
          background-color: var(--brand-primary);
          border-color: var(--brand-primary);
          box-shadow: 0 0 10px rgba(245, 158, 11, 0.5);
        }

        .pin-pad {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          width: 100%;
          max-width: 280px;
        }

        .pin-btn {
          height: 72px;
          border-radius: var(--radius-full);
          border: 1px solid var(--bg-border);
          background: var(--bg-surface);
          color: var(--text-primary);
          font-size: 24px;
          font-weight: 500;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all var(--transition-fast);
          user-select: none;
          -webkit-tap-highlight-color: transparent;
        }

        .pin-btn:active:not(:disabled) {
          background: var(--bg-subtle);
          border-color: var(--brand-primary);
          box-shadow: 0 0 12px rgba(245, 158, 11, 0.3);
          transform: scale(0.92);
        }

        .pin-btn:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}
