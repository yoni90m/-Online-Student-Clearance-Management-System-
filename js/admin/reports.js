/**
 * admin/reports.js
 * ---------------------------------------------------------------------------
 * Clearance reports, department approval/rejection analytics, CSV export, and print support.
 */

document.addEventListener('DOMContentLoaded', async () => {
  await UI.initDashboardShell({
    role: 'ADMIN',
    activeKey: 'reports',
    pageTitle: 'Clearance Reports & Analytics',
    pageSubtitle: 'Department Performance & Completion Summaries',
    basePath: '../../'
  });

  const [students, departments, requests] = await Promise.all([
    ApiService.getStudents(),
    ApiService.getDepartments(),
    ApiService.getClearanceRequests()
  ]);

  let facultyFilter = 'ALL';

  function renderReport() {
    const filteredReqs = requests.filter((r) => facultyFilter === 'ALL' || r.faculty === facultyFilter);

    const totalReqs = filteredReqs.length;
    const fullyCleared = filteredReqs.filter((r) => r.overallStatus === 'Fully Cleared').length;
    const pending = filteredReqs.filter((r) => r.overallStatus === 'Pending').length;
    const rejected = filteredReqs.filter((r) => r.overallStatus === 'Rejected').length;
    const completionRate = totalReqs ? Math.round((fullyCleared / totalReqs) * 100) : 0;

    document.getElementById('repTotalRequests').textContent = totalReqs;
    document.getElementById('repFullyCleared').textContent = fullyCleared;
    document.getElementById('repPendingOrRejected').textContent = `${pending} / ${rejected}`;
    document.getElementById('repCompletionRate').textContent = `${completionRate}%`;

    const deptSummaryBody = document.getElementById('deptReportTableBody');
    deptSummaryBody.innerHTML = departments
      .map((dept) => {
        const reviews = filteredReqs.flatMap((r) =>
          r.departmentReviews.filter((rev) => Number(rev.departmentId) === Number(dept.id))
        );
        const app = reviews.filter((x) => x.status === 'Approved').length;
        const pen = reviews.filter((x) => x.status === 'Pending').length;
        const rej = reviews.filter((x) => x.status === 'Rejected').length;
        const rate = reviews.length ? Math.round((app / reviews.length) * 100) : 0;
        return `
          <tr>
            <td class="fw-semibold">${UI.escapeHtml(dept.name)}</td>
            <td>${reviews.length}</td>
            <td class="text-success fw-semibold">${app}</td>
            <td class="text-warning fw-semibold">${pen}</td>
            <td class="text-danger fw-semibold">${rej}</td>
            <td style="min-width:150px;">
              <div class="d-flex align-items-center gap-2">
                <div class="progress progress-thin flex-grow-1">
                  <div class="progress-bar bg-primary" style="width:${rate}%"></div>
                </div>
                <span class="small fw-semibold">${rate}%</span>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');

    const studentReportBody = document.getElementById('studentReportTableBody');
    studentReportBody.innerHTML = filteredReqs
      .map((r) => {
        const app = r.departmentReviews.filter((d) => d.status === 'Approved').length;
        return `
          <tr>
            <td class="fw-semibold text-primary">${UI.escapeHtml(r.referenceNo)}</td>
            <td>${UI.escapeHtml(r.studentId)}</td>
            <td class="fw-semibold">${UI.escapeHtml(r.studentName)}</td>
            <td>${UI.escapeHtml(r.faculty)}</td>
            <td>${app} / ${r.departmentReviews.length}</td>
            <td>${UI.renderStatusBadge(r.overallStatus)}</td>
          </tr>
        `;
      })
      .join('');
  }

  document.getElementById('reportFacultyFilter')?.addEventListener('change', (e) => {
    facultyFilter = e.target.value;
    renderReport();
  });

  document.getElementById('printReportBtn')?.addEventListener('click', () => {
    window.print();
  });

  document.getElementById('exportCsvBtn')?.addEventListener('click', () => {
    const rows = [
      ['Reference', 'Student ID', 'Student Name', 'Faculty', 'Program', 'Reason', 'Overall Status']
    ];
    requests.forEach((r) => {
      rows.push([r.referenceNo, r.studentId, r.studentName, r.faculty, r.program, r.reason, r.overallStatus]);
    });
    const csv = rows.map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'university-clearance-report.csv';
    link.click();
    URL.revokeObjectURL(url);
    UI.showToast(`Exported ${requests.length} clearance records to CSV (${students.length} total students).`, 'success');
  });

  renderReport();
});
