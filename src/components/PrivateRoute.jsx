import { Navigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import '../style.css'

function PrivateRoute({ children, adminOnly = false }) {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (adminOnly && !user?.is_staff) {
    return <Navigate to="/" />;
  }

  return children;
}

export default PrivateRoute;