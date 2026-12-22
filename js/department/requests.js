/**
 * department/requests.js
 * ---------------------------------------------------------------------------
 * View assigned clearance requests, search students, and inspect full student information.
 */

document.addEventListener('DOMContentLoaded', async () => {
  let searchQuery = '';
  let statusFilter = 'ALL';

  const user = await UI.initDashboardShell({
    role: 'DEPARTMENT_OFFICER',
    activeKey: 'requests',
    pageTitle: 'Student Clearance Requests',
    pageSubtitle: 'Search Students & Inspect Academic Details',
    basePath: '../../',
    onGlobalSearch: (q) => {
      searchQuery = q;
      selectAllCb?.addEventListener('change', () => {
    document.querySelectorAll('.req-row-cb').forEach((cb) => {
      cb.checked = selectAllCb.checked;
    });
    syncBatchButton();
  });

  batchApproveBtn?.addEventListener('click', async () => {
    const ids = Array.from(document.querySelectorAll('.req-row-cb:checked')).map((cb) => cb.value);
    if (!ids.length) return;
    for (const id of ids) {
      await ApiService.reviewDepartmentClearance({
        requestId: id,
        departmentId: user.departmentId,
        status: 'Approved',
        comment: `Batch-approved by ${user.departmentName}.`,
        officerName: user.fullName
      });
    }
    requests = await ApiService.getClearanceRequests();
    UI.showToast(`Approved ${ids.length} pending clearance request(s).`, 'success');
    renderRequests();
  });

  renderRequests();
    }
  });

  let [requests, students] = await Promise.all([
    ApiService.getClearanceRequests(),
    ApiService.getStudents()
  ]);

  const studentInfoModal = new bootstrap.Modal(document.getElementById('studentInfoModal'));
  const batchApproveBtn = document.getElementById('batchApproveBtn');
  const selectedCountEl = document.getElementById('selectedReqCount');
  const selectAllCb = document.getElementById('selectAllPendingCb');

  function syncBatchButton() {
    const checked = document.querySelectorAll('.req-row-cb:checked').length;
    selectedCountEl.textContent = checked;
    batchApproveBtn.classList.toggle('d-none', checked === 0);
  }

  function renderRequests() {
    const items = requests
      .map((r) => {
        const step = r.departmentReviews.find((d) => Number(d.departmentId) === Number(user.departmentId));
        return step ? { req: r, step } : null;
      })
      .filter(Boolean)
      .filter(({ req, step }) => {
        const stMatch = statusFilter === 'ALL' || step.status === statusFilter;
        const qMatch =
          !searchQuery ||
          req.studentName.toLowerCase().includes(searchQuery) ||
          req.studentId.toLowerCase().includes(searchQuery) ||
          req.program.toLowerCase().includes(searchQuery) ||
          req.referenceNo.toLowerCase().includes(searchQuery);
        return stMatch && qMatch;
      });

    document.getElementById('deptReqTitle').textContent = `${user.departmentName} — ${items.length} Request(s)`;

    const tbody = document.getElementById('deptRequestsTableBody');
    if (!items.length) {
      tbody.innerHTML = `<tr><td colspan="8" class="text-center py-4 text-muted">No assigned requests match your search.</td></tr>`;
      syncBatchButton();
      return;
    }

    tbody.innerHTML = items
      .map(
        ({ req, step }) => `
        <tr>
          <td>
            ${
              step.status === 'Pending'
                ? `<input type="checkbox" class="form-check-input req-row-cb" value="${req.id}" aria-label="Select ${UI.escapeHtml(req.studentName)}" />`
                : ''
            }
          </td>
          <td class="fw-bold text-primary">${UI.escapeHtml(req.referenceNo)}</td>
          <td>
            <div class="fw-semibold">${UI.escapeHtml(req.studentName)}</div>
            <small class="text-muted">${UI.escapeHtml(req.studentId)}</small>
          </td>
          <td>${UI.escapeHtml(req.program)}</td>
          <td>${UI.escapeHtml(req.reason)}</td>
          <td class="small text-muted text-nowrap">${UI.escapeHtml(req.submittedAt)}</td>
          <td>${UI.renderStatusBadge(step.status)}</td>
          <td class="text-end text-nowrap">
            <button class="btn btn-sm btn-outline-navy me-1 view-stu-btn" data-stu-id="${UI.escapeHtml(req.studentId)}">
              <i class="fas fa-user me-1"></i>Student Info
            </button>
            <a href="approve-clearance.html?requestId=${req.id}" class="btn btn-sm btn-navy">
              <i class="fas fa-stamp me-1"></i>Process
            </a>
          </td>
        </tr>
      `
      )
      .join('');

    document.querySelectorAll('.req-row-cb').forEach((cb) => {
      cb.addEventListener('change', syncBatchButton);
    });
    selectAllCb.checked = false;
    syncBatchButton();

    document.querySelectorAll('.view-stu-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stu = students.find((s) => s.studentId === btn.dataset.stuId);
        const req = requests.find((r) => r.studentId === btn.dataset.stuId);
        if (!stu && !req) return;
        const body = document.getElementById('studentInfoModalBody');
        body.innerHTML = `
          <div class="student-info-grid mb-3">
            <div class="student-info-item"><small>Full Name</small><span>${UI.escapeHtml(stu?.fullName || req.studentName)}</span></div>
            <div class="student-info-item"><small>Student ID</small><span>${UI.escapeHtml(stu?.studentId || req.studentId)}</span></div>
            <div class="student-info-item"><small>Email</small><span>${UI.escapeHtml(stu?.email || '-')}</span></div>
            <div class="student-info-item"><small>Phone</small><span>${UI.escapeHtml(stu?.phone || '-')}</span></div>
            <div class="student-info-item"><small>Faculty</small><span>${UI.escapeHtml(stu?.faculty || req.faculty)}</span></div>
            <div class="student-info-item"><small>Program</small><span>${UI.escapeHtml(stu?.program || req.program)}</span></div>
            <div class="student-info-item"><small>Academic Year</small><span>${UI.escapeHtml(stu?.academicYear || '-')}</span></div>
            <div class="student-info-item"><small>Address</small><span>${UI.escapeHtml(stu?.address || '-')}</span></div>
          </div>
          <div class="small">
            <strong>Student Clearance Notes:</strong>
            <p class="text-muted mb-0 mt-1">${UI.escapeHtml(req?.notes || 'No notes provided.')}</p>
          </div>
        `;
        studentInfoModal.show();
      });
    });
  }

  document.getElementById('deptReqSearch')?.addEventListener('input', (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    selectAllCb?.addEventListener('change', () => {
    document.querySelectorAll('.req-row-cb').forEach((cb) => {
      cb.checked = selectAllCb.checked;
    });
    syncBatchButton();
  });

  batchApproveBtn?.addEventListener('click', async () => {
    const ids = Array.from(document.querySelectorAll('.req-row-cb:checked')).map((cb) => cb.value);
    if (!ids.length) return;
    for (const id of ids) {
      await ApiService.reviewDepartmentClearance({
        requestId: id,
        departmentId: user.departmentId,
        status: 'Approved',
        comment: `Batch-approved by ${user.departmentName}.`,
        officerName: user.fullName
      });
    }
    requests = await ApiService.getClearanceRequests();
    UI.showToast(`Approved ${ids.length} pending clearance request(s).`, 'success');
    renderRequests();
  });

  renderRequests();
  });

  document.getElementById('deptReqStatusFilter')?.addEventListener('change', (e) => {
    statusFilter = e.target.value;
    selectAllCb?.addEventListener('change', () => {
    document.querySelectorAll('.req-row-cb').forEach((cb) => {
      cb.checked = selectAllCb.checked;
    });
    syncBatchButton();
  });

  batchApproveBtn?.addEventListener('click', async () => {
    const ids = Array.from(document.querySelectorAll('.req-row-cb:checked')).map((cb) => cb.value);
    if (!ids.length) return;
    for (const id of ids) {
      await ApiService.reviewDepartmentClearance({
        requestId: id,
        departmentId: user.departmentId,
        status: 'Approved',
        comment: `Batch-approved by ${user.departmentName}.`,
        officerName: user.fullName
      });
    }
    requests = await ApiService.getClearanceRequests();
    UI.showToast(`Approved ${ids.length} pending clearance request(s).`, 'success');
    renderRequests();
  });

  renderRequests();
  });

  selectAllCb?.addEventListener('change', () => {
    document.querySelectorAll('.req-row-cb').forEach((cb) => {
      cb.checked = selectAllCb.checked;
    });
    syncBatchButton();
  });

  batchApproveBtn?.addEventListener('click', async () => {
    const ids = Array.from(document.querySelectorAll('.req-row-cb:checked')).map((cb) => cb.value);
    if (!ids.length) return;
    for (const id of ids) {
      await ApiService.reviewDepartmentClearance({
        requestId: id,
        departmentId: user.departmentId,
        status: 'Approved',
        comment: `Batch-approved by ${user.departmentName}.`,
        officerName: user.fullName
      });
    }
    requests = await ApiService.getClearanceRequests();
    UI.showToast(`Approved ${ids.length} pending clearance request(s).`, 'success');
    renderRequests();
  });

  renderRequests();
});
