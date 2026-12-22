/**
 * department/dashboard.js
 * ---------------------------------------------------------------------------
 * Powers Department Officer Dashboard overview and Processed History log.
 */

const DepartmentPortal = {
  async bindDepartmentSwitcher(user, onSwitch) {
    const switcher = document.getElementById('demoDeptSwitcher');
    if (!switcher) return;
    const depts = await ApiService.getDepartments();
    switcher.innerHTML = depts
      .map(
        (d) =>
          `<option value="${d.id}" ${Number(d.id) === Number(user.departmentId) ? 'selected' : ''}>${UI.escapeHtml(d.name)}</option>`
      )
      .join('');

    switcher.addEventListener('change', (e) => {
      const deptId = Number(e.target.value);
      const dept = depts.find((d) => Number(d.id) === deptId);
      if (!dept) return;
      const updatedUser = {
        ...user,
        departmentId: dept.id,
        departmentName: dept.name,
        fullName: dept.headName
      };
      AuthService.setSession(updatedUser);
      UI.showToast(`Switched active desk to ${dept.name}`, 'info');
      onSwitch(updatedUser);
    });
  },

  async initDashboard() {
    let searchQuery = '';
    let user = await UI.initDashboardShell({
      role: 'DEPARTMENT_OFFICER',
      activeKey: 'dashboard',
      pageTitle: 'Department Officer Dashboard',
      pageSubtitle: 'Assigned Clearance Queue & Student Verification',
      basePath: '../../',
      onGlobalSearch: (q) => {
        searchQuery = q;
        renderDashboard(user);
      }
    });

    async function renderDashboard(activeUser) {
      document.getElementById('officerDeptTitle').textContent = activeUser.departmentName;
      document.getElementById('officerWelcomeMeta').textContent = `Signed in as ${activeUser.fullName} (${activeUser.identifier})`;

      const requests = await ApiService.getClearanceRequests();
      const assigned = requests
        .map((r) => {
          const step = r.departmentReviews.find((d) => Number(d.departmentId) === Number(activeUser.departmentId));
          return step ? { req: r, step } : null;
        })
        .filter(Boolean);

      const pending = assigned.filter((x) => x.step.status === 'Pending');
      const approved = assigned.filter((x) => x.step.status === 'Approved');
      const rejected = assigned.filter((x) => x.step.status === 'Rejected');

      document.getElementById('deptStatPending').textContent = pending.length;
      document.getElementById('deptStatApproved').textContent = approved.length;
      document.getElementById('deptStatRejected').textContent = rejected.length;
      document.getElementById('deptStatTotal').textContent = assigned.length;

      const filtered = assigned.filter(
        ({ req, step }) =>
          !searchQuery ||
          req.studentName.toLowerCase().includes(searchQuery) ||
          req.studentId.toLowerCase().includes(searchQuery) ||
          req.referenceNo.toLowerCase().includes(searchQuery) ||
          step.status.toLowerCase().includes(searchQuery)
      );

      const tbody = document.getElementById('deptRecentTableBody');
      if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No matching clearance requests for this department.</td></tr>`;
        return;
      }

      tbody.innerHTML = filtered
        .map(
          ({ req, step }) => `
          <tr>
            <td class="fw-bold text-primary">${UI.escapeHtml(req.referenceNo)}</td>
            <td>
              <div class="fw-semibold">${UI.escapeHtml(req.studentName)}</div>
              <small class="text-muted">${UI.escapeHtml(req.studentId)}</small>
            </td>
            <td>${UI.escapeHtml(req.program)}</td>
            <td>${UI.renderStatusBadge(step.status)}</td>
            <td class="small text-muted">${UI.escapeHtml(step.comment || '-')}</td>
            <td class="text-end">
              <a href="approve-clearance.html?requestId=${req.id}" class="btn btn-sm btn-navy">
                <i class="fas fa-stamp me-1"></i>Review
              </a>
            </td>
          </tr>
        `
        )
        .join('');
    }

    await this.bindDepartmentSwitcher(user, (u) => {
      user = u;
      renderDashboard(u);
    });

    await renderDashboard(user);
  },

  async initHistory() {
    let searchQuery = '';
    let statusFilter = 'ALL';
    const user = await UI.initDashboardShell({
      role: 'DEPARTMENT_OFFICER',
      activeKey: 'history',
      pageTitle: 'Processed Clearance History',
      pageSubtitle: 'Audit Log of Approved & Rejected Requests',
      basePath: '../../',
      onGlobalSearch: (q) => {
        searchQuery = q;
        renderHistory();
      }
    });

    const requests = await ApiService.getClearanceRequests();

    function renderHistory() {
      const processed = requests
        .map((r) => {
          const step = r.departmentReviews.find((d) => Number(d.departmentId) === Number(user.departmentId));
          return step && step.status !== 'Pending' ? { req: r, step } : null;
        })
        .filter(Boolean)
        .filter(({ req, step }) => {
          const stMatch = statusFilter === 'ALL' || step.status === statusFilter;
          const qMatch =
            !searchQuery ||
            req.studentName.toLowerCase().includes(searchQuery) ||
            req.studentId.toLowerCase().includes(searchQuery) ||
            (step.comment || '').toLowerCase().includes(searchQuery);
          return stMatch && qMatch;
        });

      const tbody = document.getElementById('deptHistoryTableBody');
      if (!processed.length) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No processed history records match this filter.</td></tr>`;
        return;
      }

      tbody.innerHTML = processed
        .map(
          ({ req, step }) => `
          <tr>
            <td class="fw-bold text-primary">${UI.escapeHtml(req.referenceNo)}</td>
            <td>
              <div class="fw-semibold">${UI.escapeHtml(req.studentName)}</div>
              <small class="text-muted">${UI.escapeHtml(req.studentId)}</small>
            </td>
            <td>${UI.escapeHtml(req.reason)}</td>
            <td>${UI.renderStatusBadge(step.status)}</td>
            <td class="small text-muted">${UI.escapeHtml(step.comment || '-')}</td>
            <td class="small text-nowrap">${UI.escapeHtml(step.reviewedAt || '-')}</td>
          </tr>
        `
        )
        .join('');
    }

    document.getElementById('historySearchInput')?.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      renderHistory();
    });

    document.getElementById('historyStatusFilter')?.addEventListener('change', (e) => {
      statusFilter = e.target.value;
      renderHistory();
    });

    renderHistory();
  }
};
