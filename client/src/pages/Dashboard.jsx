import React, { useEffect, useState } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, Area, AreaChart } from 'recharts';
import { usersAPI } from '../api';
import { Users, Users2, FolderTree, ActivitySquare, ArrowUpRight, ArrowDownRight, TrendingUp } from 'lucide-react';
import { Breadcrumb } from '../components/Breadcrumb';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Badge } from '../components/Badge';

export const Dashboard = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    groups: 3,
    ous: 3,
    lastLogin: '2024-01-15 14:30'
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await usersAPI.getAll();
      const userData = response.data || [];
      setUsers(userData);

      setStats({
        total: userData.length,
        active: Math.floor(userData.length * 0.85),
        inactive: Math.floor(userData.length * 0.15),
        groups: 3,
        ous: 3,
        lastLogin: new Date().toLocaleString()
      });
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullPage />;
  }

  const chartData = [
    { name: 'Active', value: stats.active, fill: '#10b981' },
    { name: 'Inactive', value: stats.inactive, fill: '#6b7280' }
  ];

  const trendData = [
    { month: 'Jan', users: stats.total - 2 },
    { month: 'Feb', users: stats.total - 1 },
    { month: 'Mar', users: stats.total },
  ];

  const recentActivity = [
    { id: 1, action: 'User Created', resource: 'newuser', timestamp: '2 hours ago', status: 'success' },
    { id: 2, action: 'User Updated', resource: 'jsmith', timestamp: '4 hours ago', status: 'success' },
    { id: 3, action: 'Group Modified', resource: 'IT Support', timestamp: '1 day ago', status: 'success' },
  ];

  const StatCard = ({ title, value, icon: Icon, trend, color }) => (
    <div className="card p-6 flex items-start justify-between hover:shadow-xl transition-all">
      <div className="flex-1">
        <p className="text-gray-600 text-sm font-medium">{title}</p>
        <p className={`text-3xl font-bold mt-2 ${color}`}>{value}</p>
        {trend && (
          <div className="flex items-center gap-1 mt-2 text-sm">
            {trend.direction === 'up' ? (
              <>
                <ArrowUpRight size={16} className="text-success-500" />
                <span className="text-success-600 font-medium">{trend.value}% up</span>
              </>
            ) : (
              <>
                <ArrowDownRight size={16} className="text-warning-500" />
                <span className="text-warning-600 font-medium">{trend.value}% down</span>
              </>
            )}
          </div>
        )}
      </div>
      <div className={`p-3 rounded-lg ${color === 'text-primary-600' ? 'bg-primary-50' : color === 'text-success-600' ? 'bg-success-50' : 'bg-warning-50'}`}>
        <Icon size={24} className={color} />
      </div>
    </div>
  );

  return (
    <div className="bg-gray-50 min-h-screen">
      <Breadcrumb items={[{ label: 'Dashboard' }]} />

      <div className="px-6 pb-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 text-sm mt-1">Welcome back! Here's your Active Directory overview.</p>
        </div>

        {/* KPI Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Users"
            value={stats.total}
            icon={Users}
            trend={{ direction: 'up', value: 12 }}
            color="text-primary-600"
          />
          <StatCard
            title="Active Users"
            value={stats.active}
            icon={ActivitySquare}
            trend={{ direction: 'up', value: 8 }}
            color="text-success-600"
          />
          <StatCard
            title="Groups"
            value={stats.groups}
            icon={Users2}
            color="text-primary-600"
          />
          <StatCard
            title="OUs"
            value={stats.ous}
            icon={FolderTree}
            color="text-primary-600"
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* User Status Distribution */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-900">User Status</h2>
              <Badge label="This Month" type="gray" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* User Growth Trend */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-900">Growth Trend</h2>
              <div className="flex items-center gap-1 text-success-600 font-semibold">
                <TrendingUp size={18} />
                <span>+8%</span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284c7" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="users"
                  stroke="#0284c7"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorUsers)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900">Recent Activity</h2>
            <a href="/audit" className="text-primary-600 hover:text-primary-700 font-medium text-sm">View All →</a>
          </div>
          <div className="space-y-3">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                <div className="flex items-center gap-3 flex-1">
                  <div className={`w-2 h-2 rounded-full ${activity.status === 'success' ? 'bg-success-500' : 'bg-warning-500'}`}></div>
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900">{activity.action}</p>
                    <p className="text-sm text-gray-600">{activity.resource}</p>
                  </div>
                </div>
                <p className="text-sm text-gray-500 whitespace-nowrap ml-4">{activity.timestamp}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a href="/users" className="card p-6 flex items-center gap-4 hover:border-primary-300 transition">
            <div className="p-3 bg-primary-50 rounded-lg">
              <Users size={24} className="text-primary-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Manage Users</p>
              <p className="text-sm text-gray-600">Add, edit or remove users</p>
            </div>
          </a>
          <a href="/groups" className="card p-6 flex items-center gap-4 hover:border-primary-300 transition">
            <div className="p-3 bg-primary-50 rounded-lg">
              <Users2 size={24} className="text-primary-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Manage Groups</p>
              <p className="text-sm text-gray-600">Create and manage groups</p>
            </div>
          </a>
          <a href="/audit" className="card p-6 flex items-center gap-4 hover:border-primary-300 transition">
            <div className="p-3 bg-primary-50 rounded-lg">
              <ActivitySquare size={24} className="text-primary-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">View Audit Logs</p>
              <p className="text-sm text-gray-600">Track all system activities</p>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
};
