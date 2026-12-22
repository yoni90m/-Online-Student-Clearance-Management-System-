/**
 * register.js
 * ---------------------------------------------------------------------------
 * Handles student registration validation, password strength meter, and local demo creation.
 */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('registerForm');
  const pwdInput = document.getElementById('regPassword');
  const confirmInput = document.getElementById('regConfirmPassword');
  const strengthFill = document.getElementById('passwordStrengthFill');
  const strengthLabel = document.getElementById('passwordStrengthLabel');

  pwdInput.addEventListener('input', () => {
    const val = pwdInput.value;
    let score = 0;
    if (val.length >= 6) score += 25;
    if (/[A-Z]/.test(val)) score += 25;
    if (/[0-9]/.test(val)) score += 25;
    if (/[^A-Za-z0-9]/.test(val)) score += 25;

    strengthFill.style.width = `${score}%`;
    if (score <= 25) {
      strengthFill.style.backgroundColor = '#ef4444';
      strengthLabel.textContent = 'Weak password';
    } else if (score <= 50) {
      strengthFill.style.backgroundColor = '#f59e0b';
      strengthLabel.textContent = 'Fair password';
    } else if (score <= 75) {
      strengthFill.style.backgroundColor = '#38bdf8';
      strengthLabel.textContent = 'Good password';
    } else {
      strengthFill.style.backgroundColor = '#22c55e';
      strengthLabel.textContent = 'Strong password';
    }
  });

  function validatePasswordMatch() {
    if (confirmInput.value !== pwdInput.value) {
      confirmInput.setCustomValidity('Passwords do not match');
    } else {
      confirmInput.setCustomValidity('');
    }
  }

  pwdInput.addEventListener('input', validatePasswordMatch);
  confirmInput.addEventListener('input', validatePasswordMatch);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    validatePasswordMatch();
    form.classList.add('was-validated');
    if (!form.checkValidity()) return;

    const payload = {
      fullName: document.getElementById('regFullName').value.trim(),
      studentId: document.getElementById('regStudentId').value.trim().toUpperCase(),
      email: document.getElementById('regEmail').value.trim(),
      phone: document.getElementById('regPhone').value.trim(),
      faculty: document.getElementById('regFaculty').value,
      program: document.getElementById('regProgram').value.trim(),
      academicYear: document.getElementById('regYear').value,
      graduationClass: document.getElementById('regGradClass').value,
      password: pwdInput.value
    };

    try {
      const student = await AuthService.registerStudent(payload);
      AuthService.setSession({
        id: student.id,
        role: 'STUDENT',
        roleLabel: 'Student',
        fullName: student.fullName,
        email: student.email,
        identifier: student.studentId,
        studentId: student.studentId,
        program: student.program,
        faculty: student.faculty
      });
      UI.showToast('Registration complete! Redirecting to your student dashboard...', 'success');
      setTimeout(() => {
        window.location.href = '../student/dashboard.html';
      }, 650);
    } catch (err) {
      UI.showToast(err.message || 'Unable to register student.', 'danger');
    }
  });
});
