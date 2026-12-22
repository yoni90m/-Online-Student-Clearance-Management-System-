/**
 * admin/dashboard.js
 * ---------------------------------------------------------------------------
 * Powers Administrator Dashboard overview and All Clearance Requests view.
 */

const AdminDashboard = {
  async initOverview() {
    let searchQuery = '';
    await UI.initDashboardShell({
      role: 'ADMIN',
      activeKey: 'dashboard',
      pageTitle: 'Administrator Dashboard',
      pageSubtitle: 'University-wide Clearance Overview & Metrics',
      basePath: '../../',
      onGlobalSearch: (q) => {
        searchQuery = q;
        renderActivities(q);
      }
    });

    const [students, departments, requests, activities] = await Promise.all([
      ApiService.getStudents(),
      ApiService.getDepartments(),
      ApiService.getClearanceRequests(),
      ApiService.getActivities()
    ]);

    // Calculate clearance request counts
    const pendingCount = requests.filter((r) => r.overallStatus === 'Pending').length;
    const approvedStepsCount = requests.reduce(
      (sum, r) => sum + r.departmentReviews.filter((d) => d.status === 'Approved').length,
      0
    );
    const clearedCount = requests.filter((r) => r.overallStatus === 'Fully Cleared').length;
    const rejectedCount = requests.filter(
      (r) => r.overallStatus === 'Rejected' || r.departmentReviews.some((d) => d.status === 'Rejected')
    ).length;

    document.getElementById('statTotalStudents').textContent = students.length;
    document.getElementById('statTotalDepartments').textContent = departments.length;
    document.getElementById('statPendingRequests').textContent = pendingCount;
    document.getElementById('statApprovedRequests').textContent = `${clearedCount} (${approvedStepsCount} dept sign-offs)`;
    document.getElementById('statRejectedRequests').textContent = rejectedCount;

    // Department Clearance Progress
    const deptProgressWrap = document.getElementById('adminDeptProgressList');
    if (deptProgressWrap) {
      deptProgressWrap.innerHTML = departments
        .map((dept) => {
          const allReviews = requests.flatMap((r) =>
            r.departmentReviews.filter((rev) => Number(rev.departmentId) === Number(dept.id))
          );
          const approved = allReviews.filter((r) => r.status === 'Approved').length;
          const total = allReviews.length || 1;
          const pct = Math.round((approved / total) * 100);
          return `
            <div class="dept-progress-row">
              <div class="d-flex justify-content-between align-items-center mb-1">
                <span class="fw-semibold small">${UI.escapeHtml(dept.name)}</span>
                <span class="small text-muted">${approved}/${allReviews.length} Approved (${pct}%)</span>
              </div>
              <div class="progress progress-thin">
                <div class="progress-bar bg-primary" style="width:${pct}%"></div>
              </div>
            </div>
          `;
        })
        .join('');
    }

    // Recent Activities Table
    function renderActivities(q = '') {
      const tbody = document.getElementById('adminActivityTableBody');
      if (!tbody) return;
      const filtered = activities.filter(
        (a) =>
          !q ||
          a.actor.toLowerCase().includes(q) ||
          a.action.toLowerCase().includes(q) ||
          a.status.toLowerCase().includes(q)
      );
      if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-center py-4 text-muted">No matching activity records found.</td></tr>`;
        return;
      }
      tbody.innerHTML = filtered
        .slice(0, 8)
        .map(
          (a) => `
          <tr>
            <td class="fw-semibold">${UI.escapeHtml(a.actor)}</td>
            <td>${UI.escapeHtml(a.action)}</td>
            <td>${UI.renderStatusBadge(a.status)}</td>
            <td class="text-muted small text-nowrap">${UI.escapeHtml(a.time)}</td>
          </tr>
        `
        )
        .join('');
    }

    document.getElementById('activitySearchInput')?.addEventListener('input', (e) => {
      renderActivities(e.target.value.trim().toLowerCase());
    });

    renderActivities(searchQuery);
  },

  async initAllRequests() {
    let currentSearch = '';
    let currentStatus = 'ALL';

    await UI.initDashboardShell({
      role: 'ADMIN',
      activeKey: 'requests',
      pageTitle: 'All Clearance Requests',
      pageSubtitle: 'University-wide Clearance Tracking & Audit',
      basePath: '../../',
      onGlobalSearch: (q) => {
        currentSearch = q;
        renderTable();
      }
    });

    const requests = await ApiService.getClearanceRequests();

    function renderTable() {
      const tbody = document.getElementById('allRequestsTableBody');
      const filtered = requests.filter((req) => {
        const matchesStatus = currentStatus === 'ALL' || req.overallStatus === currentStatus;
        const matchesQuery =
          !currentSearch ||
          req.studentName.toLowerCase().includes(currentSearch) ||
          req.studentId.toLowerCase().includes(currentSearch) ||
          req.referenceNo.toLowerCase().includes(currentSearch) ||
          req.program.toLowerCase().includes(currentSearch);
        return matchesStatus && matchesQuery;
      });

      if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-muted">No clearance requests match your filter.</td></tr>`;
        return;
      }

      tbody.innerHTML = filtered
        .map((r) => {
          const approvedCount = r.departmentReviews.filter((d) => d.status === 'Approved').length;
          return `
            <tr>
              <td class="fw-bold text-primary">${UI.escapeHtml(r.referenceNo)}</td>
              <td>
                <div class="fw-semibold">${UI.escapeHtml(r.studentName)}</div>
                <small class="text-muted">${UI.escapeHtml(r.studentId)}</small>
              </td>
              <td>${UI.escapeHtml(r.program)}</td>
              <td>${UI.escapeHtml(r.reason)}</td>
              <td>
                <span class="fw-semibold">${approvedCount}/${r.departmentReviews.length}</span>
                <small class="text-muted d-block">Departments</small>
              </td>
              <td>${UI.renderStatusBadge(r.overallStatus)}</td>
              <td class="text-end">
                <button class="btn btn-sm btn-outline-navy view-req-btn" data-id="${r.id}" data-bs-toggle="tooltip" title="Inspect per-department clearance breakdown">
                  <i class="fas fa-eye me-1"></i>Inspect
                </button>
              </td>
            </tr>
          `;
        })
        .join('');

      document.querySelectorAll('.view-req-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const req = requests.find((x) => String(x.id) === String(btn.dataset.id));
          if (!req) return;
          document.getElementById('inspectModalTitle').textContent = `${req.referenceNo} — ${req.studentName}`;
          document.getElementById('inspectModalBody').innerHTML = `
            <div class="row g-2 mb-3 small">
              <div class="col-md-4"><strong>Student ID:</strong> ${UI.escapeHtml(req.studentId)}</div>
              <div class="col-md-4"><strong>Program:</strong> ${UI.escapeHtml(req.program)}</div>
              <div class="col-md-4"><strong>Status:</strong> ${UI.renderStatusBadge(req.overallStatus)}</div>
            </div>
            <div class="table-responsive">
              <table class="table table-sm table-bordered align-middle mb-0">
                <thead class="table-light">
                  <tr>
                    <th>Department</th>
                    <th>Status</th>
                    <th>Officer</th>
                    <th>Comment</th>
                  </tr>
                </thead>
                <tbody>
                  ${req.departmentReviews
                    .map(
                      (d) => `
                    <tr>
                      <td class="fw-semibold">${UI.escapeHtml(d.departmentName)}</td>
                      <td>${UI.renderStatusBadge(d.status)}</td>
                      <td class="small">${UI.escapeHtml(d.officerName || '-')}</td>
                      <td class="small text-muted">${UI.escapeHtml(d.comment || '-')}</td>
                    </tr>
                  `
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          `;
          new bootstrap.Modal(document.getElementById('inspectRequestModal')).show();
        });
      });
    }

    document.getElementById('reqSearchInput')?.addEventListener('input', (e) => {
      currentSearch = e.target.value.trim().toLowerCase();
      renderTable();
    });

    document.getElementById('reqStatusFilter')?.addEventListener('change', (e) => {
      currentStatus = e.target.value;
      renderTable();
    });

    renderTable();
  }
};
