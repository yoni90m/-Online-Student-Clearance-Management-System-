import React, { useEffect, useState } from 'react';
import { Alert, Badge, Button, Col, Form, InputGroup, ProgressBar, Row } from 'react-bootstrap';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { ApiService } from '../services/api';

export default function SettingsPage({ role }) {
  const { ensureRole, showToast } = useAuth();
  const user = ensureRole(role);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [validated, setValidated] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);
  const [schedule, setSchedule] = useState({
    open: true,
    openAt: '2026-01-01T08:00',
    closeAt: '2027-12-31T17:00',
    academicSession: '2025/2026',
    notice: ''
  });
  const [scheduleSaving, setScheduleSaving] = useState(false);

  useEffect(() => {
    if (role === 'ADMIN') {
      ApiService.getClearanceSettings().then((s) => s && setSchedule(s)).catch(() => {});
    }
  }, [role]);

  const handleSaveSchedule = async (e) => {
    e.preventDefault();
    if (schedule.openAt && schedule.closeAt && schedule.openAt >= schedule.closeAt) {
      showToast('Close date & time must be after Open date & time.', 'danger');
      return;
    }
    setScheduleSaving(true);
    try {
      const saved = await ApiService.saveClearanceSettings(schedule);
      setSchedule(saved);
      showToast('Clearance submission schedule saved!', 'success');
    } catch (err) {
      showToast(err.message || 'Unable to save clearance schedule.', 'danger');
    } finally {
      setScheduleSaving(false);
    }
  };

  const pwdScore = (() => {
    let score = 0;
    if (newPassword.length >= 6) score += 25;
    if (/[A-Z]/.test(newPassword)) score += 25;
    if (/[0-9]/.test(newPassword)) score += 25;
    if (/[^A-Za-z0-9]/.test(newPassword)) score += 25;
    return score;
  })();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidated(true);
    setStatusMsg(null);

    if (!e.currentTarget.checkValidity()) return;
    if (newPassword !== confirmPassword) {
      setStatusMsg({ type: 'danger', text: 'New password and confirmation do not match.' });
      return;
    }

    try {
      await ApiService.changePassword({
        email: user.email,
        currentPassword,
        newPassword
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setValidated(false);
      setStatusMsg({ type: 'success', text: 'Your login password has been updated successfully.' });
      showToast('Password updated successfully.', 'success');
    } catch (err) {
      const msg = err.message || 'Unable to update password.';
      setStatusMsg({ type: 'danger', text: msg });
      showToast(msg, 'danger');
    }
  };

  return (
    <DashboardLayout role={role} pageTitle="Account Settings" pageSubtitle="Manage Password & Security Preferences">
      <Row className="g-4">
        <Col lg={5}>
          <div className="surface-card p-4 h-100">
            <div className="d-flex align-items-center gap-3 mb-3">
              <img src="/assets/images/profile.png" alt="Profile" width={64} height={64} className="rounded-circle border" />
              <div>
                <h5 className="fw-bold mb-1">{user.fullName}</h5>
                <Badge bg="primary">{user.roleLabel}</Badge>
              </div>
            </div>

            <div className="bg-light border rounded-3 p-3 small d-flex flex-column gap-2">
              <div><strong>User / Staff ID:</strong> {user.identifier || user.studentId}</div>
              <div><strong>DBU Email:</strong> {user.email}</div>
              {user.departmentName && <div><strong>Assigned Unit:</strong> {user.departmentName}</div>}
              {user.faculty && <div><strong>College / School:</strong> {user.faculty}</div>}
              {user.program && <div><strong>Program:</strong> {user.program}</div>}
            </div>

            <div className="mt-3 p-3 rounded-3 border bg-primary bg-opacity-10 small">
              <div className="fw-bold text-navy mb-1"><i className="fas fa-shield-halved text-primary me-1" />Password Guidelines</div>
              <ul className="mb-0 ps-3 text-secondary">
                <li>Use at least 6 characters (8+ recommended).</li>
                <li>Include uppercase letters, numbers, and symbols.</li>
                <li>Avoid reusing your DBU Student ID as a password.</li>
              </ul>
            </div>
          </div>
        </Col>

        <Col lg={7}>
          <div className="surface-card p-4">
            <h5 className="fw-bold mb-1"><i className="fas fa-key text-primary me-2" />Change Login Password</h5>
            <p className="small text-muted mb-4">Update your password for signing in to the DBU Clearance Portal.</p>

            {statusMsg && (
              <Alert variant={statusMsg.type} className="small">
                {statusMsg.text}
              </Alert>
            )}

            <Form noValidate validated={validated} onSubmit={handleSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>Current Password</Form.Label>
                <InputGroup hasValidation>
                  <Form.Control
                    type={showCurrent ? 'text' : 'password'}
                    placeholder="Enter current password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                  <Button variant="outline-secondary" onClick={() => setShowCurrent(!showCurrent)}>
                    <i className={`far ${showCurrent ? 'fa-eye-slash' : 'fa-eye'}`} />
                  </Button>
                  <Form.Control.Feedback type="invalid">Current password is required.</Form.Control.Feedback>
                </InputGroup>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>New Password</Form.Label>
                <InputGroup hasValidation>
                  <Form.Control
                    type={showNew ? 'text' : 'password'}
                    placeholder="Enter new password (min 6 characters)"
                    minLength={6}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <Button variant="outline-secondary" onClick={() => setShowNew(!showNew)}>
                    <i className={`far ${showNew ? 'fa-eye-slash' : 'fa-eye'}`} />
                  </Button>
                  <Form.Control.Feedback type="invalid">New password must be at least 6 characters.</Form.Control.Feedback>
                </InputGroup>
                <ProgressBar
                  now={pwdScore}
                  variant={pwdScore >= 75 ? 'success' : pwdScore >= 50 ? 'info' : 'danger'}
                  className="mt-2"
                  style={{ height: 6 }}
                />
                <small className="text-muted">
                  Strength: {pwdScore <= 25 ? 'Weak' : pwdScore <= 50 ? 'Fair' : pwdScore <= 75 ? 'Good' : 'Strong'}
                </small>
              </Form.Group>

              <Form.Group className="mb-4">
                <Form.Label>Confirm New Password</Form.Label>
                <Form.Control
                  type="password"
                  placeholder="Re-enter new password"
                  required
                  isInvalid={validated && newPassword !== confirmPassword}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <Form.Control.Feedback type="invalid">Passwords must match.</Form.Control.Feedback>
              </Form.Group>

              <div className="d-flex justify-content-end gap-2">
                <Button
                  type="button"
                  variant="outline-secondary"
                  onClick={() => {
                    setCurrentPassword('');
                    setNewPassword('');
                    setConfirmPassword('');
                    setValidated(false);
                    setStatusMsg(null);
                  }}
                >
                  Clear
                </Button>
                <Button type="submit" className="btn-navy px-4">
                  <i className="fas fa-check me-1" />Update Password
                </Button>
              </div>
            </Form>
          </div>

          {role === 'ADMIN' && (
            <div className="surface-card p-4 mt-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div>
                  <h5 className="fw-bold mb-1"><i className="fas fa-calendar-alt text-primary me-2" />Clearance Submission Schedule &amp; Time Limit</h5>
                  <p className="small text-muted mb-0">Control when students can open and submit clearance requests.</p>
                </div>
                <Badge bg={schedule.open ? 'success' : 'danger'}>{schedule.open ? 'Portal Open' : 'Portal Closed'}</Badge>
              </div>

              <Form onSubmit={handleSaveSchedule}>
                <Row className="g-3">
                  <Col xs={12}>
                    <Form.Check
                      type="switch"
                      id="clearanceOpenSwitch"
                      label="Allow Students to Submit Clearance Requests"
                      checked={Boolean(schedule.open)}
                      onChange={(e) => setSchedule({ ...schedule, open: e.target.checked })}
                    />
                  </Col>
                  <Col md={6}>
                    <Form.Label className="small fw-semibold">Open Date &amp; Time</Form.Label>
                    <Form.Control
                      type="datetime-local"
                      required
                      value={schedule.openAt || ''}
                      onChange={(e) => setSchedule({ ...schedule, openAt: e.target.value })}
                    />
                  </Col>
                  <Col md={6}>
                    <Form.Label className="small fw-semibold">Close / Deadline Date &amp; Time</Form.Label>
                    <Form.Control
                      type="datetime-local"
                      required
                      value={schedule.closeAt || ''}
                      onChange={(e) => setSchedule({ ...schedule, closeAt: e.target.value })}
                    />
                  </Col>
                  <Col md={6}>
                    <Form.Label className="small fw-semibold">Academic Session</Form.Label>
                    <Form.Select value={schedule.academicSession || '2025/2026'} onChange={(e) => setSchedule({ ...schedule, academicSession: e.target.value })}>
                      <option value="2025/2026">2025/2026</option>
                      <option value="2026/2027">2026/2027</option>
                    </Form.Select>
                  </Col>
                  <Col md={6}>
                    <Form.Label className="small fw-semibold">Last Updated</Form.Label>
                    <Form.Control readOnly value={schedule.updatedAt || '-'} className="bg-light" />
                  </Col>
                  <Col xs={12}>
                    <Form.Label className="small fw-semibold">Student Notice</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      value={schedule.notice || ''}
                      onChange={(e) => setSchedule({ ...schedule, notice: e.target.value })}
                      placeholder="Announcement shown to students on the Submit Clearance page..."
                    />
                  </Col>
                </Row>
                <div className="d-flex justify-content-end mt-3">
                  <Button type="submit" className="btn-navy px-4" disabled={scheduleSaving}>
                    <i className="fas fa-save me-1" />{scheduleSaving ? 'Saving...' : 'Save Schedule Settings'}
                  </Button>
                </div>
              </Form>
            </div>
          )}
        </Col>
      </Row>
    </DashboardLayout>
  );
}
