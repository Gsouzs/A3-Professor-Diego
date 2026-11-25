import { useNavigate } from "react-router-dom";
import { AuthLayout } from "../layouts/AuthLayout";
import { LoginForm } from "../components/auth/LoginForm";

export default function Login() {
  const navigate = useNavigate();

  const handleLoginSuccess = () => {
    navigate("/inicio");
  };

  return (
    <AuthLayout>
      <LoginForm onSuccess={handleLoginSuccess} />
    </AuthLayout>
  );
}