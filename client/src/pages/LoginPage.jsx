import { GoogleLogin } from '@react-oauth/google';
import { useLocation, useNavigate } from 'react-router';
import useAuthStore from '../store/useAuthStore';

export default function LoginPage() {
  const loginWithGoogle = useAuthStore((state) => state.loginWithGoogle);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname;

  const roleRoutes = {
    MOVIEGOER: "/",
    THEATER_ADMIN: "/theater-admin/dashboard",
    SITE_ADMIN: "/site-admin/dashboard"
  }

  const handleSuccess = async (credentialResponse) => {
    try {
      const user = await loginWithGoogle(credentialResponse.credential, "MOVIEGOER");
      const destination = from || roleRoutes[user.role] || "/";
      navigate(destination, { replace: true });
    } catch (err) {
      console.error('Google login failed:', err.message);
    }
  };

  return (
    <section>
      <h1>Sign in to CineBook</h1>
      <GoogleLogin
        onSuccess={ handleSuccess }
        onError={ () => console.error('Google OAuth popup failed') }
        useOneTap
      />
    </section>
  );
}
