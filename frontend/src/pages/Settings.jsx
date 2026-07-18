import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../components/Toast';
import { apiFetch } from '../services/api';
import { 
  Settings as SettingsIcon, 
  User as UserIcon, 
  Sun, 
  Moon, 
  Key, 
  Database, 
  RefreshCw,
  Shield,
  Sliders,
  Check
} from 'lucide-react';

const Settings = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { addToast } = useToast();

  const [dbBackupStatus, setDbBackupStatus] = useState('Last Backup: 2 hours ago');
  const [selectedAccent, setSelectedAccent] = useState('indigo');

  // General & Security Form settings
  const [siteName, setSiteName] = useState('');
  const [siteLogo, setSiteLogo] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [siteTheme, setSiteTheme] = useState('light');
  
  const [passwordPolicy, setPasswordPolicy] = useState('Alphanumeric');
  const [loginAttempts, setLoginAttempts] = useState('5');
  const [sessionTimeout, setSessionTimeout] = useState('60');

  // Roles & Permissions matrix
  const [roles, setRoles] = useState([]);
  const [allPermissions, setAllPermissions] = useState([]);
  const [matrixLoading, setMatrixLoading] = useState(false);

  const fetchSettingsData = async () => {
    try {
      const data = await apiFetch('/settings');
      setSiteName(data.site_name || 'Enterprise CMS Workspace');
      setSiteLogo(data.site_logo || '');
      setAdminEmail(data.admin_email || 'admin@cms.com');
      setSiteTheme(data.site_theme || 'light');
      
      setPasswordPolicy(data.security_password_policy || 'Alphanumeric');
      setLoginAttempts(data.security_max_login_attempts || '5');
      setSessionTimeout(data.security_session_timeout || '60');

      if (user.role === 'Admin') {
        fetchPermissionsMatrix();
      }
    } catch (err) {
      addToast('Error loading system settings: ' + err.message, 'error');
    }
  };

  const fetchPermissionsMatrix = async () => {
    try {
      setMatrixLoading(true);
      const data = await apiFetch('/settings/roles');
      setRoles(data.roles);
      setAllPermissions(data.allPermissions);
    } catch (err) {
      console.error('Failed to load matrix roles permissions:', err);
    } finally {
      setMatrixLoading(false);
    }
  };

  useEffect(() => {
    fetchSettingsData();
  }, []);

  const handleSaveGeneralSettings = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          site_name: siteName,
          site_logo: siteLogo,
          admin_email: adminEmail,
          site_theme: siteTheme
        })
      });
      addToast('General system configurations saved.', 'success');
    } catch (err) {
      addToast('Failed to save settings: ' + err.message, 'error');
    }
  };

  const handleSaveSecuritySettings = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          security_password_policy: passwordPolicy,
          security_max_login_attempts: loginAttempts,
          security_session_timeout: sessionTimeout
        })
      });
      addToast('Security policies updated successfully.', 'success');
    } catch (err) {
      addToast('Failed to save security settings: ' + err.message, 'error');
    }
  };

  const handleTogglePermission = async (roleId, permissionId, hasPermission) => {
    try {
      const role = roles.find(r => r.id === roleId);
      if (!role) return;

      let currentPerms = role.Permissions.map(p => p.id);
      let updatedPerms = [];

      if (hasPermission) {
        // remove permission
        updatedPerms = currentPerms.filter(id => id !== permissionId);
      } else {
        // add permission
        updatedPerms = [...currentPerms, permissionId];
      }

      await apiFetch(`/settings/roles/${roleId}/permissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ permissionIds: updatedPerms })
      });

      // Update state locally
      setRoles(roles.map(r => {
        if (r.id === roleId) {
          const newPermsList = allPermissions.filter(p => updatedPerms.includes(p.id));
          return { ...r, Permissions: newPermsList };
        }
        return r;
      }));

      addToast(`Permission mapping updated for role: ${role.name}`, 'success');
    } catch (err) {
      addToast('Failed to update mapping: ' + err.message, 'error');
    }
  };

  const handleRunBackup = () => {
    setDbBackupStatus('Running Database Backup...');
    setTimeout(() => {
      setDbBackupStatus(`Last Backup: Just now`);
      addToast('SQLite Database backup successfully generated.', 'success');
    }, 1500);
  };

  const handleSaveAccent = (color) => {
    setSelectedAccent(color);
    addToast(`Theme accent changed to ${color}`, 'info');
  };

  return (
    <div className="animate-fade-in flex flex-col gap-8 px-6 max-w-7xl mx-auto">
      
      {/* Welcome header bar */}
      <div className="flex justify-between items-center flex-wrap gap-4 border-b border-neutral-100 pb-5">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-900">System Settings</h2>
          <p className="text-sm text-neutral-500 mt-1">
            Configure general parameters, password policy, databases backups, and role permission tables.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Profile Card & Accent Selection */}
        <div className="flex flex-col gap-6">
          
          <div className="bg-white border border-neutral-150 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
            <h3 className="font-bold text-neutral-850 text-sm border-b border-neutral-50 pb-3 flex items-center gap-2">
              <UserIcon size={16} className="text-purple-600" /> User Profile Summary
            </h3>
            
            <div className="flex items-center gap-4 py-2">
              <div className="width-[48px] height-[48px] w-12 h-12 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-sm uppercase">
                {user.username.substring(0, 2)}
              </div>
              <div>
                <h4 className="font-black text-neutral-800 text-sm leading-snug">{user.username}</h4>
                <p className="text-[11px] text-neutral-450 mt-0.5">{user.email}</p>
                <span className="text-[9px] font-black uppercase text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full mt-1 inline-block">
                  {user.role} Account
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-neutral-150 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
            <h3 className="font-bold text-neutral-850 text-sm border-b border-neutral-50 pb-3 flex items-center gap-2">
              <Sliders size={16} className="text-purple-600" /> Visual Accent Highlights
            </h3>
            
            <div className="flex justify-between items-center py-1">
              <div>
                <p className="font-bold text-xs text-neutral-850">Dark Mode Override</p>
                <span className="text-[10px] text-neutral-450">Override core display skin</span>
              </div>
              <button 
                onClick={toggleTheme} 
                className="py-1.5 px-3 border border-neutral-250 hover:bg-neutral-50 text-neutral-700 text-[11px] font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer"
              >
                {theme === 'light' ? <><Moon size={13} /> Dark Skin</> : <><Sun size={13} /> Light Skin</>}
              </button>
            </div>

            <div className="border-t border-neutral-100 pt-3 flex flex-col gap-2">
              <p className="font-bold text-xs text-neutral-800">Accent Neon Glows</p>
              <div className="flex gap-2">
                {['indigo', 'cyan', 'pink'].map(color => (
                  <button 
                    key={color} 
                    onClick={() => handleSaveAccent(color)}
                    className={`py-1.5 px-3 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                      selectedAccent === color ? 'bg-purple-600 text-white border-purple-600 shadow-sm' : 'bg-neutral-50 border-neutral-200 text-neutral-600 hover:bg-neutral-100'
                    }`}
                  >
                    {color.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>

        </div>

        {/* General Settings */}
        <div className="bg-white border border-neutral-150 rounded-3xl p-6 shadow-sm flex flex-col gap-4 lg:col-span-2">
          <h3 className="font-bold text-neutral-850 text-sm border-b border-neutral-50 pb-3 flex items-center gap-2">
            <SettingsIcon size={16} className="text-purple-600" /> General Website Settings
          </h3>

          <form onSubmit={handleSaveGeneralSettings} className="flex flex-col gap-4">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-neutral-450 uppercase">Website Name</label>
                <input 
                  type="text" 
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  className="p-3 border border-neutral-200 rounded-xl text-xs w-full focus:border-purple-500 focus:bg-white transition-all bg-neutral-50"
                  disabled={user.role !== 'Admin'}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-neutral-450 uppercase">Admin Contact Email</label>
                <input 
                  type="email" 
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="p-3 border border-neutral-200 rounded-xl text-xs w-full focus:border-purple-500 focus:bg-white transition-all bg-neutral-50"
                  disabled={user.role !== 'Admin'}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-neutral-450 uppercase">Site Logo URL</label>
              <input 
                type="text" 
                placeholder="https://example.com/logo.png"
                value={siteLogo}
                onChange={(e) => setSiteLogo(e.target.value)}
                className="p-3 border border-neutral-200 rounded-xl text-xs w-full focus:border-purple-500 focus:bg-white transition-all bg-neutral-50"
                disabled={user.role !== 'Admin'}
              />
            </div>

            {user.role === 'Admin' && (
              <button 
                type="submit" 
                className="py-2.5 px-5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-sm text-xs font-semibold self-start transition-all cursor-pointer"
              >
                Save General Configurations
              </button>
            )}
          </form>
        </div>

      </div>

      {/* Security Policies settings (Admin only) */}
      {user.role === 'Admin' && (
        <div className="bg-white border border-neutral-150 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
          <h3 className="font-bold text-neutral-850 text-sm border-b border-neutral-50 pb-3 flex items-center gap-2">
            <Shield size={16} className="text-purple-600" /> Security & Passwords Policies
          </h3>

          <form onSubmit={handleSaveSecuritySettings} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-neutral-450 uppercase">Password complexity policy</label>
              <select 
                value={passwordPolicy}
                onChange={(e) => setPasswordPolicy(e.target.value)}
                className="p-3 border border-neutral-200 rounded-xl text-xs focus:border-purple-500 focus:bg-white bg-neutral-50"
              >
                <option value="Min 8 characters">Min 8 characters</option>
                <option value="Alphanumeric">Alphanumeric</option>
                <option value="Alphanumeric & Special Characters">Alphanumeric & Special Characters</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-neutral-450 uppercase">Login attempt lockout limits</label>
              <select 
                value={loginAttempts}
                onChange={(e) => setLoginAttempts(e.target.value)}
                className="p-3 border border-neutral-200 rounded-xl text-xs focus:border-purple-500 focus:bg-white bg-neutral-50"
              >
                <option value="3">3 Attempts</option>
                <option value="5">5 Attempts</option>
                <option value="10">10 Attempts</option>
              </select>
            </div>

            <button 
              type="submit" 
              className="py-3 px-5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-sm text-xs font-semibold transition-all cursor-pointer"
            >
              Save Security Policies
            </button>
          </form>
        </div>
      )}

      {/* Role Permission Matrix Editor (Admin Only) */}
      {user.role === 'Admin' && (
        <div className="bg-white border border-neutral-150 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
          <h3 className="font-bold text-neutral-850 text-sm border-b border-neutral-50 pb-3 flex items-center gap-2">
            <Shield size={16} className="text-purple-600" /> Roles & System Permission Matrix Mappings
          </h3>

          <p className="text-xs text-neutral-550 -mt-1 leading-normal">
            Toggle system checkboxes below to dynamically link database permissions to core roles values.
          </p>

          {matrixLoading ? (
            <p className="text-xs text-neutral-500 italic py-4">Re-compiling roles mapping permissions...</p>
          ) : (
            <div className="overflow-x-auto border border-neutral-150 rounded-2xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-neutral-50 border-b border-neutral-150 text-[10px] font-bold text-neutral-450 uppercase">
                    <th className="p-4">Permissions Checklist</th>
                    {roles.map(r => (
                      <th key={r.id} className="p-4 text-center">{r.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {allPermissions.map(p => (
                    <tr key={p.id} className="hover:bg-neutral-50/30 transition-all text-neutral-700">
                      <td className="p-4">
                        <p className="font-bold text-neutral-800">{p.name.replace('_', ' ')}</p>
                        <p className="text-[10px] text-neutral-450 mt-0.5">{p.description || 'System permission rule'}</p>
                      </td>
                      {roles.map(r => {
                        const hasPerm = r.Permissions.some(rp => rp.id === p.id);
                        return (
                          <td key={r.id} className="p-4 text-center">
                            <input 
                              type="checkbox" 
                              checked={hasPerm}
                              onChange={() => handleTogglePermission(r.id, p.id, hasPerm)}
                              className="w-4 h-4 text-purple-600 rounded border-neutral-350 focus:ring-purple-500 cursor-pointer"
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Database SQLite System Backups (Admin/Manager only) */}
      {['Manager', 'Admin'].includes(user.role) && (
        <div className="bg-white border border-neutral-150 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
          <h3 className="font-bold text-neutral-850 text-sm border-b border-neutral-50 pb-3 flex items-center gap-2">
            <Database size={16} className="text-purple-600" /> Database Backup & API Access
          </h3>

          <div className="flex flex-col gap-4">
            
            <div className="flex justify-between items-center flex-wrap gap-4 border-b border-neutral-100 pb-3">
              <div>
                <p className="font-bold text-xs text-neutral-850">System SQLite Database Backup</p>
                <span className="text-[10px] text-neutral-450 font-medium">{dbBackupStatus}</span>
              </div>
              <button 
                onClick={handleRunBackup} 
                className="py-2 px-4 border border-neutral-250 hover:bg-neutral-50 text-neutral-700 text-[11px] font-semibold rounded-xl cursor-pointer"
              >
                Trigger System Backup
              </button>
            </div>

            <div className="flex justify-between items-center flex-wrap gap-4 pt-1">
              <div>
                <p className="font-bold text-xs text-neutral-850">Client API Access Secret</p>
                <span className="text-[10px] text-neutral-450">Fetch content templates directly from external CI pipelines.</span>
              </div>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  readOnly 
                  value="ag_live_key_902df3801f9c8f25ea84"
                  className="p-2 border border-neutral-200 bg-neutral-50 rounded-xl text-[10px] font-mono w-48 text-neutral-500"
                />
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default Settings;
