/**
 * main.js
 * ---------------------------------------------------------------------------
 * Reusable UI component loader, sidebar/navbar hydration, status badge helpers,
 * toast alerts, and global search integration.
 */

const ROLE_MENUS = {
  ADMIN: [
    { section: 'Overview' },
    { label: 'Admin Dashboard', icon: 'fa-chart-pie', href: 'pages/admin/dashboard.html', key: 'dashboard', tip: 'View university-wide clearance statistics and recent activities' },
    { section: 'Management' },
    { label: 'Manage Students', icon: 'fa-user-graduate', href: 'pages/admin/manage-students.html', key: 'students', tip: 'Add, edit, search, and activate or suspend student accounts' },
    { label: 'Manage Departments', icon: 'fa-building-columns', href: 'pages/admin/manage-departments.html', key: 'departments', tip: 'Configure clearance departments and office details' },
    { label: 'Manage Officers', icon: 'fa-user-shield', href: 'pages/admin/manage-officers.html', key: 'officers', tip: 'Assign department officers and manage staff access' },
    { section: 'Clearance & Reports' },
    { label: 'All Clearance Requests', icon: 'fa-list-check', href: 'pages/admin/clearance-requests.html', key: 'requests', tip: 'Inspect all student clearance requests across DBU' },
    { label: 'Clearance Reports', icon: 'fa-file-chart-line', href: 'pages/admin/reports.html', key: 'reports', fallbackIcon: 'fa-chart-bar', tip: 'View department approval rates, print reports, and export CSV' }
  ],
  STUDENT: [
    { section: 'Student Portal' },
    { label: 'Student Dashboard', icon: 'fa-gauge-high', href: 'pages/student/dashboard.html', key: 'dashboard', fallbackIcon: 'fa-tachometer-alt', tip: 'View your clearance progress, unit remarks, and summary' },
    { label: 'Submit Clearance', icon: 'fa-paper-plane', href: 'pages/student/clearance-request.html', key: 'request', tip: 'Start a new graduation, transfer, or academic-leave clearance' },
    { label: 'Clearance Status', icon: 'fa-clipboard-check', href: 'pages/student/clearance-status.html', key: 'status', tip: 'Track department decisions, resubmit rejected items, and print certificate' },
    { section: 'Account' },
    { label: 'Notifications', icon: 'fa-bell', href: 'pages/student/notifications.html', key: 'notifications', tip: 'Read department approval alerts and rejection remarks' },
    { label: 'My Profile', icon: 'fa-id-card', href: 'pages/student/profile.html', key: 'profile', tip: 'View academic details, update contact info, and change password' }
  ],
  DEPARTMENT_OFFICER: [
    { section: 'Department Desk' },
    { label: 'Officer Dashboard', icon: 'fa-gauge-high', href: 'pages/department/dashboard.html', key: 'dashboard', fallbackIcon: 'fa-tachometer-alt', tip: 'View assigned department queue and switch department desk' },
    { label: 'Student Requests', icon: 'fa-inbox', href: 'pages/department/student-requests.html', key: 'requests', tip: 'Search students, view student info, and batch-approve requests' },
    { label: 'Approve / Reject', icon: 'fa-stamp', href: 'pages/department/approve-clearance.html', key: 'approve', tip: 'Review student clearance and approve or reject with comments' },
    { label: 'Processed History', icon: 'fa-clock-rotate-left', href: 'pages/department/history.html', key: 'history', fallbackIcon: 'fa-history', tip: 'Audit previously approved and rejected clearance requests' }
  ]
};

/**
 * Embedded fallbacks so components also render cleanly if opened directly via file://
 */
const COMPONENT_FALLBACKS = {
  sidebar: `
<aside class="sidebar" id="appSidebar" aria-label="Dashboard Navigation">
  <div class="sidebar-brand">
    <a href="{{BASE}}index.html" class="d-flex align-items-center gap-2 text-decoration-none">
      <img src="{{BASE}}assets/images/logo.png" alt="University Crest" width="38" height="38" style="border-radius:8px; object-fit:contain; background:#fff; padding:2px;" />
      <div>
        <div class="brand-name">DBU Clear Portal</div>
        <div class="brand-role-tag" id="sidebarRoleLabel">Portal</div>
      </div>
    </a>
    <button class="btn btn-sm text-white d-lg-none" id="sidebarCloseBtn" type="button" aria-label="Close navigation">
      <i class="fas fa-times"></i>
    </button>
  </div>
  <nav class="sidebar-nav" id="sidebarNavLinks"></nav>
  <div class="sidebar-footer">
    <button class="sidebar-logout-btn" id="sidebarLogoutBtn" type="button" data-bs-toggle="tooltip" data-bs-placement="right" title="Sign out of your active DBU session">
      <i class="fas fa-sign-out-alt"></i>
      <span>Sign Out</span>
    </button>
  </div>
</aside>
<div class="sidebar-backdrop" id="sidebarBackdrop"></div>`,

  navbar: `
<header class="topbar">
  <div class="d-flex align-items-center gap-3 flex-grow-1">
    <button class="btn btn-outline-secondary btn-sm d-lg-none" id="sidebarToggleBtn" type="button" aria-label="Toggle sidebar">
      <i class="fas fa-bars"></i>
    </button>
    <div class="d-none d-sm-block">
      <h6 class="mb-0 fw-bold" style="color:var(--navy-900)" id="topbarPageTitle">Dashboard</h6>
      <small class="text-muted" id="topbarPageSubtitle">Student Clearance Management System</small>
    </div>
    <div class="topbar-search ms-lg-4 d-none d-md-block">
      <i class="fas fa-search"></i>
      <input type="search" class="form-control form-control-sm" id="globalSearchInput" placeholder="Search students, IDs, departments..." aria-label="Global search" data-bs-toggle="tooltip" data-bs-placement="bottom" title="Filter records on this page by name, DBU ID, or department" />
    </div>
  </div>
  <div class="topbar-actions">
    <a href="#" class="notif-btn" id="topbarNotifLink" data-bs-toggle="tooltip" data-bs-placement="bottom" title="View clearance notifications &amp; pending alerts" aria-label="Notifications">
      <i class="fas fa-bell"></i>
      <span class="notif-count-badge" id="topbarNotifBadge">0</span>
    </a>
    <div class="dropdown">
      <button class="user-pill dropdown-toggle border-1" type="button" data-bs-toggle="dropdown" aria-expanded="false">
        <img src="{{BASE}}assets/images/profile.png" alt="User avatar" id="topbarUserAvatar" />
        <div class="text-start d-none d-sm-block">
          <div class="user-pill-name" id="topbarUserName">User</div>
          <div class="user-pill-role" id="topbarUserRole">Role</div>
        </div>
      </button>
      <ul class="dropdown-menu dropdown-menu-end shadow-sm border-0 mt-2">
        <li><button class="dropdown-item py-2 text-danger fw-semibold" type="button" id="topbarLogoutBtn"><i class="fas fa-sign-out-alt me-2"></i>Logout</button></li>
      </ul>
    </div>
  </div>
</header>`,

  footer: `
<footer class="dashboard-footer">
  <div>&copy; <span id="footerYear">2026</span> <strong>Debre Berhan University</strong> &mdash; Student Clearance Management System</div>
  <div class="d-flex gap-3"><span class="text-primary fw-semibold">v1.0.0</span></div>
</footer>`
};

const UI = {
  initTooltips(scope = document) {
    if (typeof bootstrap === 'undefined' || !bootstrap.Tooltip) return;
    scope.querySelectorAll('[data-bs-toggle="tooltip"], [data-tooltip="true"]').forEach((el) => {
      bootstrap.Tooltip.getOrCreateInstance(el, { trigger: 'hover focus', container: 'body' });
    });
  },

  renderStatusBadge(status) {
    const map = {
      Pending: { cls: 'status-pending', icon: 'fa-clock', label: 'Pending', tip: 'Waiting for department officer review' },
      Approved: { cls: 'status-approved', icon: 'fa-check-circle', label: 'Approved', tip: 'Department has approved this clearance step' },
      Rejected: { cls: 'status-rejected', icon: 'fa-times-circle', label: 'Rejected', tip: 'Department rejected — inspect comment to resolve' },
      'Fully Cleared': { cls: 'status-fully-cleared', icon: 'fa-award', label: 'Fully Cleared', tip: 'All required DBU departments have approved' }
    };
    const cfg = map[status] || map.Pending;
    return `<span class="status-badge ${cfg.cls}" data-bs-toggle="tooltip" data-bs-placement="top" title="${cfg.tip}"><i class="fas ${cfg.icon}"></i>${cfg.label}</span>`;
  },

  showToast(message, type = 'info') {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container-custom no-print';
      document.body.appendChild(container);
    }

    const iconMap = {
      success: 'fa-check-circle text-success',
      danger: 'fa-exclamation-circle text-danger',
      warning: 'fa-triangle-exclamation text-warning',
      info: 'fa-info-circle text-info'
    };

    const toast = document.createElement('div');
    toast.className = `app-toast toast-${type}`;
    toast.innerHTML = `
      <i class="fas ${iconMap[type] || iconMap.info} mt-1"></i>
      <div class="flex-grow-1">${this.escapeHtml(message)}</div>
    `;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3400);
  },

  escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  async loadComponent(name, targetId, basePath = '../../') {
    const target = document.getElementById(targetId);
    if (!target) return;

    let html = COMPONENT_FALLBACKS[name] || '';
    if (window.location.protocol !== 'file:') {
      try {
        const res = await fetch(`${basePath}components/${name}.html`);
        if (res.ok) html = await res.text();
      } catch {
        // Fallback template already loaded
      }
    }
    target.innerHTML = html.replace(/\{\{BASE\}\}/g, basePath);
  },

  async initDashboardShell({ role, activeKey, pageTitle, pageSubtitle, basePath = '../../', onGlobalSearch }) {
    const user = AuthService.requireRole(role);

    await Promise.all([
      this.loadComponent('sidebar', 'sidebarMount', basePath),
      this.loadComponent('navbar', 'navbarMount', basePath),
      this.loadComponent('footer', 'footerMount', basePath)
    ]);

    // Populate Sidebar Navigation
    const roleLabelEl = document.getElementById('sidebarRoleLabel');
    if (roleLabelEl) roleLabelEl.textContent = user.roleLabel;

    const navEl = document.getElementById('sidebarNavLinks');
    if (navEl) {
      const items = ROLE_MENUS[user.role] || [];
      navEl.innerHTML = items
        .map((item) => {
          if (item.section) {
            return `<div class="sidebar-section-title">${item.section}</div>`;
          }
          const isActive = item.key === activeKey ? 'active' : '';
          const iconCls = item.fallbackIcon || item.icon;
          const tipAttr = item.tip ? `data-bs-toggle="tooltip" data-bs-placement="right" title="${this.escapeHtml(item.tip)}"` : '';
          return `
            <a href="${basePath}${item.href}" class="sidebar-link ${isActive}" ${tipAttr}>
              <i class="fas ${iconCls}"></i>
              <span>${item.label}</span>
            </a>
          `;
        })
        .join('');
    }

    // Populate Topbar
    const titleEl = document.getElementById('topbarPageTitle');
    const subEl = document.getElementById('topbarPageSubtitle');
    if (titleEl && pageTitle) titleEl.textContent = pageTitle;
    if (subEl && pageSubtitle) subEl.textContent = pageSubtitle;

    const nameEl = document.getElementById('topbarUserName');
    const uRoleEl = document.getElementById('topbarUserRole');
    if (nameEl) nameEl.textContent = user.fullName;
    if (uRoleEl) {
      uRoleEl.textContent =
        user.role === 'DEPARTMENT_OFFICER' ? user.departmentName : user.identifier || user.roleLabel;
    }

    const profileLink = document.getElementById('topbarProfileLink');
    if (profileLink) {
      profileLink.href =
        user.role === 'STUDENT'
          ? `${basePath}pages/student/profile.html`
          : AuthService.getDashboardPath(user.role, basePath);
    }

    const notifLink = document.getElementById('topbarNotifLink');
    const notifBadge = document.getElementById('topbarNotifBadge');
    if (notifLink && notifBadge) {
      if (user.role === 'STUDENT') {
        notifLink.href = `${basePath}pages/student/notifications.html`;
        const notifs = await ApiService.getNotifications(user.studentId);
        const unreadCount = notifs.filter((n) => !n.read).length;
        notifBadge.textContent = unreadCount;
        notifBadge.style.display = unreadCount > 0 ? 'inline-flex' : 'none';
      } else if (user.role === 'DEPARTMENT_OFFICER') {
        notifLink.href = `${basePath}pages/department/student-requests.html`;
        const reqs = await ApiService.getClearanceRequests();
        const pendingCount = reqs.filter((r) =>
          r.departmentReviews.some((d) => Number(d.departmentId) === Number(user.departmentId) && d.status === 'Pending')
        ).length;
        notifBadge.textContent = pendingCount;
        notifBadge.style.display = pendingCount > 0 ? 'inline-flex' : 'none';
      } else {
        notifLink.href = `${basePath}pages/admin/clearance-requests.html`;
        const reqs = await ApiService.getClearanceRequests();
        const pendingCount = reqs.filter((r) => r.overallStatus === 'Pending').length;
        notifBadge.textContent = pendingCount;
        notifBadge.style.display = pendingCount > 0 ? 'inline-flex' : 'none';
      }
    }

    // Sidebar Mobile Toggle
    const sidebar = document.getElementById('appSidebar');
    const backdrop = document.getElementById('sidebarBackdrop');
    const toggleBtn = document.getElementById('sidebarToggleBtn');
    const closeBtn = document.getElementById('sidebarCloseBtn');

    const toggleSidebar = (open) => {
      if (!sidebar || !backdrop) return;
      sidebar.classList.toggle('open', open);
      backdrop.classList.toggle('show', open);
    };

    toggleBtn?.addEventListener('click', () => toggleSidebar(true));
    closeBtn?.addEventListener('click', () => toggleSidebar(false));
    backdrop?.addEventListener('click', () => toggleSidebar(false));

    // Logout & Change Password Handlers
    document.getElementById('sidebarLogoutBtn')?.addEventListener('click', () => AuthService.logout(basePath));
    document.getElementById('topbarLogoutBtn')?.addEventListener('click', () => AuthService.logout(basePath));

    document.getElementById('topbarChangePwdBtn')?.addEventListener('click', () => {
      let modalEl = document.getElementById('sharedChangePwdModal');
      if (!modalEl) {
        modalEl = document.createElement('div');
        modalEl.id = 'sharedChangePwdModal';
        modalEl.className = 'modal fade';
        modalEl.innerHTML = `
          <div class="modal-dialog">
            <div class="modal-content">
              <form id="sharedChangePwdForm" novalidate>
                <div class="modal-header">
                  <h5 class="modal-title fw-bold"><i class="fas fa-key text-primary me-2"></i>Settings &amp; Change Password</h5>
                  <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                  <div class="mb-3"><label class="form-label">Current Password</label><input type="password" class="form-control" id="sharedCurPwd" required /></div>
                  <div class="mb-3"><label class="form-label">New Password</label><input type="password" class="form-control" id="sharedNewPwd" minlength="6" required /></div>
                  <div class="mb-2"><label class="form-label">Confirm New Password</label><input type="password" class="form-control" id="sharedConfPwd" required /></div>
                </div>
                <div class="modal-footer">
                  <button type="button" class="btn btn-outline-secondary btn-sm" data-bs-dismiss="modal">Cancel</button>
                  <button type="submit" class="btn btn-navy btn-sm">Update Password</button>
                </div>
              </form>
            </div>
          </div>
        `;
        document.body.appendChild(modalEl);
        modalEl.querySelector('#sharedChangePwdForm').addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const cur = document.getElementById('sharedCurPwd').value;
          const nw = document.getElementById('sharedNewPwd').value;
          const cf = document.getElementById('sharedConfPwd').value;
          if (!cur || nw.length < 6 || nw !== cf) {
            UI.showToast('New password must be at least 6 characters and match confirmation.', 'danger');
            return;
          }
          if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
            await ApiService.request('/auth/change-password', {
              method: 'POST',
              body: JSON.stringify({ email: user.email, currentPassword: cur, newPassword: nw })
            });
          }
          bootstrap.Modal.getInstance(modalEl)?.hide();
          ev.target.reset();
          UI.showToast('Login password updated successfully.', 'success');
        });
      }
      new bootstrap.Modal(modalEl).show();
    });

    // Global Search Binding
    const searchInput = document.getElementById('globalSearchInput');
    if (searchInput && typeof onGlobalSearch === 'function') {
      searchInput.addEventListener('input', (e) => onGlobalSearch(e.target.value.trim().toLowerCase()));
    }

    this.initTooltips(document);
    return user;
  }
};

// Automatically hydrate Bootstrap tooltips on static & dynamically injected elements
document.addEventListener('DOMContentLoaded', () => {
  UI.initTooltips(document);
  if (typeof MutationObserver !== 'undefined') {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((m) => {
        m.addedNodes.forEach((node) => {
          if (node.nodeType === 1) {
            if (node.matches?.('[data-bs-toggle="tooltip"]')) {
              UI.initTooltips(node.parentElement || document);
            } else if (node.querySelector?.('[data-bs-toggle="tooltip"]')) {
              UI.initTooltips(node);
            }
          }
        });
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
});
