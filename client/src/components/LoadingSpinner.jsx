import React from 'react';
import { Loader } from 'lucide-react';

export const LoadingSpinner = ({ size = 'md', fullPage = false }) => {
  const sizeMap = {
    sm: 24,
    md: 40,
    lg: 56
  };

  if (fullPage) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <Loader className="spinner text-primary-600" size={sizeMap.lg} />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center p-6">
      <Loader className="spinner text-primary-600" size={sizeMap[size]} />
    </div>
  );
};
