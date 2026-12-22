import React, { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ACTOR_DRAWER_SECTIONS = {
  ADMIN: [
    {
      title: 'Overview & Analytics',
      items: [
        { label: 'Dashboard', icon: 'fa-chart-pie', to: '/admin/dashboard' },
        { label: 'Clearance Requests', icon: 'fa-list-check', to: '/admin/requests' },
        { label: 'Reports & Analytics', icon: 'fa-chart-bar', to: '/admin/reports' }
      ]
    },
    {
      title: 'University Management',
      items: [
        { label: 'Student Management', icon: 'fa-user-graduate', to: '/admin/students' },
        { label: 'Department Management', icon: 'fa-building-columns', to: '/admin/departments' },
        { label: 'Staff Management', icon: 'fa-user-shield', to: '/admin/officers' },
        { label: 'Student Registration', icon: 'fa-user-plus', to: '/register' }
      ]
    },
    {
      title: 'Account & System',
      items: [
        { label: 'Settings', icon: 'fa-gear', to: '/admin/settings' }
      ]
    }
  ],
  STUDENT: [
    {
      title: 'Student Clearance',
      items: [
        { label: 'Dashboard', icon: 'fa-gauge-high', to: '/student/dashboard' },
        { label: 'Clearance Requests', icon: 'fa-paper-plane', to: '/student/request' },
        { label: 'Departmental Clearance', icon: 'fa-clipboard-check', to: '/student/status' }
      ]
    },
    {
      title: 'Account & Alerts',
      items: [
        { label: 'Notifications', icon: 'fa-bell', to: '/student/notifications' },
        { label: 'User Profile', icon: 'fa-id-card', to: '/student/profile' },
        { label: 'Settings', icon: 'fa-gear', to: '/student/settings' }
      ]
    }
  ],
  DEPARTMENT_OFFICER: [
    {
      title: 'Departmental Desk',
      items: [
        { label: 'Dashboard', icon: 'fa-gauge-high', to: '/department/dashboard' },
        { label: 'Clearance Requests', icon: 'fa-inbox', to: '/department/requests' },
        { label: 'Departmental Clearance', icon: 'fa-stamp', to: '/department/approve' },
        { label: 'Lent Materials', icon: 'fa-boxes-stacked', to: '/department/materials' },
        { label: 'Processed History', icon: 'fa-clock-rotate-left', to: '/department/history' }
      ]
    },
    {
      title: 'Account & System',
      items: [
        { label: 'Settings', icon: 'fa-gear', to: '/department/settings' }
      ]
    }
  ],
  PUBLIC: [
    {
      title: 'University Portal',
      items: [
        { label: 'Home', icon: 'fa-home', to: '/' },
        { label: 'Student Registration', icon: 'fa-user-plus', to: '/register' },
        { label: 'Portal Sign In', icon: 'fa-right-to-bracket', to: '/login' }
      ]
    }
  ]
};

export default function RightModuleDrawer({ open, onClose }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  const sections = user ? (ACTOR_DRAWER_SECTIONS[user.role] || ACTOR_DRAWER_SECTIONS.PUBLIC) : ACTOR_DRAWER_SECTIONS.PUBLIC;

  const handleNavigate = (to) => {
    onClose();
    navigate(to);
  };

  const handleLogout = () => {
    onClose();
    logout();
    navigate('/login');
  };

  return (
    <div
      className={`dbu-right-drawer-root ${open ? 'is-open' : ''}`}
      aria-hidden={!open}
    >
      <div className="dbu-right-drawer-backdrop" onClick={onClose} />

      <aside
        className="dbu-right-drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-label="System Modules Navigation"
      >
        {/* Navy Header */}
        <div className="dbu-right-drawer-header">
          <div className="d-flex align-items-center gap-2">
            <img
              src="/assets/images/logo.png"
              alt="DBU Crest"
              width={36}
              height={36}
              className="rounded-2 bg-white p-1"
              style={{ objectFit: 'contain' }}
            />
            <div className="lh-sm">
              <div className="fw-bold text-white fs-6">System Modules</div>
              <small className="text-warning fw-semibold" style={{ fontSize: '0.72rem' }}>
                {user ? `${user.roleLabel} • ${user.identifier}` : 'Debre Berhan University'}
              </small>
            </div>
          </div>
          <button
            type="button"
            className="dbu-right-drawer-close"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <i className="fas fa-times" />
          </button>
        </div>

        {/* User Info Strip when signed in */}
        {user && (
          <div className="dbu-right-drawer-user">
            <img src="/assets/images/profile.png" alt={user.fullName} width={38} height={38} className="rounded-circle border" />
            <div className="min-w-0">
              <div className="fw-bold text-navy small text-truncate">{user.fullName}</div>
              <div className="text-muted text-truncate" style={{ fontSize: '0.75rem' }}>
                {user.role === 'DEPARTMENT_OFFICER' ? user.departmentName : user.email}
              </div>
            </div>
          </div>
        )}

        {/* Modules List */}
        <div className="dbu-right-drawer-body">
          {sections.map((sec) => (
            <div key={sec.title} className="mb-3">
              <div className="dbu-right-drawer-section">{sec.title}</div>
              <div className="d-flex flex-column gap-1">
                {sec.items.map((item) => {
                  const isActive = location.pathname === item.to;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate(item.to);
                      }}
                      className={`dbu-right-drawer-link ${isActive ? 'active' : ''}`}
                    >
                      <span className="dbu-right-drawer-icon">
                        <i className={`fas ${item.icon}`} />
                      </span>
                      <span className="flex-grow-1">{item.label}</span>
                      <i className="fas fa-chevron-right small opacity-50" />
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Actions */}
        <div className="dbu-right-drawer-footer">
          {user ? (
            <button
              type="button"
              className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold"
              onClick={handleLogout}
            >
              <i className="fas fa-sign-out-alt" />
              <span>Logout</span>
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-navy w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold"
              onClick={() => handleNavigate('/login')}
            >
              <i className="fas fa-right-to-bracket" />
              <span>Sign In to Access Modules</span>
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
