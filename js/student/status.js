/**
 * student/status.js
 * ---------------------------------------------------------------------------
 * Tracks per-department clearance status, comments, resubmission for rejected items,
 * and generates printable/downloadable Final Clearance Certificate when Fully Cleared.
 */

document.addEventListener('DOMContentLoaded', async () => {
  const user = await UI.initDashboardShell({
    role: 'STUDENT',
    activeKey: 'status',
    pageTitle: 'Clearance Status & Certificate',
    pageSubtitle: 'Track Departmental Sign-offs & Download Certificate',
    basePath: '../../'
  });

  let currentRequest = null;
  let statusFilter = 'ALL';
  const resubmitModal = new bootstrap.Modal(document.getElementById('resubmitModal'));
  const certModal = new bootstrap.Modal(document.getElementById('certificateModal'));

  async function loadStatus() {
    currentRequest = await ApiService.getStudentClearance(user.studentId);
    render();
  }

  function render() {
    const summaryEl = document.getElementById('statusHeaderSummary');
    const gridEl = document.getElementById('deptStatusCards');
    const tableBody = document.getElementById('statusTableBody');

    if (!currentRequest) {
      summaryEl.innerHTML = `
        <div class="alert alert-warning mb-0 d-flex justify-content-between align-items-center">
          <span>No clearance request found for ${UI.escapeHtml(user.studentId)}.</span>
          <a href="clearance-request.html" class="btn btn-navy btn-sm">Submit Clearance Request</a>
        </div>
      `;
      gridEl.innerHTML = '';
      tableBody.innerHTML = '';
      return;
    }

    const reviews = currentRequest.departmentReviews;
    const approved = reviews.filter((r) => r.status === 'Approved').length;
    const pct = Math.round((approved / reviews.length) * 100);
    const reviews = Array.isArray(currentRequest.departmentReviews) ? currentRequest.departmentReviews : [];
    const isCleared =
      currentRequest.overallStatus === 'Fully Cleared' &&
      reviews.length > 0 &&
      reviews.every((r) => r.status === 'Approved');

    summaryEl.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div class="small text-white-50">Reference: ${UI.escapeHtml(currentRequest.referenceNo)} &bull; ${UI.escapeHtml(currentRequest.reason)}</div>
          <h4 class="fw-bold mb-1">${UI.escapeHtml(currentRequest.studentName)} (${UI.escapeHtml(currentRequest.studentId)})</h4>
          <div class="small text-white-50">Submitted ${UI.escapeHtml(currentRequest.submittedAt)} &bull; ${approved} of ${reviews.length} departments approved</div>
        </div>
        <div class="d-flex flex-wrap align-items-center gap-2">
          ${UI.renderStatusBadge(currentRequest.overallStatus)}
          <button class="btn ${isCleared ? 'btn-accent' : 'btn-secondary'} btn-sm" id="openCertificateBtn" type="button" ${isCleared ? '' : 'disabled'} data-bs-toggle="tooltip" title="${isCleared ? 'Open printable DBU Clearance Certificate' : 'Locked until all department approvals are completed'}">
            <i class="fas ${isCleared ? 'fa-certificate' : 'fa-lock'} me-1"></i>${isCleared ? 'Download / Print Certificate' : 'Certificate Locked'}
          </button>
        </div>
      </div>
      <div class="clearance-progress-bar-wrap mt-3">
        <div class="clearance-progress-bar-fill" style="width:${pct}%"></div>
      </div>
    `;

    document.getElementById('openCertificateBtn')?.addEventListener('click', () => openCertificate(currentRequest));

    const filtered = reviews.filter((r) => statusFilter === 'ALL' || r.status === statusFilter);

    gridEl.innerHTML = filtered
      .map(
        (r) => `
        <div class="col-md-6 col-xl-4">
          <div class="dept-step-card d-flex flex-column justify-content-between">
            <div>
              <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                <h6 class="fw-bold mb-0">${UI.escapeHtml(r.departmentName)}</h6>
                ${UI.renderStatusBadge(r.status)}
              </div>
              <p class="small text-muted mb-2">${UI.escapeHtml(r.comment || 'Waiting for department review.')}</p>
            </div>
            <div class="border-top pt-2 mt-2 d-flex justify-content-between align-items-center">
              <small class="text-muted">Officer: ${UI.escapeHtml(r.officerName || 'Assigned')}</small>
              ${
                r.status === 'Rejected'
                  ? `<button class="btn btn-sm btn-outline-danger resubmit-step-btn" data-dept-id="${r.departmentId}" data-dept-name="${UI.escapeHtml(r.departmentName)}" data-bs-toggle="tooltip" title="Submit resolution note for department re-review">
                       <i class="fas fa-rotate-right me-1"></i>Resubmit
                     </button>`
                  : `<small class="text-muted">${UI.escapeHtml(r.reviewedAt || 'Pending')}</small>`
              }
            </div>
          </div>
        </div>
      `
      )
      .join('');

    tableBody.innerHTML = filtered
      .map(
        (r) => `
        <tr>
          <td class="fw-semibold">${UI.escapeHtml(r.departmentName)}</td>
          <td>${UI.renderStatusBadge(r.status)}</td>
          <td>${UI.escapeHtml(r.officerName || '-')}</td>
          <td class="small text-muted">${UI.escapeHtml(r.comment || '-')}</td>
          <td class="small text-nowrap">${UI.escapeHtml(r.reviewedAt || 'Waiting')}</td>
        </tr>
      `
      )
      .join('');

    document.querySelectorAll('.resubmit-step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('resubmitDeptId').value = btn.dataset.deptId;
        document.getElementById('resubmitDeptTitle').textContent = btn.dataset.deptName;
        document.getElementById('resubmitNote').value = '';
        resubmitModal.show();
      });
    });
  }

  function openCertificate(req) {
    const isCleared =
      req &&
      req.overallStatus === 'Fully Cleared' &&
      Array.isArray(req.departmentReviews) &&
      req.departmentReviews.length > 0 &&
      req.departmentReviews.every((d) => d.status === 'Approved');
    if (!isCleared) {
      UI.showToast('Certificate download is locked until all required departments have approved your clearance.', 'warning');
      return;
    }
    const certBody = document.getElementById('certificatePrintableArea');
    const warnBanner = isCleared
      ? ''
      : `<div class="alert alert-warning no-print small mb-3">
           <i class="fas fa-info-circle me-1"></i>
           <strong>Preview Mode:</strong> This clearance is currently <strong>${UI.escapeHtml(req.overallStatus)}</strong>. Official issuance unlocks automatically once all departments approve.
         </div>`;

    certBody.innerHTML = `
      ${warnBanner}
      <div class="certificate-sheet">
        <div class="d-flex justify-content-between align-items-center border-bottom pb-3 mb-4">
          <div class="d-flex align-items-center gap-3">
            <img src="../../assets/images/logo.png" alt="Logo" width="58" height="58" />
            <div>
              <h4 class="fw-bold mb-0">DEBRE BERHAN UNIVERSITY</h4>
              <div class="small text-muted">Office of the Registrar &mdash; Official Student Clearance Certificate</div>
            </div>
          </div>
          <div class="certificate-seal">
            <span>${isCleared ? 'OFFICIAL<br>CLEARED' : 'DRAFT<br>PREVIEW'}</span>
          </div>
        </div>

        <div class="row g-3 mb-4 small">
          <div class="col-md-6"><strong>Student Name:</strong> ${UI.escapeHtml(req.studentName)}</div>
          <div class="col-md-6"><strong>Student ID:</strong> ${UI.escapeHtml(req.studentId)}</div>
          <div class="col-md-6"><strong>Program:</strong> ${UI.escapeHtml(req.program)}</div>
          <div class="col-md-6"><strong>Faculty:</strong> ${UI.escapeHtml(req.faculty)}</div>
          <div class="col-md-6"><strong>Clearance Reason:</strong> ${UI.escapeHtml(req.reason)}</div>
          <div class="col-md-6"><strong>Certificate No:</strong> ${UI.escapeHtml(req.certificateNo || req.referenceNo)}</div>
        </div>

        <table class="table table-sm table-bordered mb-4">
          <thead class="table-light">
            <tr>
              <th>Department</th>
              <th>Status</th>
              <th>Approving Officer</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            ${req.departmentReviews
              .map(
                (d) => `
              <tr>
                <td>${UI.escapeHtml(d.departmentName)}</td>
                <td>${UI.escapeHtml(d.status)}</td>
                <td>${UI.escapeHtml(d.officerName || '-')}</td>
                <td>${UI.escapeHtml(d.reviewedAt || 'Pending')}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>

        <div class="d-flex justify-content-between align-items-end pt-3 small">
          <div>
            <div class="border-top border-dark pt-1 px-4">Academic Registrar Signature</div>
          </div>
          <div class="text-end text-muted">
            Generated via DBU Clear Portal &bull; ${new Date().toISOString().slice(0, 10)}
          </div>
        </div>
      </div>
    `;
    certModal.show();
  }

  document.getElementById('resubmitForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const deptId = document.getElementById('resubmitDeptId').value;
    const note = document.getElementById('resubmitNote').value.trim();
    if (!note) return;
    await ApiService.resubmitRejectedStep(currentRequest.id, deptId, note);
    resubmitModal.hide();
    UI.showToast('Clearance step resubmitted for department review.', 'success');
    await loadStatus();
  });

  document.getElementById('statusFilterSelect')?.addEventListener('change', (e) => {
    statusFilter = e.target.value;
    render();
  });

  document.getElementById('printCertificateActionBtn')?.addEventListener('click', () => {
    const reviews = Array.isArray(currentRequest?.departmentReviews) ? currentRequest.departmentReviews : [];
    const isCleared =
      currentRequest?.overallStatus === 'Fully Cleared' &&
      reviews.length > 0 &&
      reviews.every((r) => r.status === 'Approved');
    if (!isCleared) {
      UI.showToast('Certificate printing is locked until all department approvals are finished.', 'warning');
      return;
    }
    window.print();
  });

  const sampleBtn = document.getElementById('viewSampleClearedBtn');
  if (sampleBtn) sampleBtn.remove();

  await loadStatus();
});
