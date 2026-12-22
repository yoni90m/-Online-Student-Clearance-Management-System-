/**
 * admin/departments.js
 * ---------------------------------------------------------------------------
 * Powers Manage Departments and Manage Department Officers / User Accounts pages.
 */

const AdminOrgManager = {
  async initDepartments() {
    let departments = [];
    let searchQuery = '';

    await UI.initDashboardShell({
      role: 'ADMIN',
      activeKey: 'departments',
      pageTitle: 'Manage Departments',
      pageSubtitle: 'Configure Clearance Units & Verification Rules',
      basePath: '../../',
      onGlobalSearch: (q) => {
        searchQuery = q;
        renderDepts();
      }
    });

    const modal = new bootstrap.Modal(document.getElementById('departmentModal'));
    const form = document.getElementById('departmentForm');

    async function load() {
      departments = await ApiService.getDepartments();
      renderDepts();
    }

    function renderDepts() {
      const grid = document.getElementById('departmentsGrid');
      const filtered = departments.filter(
        (d) =>
          !searchQuery ||
          d.name.toLowerCase().includes(searchQuery) ||
          d.code.toLowerCase().includes(searchQuery) ||
          d.headName.toLowerCase().includes(searchQuery)
      );

      if (!filtered.length) {
        grid.innerHTML = `<div class="col-12 text-center py-5 text-muted">No departments match your search.</div>`;
        return;
      }

      grid.innerHTML = filtered
        .map(
          (d) => `
          <div class="col-md-6 col-xl-4">
            <div class="surface-card p-4 h-100 d-flex flex-column">
              <div class="d-flex justify-content-between align-items-start mb-2">
                <span class="badge bg-primary bg-opacity-10 text-primary fw-bold px-2 py-1">${UI.escapeHtml(d.code)}</span>
                <span class="badge ${d.active ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}">
                  ${d.active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <h5 class="fw-bold mb-1">${UI.escapeHtml(d.name)}</h5>
              <p class="small text-muted mb-3 flex-grow-1">${UI.escapeHtml(d.description)}</p>
              <div class="small border-top pt-3 mb-3">
                <div class="mb-1"><i class="fas fa-user-tie me-2 text-primary"></i><strong>Lead:</strong> ${UI.escapeHtml(d.headName)}</div>
                <div class="mb-1"><i class="fas fa-envelope me-2 text-primary"></i>${UI.escapeHtml(d.email)}</div>
                <div><i class="fas fa-location-dot me-2 text-primary"></i>${UI.escapeHtml(d.location)}</div>
              </div>
              <div class="d-flex gap-2">
                <button class="btn btn-sm btn-outline-navy flex-grow-1 edit-dept-btn" data-id="${d.id}" data-bs-toggle="tooltip" title="Edit department details">
                  <i class="fas fa-pen me-1"></i>Edit
                </button>
                <button class="btn btn-sm btn-outline-danger delete-dept-btn" data-id="${d.id}" data-bs-toggle="tooltip" title="Delete department">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </div>
          </div>
        `
        )
        .join('');

      document.querySelectorAll('.edit-dept-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const d = departments.find((x) => String(x.id) === String(btn.dataset.id));
          if (!d) return;
          document.getElementById('deptModalTitle').textContent = 'Edit Department';
          document.getElementById('deptPk').value = d.id;
          document.getElementById('deptCodeInput').value = d.code;
          document.getElementById('deptNameInput').value = d.name;
          document.getElementById('deptHeadInput').value = d.headName;
          document.getElementById('deptEmailInput').value = d.email;
          document.getElementById('deptLocationInput').value = d.location;
          document.getElementById('deptDescInput').value = d.description;
          document.getElementById('deptActiveInput').checked = !!d.active;
          form.classList.remove('was-validated');
          modal.show();
        });
      });

      document.querySelectorAll('.delete-dept-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const d = departments.find((x) => String(x.id) === String(btn.dataset.id));
          if (!d || !confirm(`Delete department "${d.name}"?`)) return;
          await ApiService.deleteDepartment(d.id);
          UI.showToast('Department deleted.', 'warning');
          await load();
        });
      });
    }

    document.getElementById('addDepartmentBtn')?.addEventListener('click', () => {
      form.reset();
      document.getElementById('deptPk').value = '';
      document.getElementById('deptModalTitle').textContent = 'Add Clearance Department';
      document.getElementById('deptActiveInput').checked = true;
      form.classList.remove('was-validated');
      modal.show();
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      form.classList.add('was-validated');
      if (!form.checkValidity()) return;
      const pk = document.getElementById('deptPk').value;
      await ApiService.saveDepartment({
        id: pk ? Number(pk) : null,
        code: document.getElementById('deptCodeInput').value.trim().toUpperCase(),
        name: document.getElementById('deptNameInput').value.trim(),
        headName: document.getElementById('deptHeadInput').value.trim(),
        email: document.getElementById('deptEmailInput').value.trim(),
        location: document.getElementById('deptLocationInput').value.trim(),
        description: document.getElementById('deptDescInput').value.trim(),
        active: document.getElementById('deptActiveInput').checked,
        required: true
      });
      modal.hide();
      UI.showToast('Department saved successfully.', 'success');
      await load();
    });

    document.getElementById('deptSearchInput')?.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      renderDepts();
    });

    await load();
  },

  async initOfficers() {
    let officers = [];
    let departments = [];
    let searchQuery = '';

    await UI.initDashboardShell({
      role: 'ADMIN',
      activeKey: 'officers',
      pageTitle: 'Manage Department Officers',
      pageSubtitle: 'Officer Assignments & User Account Access',
      basePath: '../../',
      onGlobalSearch: (q) => {
        searchQuery = q;
        renderOfficers();
      }
    });

    const modal = new bootstrap.Modal(document.getElementById('officerModal'));
    const form = document.getElementById('officerForm');

    async function load() {
      [officers, departments] = await Promise.all([ApiService.getOfficers(), ApiService.getDepartments()]);
      const deptSelect = document.getElementById('officerDeptInput');
      deptSelect.innerHTML = departments
        .map((d) => `<option value="${d.id}">${UI.escapeHtml(d.name)}</option>`)
        .join('');
      renderOfficers();
    }

    function renderOfficers() {
      const tbody = document.getElementById('officersTableBody');
      const filtered = officers.filter(
        (o) =>
          !searchQuery ||
          o.fullName.toLowerCase().includes(searchQuery) ||
          o.staffId.toLowerCase().includes(searchQuery) ||
          o.departmentName.toLowerCase().includes(searchQuery) ||
          o.email.toLowerCase().includes(searchQuery)
      );

      if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No officer accounts found.</td></tr>`;
        return;
      }

      tbody.innerHTML = filtered
        .map(
          (o) => `
          <tr>
            <td class="fw-bold text-navy">${UI.escapeHtml(o.staffId)}</td>
            <td>
              <div class="fw-semibold">${UI.escapeHtml(o.fullName)}</div>
              <small class="text-muted">${UI.escapeHtml(o.email)}</small>
            </td>
            <td>${UI.escapeHtml(o.departmentName)}</td>
            <td class="small">${UI.escapeHtml(o.phone)}</td>
            <td>
              <span class="badge ${o.status === 'Active' ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}">
                ${UI.escapeHtml(o.status)}
              </span>
            </td>
            <td class="text-end text-nowrap">
              <button class="btn btn-sm btn-outline-primary me-1 edit-officer-btn" data-id="${o.id}" data-bs-toggle="tooltip" title="Edit officer assignment">
                <i class="fas fa-pen me-1"></i>Edit
              </button>
              <button class="btn btn-sm btn-outline-warning toggle-officer-btn" data-id="${o.id}" data-bs-toggle="tooltip" title="Enable or disable officer access">
                ${o.status === 'Active' ? 'Disable' : 'Enable'}
              </button>
            </td>
          </tr>
        `
        )
        .join('');

      document.querySelectorAll('.edit-officer-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const o = officers.find((x) => String(x.id) === String(btn.dataset.id));
          if (!o) return;
          document.getElementById('officerModalTitle').textContent = 'Edit Officer Account';
          document.getElementById('officerPk').value = o.id;
          document.getElementById('officerStaffIdInput').value = o.staffId;
          document.getElementById('officerNameInput').value = o.fullName;
          document.getElementById('officerEmailInput').value = o.email;
          document.getElementById('officerPhoneInput').value = o.phone;
          document.getElementById('officerDeptInput').value = o.departmentId;
          document.getElementById('officerStatusInput').value = o.status;
          form.classList.remove('was-validated');
          modal.show();
        });
      });

      document.querySelectorAll('.toggle-officer-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const o = officers.find((x) => String(x.id) === String(btn.dataset.id));
          if (!o) return;
          const nextStatus = o.status === 'Active' ? 'Inactive' : 'Active';
          await ApiService.saveOfficer({ ...o, status: nextStatus });
          UI.showToast(`Officer account updated to ${nextStatus}.`, 'info');
          await load();
        });
      });
    }

    document.getElementById('addOfficerBtn')?.addEventListener('click', () => {
      form.reset();
      document.getElementById('officerPk').value = '';
      document.getElementById('officerModalTitle').textContent = 'Assign New Department Officer';
      form.classList.remove('was-validated');
      modal.show();
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      form.classList.add('was-validated');
      if (!form.checkValidity()) return;

      const deptId = Number(document.getElementById('officerDeptInput').value);
      const dept = departments.find((d) => Number(d.id) === deptId);
      const pk = document.getElementById('officerPk').value;

      await ApiService.saveOfficer({
        id: pk ? Number(pk) : null,
        staffId: document.getElementById('officerStaffIdInput').value.trim().toUpperCase(),
        fullName: document.getElementById('officerNameInput').value.trim(),
        email: document.getElementById('officerEmailInput').value.trim(),
        phone: document.getElementById('officerPhoneInput').value.trim(),
        departmentId: deptId,
        departmentName: dept ? dept.name : 'Department',
        status: document.getElementById('officerStatusInput').value
      });
      modal.hide();
      UI.showToast('Department officer saved.', 'success');
      await load();
    });

    document.getElementById('officerSearchInput')?.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      renderOfficers();
    });

    await load();
  }
};
