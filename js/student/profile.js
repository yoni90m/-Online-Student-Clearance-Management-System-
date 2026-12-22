/**
 * student/profile.js
 * ---------------------------------------------------------------------------
 * Student profile viewer, contact update, and password change validation.
 */

document.addEventListener('DOMContentLoaded', async () => {
  const user = await UI.initDashboardShell({
    role: 'STUDENT',
    activeKey: 'profile',
    pageTitle: 'My Profile',
    pageSubtitle: 'Academic Details & Contact Preferences',
    basePath: '../../'
  });

  const students = await ApiService.getStudents();
  const profile = students.find((s) => s.studentId === user.studentId) || students[0];

  if (profile) {
    document.getElementById('profDisplayName').textContent = profile.fullName;
    document.getElementById('profDisplayId').textContent = profile.studentId;
    document.getElementById('profDisplayProgram').textContent = `${profile.program} • ${profile.faculty}`;
    document.getElementById('profFullName').value = profile.fullName;
    document.getElementById('profStudentId').value = profile.studentId;
    document.getElementById('profEmail').value = profile.email;
    document.getElementById('profPhone').value = profile.phone || '';
    document.getElementById('profFaculty').value = profile.faculty;
    document.getElementById('profProgram').value = profile.program;
    document.getElementById('profYear').value = profile.academicYear;
    document.getElementById('profAddress').value = profile.address || '';
    document.getElementById('profEmergency').value = profile.emergencyContact || '';
  }

  const profileForm = document.getElementById('studentProfileForm');
  profileForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    profileForm.classList.add('was-validated');
    if (!profileForm.checkValidity() || !profile) return;

    await ApiService.updateStudent(profile.id, {
      phone: document.getElementById('profPhone').value.trim(),
      address: document.getElementById('profAddress').value.trim(),
      emergencyContact: document.getElementById('profEmergency').value.trim()
    });
    UI.showToast('Contact profile saved.', 'success');
  });

  const pwdForm = document.getElementById('changePasswordForm');
  pwdForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const newPwd = document.getElementById('newPwd');
    const confirmPwd = document.getElementById('confirmNewPwd');
    confirmPwd.setCustomValidity(newPwd.value !== confirmPwd.value ? 'Mismatch' : '');
    pwdForm.classList.add('was-validated');
    if (!pwdForm.checkValidity()) return;

    pwdForm.reset();
    pwdForm.classList.remove('was-validated');
    UI.showToast('Password updated for current demo session.', 'success');
  });
});
