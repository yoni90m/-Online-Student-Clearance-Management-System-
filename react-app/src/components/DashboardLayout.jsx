import React, { useEffect, useState } from 'react';
import { Badge, Button, Dropdown, Form, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ApiService } from '../services/api';

const ROLE_MENUS = {
  ADMIN: [
    { section: 'Overview' },
    { label: 'Admin Dashboard', icon: 'fa-chart-pie', to: '/admin/dashboard', tip: 'View university-wide clearance statistics and activities' },
    { section: 'Management' },
    { label: 'Manage Students', icon: 'fa-user-graduate', to: '/admin/students', tip: 'Add, edit, search, and toggle student accounts' },
    { label: 'Manage Departments', icon: 'fa-building-columns', to: '/admin/departments', tip: 'Configure clearance departments and office details' },
    { label: 'Manage Officers', icon: 'fa-user-shield', to: '/admin/officers', tip: 'Assign department officers and staff access' },
    { section: 'Clearance & Reports' },
    { label: 'All Clearance Requests', icon: 'fa-list-check', to: '/admin/requests', tip: 'Inspect all student clearance requests across DBU' },
    { label: 'Clearance Reports', icon: 'fa-chart-bar', to: '/admin/reports', tip: 'View approval rates, print reports, and export CSV' },
    { section: 'Account' },
    { label: 'My Profile', icon: 'fa-id-card', to: '/admin/profile', tip: 'View and edit your administrator profile information' },
    { label: 'Settings & Password', icon: 'fa-gear', to: '/admin/settings', tip: 'Change your login password and view account details' }
  ],
  STUDENT: [
    { section: 'Student Portal' },
    { label: 'Student Dashboard', icon: 'fa-gauge-high', to: '/student/dashboard', tip: 'View clearance progress, unit remarks, and summary' },
    { label: 'Submit Clearance', icon: 'fa-paper-plane', to: '/student/request', tip: 'Start a new graduation or transfer clearance request' },
    { label: 'Clearance Status', icon: 'fa-clipboard-check', to: '/student/status', tip: 'Track approvals, resubmit rejected items, and print certificate' },
    { section: 'Account' },
    { label: 'Notifications', icon: 'fa-bell', to: '/student/notifications', tip: 'Read department approval alerts and rejection reasons' },
    { label: 'My Profile', icon: 'fa-id-card', to: '/student/profile', tip: 'View academic details and update contact info' },
    { label: 'Settings & Password', icon: 'fa-gear', to: '/student/settings', tip: 'Change your login password and security settings' }
  ],
  DEPARTMENT_OFFICER: [
    { section: 'Department Desk' },
    { label: 'Officer Dashboard', icon: 'fa-gauge-high', to: '/department/dashboard', tip: 'View assigned department queue and switch desk' },
    { label: 'Student Requests', icon: 'fa-inbox', to: '/department/requests', tip: 'Search students, view info, and batch-approve' },
    { label: 'Approve / Reject', icon: 'fa-stamp', to: '/department/approve', tip: 'Review student clearance and submit decision' },
    { label: 'Lent Materials', icon: 'fa-boxes-stacked', to: '/department/materials', tip: 'Record, update, delete, upload to central DB & generate report' },
    { label: 'Processed History', icon: 'fa-clock-rotate-left', to: '/department/history', tip: 'Audit previously approved and rejected requests' },
    { label: 'Notifications', icon: 'fa-bell', to: '/department/notifications', tip: 'View assigned department clearance alerts' },
    { section: 'Account' },
    { label: 'My Profile', icon: 'fa-id-card', to: '/department/profile', tip: 'View and edit your officer profile information' },
    { label: 'Settings & Password', icon: 'fa-gear', to: '/department/settings', tip: 'Change your login password and security settings' }
  ]
};

export default function DashboardLayout({ role, pageTitle, pageSubtitle, searchValue, onSearchChange, children }) {
  const { ensureRole, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 992 : true));
  const [notifCount, setNotifCount] = useState(0);
  const [schedule, setSchedule] = useState(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && sidebarOpen) {
        setSidebarOpen(false);
      }
    };
    const handleResize = () => {
      if (window.innerWidth < 992) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [sidebarOpen]);

  const handleMenuItemClick = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 992) {
      setSidebarOpen(false);
    }
  };

  const activeUser = ensureRole(role);
  const getOfficerMenu = (u) => {
    const id = Number(u.departmentId);
    const obligationsLabel =
      id === 1 ? 'Borrowed Books & Fines' :
      id === 2 ? 'Fee & Payment Records' :
      id === 3 ? 'Academic Records Audit' :
      id === 4 ? 'Room Keys & Property' :
      id === 5 ? 'ICT Equipment & IDs' :
      id === 6 ? 'Meal Cards & Bills' :
      id === 7 ? 'Textbooks & Charges' :
      'Lent Materials';
    const obligationsIcon =
      id === 1 ? 'fa-book' :
      id === 2 ? 'fa-coins' :
      id === 3 ? 'fa-user-graduate' :
      id === 4 ? 'fa-key' :
      id === 5 ? 'fa-laptop' :
      id === 6 ? 'fa-utensils' :
      id === 7 ? 'fa-book-open' :
      'fa-boxes-stacked';

    return [
      { section: u.academicDepartmentName || u.departmentName || 'Department Desk' },
      { label: 'My Work Dashboard', icon: 'fa-gauge-high', to: '/department/dashboard', tip: 'View your pending department tasks and obligations' },
      { label: 'Clearance Queue', icon: 'fa-inbox', to: '/department/requests', tip: 'Search students and batch-approve pending requests' },
      { label: 'Approve / Reject', icon: 'fa-stamp', to: '/department/approve', tip: 'Review student clearance and submit decision' },
      ...(id !== 3 && !u.academicDepartmentId ? [{ label: obligationsLabel, icon: obligationsIcon, to: '/department/materials', tip: 'Manage department-specific student obligations' }] : []),
      { label: 'Processed History', icon: 'fa-clock-rotate-left', to: '/department/history', tip: 'Audit previously approved and rejected requests' },
      { label: 'Notifications', icon: 'fa-bell', to: '/department/notifications', tip: 'View assigned department clearance alerts' },
      { section: 'Account' },
      { label: 'My Profile', icon: 'fa-id-card', to: '/department/profile', tip: 'View and edit your officer profile information' },
      { label: 'Settings & Password', icon: 'fa-gear', to: '/department/settings', tip: 'Change your login password and security settings' }
    ];
  };
  const menuItems = activeUser.role === 'DEPARTMENT_OFFICER' ? getOfficerMenu(activeUser) : (ROLE_MENUS[activeUser.role] || []);

  useEffect(() => {
    let mounted = true;
    ApiService.getClearanceSettings().then((s) => { if (mounted) setSchedule(s); }).catch(() => {});
    (async () => {
      if (activeUser.role === 'STUDENT') {
        const list = await ApiService.getNotifications(activeUser.studentId);
        if (mounted) setNotifCount(list.filter((n) => !n.read).length);
      } else if (activeUser.role === 'DEPARTMENT_OFFICER') {
        const reqs = await ApiService.getClearanceRequests();
        const targetDeptId = activeUser.academicDepartmentId || activeUser.departmentId;
        if (mounted) {
          setNotifCount(
            reqs.filter(
              (r) =>
                (!activeUser.academicDepartmentId || Number(r.departmentId) === Number(activeUser.academicDepartmentId)) &&
                r.departmentReviews.some((d) => Number(d.departmentId) === Number(targetDeptId) && d.status === 'Pending')
            ).length
          );
        }
      } else {
        const reqs = await ApiService.getClearanceRequests();
        if (mounted) setNotifCount(reqs.filter((r) => r.overallStatus === 'Pending').length);
      }
    })();
    return () => { mounted = false; };
  }, [activeUser]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const notifTarget =
    activeUser.role === 'STUDENT'
      ? '/student/notifications'
      : activeUser.role === 'DEPARTMENT_OFFICER'
      ? '/department/requests'
      : '/admin/requests';

  const renderMenu = (onItemClick) => (
    <nav className="sidebar-nav">
      {menuItems.map((item, idx) =>
        item.section ? (
          <div key={`sec-${idx}`} className="sidebar-section-title">{item.section}</div>
        ) : (
          <OverlayTrigger key={item.to} placement="right" overlay={<Tooltip>{item.tip}</Tooltip>}>
            <NavLink
              to={item.to}
              onClick={onItemClick}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <i className={`fas ${item.icon}`} style={{ width: 18, textAlign: 'center' }} />
              <span>{item.label}</span>
            </NavLink>
          </OverlayTrigger>
        )
      )}
    </nav>
  );

  return (
    <div className={`dashboard-wrapper ${sidebarOpen ? 'sidebar-is-open' : 'sidebar-is-closed'}`}>
      {/* Mobile/Tablet Overlay Backdrop */}
      {sidebarOpen && (
        <div
          className="sidebar-backdrop d-lg-none no-print"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Single Reusable Left Sidebar */}
      <aside
        className={`sidebar no-print ${sidebarOpen ? 'open' : 'closed'}`}
        aria-hidden={!sidebarOpen}
      >
        <div className="sidebar-brand d-flex align-items-center justify-content-between gap-2">
          <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none min-w-0">
            <img src="/assets/images/logo.png" alt="DBU Crest" width="38" height="38" className="rounded bg-white p-1 flex-shrink-0" />
            <div className="min-w-0">
              <div className="fw-bold text-white lh-sm text-truncate">DBU Clear Portal</div>
              <small className="text-warning fw-semibold text-uppercase d-block text-truncate" style={{ fontSize: '0.68rem' }}>
                {activeUser.role === 'DEPARTMENT_OFFICER'
                  ? (activeUser.academicDepartmentName
                      ? `${activeUser.academicDepartmentName} Head`
                      : activeUser.departmentName || activeUser.roleLabel)
                  : activeUser.role === 'STUDENT'
                  ? (activeUser.department ? `Student • ${activeUser.department}` : activeUser.roleLabel)
                  : activeUser.roleLabel}
              </small>
            </div>
          </Link>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <i className="fas fa-times" />
          </button>
        </div>
        {renderMenu(handleMenuItemClick)}
        <div className="sidebar-footer">
          <OverlayTrigger placement="right" overlay={<Tooltip>Sign out of your active DBU session</Tooltip>}>
            <Button variant="danger" size="sm" className="w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold" onClick={handleLogout}>
              <i className="fas fa-sign-out-alt" />Sign Out
            </Button>
          </OverlayTrigger>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        <header className="topbar no-print">
          <div className="d-flex align-items-center gap-3 flex-grow-1">
            <OverlayTrigger placement="bottom" overlay={<Tooltip>{sidebarOpen ? 'Hide Sidebar' : 'Show Sidebar'}</Tooltip>}>
              <button
                type="button"
                className="dbu-hamburger-btn"
                onClick={() => setSidebarOpen((prev) => !prev)}
                aria-label="Toggle navigation sidebar"
                aria-expanded={sidebarOpen}
              >
                <i className="fas fa-bars" />
              </button>
            </OverlayTrigger>
            <div className="min-w-0">
              <h6 className="mb-0 fw-bold text-navy text-truncate">{pageTitle}</h6>
              <small className="text-muted d-none d-sm-block text-truncate">{pageSubtitle}</small>
            </div>
            {onSearchChange && (
              <div className="ms-lg-4 d-none d-md-block" style={{ maxWidth: 320, width: '100%' }}>
                <OverlayTrigger placement="bottom" overlay={<Tooltip>Filter records by student name, ID, or department</Tooltip>}>
                  <Form.Control
                    type="search"
                    size="sm"
                    placeholder="Search students, IDs, departments..."
                    value={searchValue || ''}
                    onChange={(e) => onSearchChange(e.target.value)}
                  />
                </OverlayTrigger>
              </div>
            )}
          </div>

          {onSearchChange && (
            <div className="w-100 d-md-none order-3 mt-1">
              <Form.Control
                type="search"
                size="sm"
                placeholder="Search students, IDs, departments..."
                value={searchValue || ''}
                onChange={(e) => onSearchChange(e.target.value)}
              />
            </div>
          )}

          <div className="d-flex align-items-center gap-2 gap-sm-3">
            {schedule && (() => {
              const nowMs = Date.now();
              const isBefore = schedule.openAt && nowMs < new Date(schedule.openAt).getTime();
              const isAfter = schedule.closeAt && nowMs > new Date(schedule.closeAt).getTime();
              const isOpenNow = Boolean(schedule.open) && !isBefore && !isAfter;
              const openLabel = schedule.openAt ? schedule.openAt.replace('T', ' ') : '-';
              const closeLabel = schedule.closeAt ? schedule.closeAt.replace('T', ' ') : '-';
              const pill = (
                <span className={`badge rounded-pill px-3 py-2 d-none d-xl-inline-flex align-items-center gap-1 ${isOpenNow ? 'bg-success-subtle text-success border border-success-subtle' : 'bg-danger-subtle text-danger border border-danger-subtle'}`}>
                  <i className={`fas ${isOpenNow ? 'fa-door-open' : 'fa-lock'}`} />
                  <span>{isOpenNow ? 'System Open' : 'System Closed'}</span>
                </span>
              );
              return (
                <OverlayTrigger
                  placement="bottom"
                  overlay={
                    <Tooltip>
                      {isOpenNow ? 'Clearance Submission Open' : 'Clearance Submission Closed'}<br />
                      Opens: {openLabel}<br />
                      Closes: {closeLabel}
                    </Tooltip>
                  }
                >
                  {activeUser.role === 'ADMIN' ? (
                    <Link to="/admin/settings" className="text-decoration-none">{pill}</Link>
                  ) : (
                    pill
                  )}
                </OverlayTrigger>
              );
            })()}
            <OverlayTrigger placement="bottom" overlay={<Tooltip>View clearance notifications &amp; pending alerts</Tooltip>}>
              <Link to={notifTarget} className="btn btn-light border position-relative">
                <i className="fas fa-bell text-navy" />
                {notifCount > 0 && (
                  <Badge bg="danger" pill className="position-absolute top-0 start-100 translate-middle">
                    {notifCount}
                  </Badge>
                )}
              </Link>
            </OverlayTrigger>

            <Dropdown align="end">
              <Dropdown.Toggle variant="light" className="border rounded-pill d-flex align-items-center gap-2 py-1 px-2">
                <img
                  src={activeUser.avatarUrl || localStorage.getItem(`dbu_clear_avatar_${activeUser.identifier || activeUser.email || 'default'}`) || '/assets/images/profile.png'}
                  alt="User"
                  width="32"
                  height="32"
                  className="rounded-circle"
                  style={{ objectFit: 'cover' }}
                />
                <div className="text-start d-none d-sm-block lh-sm">
                  <div className="small fw-semibold text-navy">{activeUser.fullName}</div>
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                    {activeUser.role === 'DEPARTMENT_OFFICER' ? activeUser.departmentName : activeUser.identifier}
                  </div>
                </div>
              </Dropdown.Toggle>
              <Dropdown.Menu className="shadow-sm border-0 mt-2">
                <Dropdown.Item
                  as={Link}
                  to={
                    activeUser.role === 'ADMIN'
                      ? '/admin/profile'
                      : activeUser.role === 'DEPARTMENT_OFFICER'
                      ? '/department/profile'
                      : '/student/profile'
                  }
                >
                  <i className="fas fa-id-card me-2 text-primary" />My Profile
                </Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item className="text-danger fw-semibold" onClick={handleLogout}>
                  <i className="fas fa-sign-out-alt me-2" />Logout
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </header>

        <main className="page-body">{children}</main>
      </div>
    </div>
  );
}
