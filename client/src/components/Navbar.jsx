import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X, Shield } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useState } from 'react';

export const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-gradient-to-r from-primary-600 to-primary-800 text-white shadow-lg border-b border-primary-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo & Branding */}
          <Link to="/dashboard" className="flex items-center space-x-3 hover:opacity-90 transition">
            <div className="w-9 h-9 bg-white bg-opacity-20 rounded-lg flex items-center justify-center border border-white border-opacity-30 backdrop-blur-sm">
              <Shield size={20} className="text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold leading-5">Active Directory</h1>
              <p className="text-xs text-gray-100 font-medium">Management System</p>
            </div>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            <div className="flex items-center space-x-3 bg-white bg-opacity-10 px-4 py-2 rounded-lg backdrop-blur-sm">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-200 to-primary-400 rounded-full flex items-center justify-center font-bold text-primary-800">
                {user?.username?.charAt(0).toUpperCase()}
              </div>
              <div className="text-sm">
                <p className="font-semibold">{user?.username}</p>
                <p className="text-xs text-gray-100">{user?.role}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-4 py-2 bg-red-500 bg-opacity-90 hover:bg-red-600 rounded-lg transition duration-200 font-medium text-sm active:scale-95"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 hover:bg-white hover:bg-opacity-10 rounded-lg transition"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden pb-4 space-y-3 border-t border-primary-700 pt-4">
            <div className="flex items-center space-x-3 bg-white bg-opacity-10 px-4 py-2 rounded-lg">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-200 to-primary-400 rounded-full flex items-center justify-center font-bold text-primary-800">
                {user?.username?.charAt(0).toUpperCase()}
              </div>
              <div className="text-sm">
                <p className="font-semibold">{user?.username}</p>
                <p className="text-xs text-gray-100">{user?.role}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-red-500 bg-opacity-90 hover:bg-red-600 rounded-lg transition duration-200 font-medium"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};
