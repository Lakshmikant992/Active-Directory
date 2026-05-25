import React from 'react';
import { Loader } from 'lucide-react';

export const Groups = () => {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Groups</h1>
      <div className="bg-white p-8 rounded-lg shadow text-center">
        <Loader className="animate-spin mx-auto mb-4" size={48} />
        <p className="text-gray-600">Groups management coming soon...</p>
      </div>
    </div>
  );
};

export const OUs = () => {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Organizational Units</h1>
      <div className="bg-white p-8 rounded-lg shadow text-center">
        <Loader className="animate-spin mx-auto mb-4" size={48} />
        <p className="text-gray-600">OUs management coming soon...</p>
      </div>
    </div>
  );
};
