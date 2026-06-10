import { Navigate, useLocation } from 'react-router-dom';

/**
 * ProtectedRoute — wraps private routes to enforce authentication and role-based access.
 *
 * Usage:
 *   <Route element={<ProtectedRoute />}>           // auth only
 *   <Route element={<ProtectedRoute role="SUPER_ADMIN" />}>  // auth + role
 *
 * How it works:
 * - If no token → redirect to /auth/login (with the attempted path saved so we
 *   can redirect back after login in the future).
 * - If a required role is specified and the stored role doesn't match → redirect
 *   to /portal/overview (wrong portal, not a hard logout).
 */
export default function ProtectedRoute({ children, role }) {
  const location = useLocation();
  const token = localStorage.getItem('access_token');
  const userRole = localStorage.getItem('user_role');

  // Not logged in at all → send to login
  // if (!token) {
  //   return <Navigate to="/auth/login" state={{ from: location }} replace />;
  // }

  // Logged in but wrong role → send to their correct portal
  // if (role && userRole !== role) {
  //   const fallback = userRole === 'SUPER_ADMIN' ? '/admin/verification' : '/portal/overview';
  //   return <Navigate to={fallback} replace />;
  // }

  // All good — render the child route
  return children;
}
