import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Guards private routes. While the auth state is still being restored
// from localStorage we show a lightweight loader instead of flashing a
// redirect; once resolved, unauthenticated users are sent to /login.
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) {
    return (
      <div className="full-page-loader">
        <span className="spinner" aria-hidden="true" />
        <span>Loading your session…</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
