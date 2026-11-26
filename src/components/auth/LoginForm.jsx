import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { Input } from "../common/Input";
import { Button } from "../common/Button";
import "./LoginForm.css";

import googleLogo from "../../assets/icons/google-icon.svg";

export function LoginForm({ onSuccess, onSwitchToRegister }) {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const result = login(email, password);

    if (!result.success) {
      setError(result.message);
      return;
    }

    if (onSuccess) {
      onSuccess();
    }
  };

  const handleGoogleLogin = () => {
    setError("");
    const result = login("admin@administrator.com", "admin123");
    if (result.success && onSuccess) {
      onSuccess();
    }
  };

  return (
    <div className="login-form-container">
        <h2 className="login-form-title">Bem-vindo de volta</h2>
        <p className="login-form-subtitle">
            Entre para acessar suas listas e comparações.
        </p>

        {error && <div className="login-form-error">{error}</div>}

        <form onSubmit={handleSubmit}>
            <Input
                id="login-email"
                label="E-mail"
                type="email"
                placeholder="seuemail@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
            />

            <Input
                id="login-password"
                label="Senha"
                type="password"
                placeholder="••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
            />

        <div className="login-form-options">
            <label className="login-form-remember">
                <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                />
                Manter conectado
            </label>

            <a href="#recuperar" className="login-form-forgot">
                Esqueci minha senha
            </a>
        </div>

        <Button type="submit" variant="primary" fullWidth>
            Entrar
        </Button>
      </form>

        <div className="login-form-divider">
            <span>ou</span>
        </div>

        <Button variant="secondary" fullWidth onClick={handleGoogleLogin}>
            <img src={googleLogo} alt="" width={18} height={18} />
                Continuar com o Google
        </Button>

        <p className="login-form-signup">
            Ainda não tem conta?{" "}
            {onSwitchToRegister ? (
                <button type="button" onClick={onSwitchToRegister}>
                    Criar conta grátis
                </button>
            ) : (
                <a href="#cadastro">Criar conta grátis</a>
            )}
        </p>
    </div>
  );
}