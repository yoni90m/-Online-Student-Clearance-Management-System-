/**
 * admin/students.js
 * ---------------------------------------------------------------------------
 * Student CRUD management, search, faculty filtering, and account status toggles.
 */

document.addEventListener('DOMContentLoaded', async () => {
  let students = [];
  let searchQuery = '';
  let facultyFilter = 'ALL';
  let statusFilter = 'ALL';

  await UI.initDashboardShell({
    role: 'ADMIN',
    activeKey: 'students',
    pageTitle: 'Manage Students',
    pageSubtitle: 'Register, Edit & Audit Student Accounts',
    basePath: '../../',
    onGlobalSearch: (q) => {
      searchQuery = q;
      renderStudents();
    }
  });

  const modalEl = document.getElementById('studentModal');
  const studentModal = new bootstrap.Modal(modalEl);
  const studentForm = document.getElementById('studentForm');

  async function loadStudents() {
    students = await ApiService.getStudents();
    renderStudents();
  }

  function renderStudents() {
    const tbody = document.getElementById('studentsTableBody');
    const filtered = students.filter((s) => {
      const qMatch =
        !searchQuery ||
        s.fullName.toLowerCase().includes(searchQuery) ||
        s.studentId.toLowerCase().includes(searchQuery) ||
        s.email.toLowerCase().includes(searchQuery) ||
        s.program.toLowerCase().includes(searchQuery);
      const fMatch = facultyFilter === 'ALL' || s.faculty === facultyFilter;
      const stMatch = statusFilter === 'ALL' || s.accountStatus === statusFilter;
      return qMatch && fMatch && stMatch;
    });

    document.getElementById('studentCountLabel').textContent = `${filtered.length} student(s) shown`;

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-muted">No students match the selected criteria.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map(
        (s) => `
        <tr>
          <td class="fw-bold text-navy">${UI.escapeHtml(s.studentId)}</td>
          <td>
            <div class="fw-semibold">${UI.escapeHtml(s.fullName)}</div>
            <small class="text-muted">${UI.escapeHtml(s.email)}</small>
          </td>
          <td>${UI.escapeHtml(s.faculty)}</td>
          <td>${UI.escapeHtml(s.program)}</td>
          <td>${UI.escapeHtml(s.academicYear)}</td>
          <td>
            <span class="badge ${s.accountStatus === 'Active' ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'} px-2 py-1">
              ${UI.escapeHtml(s.accountStatus)}
            </span>
          </td>
          <td class="text-end text-nowrap">
            <button class="btn btn-sm btn-outline-primary me-1 edit-student-btn" data-id="${s.id}" data-bs-toggle="tooltip" title="Edit student profile">
              <i class="fas fa-pen"></i>
            </button>
            <button class="btn btn-sm btn-outline-warning me-1 toggle-student-btn" data-id="${s.id}" data-bs-toggle="tooltip" title="Toggle Active / Suspended status">
              <i class="fas fa-power-off"></i>
            </button>
            <button class="btn btn-sm btn-outline-danger delete-student-btn" data-id="${s.id}" data-bs-toggle="tooltip" title="Delete student record">
              <i class="fas fa-trash"></i>
            </button>
          </td>
        </tr>
      `
      )
      .join('');

    document.querySelectorAll('.edit-student-btn').forEach((btn) => {
      btn.addEventListener('click', () => openEditModal(btn.dataset.id));
    });

    document.querySelectorAll('.toggle-student-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const target = students.find((x) => String(x.id) === String(btn.dataset.id));
        if (!target) return;
        const nextStatus = target.accountStatus === 'Active' ? 'Suspended' : 'Active';
        await ApiService.updateStudent(target.id, { accountStatus: nextStatus });
        UI.showToast(`${target.fullName} account set to ${nextStatus}.`, 'info');
        await loadStudents();
      });
    });

    document.querySelectorAll('.delete-student-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const target = students.find((x) => String(x.id) === String(btn.dataset.id));
        if (!target) return;
        if (!confirm(`Remove student ${target.fullName} (${target.studentId})?`)) return;
        await ApiService.deleteStudent(target.id);
        UI.showToast('Student record removed.', 'warning');
        await loadStudents();
      });
    });
  }

  function openEditModal(id) {
    const s = students.find((x) => String(x.id) === String(id));
    if (!s) return;
    document.getElementById('studentModalTitle').textContent = 'Edit Student Record';
    document.getElementById('editStudentPk').value = s.id;
    document.getElementById('stuIdInput').value = s.studentId;
    document.getElementById('stuNameInput').value = s.fullName;
    document.getElementById('stuEmailInput').value = s.email;
    document.getElementById('stuPhoneInput').value = s.phone || '';
    document.getElementById('stuFacultyInput').value = s.faculty;
    document.getElementById('stuProgramInput').value = s.program;
    document.getElementById('stuYearInput').value = s.academicYear;
    document.getElementById('stuStatusInput').value = s.accountStatus;
    studentForm.classList.remove('was-validated');
    studentModal.show();
  }

  document.getElementById('addStudentBtn')?.addEventListener('click', () => {
    studentForm.reset();
    document.getElementById('editStudentPk').value = '';
    document.getElementById('studentModalTitle').textContent = 'Add New Student';
    studentForm.classList.remove('was-validated');
    studentModal.show();
  });

  studentForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    studentForm.classList.add('was-validated');
    if (!studentForm.checkValidity()) return;

    const pk = document.getElementById('editStudentPk').value;
    const payload = {
      studentId: document.getElementById('stuIdInput').value.trim().toUpperCase(),
      fullName: document.getElementById('stuNameInput').value.trim(),
      email: document.getElementById('stuEmailInput').value.trim(),
      phone: document.getElementById('stuPhoneInput').value.trim(),
      faculty: document.getElementById('stuFacultyInput').value,
      program: document.getElementById('stuProgramInput').value.trim(),
      academicYear: document.getElementById('stuYearInput').value,
      accountStatus: document.getElementById('stuStatusInput').value
    };

    if (pk) {
      await ApiService.updateStudent(pk, payload);
      UI.showToast('Student updated successfully.', 'success');
    } else {
      await ApiService.createStudent(payload);
      UI.showToast('New student registered.', 'success');
    }
    studentModal.hide();
    await loadStudents();
  });

  document.getElementById('studentSearchInput')?.addEventListener('input', (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderStudents();
  });

  document.getElementById('facultyFilter')?.addEventListener('change', (e) => {
    facultyFilter = e.target.value;
    renderStudents();
  });

  document.getElementById('statusFilter')?.addEventListener('change', (e) => {
    statusFilter = e.target.value;
    renderStudents();
  });

  await loadStudents();
});
