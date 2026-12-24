import React, { useEffect, useState } from 'react';
import { Alert, Badge, Button, Col, Form, Row } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { ApiService } from '../../services/api';
import { validateDbuId, validateLettersOnlyText } from '../../utils/validation';

export default function SubmitClearance() {
  const { ensureRole, showToast } = useAuth();
  const user = ensureRole('STUDENT');
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [existing, setExisting] = useState(null);
  const [schedule, setSchedule] = useState(null);
  const [reason, setReason] = useState('');
  const [session, setSession] = useState('2025/2026');
  const [notes, setNotes] = useState('');
  const [declared, setDeclared] = useState(false);

  useEffect(() => {
    Promise.all([
      ApiService.getDepartments(),
      ApiService.getStudentClearance(user.studentId),
      ApiService.getClearanceSettings()
    ]).then(([d, ex, sched]) => {
      setDepartments(d.filter((x) => x.active));
      setExisting(ex);
      setSchedule(sched);
      if (sched?.academicSession) setSession(sched.academicSession);
    });
  }, [user.studentId]);

  const windowError = (() => {
    if (!schedule) return null;
    if (!schedule.open) return 'Clearance submission is currently closed by the Administrator.';
    const nowMs = Date.now();
    if (schedule.openAt && nowMs < new Date(schedule.openAt).getTime()) {
      return `Clearance submission opens on ${schedule.openAt.replace('T', ' ')}.`;
    }
    if (schedule.closeAt && nowMs > new Date(schedule.closeAt).getTime()) {
      return `Clearance submission deadline passed on ${schedule.closeAt.replace('T', ' ')}.`;
    }
    return null;
  })();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (windowError) {
      showToast(windowError, 'danger');
      return;
    }
    const idErr = validateDbuId(user.studentId, 'Student ID');
    const reasonErr = validateLettersOnlyText(reason, 'Clearance Purpose', 2, 120);
    const notesErr = !notes.trim() ? 'Supporting notes are required.' : null;
    const errMsg = idErr || reasonErr || notesErr || (!declared ? 'Please accept the declaration.' : null);
    if (errMsg) {
      showToast(errMsg, 'danger');
      return;
    }
    try {
      const created = await ApiService.submitClearanceRequest({
        studentId: user.studentId,
        studentName: user.fullName,
        program: user.program,
        faculty: user.faculty,
        collegeId: user.collegeId,
        departmentId: user.departmentId,
        departmentName: user.department,
        reason: reason.trim(),
        academicSession: session,
        notes: notes.trim()
      });
      showToast(`Clearance request ${created.referenceNo} submitted!`, 'success');
      navigate('/student/status');
    } catch (err) {
      showToast(err.message || 'Unable to submit clearance request.', 'danger');
    }
  };

  return (
    <DashboardLayout role="STUDENT" pageTitle="Submit Clearance Request" pageSubtitle="Initiate Departmental Clearance Workflow">
      {schedule && (
        <Alert variant={windowError ? 'danger' : 'success'} className="d-flex justify-content-between align-items-center flex-wrap gap-2 small">
          <div>
            <strong><i className={`fas ${windowError ? 'fa-lock' : 'fa-calendar-check'} me-2`} />{windowError || 'Clearance Submission Window Open'}</strong>
            <div className="text-muted mt-1">
              Schedule: <strong>{schedule.openAt ? schedule.openAt.replace('T', ' ') : '-'}</strong> to <strong>{schedule.closeAt ? schedule.closeAt.replace('T', ' ') : '-'}</strong>
              {schedule.notice ? <> &bull; {schedule.notice}</> : null}
            </div>
          </div>
          <Badge bg={windowError ? 'danger' : 'success'}>{windowError ? 'Closed' : 'Open'}</Badge>
        </Alert>
      )}

      {existing && (
        <Alert variant="info" className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <strong>Active Clearance ({existing.referenceNo}):</strong> <StatusBadge status={existing.overallStatus} />
          </div>
          <Link to="/student/status" className="btn btn-sm btn-outline-navy">Track Existing Request</Link>
        </Alert>
      )}

      <div className="surface-card p-4">
        <h5 className="fw-bold mb-1">New Student Clearance Request</h5>
        <p className="small text-muted mb-4">Routed automatically to all active DBU clearance units.</p>
        <Form onSubmit={handleSubmit}>
          <Row className="g-3 mb-4">
            <Col md={4}><Form.Label>Student ID</Form.Label><Form.Control readOnly value={user.studentId} /></Col>
            <Col md={4}><Form.Label>Name</Form.Label><Form.Control readOnly value={user.fullName} /></Col>
            <Col md={4}><Form.Label>Academic Department &amp; College</Form.Label><Form.Control readOnly value={`${user.department || user.program} (${user.faculty})`} /></Col>
            <Col md={6}>
              <Form.Label>Clearance Purpose</Form.Label>
              <Form.Select required value={reason} onChange={(e) => setReason(e.target.value)}>
                <option value="">Select purpose...</option>
                <option value="Graduation Clearance">Graduation Clearance</option>
                <option value="University Transfer">University Transfer</option>
                <option value="Program Withdrawal">Program Withdrawal</option>
                <option value="Academic Leave">Approved Academic Leave</option>
              </Form.Select>
            </Col>
            <Col md={6}>
              <Form.Label>Academic Session</Form.Label>
              <Form.Select value={session} onChange={(e) => setSession(e.target.value)}>
                <option value="2025/2026">2025/2026</option>
                <option value="2026/2027">2026/2027</option>
              </Form.Select>
            </Col>
            <Col xs={12}>
              <Form.Label>Supporting Notes</Form.Label>
              <Form.Control as="textarea" rows={3} required value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Describe returned books, keys, or receipt numbers..." />
            </Col>
          </Row>

          <h6 className="fw-bold mb-2">Required DBU Departments</h6>
          <Row className="g-2 mb-4">
            {departments.map((d) => (
              <Col md={6} key={d.id}>
                <div className="border rounded p-2 px-3 bg-light d-flex justify-content-between align-items-center">
                  <div><div className="fw-semibold small">{d.name}</div><small className="text-muted">{d.location}</small></div>
                  <Badge bg="primary" className="bg-opacity-10 text-primary">{d.code}</Badge>
                </div>
              </Col>
            ))}
          </Row>

          <Form.Check required className="mb-4" label="I declare that all university property and dues have been settled." checked={declared} onChange={(e) => setDeclared(e.target.checked)} />
          <div className="text-end"><Button type="submit" className="btn-navy px-4" disabled={Boolean(windowError)}>Submit Clearance Request</Button></div>
        </Form>
      </div>
    </DashboardLayout>
  );
}
