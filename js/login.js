/**
 * login.js
 * ---------------------------------------------------------------------------
 * Handles role selection, form validation, demo autofill, and login routing.
 */

document.addEventListener('DOMContentLoaded', () => {
  let selectedRole = 'STUDENT';

  const roleButtons = document.querySelectorAll('.role-pill-btn');
  const identifierInput = document.getElementById('loginIdentifier');
  const passwordInput = document.getElementById('loginPassword');
  const loginForm = document.getElementById('loginForm');
  const togglePwdBtn = document.getElementById('togglePasswordBtn');

  const demoDefaults = {
    STUDENT: { id: 'selamawit.tadesse@student.dbu.edu.et', pwd: 'Student@2026' },
    DEPARTMENT_OFFICER: { id: 'officer.dormitory@dbu.edu.et', pwd: 'Officer@2026' },
    ADMIN: { id: 'admin@dbu.edu.et', pwd: 'Admin@2026' }
  };

  function setRole(role) {
    selectedRole = role;
    roleButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.role === role);
    });
    identifierInput.placeholder = `e.g. ${demoDefaults[role].id}`;
  }

  roleButtons.forEach((btn) => {
    btn.addEventListener('click', () => setRole(btn.dataset.role));
  });

  document.querySelectorAll('.quick-demo-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const role = btn.dataset.demoRole;
      setRole(role);
      identifierInput.value = demoDefaults[role].id;
      passwordInput.value = demoDefaults[role].pwd;
      UI.showToast(`Autofilled ${role.replace('_', ' ')} demo credentials.`, 'info');
    });
  });

  togglePwdBtn?.addEventListener('click', () => {
    const isHidden = passwordInput.type === 'password';
    passwordInput.type = isHidden ? 'text' : 'password';
    togglePwdBtn.innerHTML = `<i class="fas ${isHidden ? 'fa-eye-slash' : 'fa-eye'}"></i>`;
  });

  document.getElementById('forgotPwdLink')?.addEventListener('click', (e) => {
    e.preventDefault();
    UI.showToast('Password reset requests will be handled by the Java backend email service.', 'info');
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginForm.classList.add('was-validated');
    if (!loginForm.checkValidity()) return;

    try {
      const user = await AuthService.login({
        emailOrId: identifierInput.value,
        password: passwordInput.value,
        role: selectedRole
      });
      UI.showToast(`Signed in as ${user.fullName}`, 'success');
      setTimeout(() => {
        window.location.href = AuthService.getDashboardPath(user.role, '../../');
      }, 450);
    } catch (err) {
      UI.showToast(err.message || 'Sign in failed.', 'danger');
    }
  });
});
