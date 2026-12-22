/**
 * student/clearance.js
 * ---------------------------------------------------------------------------
 * Handles submitting a new student clearance request with validation.
 */

document.addEventListener('DOMContentLoaded', async () => {
  const user = await UI.initDashboardShell({
    role: 'STUDENT',
    activeKey: 'request',
    pageTitle: 'Submit Clearance Request',
    pageSubtitle: 'Initiate Departmental Clearance Workflow',
    basePath: '../../'
  });

  const [departments, existing] = await Promise.all([
    ApiService.getDepartments(),
    ApiService.getStudentClearance(user.studentId)
  ]);

  document.getElementById('reqStudentId').value = user.studentId;
  document.getElementById('reqStudentName').value = user.fullName;
  document.getElementById('reqProgram').value = `${user.program} (${user.faculty})`;

  const activeDepts = departments.filter((d) => d.active);
  document.getElementById('requiredDeptList').innerHTML = activeDepts
    .map(
      (d) => `
      <div class="col-md-6">
        <div class="border rounded p-2 px-3 bg-light d-flex align-items-center justify-content-between">
          <div>
            <div class="fw-semibold small">${UI.escapeHtml(d.name)}</div>
            <small class="text-muted">${UI.escapeHtml(d.location)}</small>
          </div>
          <span class="badge bg-primary-subtle text-primary">${UI.escapeHtml(d.code)}</span>
        </div>
      </div>
    `
    )
    .join('');

  if (existing) {
    document.getElementById('existingRequestNotice').innerHTML = `
      <div class="alert alert-info d-flex justify-content-between align-items-center flex-wrap gap-2">
        <div>
          <strong>Active Clearance Found (${UI.escapeHtml(existing.referenceNo)}):</strong>
          Current status is ${UI.renderStatusBadge(existing.overallStatus)}. Submitting again will create a fresh request.
        </div>
        <a href="clearance-status.html" class="btn btn-sm btn-outline-navy">Track Existing Request</a>
      </div>
    `;
  }

  const form = document.getElementById('clearanceRequestForm');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    form.classList.add('was-validated');
    if (!form.checkValidity()) return;

    const payload = {
      studentId: user.studentId,
      studentName: user.fullName,
      program: user.program,
      faculty: user.faculty,
      reason: document.getElementById('clearanceReason').value,
      academicSession: document.getElementById('academicSession').value,
      notes: document.getElementById('clearanceNotes').value.trim()
    };

    const created = await ApiService.submitClearanceRequest(payload);
    UI.showToast(`Clearance request ${created.referenceNo} submitted!`, 'success');
    setTimeout(() => {
      window.location.href = 'clearance-status.html';
    }, 700);
  });
});
