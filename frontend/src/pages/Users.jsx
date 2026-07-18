import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../services/api';
import { useToast } from '../components/Toast';
import { Plus, Edit, Trash2, ShieldAlert, Check, X, UserCheck, UserMinus } from 'lucide-react';

const Users = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);

  // Form Fields
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Developer');
  const [active, setActive] = useState(true);

  // If user is not Admin, block access
  if (user.role !== 'Admin') {
    return (
      <div 
        className="card glass-card animate-fade-in mx-auto text-center p-10 flex flex-col items-center gap-4 max-w-lg border border-red-100" 
        style={{ marginTop: '60px' }}
      >
        <ShieldAlert size={48} className="text-red-500" />
        <h2 className="text-lg font-bold text-neutral-800">Access Denied</h2>
        <p className="text-xs text-neutral-550 leading-normal">
          The User Control panel is restricted to System Administrators. Your current role is <strong>{user.role}</strong>.
        </p>
      </div>
    );
  }

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await apiFetch('/users');
      setUsersList(data);
    } catch (err) {
      setError('Failed to fetch user accounts: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openCreateModal = () => {
    setIsEditMode(false);
    setSelectedUserId(null);
    setUsername('');
    setEmail('');
    setPassword('');
    setRole('Developer');
    setActive(true);
    setShowModal(true);
  };

  const openEditModal = (targetUser) => {
    setIsEditMode(true);
    setSelectedUserId(targetUser.id);
    setUsername(targetUser.username);
    setEmail(targetUser.email);
    setPassword('');
    setRole(targetUser.role);
    setActive(targetUser.active);
    setShowModal(true);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        username,
        email,
        role,
        active,
      };
      
      if (!isEditMode) {
        payload.password = password;
      }

      if (isEditMode) {
        await apiFetch(`/users/${selectedUserId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        addToast(`User ${username} updated successfully`, 'success');
      } else {
        await apiFetch('/users', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        addToast(`User ${username} created successfully`, 'success');
      }
      setShowModal(false);
      fetchUsers();
    } catch (err) {
      addToast('Error saving user credentials: ' + err.message, 'error');
    }
  };

  const handleDeleteUser = async (id, name) => {
    if (id === user.id) {
      addToast('You cannot delete your own administrative session account.', 'warning');
      return;
    }
    if (!window.confirm(`Are you sure you want to delete user: "${name}"? This action is irreversible.`)) return;
    try {
      await apiFetch(`/users/${id}`, { method: 'DELETE' });
      addToast('User deleted successfully', 'success');
      fetchUsers();
    } catch (err) {
      addToast('Failed to delete user: ' + err.message, 'error');
    }
  };

  return (
    <div className="animate-fade-in flex flex-col gap-6 px-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4 border-b border-neutral-100 pb-5">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-900">User Management</h2>
          <p className="text-sm text-neutral-500 mt-1">Manage company CMS user profiles, credentials, and access roles.</p>
        </div>
        <button 
          onClick={openCreateModal} 
          className="flex items-center gap-2 py-2.5 px-5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-sm text-xs font-semibold transition-all cursor-pointer"
        >
          <Plus size={16} /> Register User
        </button>
      </div>

      {/* Users Table */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-neutral-500 font-medium">
          Loading CMS user list...
        </div>
      ) : error ? (
        <div className="bg-red-50 text-red-600 p-6 rounded-2xl border border-red-100 m-6">
          {error}
        </div>
      ) : (
        <div className="bg-white border border-neutral-150 rounded-3xl shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-150 bg-neutral-50/50 text-[10px] uppercase font-bold text-neutral-450">
                <th className="py-4 px-6">Username</th>
                <th className="py-4 px-6">Email Address</th>
                <th className="py-4 px-6">Access Role</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6">Registered Date</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-xs">
              {usersList.map(u => (
                <tr key={u.id} className="hover:bg-neutral-50/30 transition-all text-neutral-700" style={{ opacity: u.active ? 1 : 0.6 }}>
                  <td className="py-4 px-6 font-bold text-neutral-800">{u.username}</td>
                  <td className="py-4 px-6 text-neutral-600">{u.email}</td>
                  <td className="py-4 px-6">
                    <span className={`text-[8px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                      u.role === 'Admin' ? 'bg-red-50 text-red-600' :
                      u.role === 'Manager' ? 'bg-amber-50 text-amber-600' : 'bg-purple-50 text-purple-600'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`flex items-center gap-1 font-semibold ${u.active ? 'text-emerald-600' : 'text-neutral-400'}`}>
                      {u.active ? <UserCheck size={14} /> : <UserMinus size={14} />}
                      {u.active ? 'Active' : 'Blocked'}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-neutral-500 font-medium">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="py-4 px-6 text-right">
                    <div className="inline-flex gap-2">
                      <button 
                        onClick={() => openEditModal(u)} 
                        className="p-2 text-purple-600 hover:bg-purple-50 rounded-xl transition-all cursor-pointer border border-purple-100"
                        title="Edit profile"
                      >
                        <Edit size={14} />
                      </button>
                      {u.id !== user.id && (
                        <button 
                          onClick={() => handleDeleteUser(u.id, u.username)} 
                          className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-all cursor-pointer border border-red-100"
                          title="Delete account"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* POPUP MODAL: User Editor */}
      {showModal && (
        <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-neutral-150 rounded-3xl shadow-xl w-full max-w-sm p-6 animate-fade-in relative">
            <button 
              onClick={() => setShowModal(false)} 
              className="absolute top-5 right-5 text-neutral-400 hover:text-neutral-750 cursor-pointer"
            >
              <X size={20} />
            </button>
            
            <h3 className="font-black text-neutral-900 text-sm mb-4">
              {isEditMode ? 'Modify User Settings' : 'Register System User'}
            </h3>
            
            <form onSubmit={handleSaveUser} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-neutral-450 uppercase">Username</label>
                <input 
                  type="text" 
                  required 
                  value={username} 
                  onChange={(e) => setUsername(e.target.value)} 
                  className="p-3 border border-neutral-200 rounded-xl text-xs w-full focus:border-purple-500 focus:bg-white transition-all bg-neutral-50"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-neutral-450 uppercase">Email Address</label>
                <input 
                  type="email" 
                  required 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  className="p-3 border border-neutral-200 rounded-xl text-xs w-full focus:border-purple-500 focus:bg-white transition-all bg-neutral-50"
                />
              </div>

              {!isEditMode && (
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-neutral-450 uppercase">Password</label>
                  <input 
                    type="password" 
                    placeholder="••••••••" 
                    required 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    className="p-3 border border-neutral-200 rounded-xl text-xs w-full focus:border-purple-500 focus:bg-white transition-all bg-neutral-50"
                  />
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-neutral-450 uppercase">Access Role</label>
                <select 
                  className="p-3 border border-neutral-200 rounded-xl text-xs focus:border-purple-500 focus:bg-white bg-neutral-50"
                  value={role} 
                  onChange={(e) => setRole(e.target.value)} 
                  required
                >
                  <option value="Developer">Developer (Collaborator)</option>
                  <option value="Manager">Manager (Content Planner)</option>
                  <option value="Admin">Admin (Full System Control)</option>
                </select>
              </div>

              {isEditMode && (
                <div className="flex items-center gap-2 mt-1">
                  <input 
                    type="checkbox" 
                    id="active-checkbox" 
                    checked={active} 
                    onChange={(e) => setActive(e.target.checked)} 
                    className="w-4 h-4 text-purple-600 rounded border-neutral-350 focus:ring-purple-500 cursor-pointer"
                  />
                  <label htmlFor="active-checkbox" className="font-bold text-xs text-neutral-700 cursor-pointer select-none">
                    Account Active (allows login)
                  </label>
                </div>
              )}

              <button 
                type="submit" 
                className="w-full py-3 px-5 mt-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-sm text-xs font-semibold transition-all cursor-pointer"
              >
                {isEditMode ? 'Update User Settings' : 'Create User Account'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Users;
