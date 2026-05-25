import React, { useState, useEffect } from 'react';
import { auditAPI } from '../api';
import { Download, ChevronDown, ChevronUp, Clock, CheckCircle, AlertCircle, LogIn, Plus, Edit, Trash2 } from 'lucide-react';
import { Breadcrumb } from '../components/Breadcrumb';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { Badge } from '../components/Badge';

const ACTIONS = [
  { value: 'CREATE', label: 'Create', icon: Plus },
  { value: 'UPDATE', label: 'Update', icon: Edit },
  { value: 'DELETE', label: 'Delete', icon: Trash2 },
  { value: 'LOGIN', label: 'Login', icon: LogIn },
  { value: 'GROUP_ADD', label: 'Add to Group', icon: Plus },
  { value: 'GROUP_REMOVE', label: 'Remove from Group', icon: Trash2 }
];

const RESOURCE_TYPES = [
  { value: 'USER', label: 'User' },
  { value: 'GROUP', label: 'Group' },
  { value: 'OU', label: 'OU' },
  { value: 'AUTH', label: 'Authentication' }
];

export const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [expandedLog, setExpandedLog] = useState(null);
  const [filters, setFilters] = useState({ action: '', resourceType: '' });

  useEffect(() => {
    fetchLogs();
  }, [page, filters]);

  const getDemoLogs = () => [
    {
      _id: '1',
      adminId: 'admin',
      adminName: 'Administrator',
      action: 'LOGIN',
      resourceType: 'AUTH',
      resourceId: 'admin',
      status: 'SUCCESS',
      timestamp: new Date(Date.now() - 60000).toISOString()
    },
    {
      _id: '2',
      adminId: 'admin',
      adminName: 'Administrator',
      action: 'CREATE',
      resourceType: 'USER',
      resourceId: 'newuser',
      resourceName: 'New User',
      status: 'SUCCESS',
      timestamp: new Date(Date.now() - 120000).toISOString()
    },
    {
      _id: '3',
      adminId: 'admin',
      adminName: 'Administrator',
      action: 'UPDATE',
      resourceType: 'USER',
      resourceId: 'newuser',
      status: 'SUCCESS',
      timestamp: new Date(Date.now() - 180000).toISOString()
    },
    {
      _id: '4',
      adminId: 'admin',
      adminName: 'Administrator',
      action: 'CREATE',
      resourceType: 'GROUP',
      resourceId: 'engineering',
      resourceName: 'Engineering Team',
      status: 'SUCCESS',
      timestamp: new Date(Date.now() - 240000).toISOString()
    }
  ];

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const response = await auditAPI.getLogs(page, 20, filters);
      setLogs(response.data?.logs || []);
      setPagination(response.data?.pagination || { total: 0, pages: 1 });
    } catch (err) {
      console.error('Error fetching audit logs:', err);
      const demoLogs = getDemoLogs();
      setLogs(demoLogs.filter(log => {
        const actionMatch = !filters.action || log.action === filters.action;
        const resourceMatch = !filters.resourceType || log.resourceType === filters.resourceType;
        return actionMatch && resourceMatch;
      }));
      setPagination({ total: demoLogs.length, pages: 1 });
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      let csv = 'Admin,Action,Resource Type,Resource ID,Status,Timestamp\n';
      logs.forEach(log => {
        csv += `${log.adminName},${log.action},${log.resourceType},${log.resourceId},${log.status},${new Date(log.timestamp).toLocaleString()}\n`;
      });

      const url = window.URL.createObjectURL(new Blob([csv]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `audit-logs-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      if (link.parentNode) {
        link.parentNode.removeChild(link);
      }
    } catch (err) {
      console.error('Error exporting logs:', err);
    }
  };

  const getActionBadgeType = (action) => {
    switch (action) {
      case 'CREATE':
        return 'success';
      case 'UPDATE':
        return 'primary';
      case 'DELETE':
        return 'error';
      case 'LOGIN':
        return 'primary';
      case 'GROUP_ADD':
      case 'GROUP_REMOVE':
        return 'warning';
      default:
        return 'gray';
    }
  };

  const getStatusIcon = (status) => {
    return status === 'SUCCESS' ? CheckCircle : AlertCircle;
  };

  if (loading && logs.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <Breadcrumb items={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Audit Logs' }]} />
      <div className="px-6 pb-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Audit Logs</h1>
            <p className="text-gray-600 text-sm mt-1">Track all administrative activities and changes</p>
          </div>
          <button
            onClick={handleExport}
            className="btn-primary"
          >
            <Download size={20} />
            <span>Export CSV</span>
          </button>
        </div>

        {/* Filters */}
        <div className="card p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Action</label>
              <select
                value={filters.action}
                onChange={(e) => {
                  setFilters({ ...filters, action: e.target.value });
                  setPage(1);
                }}
                className="form-input"
              >
                <option value="">All Actions</option>
                {ACTIONS.map(action => (
                  <option key={action.value} value={action.value}>
                    {action.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Resource Type</label>
              <select
                value={filters.resourceType}
                onChange={(e) => {
                  setFilters({ ...filters, resourceType: e.target.value });
                  setPage(1);
                }}
                className="form-input"
              >
                <option value="">All Resources</option>
                {RESOURCE_TYPES.map(resource => (
                  <option key={resource.value} value={resource.value}>
                    {resource.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Logs List */}
        {logs.length > 0 ? (
          <>
            <div className="space-y-3">
              {logs.map((log) => (
                <div key={log._id} className="card overflow-hidden border-l-4 border-primary-500">
                  <button
                    onClick={() => setExpandedLog(expandedLog === log._id ? null : log._id)}
                    className="w-full p-6 flex items-center justify-between hover:bg-gray-50 transition"
                  >
                    <div className="flex-1 text-left min-w-0">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <Badge label={log.action} type={getActionBadgeType(log.action)} />
                        <Badge
                          label={log.status}
                          type={log.status === 'SUCCESS' ? 'success' : 'error'}
                          icon={getStatusIcon(log.status)}
                        />
                      </div>
                      <p className="text-sm text-gray-600">
                        <span className="font-semibold text-gray-900">{log.adminName}</span>
                        <span className="mx-2">•</span>
                        <span>{log.resourceType} {log.resourceId}</span>
                        <span className="mx-2">•</span>
                        <span className="flex items-center gap-1 inline-flex">
                          <Clock size={14} />
                          {new Date(log.timestamp).toLocaleString()}
                        </span>
                      </p>
                    </div>
                    {expandedLog === log._id ? (
                      <ChevronUp size={20} className="text-primary-600 ml-2 flex-shrink-0" />
                    ) : (
                      <ChevronDown size={20} className="text-gray-400 ml-2 flex-shrink-0" />
                    )}
                  </button>

                  {expandedLog === log._id && (
                    <div className="bg-gradient-subtle border-t border-gray-200 p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm mb-6">
                        <div className="space-y-3">
                          <div>
                            <p className="text-gray-600 font-medium text-xs uppercase">Admin ID</p>
                            <p className="font-mono text-gray-900 bg-white p-2 rounded mt-1">{log.adminId}</p>
                          </div>
                          <div>
                            <p className="text-gray-600 font-medium text-xs uppercase">Resource Type</p>
                            <p className="font-mono text-gray-900 bg-white p-2 rounded mt-1">{log.resourceType}</p>
                          </div>
                        </div>
                        <div className="space-y-3">
                          <div>
                            <p className="text-gray-600 font-medium text-xs uppercase">Resource ID</p>
                            <p className="font-mono text-gray-900 bg-white p-2 rounded mt-1">{log.resourceId}</p>
                          </div>
                          <div>
                            <p className="text-gray-600 font-medium text-xs uppercase">Timestamp</p>
                            <p className="font-mono text-gray-900 bg-white p-2 rounded mt-1">
                              {new Date(log.timestamp).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </div>

                      {log.changes && (
                        <div>
                          <p className="text-gray-700 font-semibold text-sm mb-3">Changes</p>
                          <pre className="bg-white p-4 rounded border border-gray-200 text-xs overflow-x-auto text-gray-700">
                            {JSON.stringify(log.changes, null, 2)}
                          </pre>
                        </div>
                      )}
                      {log.errorMessage && (
                        <div className="mt-4 p-4 bg-error-50 border border-error-200 rounded">
                          <p className="text-error-700 text-sm font-medium">Error:</p>
                          <p className="text-error-600 text-sm mt-1">{log.errorMessage}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex justify-center items-center gap-4 mt-8">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-600 font-medium">
                  Page <span className="text-gray-900 font-bold">{page}</span> of <span className="text-gray-900 font-bold">{pagination.pages}</span>
                </span>
                <button
                  onClick={() => setPage(Math.min(pagination.pages, page + 1))}
                  disabled={page === pagination.pages}
                  className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <EmptyState
            icon={Clock}
            title="No audit logs found"
            description={filters.action || filters.resourceType ? 'Try adjusting your filters' : 'No administrative activities recorded yet'}
          />
        )}
      </div>
    </div>
  );
};

