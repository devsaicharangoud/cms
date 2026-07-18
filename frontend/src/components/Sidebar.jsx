import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  FolderGit2, 
  FileText, 
  Users, 
  BarChart3, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  Settings,
  CheckSquare,
  Image as ImageIcon,
  Bell,
  MessageSquare,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

const Sidebar = ({ isCollapsed, setIsCollapsed }) => {
  const { user, logout, hasRole } = useAuth();
  const location = useLocation();
  
  // Expand/collapse states for submenus
  const [contentOpen, setContentOpen] = useState(false);
  const [usersOpen, setUsersOpen] = useState(false);

  if (!user) return null;

  const menuItems = [
    {
      path: '/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      roles: ['Admin', 'Manager', 'Developer'],
    },
    {
      label: 'Content Management',
      icon: FileText,
      roles: ['Admin', 'Manager', 'Developer'],
      isSubmenu: true,
      isOpen: contentOpen,
      setIsOpen: setContentOpen,
      subItems: [
        { path: '/content', label: 'All Content' },
        { path: '/content?status=Draft', label: 'Drafts' },
        { path: '/content?status=Review', label: 'Pending Review' },
        { path: '/content?status=Published', label: 'Published Content' },
        { path: '/content?view=categories', label: 'Categories' },
        { path: '/content?view=tags', label: 'Tags' },
      ]
    },
    {
      path: '/projects',
      label: 'Projects',
      icon: FolderGit2,
      roles: ['Admin', 'Manager'],
    },
    {
      label: 'Users Management',
      icon: Users,
      roles: ['Admin'],
      isSubmenu: true,
      isOpen: usersOpen,
      setIsOpen: setUsersOpen,
      subItems: [
        { path: '/users', label: 'All Users' },
        { path: '/users?role=Admin', label: 'Admins' },
        { path: '/users?role=Manager', label: 'Managers' },
        { path: '/users?role=Developer', label: 'Developers' },
      ]
    },
    {
      path: '/media',
      label: 'Media Library',
      icon: ImageIcon,
      roles: ['Admin', 'Manager', 'Developer'],
    },
    {
      path: '/tasks',
      label: 'Tasks',
      icon: CheckSquare,
      roles: ['Admin', 'Manager', 'Developer'],
    },
    {
      path: '/content?view=comments',
      label: 'Comments',
      icon: MessageSquare,
      roles: ['Admin', 'Manager', 'Developer'],
    },
    {
      path: '/reports',
      label: 'Reports & Analytics',
      icon: BarChart3,
      roles: ['Admin', 'Manager'],
    },
    {
      path: '/notifications',
      label: 'Notifications',
      icon: Bell,
      roles: ['Admin', 'Manager', 'Developer'],
    },
    {
      path: '/settings',
      label: 'Settings',
      icon: Settings,
      roles: ['Admin', 'Manager', 'Developer'],
    },
  ];

  const visibleMenuItems = menuItems.filter(item => hasRole(item.roles));

  return (
    <aside 
      className="glass-card bg-white" 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        width: isCollapsed ? '70px' : 'var(--sidebar-width)',
        height: '100vh',
        zIndex: 100,
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 0,
        borderRight: '1px solid var(--border-color)',
        transition: 'var(--transition)',
      }}
    >
      {/* Sidebar Header */}
      <div 
        style={{
          height: 'var(--header-height)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: isCollapsed ? 'center' : 'space-between',
          padding: '0 20px',
          borderBottom: '1px solid var(--border-color)',
        }}
      >
        {!isCollapsed && (
          <h2 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--primary)', lineHeight: 1.1 }}>
            Enterprise CMS<br /><span style={{ color: 'var(--text-primary)' }}>Admin Dashboard</span>
          </h2>
        )}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          style={{
            padding: '6px',
            borderRadius: '50%',
            backgroundColor: 'var(--bg-tertiary)',
            color: 'var(--text-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer'
          }}
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Menu Links */}
      <nav style={{ flex: 1, padding: '20px 10px', display: 'flex', flexDirection: 'column', gap: '4px', overflowY: 'auto' }}>
        {visibleMenuItems.map((item, idx) => {
          const Icon = item.icon;
          
          if (item.isSubmenu) {
            return (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <button
                  onClick={() => !isCollapsed && item.setIsOpen(!item.isOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: isCollapsed ? 'center' : 'space-between',
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-secondary)',
                    backgroundColor: 'transparent',
                    fontWeight: 500,
                    transition: 'var(--transition)',
                    cursor: 'pointer'
                  }}
                  title={isCollapsed ? item.label : undefined}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Icon size={20} style={{ minWidth: '20px' }} />
                    {!isCollapsed && <span>{item.label}</span>}
                  </div>
                  {!isCollapsed && (item.isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />)}
                </button>
                
                {item.isOpen && !isCollapsed && (
                  <div style={{ paddingLeft: '32px', display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '2px' }}>
                    {item.subItems.map((sub, sIdx) => {
                      const isSubActive = location.pathname + location.search === sub.path;
                      return (
                        <Link
                          key={sIdx}
                          to={sub.path}
                          style={{
                            display: 'block',
                            padding: '8px 12px',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: '0.8rem',
                            color: isSubActive ? 'var(--primary)' : 'var(--text-muted)',
                            backgroundColor: isSubActive ? 'var(--primary-light)' : 'transparent',
                            fontWeight: isSubActive ? 600 : 500,
                            transition: 'var(--transition)',
                          }}
                        >
                          {sub.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          const isPathActive = location.pathname === item.path.split('?')[0];
          return (
            <Link
              key={item.path}
              to={item.path}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                color: isPathActive ? 'var(--primary)' : 'var(--text-secondary)',
                backgroundColor: isPathActive ? 'var(--primary-light)' : 'transparent',
                fontWeight: isPathActive ? 600 : 500,
                transition: 'var(--transition)',
                justifyContent: isCollapsed ? 'center' : 'flex-start',
              }}
              title={isCollapsed ? item.label : undefined}
            >
              <Icon size={20} style={{ minWidth: '20px' }} />
              {!isCollapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User Footer Profile Summary */}
      <div 
        style={{
          padding: '16px',
          borderTop: '1px solid var(--border-color)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', justifyContent: isCollapsed ? 'center' : 'flex-start' }}>
          <div 
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              backgroundColor: 'var(--primary)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '0.9rem',
              textTransform: 'uppercase',
            }}
          >
            {user.username.substring(0, 2)}
          </div>
          {!isCollapsed && (
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <p style={{ fontWeight: 600, fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user.username}
              </p>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                {user.role}
              </span>
            </div>
          )}
        </div>
        
        <button
          onClick={logout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '10px 14px',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--danger)',
            width: '100%',
            fontWeight: 500,
            justifyContent: isCollapsed ? 'center' : 'flex-start',
            cursor: 'pointer'
          }}
          title="Sign Out"
        >
          <LogOut size={20} />
          {!isCollapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
