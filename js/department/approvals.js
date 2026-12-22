/**
 * department/approvals.js
 * ---------------------------------------------------------------------------
 * Officer review workbench: inspect student info, approve with comment or reject with required reason.
 */

document.addEventListener('DOMContentLoaded', async () => {
  const user = await UI.initDashboardShell({
    role: 'DEPARTMENT_OFFICER',
    activeKey: 'approve',
    pageTitle: 'Approve / Reject Clearance',
    pageSubtitle: 'Review Student Record & Submit Department Decision',
    basePath: '../../'
  });

  const params = new URLSearchParams(window.location.search);
  let selectedRequestId = params.get('requestId');
  let requests = [];
  let students = [];

  const queueSelect = document.getElementById('reviewRequestSelect');
  const form = document.getElementById('decisionForm');
  const decisionSelect = document.getElementById('decisionStatus');
  const commentInput = document.getElementById('decisionComment');
  const commentHint = document.getElementById('commentRequirementHint');

  async function loadAll() {
    [requests, students] = await Promise.all([
      ApiService.getClearanceRequests(),
      ApiService.getStudents()
    ]);

    const assigned = requests.filter((r) =>
      r.departmentReviews.some((d) => Number(d.departmentId) === Number(user.departmentId))
    );

    queueSelect.innerHTML = assigned
      .map((r) => {
        const step = r.departmentReviews.find((d) => Number(d.departmentId) === Number(user.departmentId));
        return `<option value="${r.id}">${UI.escapeHtml(r.referenceNo)} — ${UI.escapeHtml(r.studentName)} (${step.status})</option>`;
      })
      .join('');

    if (!selectedRequestId || !assigned.some((r) => String(r.id) === String(selectedRequestId))) {
      const firstPending = assigned.find((r) =>
        r.departmentReviews.some((d) => Number(d.departmentId) === Number(user.departmentId) && d.status === 'Pending')
      );
      selectedRequestId = firstPending ? firstPending.id : assigned[0]?.id;
    }

    if (selectedRequestId) {
      queueSelect.value = selectedRequestId;
      renderSelected(selectedRequestId);
    }
  }

  function renderSelected(reqId) {
    const req = requests.find((r) => String(r.id) === String(reqId));
    if (!req) return;
    const step = req.departmentReviews.find((d) => Number(d.departmentId) === Number(user.departmentId));
    const stu = students.find((s) => s.studentId === req.studentId);

    document.getElementById('reviewDeptHeading').textContent = `${user.departmentName} Verification`;
    document.getElementById('reviewCurrentBadge').innerHTML = UI.renderStatusBadge(step.status);

    document.getElementById('reviewStudentDetails').innerHTML = `
      <div class="student-info-item"><small>Student Name</small><span>${UI.escapeHtml(req.studentName)}</span></div>
      <div class="student-info-item"><small>Student ID</small><span>${UI.escapeHtml(req.studentId)}</span></div>
      <div class="student-info-item"><small>Program</small><span>${UI.escapeHtml(req.program)}</span></div>
      <div class="student-info-item"><small>Faculty</small><span>${UI.escapeHtml(req.faculty)}</span></div>
      <div class="student-info-item"><small>Email</small><span>${UI.escapeHtml(stu?.email || '-')}</span></div>
      <div class="student-info-item"><small>Phone</small><span>${UI.escapeHtml(stu?.phone || '-')}</span></div>
      <div class="student-info-item"><small>Purpose</small><span>${UI.escapeHtml(req.reason)}</span></div>
      <div class="student-info-item"><small>Submitted</small><span>${UI.escapeHtml(req.submittedAt)}</span></div>
    `;

    document.getElementById('reviewStudentNote').textContent = req.notes || 'No notes supplied by student.';
    decisionSelect.value = step.status === 'Rejected' ? 'Rejected' : 'Approved';
    commentInput.value = step.reviewedAt ? step.comment || '' : '';
    syncCommentRequirement();
  }

  function syncCommentRequirement() {
    const isReject = decisionSelect.value === 'Rejected';
    commentInput.required = isReject;
    commentHint.textContent = isReject
      ? 'Rejection reason is required so the student knows what to resolve.'
      : 'Optional approval note (e.g. "All books returned and account settled").';
  }

  queueSelect.addEventListener('change', (e) => {
    selectedRequestId = e.target.value;
    renderSelected(selectedRequestId);
  });

  decisionSelect.addEventListener('change', syncCommentRequirement);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    syncCommentRequirement();
    form.classList.add('was-validated');
    if (!form.checkValidity()) return;

    const status = decisionSelect.value;
    const comment =
      commentInput.value.trim() ||
      (status === 'Approved' ? `Cleared by ${user.departmentName}.` : 'Rejected by department.');

    await ApiService.reviewDepartmentClearance({
      requestId: selectedRequestId,
      departmentId: user.departmentId,
      status,
      comment,
      officerName: user.fullName
    });

    UI.showToast(`Clearance request marked as ${status}.`, status === 'Approved' ? 'success' : 'warning');
    form.classList.remove('was-validated');
    await loadAll();
  });

  await loadAll();
});
