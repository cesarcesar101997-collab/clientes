import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { User, UserRole } from './types';
import { Login } from './pages/Login';
import { Layout } from './components/Layout';
import { Clients } from './pages/Clients';
import { Incidents } from './pages/Incidents';
import { SupervisorForm } from './pages/SupervisorForm';
import { ModRequestForm } from './pages/ModRequestForm';
import { Dashboard } from './pages/Dashboard';

const USER_KEY = 'trackmaster_user';

export default function App() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem(USER_KEY);
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (u: User) => {
    setUser(u);
    localStorage.setItem(USER_KEY, JSON.stringify(u));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem(USER_KEY);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <HashRouter>
      <Layout user={user} onLogout={handleLogout}>
        <Routes>
          <Route path="/" element={user.role === UserRole.ADMIN ? <Dashboard /> : <Navigate to="/incidents" />} />
          <Route path="/clients" element={user.role === UserRole.ADMIN ? <Clients /> : <Navigate to="/" />} />
          <Route path="/incidents" element={<Incidents user={user} />} />
          <Route path="/visits" element={user.role === UserRole.ADMIN ? <SupervisorForm user={user} /> : <Navigate to="/" />} />
          <Route path="/modifications" element={<ModRequestForm user={user} />} />
          <Route path="/reports" element={(user.role === UserRole.ADMIN || user.role === UserRole.ENTRENADOR) ? <Dashboard /> : <Navigate to="/" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}
