import React from 'react';
import { CheckCircle, AlertCircle, Clock, Shield } from 'lucide-react';

export const Badge = ({ label, type = 'gray', icon: Icon = null }) => {
  const typeClasses = {
    primary: 'badge-primary',
    success: 'badge-success',
    warning: 'badge-warning',
    error: 'badge-error',
    gray: 'badge-gray'
  };

  return (
    <span className={`badge ${typeClasses[type]}`}>
      {Icon && <Icon size={14} />}
      {label}
    </span>
  );
};

export const StatusBadge = ({ status }) => {
  const statusMap = {
    active: { label: 'Active', type: 'success', icon: CheckCircle },
    inactive: { label: 'Inactive', type: 'gray', icon: Clock },
    pending: { label: 'Pending', type: 'warning', icon: Clock },
    locked: { label: 'Locked', type: 'error', icon: AlertCircle },
    admin: { label: 'Admin', type: 'primary', icon: Shield }
  };

  const config = statusMap[status] || statusMap.inactive;
  return <Badge label={config.label} type={config.type} icon={config.icon} />;
};
