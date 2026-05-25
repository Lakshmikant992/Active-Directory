import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Users, Users2, FolderTree, ScrollText, BarChart3, Menu, X } from 'lucide-react';
import { useState } from 'react';

export const Sidebar = () => {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: BarChart3 },
    { name: 'Users', path: '/users', icon: Users },
    { name: 'Groups', path: '/groups', icon: Users2 },
    { name: 'OUs', path: '/ous', icon: FolderTree },
    { name: 'Audit Logs', path: '/audit', icon: ScrollText },
  ];

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setOpen(!open)}
        className="md:hidden fixed bottom-6 right-6 z-40 bg-gradient-to-br from-primary-600 to-primary-700 text-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all active:scale-95"
      >
        {open ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside
        className={`${
          open ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 fixed md:static left-0 top-0 w-64 h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 text-white transition-transform duration-300 z-30 border-r border-gray-700`}
      >
        <div className="p-6">
          {/* Sidebar Header */}
          <div className="mb-8">
            <h1 className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-primary-300 mb-1">
              Navigation
            </h1>
            <p className="text-xs text-gray-400">Main Menu</p>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                    isActive
                      ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`}
                >
                  <Icon size={20} className={isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'} />
                  <span className="font-medium">{item.name}</span>
                  {isActive && (
                    <div className="ml-auto w-2 h-2 bg-white rounded-full"></div>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Sidebar Footer Info */}
          <div className="absolute bottom-6 left-6 right-6 p-4 bg-gray-700 bg-opacity-50 rounded-lg border border-gray-600">
            <p className="text-xs text-gray-300 text-center">
              <strong>Pro Tip:</strong> Use keyboard shortcuts for faster navigation
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};
