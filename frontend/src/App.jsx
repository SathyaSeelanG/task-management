import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { api, getToken, setToken } from './api';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(() => Boolean(getToken()));

  useEffect(() => {
    if (!getToken()) return;
    api
      .me()
      .then((res) => setUser(res.user))
      .catch(() => {
        setToken(null);
        setUser(null);
      })
      .finally(() => setChecking(false));
  }, []);

  const handleLogout = () => {
    setToken(null);
    setUser(null);
  };

  if (checking) {
    return <div className="login-shell">Checking session...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to={user.role === 'admin' ? '/admin' : '/tasks'} replace />
            ) : (
              <LoginPage onLogin={setUser} />
            )
          }
        />
        <Route
          path="/admin"
          element={
            !user ? (
              <Navigate to="/login" replace />
            ) : user.role !== 'admin' ? (
              <Navigate to="/tasks" replace />
            ) : (
              <AdminDashboard user={user} onLogout={handleLogout} />
            )
          }
        />
        <Route
          path="/tasks"
          element={
            !user ? (
              <Navigate to="/login" replace />
            ) : user.role === 'admin' ? (
              <Navigate to="/admin" replace />
            ) : (
              <UserDashboard user={user} onLogout={handleLogout} />
            )
          }
        />
        <Route
          path="*"
          element={
            <Navigate
              to={user ? (user.role === 'admin' ? '/admin' : '/tasks') : '/login'}
              replace
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
