import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FileUp, MessageSquarePlus, Compass } from 'lucide-react';

const Sidebar: React.FC = () => {
  const commonClasses = "flex items-center px-6 py-3 text-gray-200 hover:bg-gray-700 hover:text-white transition-colors duration-200";
  const activeClasses = "bg-gray-700 text-white";

  return (
    <div className="flex flex-col w-64 bg-gray-800 text-white">
      <div className="flex items-center justify-center h-20 border-b border-gray-700">
        <h1 className="text-2xl font-bold">Lead Detector</h1>
      </div>
      <nav className="flex-1 px-2 py-4 space-y-2">
        <NavLink
          to="/"
          className={({ isActive }) => `${commonClasses} ${isActive ? activeClasses : ''}`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="mx-4">Dashboard</span>
        </NavLink>
        <NavLink
          to="/discover"
          className={({ isActive }) => `${commonClasses} ${isActive ? activeClasses : ''}`}
        >
          <Compass className="w-5 h-5" />
          <span className="mx-4">Découverte</span>
        </NavLink>
        <NavLink
          to="/import"
          className={({ isActive }) => `${commonClasses} ${isActive ? activeClasses : ''}`}
        >
          <FileUp className="w-5 h-5" />
          <span className="mx-4">Importer un CSV</span>
        </NavLink>
        <NavLink
          to="/templates"
          className={({ isActive }) => `${commonClasses} ${isActive ? activeClasses : ''}`}
        >
          <MessageSquarePlus className="w-5 h-5" />
          <span className="mx-4">Modèles</span>
        </NavLink>
      </nav>
    </div>
  );
};

export default Sidebar;