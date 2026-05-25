import React, { useContext, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { authAPI } from '../api';

export const PrivateRoute = ({ children }) => {
  const { isAuthenticated } = useContext(AuthContext);
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyToken = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        await authAPI.verify();
        setVerified(true);
      } catch (err) {
        localStorage.removeItem('token');
        setVerified(false);
      } finally {
        setLoading(false);
      }
    };

    verifyToken();
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-screen"><p>Loading...</p></div>;
  }

  return isAuthenticated || verified ? children : <Navigate to="/login" />;
};
