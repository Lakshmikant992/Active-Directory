import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export const Breadcrumb = ({ items = [] }) => {
  if (items.length === 0) return null;

  return (
    <nav className="breadcrumb mb-6 px-6 pt-4">
      {items.map((item, index) => (
        <div key={index} className="breadcrumb-item">
          {item.path ? (
            <Link to={item.path} className="hover:underline">
              {item.label}
            </Link>
          ) : (
            <span className="text-gray-700 font-medium">{item.label}</span>
          )}
          {index < items.length - 1 && (
            <ChevronRight size={16} className="breadcrumb-separator" />
          )}
        </div>
      ))}
    </nav>
  );
};
