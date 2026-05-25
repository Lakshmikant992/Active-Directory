import React, { useState, useEffect } from 'react';
import { usersAPI } from '../api';
import { Search, Trash2, Edit, Lock, Plus, X, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { Breadcrumb } from '../components/Breadcrumb';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { Badge } from '../components/Badge';

const ITEMS_PER_PAGE = 10;

export const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filtered, setFiltered] = useState([]);
  const [sortField, setSortField] = useState('uid');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({ uid: '', cn: '', mail: '', department: '' });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    let results = users.filter(u =>
      u.uid?.toLowerCase().includes(search.toLowerCase()) ||
      u.cn?.toLowerCase().includes(search.toLowerCase()) ||
      u.mail?.toLowerCase().includes(search.toLowerCase())
    );

    // Sorting
    results.sort((a, b) => {
      let aVal = a[sortField]?.toString().toLowerCase() || '';
      let bVal = b[sortField]?.toString().toLowerCase() || '';
      
      if (sortOrder === 'asc') {
        return aVal.localeCompare(bVal);
      } else {
        return bVal.localeCompare(aVal);
      }
    });

    setFiltered(results);
    setCurrentPage(1);
  }, [search, users, sortField, sortOrder]);

  const fetchUsers = async () => {
    try {
      const response = await usersAPI.getAll();
      setUsers(response.data || []);
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.uid.trim()) errors.uid = 'Username is required';
    if (!formData.cn.trim()) errors.cn = 'Full name is required';
    if (!formData.mail.trim()) errors.mail = 'Email is required';
    if (formData.mail && !formData.mail.includes('@')) errors.mail = 'Invalid email';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleDelete = async (userId, userName) => {
    if (window.confirm(`Are you sure you want to delete user "${userName}"? This action cannot be undone.`)) {
      try {
        await usersAPI.delete(userId);
        setUsers(users.filter(u => u.uid !== userId));
      } catch (err) {
        console.error('Error deleting user:', err);
      }
    }
  };

  const handleEditClick = (user) => {
    setEditingUser(user);
    setFormData({ uid: user.uid, cn: user.cn, mail: user.mail, department: user.department });
    setFormErrors({});
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      await usersAPI.update(editingUser.uid, { cn: formData.cn, mail: formData.mail, department: formData.department });
      setUsers(users.map(u => u.uid === editingUser.uid ? { ...u, cn: formData.cn, mail: formData.mail, department: formData.department } : u));
      setShowEditModal(false);
      setEditingUser(null);
      setFormData({ uid: '', cn: '', mail: '', department: '' });
    } catch (err) {
      console.error('Error updating user:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      await usersAPI.create(formData);
      fetchUsers();
      setShowModal(false);
      setFormData({ uid: '', cn: '', mail: '', department: '' });
      setFormErrors({});
    } catch (err) {
      console.error('Error creating user:', err);
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // Pagination
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedUsers = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  if (loading) {
    return <LoadingSpinner />;
  }

  const SortableHeader = ({ field, label }) => (
    <th className="table-head px-6 py-3 text-left cursor-pointer hover:bg-gray-100 transition" onClick={() => handleSort(field)}>
      <div className="flex items-center gap-2">
        {label}
        <ArrowUpDown size={14} className={sortField === field ? 'text-primary-600' : 'text-gray-400'} />
      </div>
    </th>
  );

  return (
    <div className="bg-gray-50 min-h-screen">
      <Breadcrumb items={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Users' }]} />

      <div className="px-6 pb-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Users</h1>
            <p className="text-gray-600 text-sm mt-1">{filtered.length} users total</p>
          </div>
          <button
            onClick={() => {
              setShowModal(true);
              setFormData({ uid: '', cn: '', mail: '', department: '' });
              setFormErrors({});
            }}
            className="btn-primary"
          >
            <Plus size={20} />
            <span>Add User</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="card mb-6 px-4 py-3 flex items-center gap-3">
          <Search size={20} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search by username, name, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 outline-none bg-transparent text-gray-900"
          />
          {search && (
            <button onClick={() => setSearch('')} className="p-1 hover:bg-gray-100 rounded">
              <X size={18} className="text-gray-400" />
            </button>
          )}
          {search && (
            <span className="text-sm text-gray-600 font-medium">{filtered.length} results</span>
          )}
        </div>

        {/* Table */}
        {paginatedUsers.length > 0 ? (
          <>
            <div className="table-container">
              <table className="w-full">
                <thead className="table-head">
                  <tr>
                    <SortableHeader field="uid" label="Username" />
                    <SortableHeader field="cn" label="Full Name" />
                    <SortableHeader field="mail" label="Email" />
                    <SortableHeader field="department" label="Department" />
                    <th className="table-head px-6 py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="table-body">
                  {paginatedUsers.map((user) => (
                    <tr key={user.uid}>
                      <td className="px-6 py-4">
                        <span className="font-medium text-gray-900">{user.uid}</span>
                      </td>
                      <td className="px-6 py-4">{user.cn}</td>
                      <td className="px-6 py-4">
                        <a href={`mailto:${user.mail}`} className="text-primary-600 hover:underline">{user.mail}</a>
                      </td>
                      <td className="px-6 py-4">
                        {user.department ? <Badge label={user.department} type="primary" /> : <span className="text-gray-500">-</span>}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handleEditClick(user)}
                            className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition"
                            title="Edit user"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            className="p-2 text-warning-600 hover:bg-warning-50 rounded-lg transition"
                            title="Lock user"
                          >
                            <Lock size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(user.uid, user.cn)}
                            className="p-2 text-error-600 hover:bg-error-50 rounded-lg transition"
                            title="Delete user"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  Showing {startIndex + 1} to {Math.min(startIndex + ITEMS_PER_PAGE, filtered.length)} of {filtered.length}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft size={18} />
                    Previous
                  </button>
                  <div className="flex items-center gap-2">
                    {Array.from({ length: totalPages }, (_, i) => (
                      <button
                        key={i + 1}
                        onClick={() => setCurrentPage(i + 1)}
                        className={`px-3 py-2 rounded-lg font-medium transition ${
                          currentPage === i + 1
                            ? 'bg-primary-600 text-white'
                            : 'bg-white text-gray-700 border border-gray-300 hover:border-primary-600'
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <EmptyState
            icon={() => <Search size={64} className="mx-auto" />}
            title="No users found"
            description={search ? `No results matching "${search}"` : 'No users in the system yet'}
            action={search && <button onClick={() => setSearch('')} className="btn-primary"><X size={18} /> Clear search</button>}
          />
        )}
      </div>

      {/* Add User Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-900">Add New User</h2>
                <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 rounded">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="form-label">Username *</label>
                  <input
                    type="text"
                    required
                    value={formData.uid}
                    onChange={(e) => setFormData({ ...formData, uid: e.target.value })}
                    className={`form-input ${formErrors.uid ? 'form-input-error' : ''}`}
                    placeholder="e.g., jsmith"
                  />
                  {formErrors.uid && <p className="form-error">{formErrors.uid}</p>}
                </div>

                <div>
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.cn}
                    onChange={(e) => setFormData({ ...formData, cn: e.target.value })}
                    className={`form-input ${formErrors.cn ? 'form-input-error' : ''}`}
                    placeholder="e.g., John Smith"
                  />
                  {formErrors.cn && <p className="form-error">{formErrors.cn}</p>}
                </div>

                <div>
                  <label className="form-label">Email *</label>
                  <input
                    type="email"
                    required
                    value={formData.mail}
                    onChange={(e) => setFormData({ ...formData, mail: e.target.value })}
                    className={`form-input ${formErrors.mail ? 'form-input-error' : ''}`}
                    placeholder="e.g., john@company.com"
                  />
                  {formErrors.mail && <p className="form-error">{formErrors.mail}</p>}
                </div>

                <div>
                  <label className="form-label">Department</label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="form-input"
                    placeholder="e.g., IT"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="submit" className="btn-primary flex-1">Add User</button>
                  <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-900">Edit User</h2>
                <button onClick={() => setShowEditModal(false)} className="p-1 hover:bg-gray-100 rounded">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div>
                  <label className="form-label">Username</label>
                  <input
                    type="text"
                    disabled
                    value={formData.uid}
                    className="form-input"
                  />
                  <p className="form-helper">Username cannot be changed</p>
                </div>

                <div>
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.cn}
                    onChange={(e) => setFormData({ ...formData, cn: e.target.value })}
                    className={`form-input ${formErrors.cn ? 'form-input-error' : ''}`}
                  />
                  {formErrors.cn && <p className="form-error">{formErrors.cn}</p>}
                </div>

                <div>
                  <label className="form-label">Email *</label>
                  <input
                    type="email"
                    required
                    value={formData.mail}
                    onChange={(e) => setFormData({ ...formData, mail: e.target.value })}
                    className={`form-input ${formErrors.mail ? 'form-input-error' : ''}`}
                  />
                  {formErrors.mail && <p className="form-error">{formErrors.mail}</p>}
                </div>

                <div>
                  <label className="form-label">Department</label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="submit" className="btn-primary flex-1">Save Changes</button>
                  <button type="button" onClick={() => setShowEditModal(false)} className="btn-secondary flex-1">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
