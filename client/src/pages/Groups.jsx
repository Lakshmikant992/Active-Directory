import React, { useState, useEffect } from 'react';
import { groupsAPI, usersAPI } from '../api';
import { Plus, Trash2, UserPlus, UserMinus, X, Users } from 'lucide-react';
import { Breadcrumb } from '../components/Breadcrumb';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { Badge } from '../components/Badge';

export const Groups = () => {
  const [groups, setGroups] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showMembersModal, setShowMembersModal] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [formData, setFormData] = useState({ cn: '', description: '' });
  const [selectedUser, setSelectedUser] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [groupsRes, usersRes] = await Promise.all([
        groupsAPI.getAll(),
        usersAPI.getAll()
      ]);
      setGroups(groupsRes.data || []);
      setUsers(usersRes.data || []);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await groupsAPI.create(formData);
      fetchData();
      setShowModal(false);
      setFormData({ cn: '', description: '' });
    } catch (err) {
      console.error('Error creating group:', err);
    }
  };

  const handleAddMember = async () => {
    if (!selectedUser) return;
    try {
      await groupsAPI.addMember(selectedGroup.cn, selectedUser);
      fetchData();
      setSelectedUser('');
    } catch (err) {
      console.error('Error adding member:', err);
    }
  };

  const handleRemoveMember = async (groupName, userId) => {
    if (!window.confirm('Remove this user from the group?')) return;
    try {
      await groupsAPI.removeMember(groupName, userId);
      fetchData();
    } catch (err) {
      console.error('Error removing member:', err);
    }
  };

  const handleDeleteGroup = async (groupName) => {
    if (!window.confirm('Delete this group?')) return;
    try {
      // Since there's no DELETE endpoint, we'll just refresh
      console.log('Delete group:', groupName);
    } catch (err) {
      console.error('Error deleting group:', err);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <Breadcrumb items={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Groups' }]} />
      <div className="px-6 pb-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Groups</h1>
            <p className="text-gray-600 text-sm mt-1">{groups.length} groups total</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary"
          >
            <Plus size={20} />
            <span>Create Group</span>
          </button>
        </div>

        {groups.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {groups.map((group) => (
          <div key={group.cn} className="card p-6 flex flex-col">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900">{group.cn}</h3>
                <p className="text-gray-600 text-sm mt-1">{group.description}</p>
              </div>
              <button
                onClick={() => handleDeleteGroup(group.cn)}
                className="p-2 text-error-600 hover:bg-error-50 rounded-lg transition"
                title="Delete group"
              >
                <Trash2 size={18} />
              </button>
            </div>

            <div className="mb-4 flex-1">
              <div className="flex items-center gap-2 mb-3">
                <Badge label={`${(group.members || []).length} member${group.members?.length !== 1 ? 's' : ''}`} type="primary" icon={Users} />
              </div>
              
              {group.members && group.members.length > 0 ? (
                <div className="space-y-2">
                  {group.members.map((member) => (
                    <div
                      key={member}
                      className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-200 hover:bg-gray-100 transition"
                    >
                      <span className="text-sm font-medium text-gray-700">{member}</span>
                      <button
                        onClick={() => handleRemoveMember(group.cn, member)}
                        className="p-1 text-error-600 hover:bg-error-50 rounded transition"
                        title="Remove from group"
                      >
                        <UserMinus size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic">No members yet</p>
              )}
            </div>

            <button
              onClick={() => {
                setSelectedGroup(group);
                setShowMembersModal(true);
              }}
              className="w-full flex items-center justify-center gap-2 btn-secondary mt-auto"
            >
              <UserPlus size={18} />
              <span>Add Member</span>
            </button>
          </div>
          ))}
        </div>
        ) : (
          <EmptyState
            icon={Users}
            title="No groups yet"
            description="Create your first group to start managing team members"
          />
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-900">Create New Group</h2>
                <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 rounded">
                  <X size={24} />
                </button>
              </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="form-label">Group Name *</label>
                <input
                  type="text"
                  required
                  value={formData.cn}
                  onChange={(e) => setFormData({ ...formData, cn: e.target.value })}
                  placeholder="e.g., IT Support"
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="What is this group for?"
                  className="form-input"
                  rows="3"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="btn-primary flex-1"
                >
                  Create Group
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
            </div>
          </div>
        </div>
      )}

      {showMembersModal && selectedGroup && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-900">Add Member to {selectedGroup.cn}</h2>
                <button onClick={() => setShowMembersModal(false)} className="p-1 hover:bg-gray-100 rounded">
                  <X size={24} />
                </button>
              </div>
            <div className="mb-6">
              <label className="form-label">Select User *</label>
              <select
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
                className="form-input"
              >
                <option value="">Choose a user...</option>
                {users.map((user) => (
                  <option key={user.uid} value={user.uid}>
                    {user.cn} ({user.uid})
                  </option>
                ))}
              </select>
            </div>
              <div className="flex gap-3">
              <button
                onClick={handleAddMember}
                className="btn-primary flex-1"
              >
                Add Member
              </button>
              <button
                onClick={() => {
                  setShowMembersModal(false);
                  setSelectedGroup(null);
                  setSelectedUser('');
                }}
                className="btn-secondary flex-1"
              >
                Close
              </button>
            </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
