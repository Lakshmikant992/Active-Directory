import React, { useState, useEffect } from 'react';
import { ousAPI } from '../api';
import { ChevronDown, ChevronRight, Users, Mail, User } from 'lucide-react';
import { Breadcrumb } from '../components/Breadcrumb';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { Badge } from '../components/Badge';

export const OUs = () => {
  const [ous, setOUs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOU, setExpandedOU] = useState(null);
  const [ouUsers, setOUUsers] = useState({});
  const [loadingUsers, setLoadingUsers] = useState({});

  useEffect(() => {
    fetchOUs();
  }, []);

  const fetchOUs = async () => {
    try {
      const response = await ousAPI.getAll();
      setOUs(response.data || []);
    } catch (err) {
      console.error('Error fetching OUs:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleOU = async (ouName) => {
    if (expandedOU === ouName) {
      setExpandedOU(null);
      return;
    }

    setExpandedOU(ouName);

    // Fetch users for this OU if not already loaded
    if (!ouUsers[ouName]) {
      setLoadingUsers({ ...loadingUsers, [ouName]: true });
      try {
        const response = await ousAPI.getUsersInOU(ouName);
        setOUUsers({ ...ouUsers, [ouName]: response.data || [] });
      } catch (err) {
        console.error('Error fetching OU users:', err);
        setOUUsers({ ...ouUsers, [ouName]: [] });
      } finally {
        setLoadingUsers({ ...loadingUsers, [ouName]: false });
      }
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <Breadcrumb items={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Organizational Units' }]} />
      <div className="px-6 pb-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Organizational Units</h1>
          <p className="text-gray-600 text-sm mt-1">{ous.length} organizational units</p>
        </div>

        {ous.length > 0 ? (
        <div className="space-y-4">
        {ous.map((ou) => (
          <div key={ou.name} className="card overflow-hidden">
            <button
              onClick={() => toggleOU(ou.name)}
              className="w-full hover:bg-gray-50 p-4 flex items-center justify-between cursor-pointer transition"
            >
              <div className="flex items-center gap-4 flex-1">
                {expandedOU === ou.name ? (
                  <ChevronDown size={20} className="text-primary-600 flex-shrink-0" />
                ) : (
                  <ChevronRight size={20} className="text-gray-400 flex-shrink-0" />
                )}
                <div className="text-left flex-1 min-w-0">
                  <h3 className="font-bold text-lg text-gray-900">{ou.name}</h3>
                  <p className="text-gray-600 text-sm">{ou.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 ml-4">
                <Badge label={`${ou.userCount} member${ou.userCount !== 1 ? 's' : ''}`} type="primary" icon={Users} />
              </div>
            </button>

            {expandedOU === ou.name && (
              <div className="bg-gradient-subtle border-t border-gray-200 p-4">
                {loadingUsers[ou.name] ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin">
                      <Users size={24} className="text-primary-600" />
                    </div>
                  </div>
                ) : ouUsers[ou.name] && ouUsers[ou.name].length > 0 ? (
                  <div className="space-y-3">
                    <h4 className="font-semibold text-sm text-gray-700 mb-3">Members ({ouUsers[ou.name].length})</h4>
                    {ouUsers[ou.name].map((user) => (
                      <div
                        key={user.uid}
                        className="bg-white p-4 rounded-lg border border-gray-200 hover:border-primary-300 hover:shadow-md transition"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <User size={16} className="text-primary-600 flex-shrink-0" />
                              <p className="font-semibold text-gray-900 truncate">{user.cn}</p>
                            </div>
                            <p className="text-xs text-gray-600 ml-6">@{user.uid}</p>
                            {user.mail && (
                              <div className="flex items-center gap-2 mt-2 ml-6 text-xs text-gray-600">
                                <Mail size={14} />
                                <a href={`mailto:${user.mail}`} className="text-primary-600 hover:underline truncate">{user.mail}</a>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600 text-sm italic py-4">No users in this organizational unit</p>
                )}
              </div>
            )}
          </div>
        ))}
        </div>
        ) : (
          <EmptyState
            icon={Users}
            title="No organizational units found"
            description="No OUs are configured in your Active Directory"
          />
        )}
      </div>
    </div>
  );
};
