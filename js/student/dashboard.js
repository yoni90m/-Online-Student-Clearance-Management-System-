/**
 * student/dashboard.js
 * ---------------------------------------------------------------------------
 * Student Dashboard overview and Notifications center logic.
 */

const StudentDashboard = {
  async init() {
    let searchQuery = '';
    const user = await UI.initDashboardShell({
      role: 'STUDENT',
      activeKey: 'dashboard',
      pageTitle: 'Student Dashboard',
      pageSubtitle: 'Personal Clearance Progress & Department Updates',
      basePath: '../../',
      onGlobalSearch: (q) => {
        searchQuery = q;
        renderDeptRows();
      }
    });

    const [clearance, notifs] = await Promise.all([
      ApiService.getStudentClearance(user.studentId),
      ApiService.getNotifications(user.studentId)
    ]);

    document.getElementById('studentWelcomeName').textContent = user.fullName;
    document.getElementById('studentWelcomeMeta').textContent = `${user.studentId} • ${user.program} • ${user.faculty}`;

    const reviews = clearance ? clearance.departmentReviews : [];
    const approved = reviews.filter((r) => r.status === 'Approved').length;
    const pending = reviews.filter((r) => r.status === 'Pending').length;
    const rejected = reviews.filter((r) => r.status === 'Rejected').length;
    const total = reviews.length || 6;
    const pct = clearance ? Math.round((approved / total) * 100) : 0;

    document.getElementById('stuApprovedCount').textContent = approved;
    document.getElementById('stuPendingCount').textContent = pending;
    document.getElementById('stuRejectedCount').textContent = rejected;
    document.getElementById('stuUnreadNotifs').textContent = notifs.filter((n) => !n.read).length;

    document.getElementById('stuOverallBadge').innerHTML = UI.renderStatusBadge(
      clearance ? clearance.overallStatus : 'Pending'
    );
    document.getElementById('stuProgressPct').textContent = `${pct}% Complete (${approved}/${total} Departments)`;
    document.getElementById('stuProgressFill').style.width = `${pct}%`;

    const certBtn = document.getElementById('stuPrintCertBtn');
    if (certBtn) {
      if (clearance && clearance.overallStatus === 'Fully Cleared') {
        certBtn.classList.remove('disabled');
      } else {
        certBtn.setAttribute('title', 'Complete all department approvals to unlock final certificate (or preview in Clearance Status)');
      }
    }

    function renderDeptRows() {
      const tbody = document.getElementById('studentDeptSummaryBody');
      if (!clearance) {
        tbody.innerHTML = `
          <tr>
            <td colspan="5" class="text-center py-4">
              <p class="text-muted mb-2">You have not submitted a clearance request yet.</p>
              <a href="clearance-request.html" class="btn btn-navy btn-sm">Submit Clearance Request</a>
            </td>
          </tr>
        `;
        return;
      }

      const filtered = reviews.filter(
        (r) =>
          !searchQuery ||
          r.departmentName.toLowerCase().includes(searchQuery) ||
          r.status.toLowerCase().includes(searchQuery) ||
          (r.comment || '').toLowerCase().includes(searchQuery)
      );

      tbody.innerHTML = filtered
        .map(
          (r) => `
          <tr>
            <td class="fw-semibold">${UI.escapeHtml(r.departmentName)}</td>
            <td>${UI.renderStatusBadge(r.status)}</td>
            <td class="small">${UI.escapeHtml(r.officerName || '-')}</td>
            <td class="small text-muted">${UI.escapeHtml(r.comment || 'No remarks yet')}</td>
            <td class="small text-muted text-nowrap">${UI.escapeHtml(r.reviewedAt || 'Waiting')}</td>
          </tr>
        `
        )
        .join('');
    }

    const notifList = document.getElementById('studentRecentNotifs');
    if (notifList) {
      notifList.innerHTML = notifs.length
        ? notifs
            .slice(0, 4)
            .map(
              (n) => `
            <div class="notification-item ${n.read ? '' : 'unread'}">
              <div>
                <div class="fw-semibold small">${UI.escapeHtml(n.title)}</div>
                <div class="small text-muted">${UI.escapeHtml(n.message)}</div>
                <small class="text-muted">${UI.escapeHtml(n.createdAt)}</small>
              </div>
              ${UI.renderStatusBadge(n.type)}
            </div>
          `
            )
            .join('')
        : `<div class="p-4 text-center text-muted small">No notifications yet.</div>`;
    }

    renderDeptRows();
  },

  async initNotifications() {
    const user = await UI.initDashboardShell({
      role: 'STUDENT',
      activeKey: 'notifications',
      pageTitle: 'Notifications',
      pageSubtitle: 'Department Remarks, Approvals & Alerts',
      basePath: '../../'
    });

    let filter = 'ALL';

    async function render() {
      const all = await ApiService.getNotifications(user.studentId);
      const list = all.filter((n) => {
        if (filter === 'UNREAD') return !n.read;
        if (filter === 'ALL') return true;
        return n.type === filter;
      });

      const container = document.getElementById('notificationsList');
      if (!list.length) {
        container.innerHTML = `<div class="p-5 text-center text-muted">No notifications in this filter.</div>`;
        return;
      }

      container.innerHTML = list
        .map(
          (n) => `
          <div class="notification-item ${n.read ? '' : 'unread'}">
            <div>
              <div class="d-flex align-items-center gap-2 mb-1">
                ${UI.renderStatusBadge(n.type)}
                <span class="fw-bold">${UI.escapeHtml(n.title)}</span>
                ${n.read ? '' : '<span class="badge bg-primary">New</span>'}
              </div>
              <p class="mb-1 small text-secondary">${UI.escapeHtml(n.message)}</p>
              <small class="text-muted"><i class="far fa-clock me-1"></i>${UI.escapeHtml(n.createdAt)}</small>
            </div>
            ${
              n.read
                ? '<span class="small text-muted">Read</span>'
                : `<button class="btn btn-sm btn-outline-primary mark-read-btn" data-id="${n.id}">Mark Read</button>`
            }
          </div>
        `
        )
        .join('');

      document.querySelectorAll('.mark-read-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await ApiService.markNotificationRead(btn.dataset.id);
          await render();
        });
      });
    }

    document.getElementById('notifFilterSelect')?.addEventListener('change', (e) => {
      filter = e.target.value;
      render();
    });

    document.getElementById('markAllReadBtn')?.addEventListener('click', async () => {
      await ApiService.markAllNotificationsRead(user.studentId);
      UI.showToast('All notifications marked as read.', 'success');
      await render();
    });

    await render();
  }
};
