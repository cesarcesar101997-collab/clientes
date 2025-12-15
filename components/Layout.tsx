import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { LogOut, Users, AlertTriangle, UserCheck, FileText, BarChart2, Menu, X, MapPin } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
  user: User;
  onLogout: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, user, onLogout }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const MenuItem = ({ path, icon: Icon, label }: { path: string; icon: any; label: string }) => {
    const isActive = location.pathname === path;
    return (
      <button
        onClick={() => {
          navigate(path);
          setIsSidebarOpen(false);
        }}
        className={`flex items-center w-full px-4 py-3 mb-1 text-sm font-medium rounded-lg transition-colors ${
          isActive
            ? 'bg-accent text-white'
            : 'text-gray-300 hover:bg-gray-800 hover:text-white'
        }`}
      >
        <Icon size={20} className="mr-3" />
        {label}
      </button>
    );
  };

  const isAdmin = user.role === UserRole.ADMIN;
  const isDriver = user.role === UserRole.ENTREGADOR;
  const isTrainer = user.role === UserRole.ENTRENADOR;

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-primary text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between h-16 px-6 bg-secondary">
          <span className="text-xl font-bold tracking-wider">TrackMaster</span>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-2 overflow-y-auto">
          {/* Dashboard - Admin Only */}
          {isAdmin && <MenuItem path="/" icon={BarChart2} label="Panel Principal" />}
          
          {/* Incidents - Everyone except purely administrative roles if any, but driver/admin can see */}
          {(isAdmin || isDriver || isTrainer) && (
             <MenuItem path="/incidents" icon={AlertTriangle} label="Reg. Rechazo" />
          )}

           {/* Client Mods - Everyone */}
           {(isAdmin || isDriver || isTrainer) && (
             <MenuItem path="/modifications" icon={MapPin} label="Solic. Modificar" />
          )}

          {/* Supervisor Visits - Admin Only based on description grouping */}
          {isAdmin && <MenuItem path="/visits" icon={UserCheck} label="Visita Supervisor" />}

          {/* Client DB - Admin Only */}
          {isAdmin && <MenuItem path="/clients" icon={Users} label="Base Clientes" />}

          {/* Reports - Admin & Trainer */}
          {(isAdmin || isTrainer) && <MenuItem path="/reports" icon={FileText} label="Reportes & Historial" />}

        </nav>

        <div className="p-4 border-t border-gray-700 bg-secondary">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-sm font-medium text-white">Usuario</p>
              <p className="text-xs text-gray-400 capitalize">{user.role.toLowerCase()}</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center justify-center w-full px-4 py-2 text-sm text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors"
          >
            <LogOut size={16} className="mr-2" />
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center justify-between h-16 px-6 bg-white border-b shadow-sm lg:hidden">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="text-gray-500 hover:text-gray-700 focus:outline-none"
          >
            <Menu size={24} />
          </button>
          <span className="text-lg font-semibold text-gray-800">TrackMaster</span>
          <div className="w-6" /> {/* Spacer */}
        </header>

        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
};
