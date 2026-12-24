import React, { useEffect, useRef, useState } from 'react';
import { Alert, Badge, Button, Col, Form, Row } from 'react-bootstrap';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { API_CONFIG, ApiService } from '../services/api';
import {
  collectErrors,
  validateEmail,
  validateLettersOnlyText,
  validatePersonName,
  validatePhone,
  validateUsername
} from '../utils/validation';

export default function ProfilePage({ role }) {
  const { ensureRole, setSession, showToast } = useAuth();
  const user = ensureRole(role);

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [studentRecord, setStudentRecord] = useState(null);
  const [officerRecord, setOfficerRecord] = useState(null);
  const fileInputRef = useRef(null);
  const avatarStorageKey = `dbu_clear_avatar_${user?.identifier || user?.email || 'default'}`;
  const [avatarPreview, setAvatarPreview] = useState(
    () => user?.avatarUrl || localStorage.getItem(avatarStorageKey) || '/assets/images/profile.png'
  );

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    firstName: (user?.fullName || '').split(' ')[0] || '',
    lastName: (user?.fullName || '').split(' ').slice(1).join(' ') || '',
    username: user?.username || (user?.email ? user.email.split('@')[0] : ''),
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    emergencyContact: user?.emergencyContact || '',
    department: user?.department || '',
    program: user?.program || '',
    classYear: user?.classYear || '',
    departmentName: user?.departmentName || ''
  });

  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [statusMsg, setStatusMsg] = useState(null);

  useEffect(() => {
    if (!user) return;
    if (user.role === 'STUDENT') {
      ApiService.getStudents()
        .then((list) => {
          const found = list.find((s) => s.studentId === user.studentId) || list[0];
          if (found) {
            setStudentRecord(found);
            setForm((prev) => ({
              ...prev,
              fullName: found.fullName || prev.fullName,
              firstName: found.firstName || (found.fullName || '').split(' ')[0] || '',
              lastName: found.lastName || (found.fullName || '').split(' ').slice(1).join(' ') || '',
              username: found.username || prev.username,
              email: found.email || prev.email,
              phone: found.phone || '',
              address: found.address || '',
              emergencyContact: found.emergencyContact || '',
              department: found.department || '',
              program: found.program || '',
              classYear: found.classYear || found.academicYear || '',
              departmentName: found.faculty || prev.departmentName
            }));
          }
        })
        .catch(() => {});
    } else if (user.role === 'DEPARTMENT_OFFICER') {
      ApiService.getOfficers()
        .then((list) => {
          const found = list.find((o) => o.staffId === user.identifier || o.email === user.email);
          if (found) {
            setOfficerRecord(found);
            setForm((prev) => ({
              ...prev,
              fullName: found.fullName || prev.fullName,
              username: found.username || prev.username,
              email: found.email || prev.email,
              phone: found.phone || '',
              departmentName: found.departmentName || prev.departmentName
            }));
          }
        })
        .catch(() => {});
    }
  }, [user?.role, user?.studentId, user?.identifier, user?.email]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const { valid, errors } = collectErrors(
      user.role === 'STUDENT'
        ? {
            firstName: validatePersonName(form.firstName, 'First Name'),
            lastName: validatePersonName(form.lastName, 'Last Name'),
            username: validateUsername(form.username),
            email: validateEmail(form.email),
            phone: validatePhone(form.phone),
            program: validateLettersOnlyText(form.program, 'Program', 2, 150)
          }
        : {
            fullName: validatePersonName(form.fullName, 'Full Name', true),
            username: validateUsername(form.username),
            email: validateEmail(form.email),
            phone: form.phone ? validatePhone(form.phone) : null
          }
    );
    if (!valid) {
      const msg = Object.values(errors).find(Boolean) || 'Please fix the invalid fields.';
      setStatusMsg({ type: 'danger', text: msg });
      showToast(msg, 'danger');
      return;
    }

    setSaving(true);
    setStatusMsg(null);
    try {
      const token = localStorage.getItem(API_CONFIG.TOKEN_KEY) || 'demo-jwt-placeholder';
      if (user.role === 'STUDENT' && studentRecord) {
        const fullName = `${form.firstName.trim()} ${form.lastName.trim()}`.trim() || form.fullName.trim();
        const updates = {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          fullName,
          username: form.username.trim().toLowerCase(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          emergencyContact: form.emergencyContact.trim(),
          department: form.department.trim(),
          program: form.program.trim(),
          classYear: form.classYear.trim(),
          academicYear: form.classYear.trim()
        };
        const updated = await ApiService.updateStudent(studentRecord.id, updates);
        setStudentRecord(updated);
        setSession({
          ...user,
          fullName: updated.fullName || fullName,
          email: updated.email || form.email.trim(),
          username: updated.username || form.username.trim().toLowerCase(),
          program: updated.program || form.program.trim()
        }, token);
      } else if (user.role === 'DEPARTMENT_OFFICER' && officerRecord) {
        const updates = {
          ...officerRecord,
          fullName: form.fullName.trim(),
          username: form.username.trim().toLowerCase(),
          email: form.email.trim(),
          phone: form.phone.trim()
        };
        const updated = await ApiService.saveOfficer(updates);
        setOfficerRecord(updated);
        setSession({
          ...user,
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          username: form.username.trim().toLowerCase(),
          phone: form.phone.trim()
        }, token);
      } else {
        setSession({
          ...user,
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          username: form.username.trim().toLowerCase(),
          phone: form.phone.trim(),
          departmentName: form.departmentName.trim()
        }, token);
      }
      setEditing(false);
      setStatusMsg({ type: 'success', text: 'Profile information updated successfully.' });
      showToast('Profile information updated successfully.', 'success');
    } catch (err) {
      const msg = err.message || 'Unable to update profile.';
      setStatusMsg({ type: 'danger', text: msg });
      showToast(msg, 'danger');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (PNG, JPG, WEBP).', 'danger');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('Image size must be 2 MB or smaller.', 'danger');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      setAvatarPreview(dataUrl);
      localStorage.setItem(avatarStorageKey, dataUrl);
      const token = localStorage.getItem(API_CONFIG.TOKEN_KEY) || 'demo-jwt-placeholder';
      setSession({ ...user, avatarUrl: dataUrl }, token);
      showToast('Profile photo updated successfully.', 'success');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleResetPhoto = () => {
    localStorage.removeItem(avatarStorageKey);
    setAvatarPreview('/assets/images/profile.png');
    const token = localStorage.getItem(API_CONFIG.TOKEN_KEY) || 'demo-jwt-placeholder';
    const nextUser = { ...user };
    delete nextUser.avatarUrl;
    setSession(nextUser, token);
    showToast('Profile photo reset to default.', 'info');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPwd.length < 6 || newPwd !== confirmPwd) {
      showToast('Passwords must match and be at least 6 characters.', 'danger');
      return;
    }
    try {
      await ApiService.changePassword({ email: user.email, currentPassword: currentPwd, newPassword: newPwd });
      setCurrentPwd('');
      setNewPwd('');
      setConfirmPwd('');
      showToast('Login password changed successfully.', 'success');
    } catch (err) {
      showToast(err.message || 'Unable to change password.', 'danger');
    }
  };

  return (
    <DashboardLayout role={role} pageTitle="My Profile" pageSubtitle="View & Edit Actor Profile Information">
      <Row className="g-4">
        <Col lg={4}>
          <div className="surface-card p-4 text-center mb-4">
            <div className="position-relative d-inline-block mb-3">
              <img
                src={avatarPreview}
                alt="Avatar"
                width={98}
                height={98}
                className="rounded-circle border shadow-sm"
                style={{ objectFit: 'cover' }}
              />
              <button
                type="button"
                className="btn btn-primary btn-sm rounded-circle position-absolute bottom-0 end-0 shadow-sm"
                style={{ width: 32, height: 32, padding: 0 }}
                onClick={() => fileInputRef.current?.click()}
                title="Upload profile photo from computer"
                aria-label="Upload profile photo"
              >
                <i className="fas fa-camera" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="d-none"
                onChange={handlePhotoSelect}
              />
            </div>
            <h5 className="fw-bold mb-1">{form.fullName || user.fullName}</h5>
            <div className="d-flex justify-content-center flex-wrap gap-1 mb-2">
              <Badge bg="primary">{user.identifier || user.studentId}</Badge>
              <Badge bg="secondary">{user.roleLabel}</Badge>
            </div>
            <p className="small text-muted mb-3">
              {user.role === 'STUDENT'
                ? `${form.program || user.program} • ${user.faculty || ''}`
                : form.departmentName || user.departmentName || 'Debre Berhan University'}
            </p>
            {avatarPreview !== '/assets/images/profile.png' && (
              <div className="d-flex justify-content-center">
                <Button
                  type="button"
                  size="sm"
                  variant="outline-secondary"
                  className="rounded-pill px-2"
                  onClick={handleResetPhoto}
                  title="Reset to default photo"
                >
                  <i className="fas fa-rotate-left" />
                </Button>
              </div>
            )}
          </div>

          <div className="surface-card p-4">
            <h6 className="fw-bold mb-3"><i className="fas fa-key text-primary me-2" />Change Login Password</h6>
            <Form onSubmit={handleChangePassword}>
              <Form.Group className="mb-2">
                <Form.Label className="small">Current Password</Form.Label>
                <Form.Control size="sm" type="password" required value={currentPwd} onChange={(e) => setCurrentPwd(e.target.value)} />
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label className="small">New Password</Form.Label>
                <Form.Control size="sm" type="password" minLength={6} required value={newPwd} onChange={(e) => setNewPwd(e.target.value)} />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label className="small">Confirm New Password</Form.Label>
                <Form.Control size="sm" type="password" required value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} />
              </Form.Group>
              <Button type="submit" size="sm" className="btn-outline-navy w-100">Change Password</Button>
            </Form>
          </div>
        </Col>

        <Col lg={8}>
          <div className="surface-card p-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2 border-bottom">
              <div>
                <h5 className="fw-bold mb-0">
                  {editing ? 'Edit Profile Information' : 'Profile Information'}
                </h5>
                <small className="text-muted">
                  {editing ? 'Update your account details below and save changes.' : 'Your official Debre Berhan University account record.'}
                </small>
              </div>
              {!editing && (
                <Button type="button" size="sm" className="btn-navy rounded-pill px-3" onClick={() => setEditing(true)}>
                  <i className="fas fa-pen me-1" />Edit Information
                </Button>
              )}
            </div>

            {statusMsg && (
              <Alert variant={statusMsg.type} className="small">{statusMsg.text}</Alert>
            )}

            {!editing ? (
              <Row className="g-3">
                <Col md={6}><div className="p-3 bg-light rounded-3 border"><small className="text-muted d-block">Full Name</small><strong>{form.fullName || '-'}</strong></div></Col>
                <Col md={6}><div className="p-3 bg-light rounded-3 border"><small className="text-muted d-block">Actor ID</small><strong>{user.identifier || user.studentId || '-'}</strong></div></Col>
                <Col md={6}><div className="p-3 bg-light rounded-3 border"><small className="text-muted d-block">Username</small><strong>{form.username || '-'}</strong></div></Col>
                <Col md={6}><div className="p-3 bg-light rounded-3 border"><small className="text-muted d-block">DBU Email</small><strong>{form.email || '-'}</strong></div></Col>
                <Col md={6}><div className="p-3 bg-light rounded-3 border"><small className="text-muted d-block">Phone Number</small><strong>{form.phone || 'Not set'}</strong></div></Col>
                <Col md={6}><div className="p-3 bg-light rounded-3 border"><small className="text-muted d-block">{user.role === 'STUDENT' ? 'College / School' : 'Assigned Unit / Office'}</small><strong>{form.departmentName || user.departmentName || user.faculty || '-'}</strong></div></Col>
                {user.role === 'STUDENT' && (
                  <>
                    <Col md={6}><div className="p-3 bg-light rounded-3 border"><small className="text-muted d-block">Department</small><strong>{form.department || '-'}</strong></div></Col>
                    <Col md={6}><div className="p-3 bg-light rounded-3 border"><small className="text-muted d-block">Program &amp; Class</small><strong>{form.program || '-'} {form.classYear ? `(${form.classYear})` : ''}</strong></div></Col>
                    <Col md={6}><div className="p-3 bg-light rounded-3 border"><small className="text-muted d-block">Emergency Contact</small><strong>{form.emergencyContact || 'Not set'}</strong></div></Col>
                    <Col md={6}><div className="p-3 bg-light rounded-3 border"><small className="text-muted d-block">Address</small><strong>{form.address || 'Not set'}</strong></div></Col>
                  </>
                )}
                <Col md={6}><div className="p-3 bg-light rounded-3 border"><small className="text-muted d-block">Registered Date &amp; Time</small><strong>{studentRecord?.createdAt || officerRecord?.createdAt || user.createdAt || '-'}</strong></div></Col>
              </Row>
            ) : (
              <Form onSubmit={handleSaveProfile}>
                <Row className="g-3">
                  {user.role === 'STUDENT' ? (
                    <>
                      <Col md={6}>
                        <Form.Label>First Name</Form.Label>
                        <Form.Control required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
                      </Col>
                      <Col md={6}>
                        <Form.Label>Last Name</Form.Label>
                        <Form.Control required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
                      </Col>
                    </>
                  ) : (
                    <Col md={6}>
                      <Form.Label>Full Name</Form.Label>
                      <Form.Control required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
                    </Col>
                  )}

                  <Col md={6}>
                    <Form.Label>Actor ID</Form.Label>
                    <Form.Control readOnly disabled value={user.identifier || user.studentId || ''} />
                  </Col>
                  <Col md={6}>
                    <Form.Label>Username</Form.Label>
                    <Form.Control required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
                  </Col>
                  <Col md={6}>
                    <Form.Label>DBU Email</Form.Label>
                    <Form.Control required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  </Col>
                  <Col md={6}>
                    <Form.Label>Phone Number</Form.Label>
                    <Form.Control required={user.role === 'STUDENT'} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+251 91 234 5678" />
                  </Col>

                  {user.role === 'ADMIN' && (
                    <Col md={6}>
                      <Form.Label>Office / Directorate</Form.Label>
                      <Form.Control value={form.departmentName} onChange={(e) => setForm({ ...form, departmentName: e.target.value })} />
                    </Col>
                  )}

                  {user.role === 'DEPARTMENT_OFFICER' && (
                    <Col md={6}>
                      <Form.Label>Assigned Department</Form.Label>
                      <Form.Control readOnly disabled value={form.departmentName} />
                    </Col>
                  )}

                  {user.role === 'STUDENT' && (
                    <>
                      <Col md={6}>
                        <Form.Label>Department</Form.Label>
                        <Form.Control required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
                      </Col>
                      <Col md={6}>
                        <Form.Label>Program</Form.Label>
                        <Form.Control required value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })} />
                      </Col>
                      <Col md={6}>
                        <Form.Label>Class / Year</Form.Label>
                        <Form.Control required value={form.classYear} onChange={(e) => setForm({ ...form, classYear: e.target.value })} />
                      </Col>
                      <Col md={6}>
                        <Form.Label>Emergency Contact</Form.Label>
                        <Form.Control required value={form.emergencyContact} onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })} />
                      </Col>
                      <Col md={12}>
                        <Form.Label>Address</Form.Label>
                        <Form.Control required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                      </Col>
                    </>
                  )}
                </Row>

                <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                  <Button type="button" variant="outline-secondary" onClick={() => setEditing(false)}>Cancel</Button>
                  <Button type="submit" className="btn-navy px-4" disabled={saving}>
                    {saving ? 'Saving...' : 'Save Profile Changes'}
                  </Button>
                </div>
              </Form>
            )}
          </div>
        </Col>
      </Row>
    </DashboardLayout>
  );
}
