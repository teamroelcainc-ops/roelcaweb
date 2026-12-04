// src/features/Login.tsx
import React, { useState } from 'react';
import { ArrowUpRight, Gift, Star, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { useCompany } from '../hooks/useCompany';
import { useAuth } from '../context/AuthContext';
import './Login.css';

interface LoginProps {
  onLoginSuccess: () => void;
}

// Lo que ofrece la app, en el panel de marca (izquierda).
const FEATURES: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Users, title: 'Gestiona tus clientes', text: 'Registra clientes y consulta su historial en un solo lugar.' },
  { icon: Star, title: 'Suma puntos', text: 'Carga un punto por cada compra y sigue su avance al próximo nivel.' },
  { icon: Gift, title: 'Entrega recompensas', text: 'Canjea el crédito a tiempo, antes de que los puntos venzan.' },
];

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const { company } = useCompany();
  // Motivo por el que AuthContext cerró la sesión (p. ej. usuario sin perfil).
  const { accesoDenegado } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState(''); // confirmación (ej. correo de recuperación enviado)
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMensaje('');
    setLoading(true);

    try {
      // 1. Validar credenciales en Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Comprobar que el usuario tiene perfil
      const userDoc = await getDoc(doc(db, 'usuarios', user.uid));
      // Sin perfil: AuthContext cierra la sesión y este formulario muestra el motivo.
      if (!userDoc.exists()) return;

      // 3. Acceso concedido: marcamos en línea
      await updateDoc(doc(db, 'usuarios', user.uid), {
        isOnline: true,
        ultimoAcceso: new Date().toISOString(),
      });

      onLoginSuccess();
    } catch (err: any) {
      console.error(err);
      setError('Correo o contraseña incorrectos. Por favor, verifica tus datos.');
    } finally {
      setLoading(false);
    }
  };

  // Envía el correo de recuperación de contraseña al email escrito en el formulario.
  const handlePasswordReset = async () => {
    setError('');
    setMensaje('');

    const correo = email.trim();
    if (!correo) {
      setError('Escribe tu correo electrónico en el campo de arriba y vuelve a pulsar "¿Olvidaste tu contraseña?".');
      return;
    }

    setResetLoading(true);
    try {
      await sendPasswordResetEmail(auth, correo);
      setMensaje(
        `Te enviamos un correo a ${correo} con el enlace para restablecer tu contraseña. Si no lo ves, revisa tu carpeta de spam o correo no deseado.`
      );
    } catch (err: any) {
      console.error(err);
      const code = err?.code ?? '';
      if (code === 'auth/invalid-email') {
        setError('El correo electrónico no tiene un formato válido.');
      } else if (code === 'auth/user-not-found') {
        setError('No encontramos una cuenta con ese correo electrónico.');
      } else if (code === 'auth/too-many-requests') {
        setError('Demasiados intentos. Espera unos minutos antes de volver a intentarlo.');
      } else {
        setError('No pudimos enviar el correo de recuperación. Inténtalo de nuevo en unos momentos.');
      }
    } finally {
      setResetLoading(false);
    }
  };

  const hayContacto = company.telefono || company.correo || company.direccion || company.sitioWeb;
  const contactoLinea = [company.telefono, company.correo].filter(Boolean).join(' · ');
  const avisoError = error || accesoDenegado;
  const inicial = company.nombre.trim().charAt(0).toUpperCase() || 'U';
  const textoBoton = loading ? 'Verificando acceso...' : 'Iniciar sesión';
  const textoRecuperar = resetLoading ? 'Enviando correo...' : '¿Olvidaste tu contraseña?';

  return (
    <main className="login-page">
      <div className="login-page__card">
        <section className="login-page__brand" aria-label={`Presentación de ${company.nombre}`}>
          {company.logoUrl ? (
            <div className="login-page__logo login-page__logo--image">
              <img className="login-page__logo-image" src={company.logoUrl} alt={company.nombre} />
            </div>
          ) : (
            <div className="login-page__logo">
              <span className="login-page__logo-initial" aria-hidden="true">{inicial}</span>
              <span className="login-page__logo-name">{company.nombre}</span>
            </div>
          )}

          <div className="login-page__welcome">
            <p className="login-page__welcome-title">Bienvenido de nuevo.</p>
            <p className="login-page__welcome-text">
              {company.eslogan || 'Retoma donde lo dejaste y sigue premiando a tus clientes.'}
            </p>
          </div>

          <ul className="login-page__features">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="login-page__feature">
                <span className="login-page__feature-icon" aria-hidden="true">
                  <Icon size={20} />
                </span>
                <div>
                  <strong className="login-page__feature-title">{title}</strong>
                  <p className="login-page__feature-text">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="login-page__form-panel">
          <div className="login-page__form-wrapper">
            <h1 className="login-page__title">
              Bienvenido de nuevo a <span className="login-page__title-brand">{company.nombre}</span>
            </h1>

            {avisoError && (
              <div className="login-page__notice login-page__notice--error" role="alert">
                {avisoError}
              </div>
            )}
            {mensaje && (
              <div className="login-page__notice login-page__notice--success" role="status">
                {mensaje}
              </div>
            )}

            <form className="login-page__form" onSubmit={handleSubmit}>
              <div className="login-page__field">
                <label className="login-page__label" htmlFor="login-email">Correo electrónico</label>
                <input
                  id="login-email"
                  type="email"
                  className="input login-page__input"
                  placeholder="tu@correo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>

              <div className="login-page__field">
                <label className="login-page__label" htmlFor="login-password">Contraseña</label>
                <input
                  id="login-password"
                  type="password"
                  className="input login-page__input"
                  placeholder="Escribe tu contraseña"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>

              <button
                type="button"
                className="login-page__forgot"
                onClick={handlePasswordReset}
                disabled={resetLoading || loading}
              >
                {textoRecuperar}
              </button>

              <button type="submit" className="login-page__submit" disabled={loading}>
                {textoBoton} <ArrowUpRight size={18} aria-hidden="true" />
              </button>
            </form>

            <p className="login-page__help">¿No tienes cuenta? Pídele acceso al administrador.</p>

            {hayContacto && (
              <address className="login-page__contact">
                {company.direccion && <span>{company.direccion}</span>}
                {contactoLinea && <span>{contactoLinea}</span>}
                {company.sitioWeb && <span>{company.sitioWeb}</span>}
              </address>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};
