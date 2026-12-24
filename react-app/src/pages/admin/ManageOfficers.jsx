import React, { useEffect, useState } from 'react';
import { Alert, Badge, Button, Col, Form, Modal, Row, Table } from 'react-bootstrap';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { ApiService } from '../../services/api';
import {
  collectErrors,
  normalizeDbuId,
  validateDbuId,
  validateEmail,
  validatePersonName,
  validatePhone,
  validateUsername
} from '../../utils/validation';

export default function ManageOfficers() {
  const { showToast } = useAuth();
  const [officers, setOfficers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [acadDepts, setAcadDepts] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ id: null, staffId: '', username: '', password: '', fullName: '', email: '', phone: '', collegeId: '', academicDepartmentId: '', departmentId: 0, status: 'Active' });
  const [errors, setErrors] = useState({});
  const [lastCredentials, setLastCredentials] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);
  const [resetTarget, setResetTarget] = useState(null);
  const [resetPwd, setResetPwd] = useState('');
  const [resetConfirm, setResetConfirm] = useState('');

  const load = async () => {
    const [o, d, cols] = await Promise.all([ApiService.getOfficers(), ApiService.getDepartments(), ApiService.getColleges()]);
    setOfficers(o);
    setDepartments(d);
    setColleges(cols);
  };
  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!form.collegeId) {
      setAcadDepts([]);
      return;
    }
    ApiService.getAcademicDepartments(form.collegeId)
      .then((list) => setAcadDepts(list || []))
      .catch(() => setAcadDepts([]));
  }, [form.collegeId]);

  const filtered = officers.filter((o) => {
    const q = search.trim().toLowerCase();
    return !q || o.fullName.toLowerCase().includes(q) || o.staffId.toLowerCase().includes(q) || (o.departmentName || '').toLowerCase().includes(q) || (o.academicDepartmentName || '').toLowerCase().includes(q) || (o.collegeName || '').toLowerCase().includes(q);
  });

  const handleSave = async (e) => {
    e.preventDefault();
    const rawUsername = (form.username || '').trim();
    const rawPwd = (form.password || '').trim();
    const { valid, errors: nextErrors } = collectErrors({
      staffId: validateDbuId(form.staffId, 'Staff ID'),
      username: rawUsername ? validateUsername(rawUsername) : null,
      password: rawPwd && rawPwd.length < 6 ? 'Password must be at least 6 characters.' : null,
      fullName: validatePersonName(form.fullName, 'Full Name', true),
      email: validateEmail(form.email),
      phone: validatePhone(form.phone)
    });
    setErrors(nextErrors);
    if (!valid) {
      showToast(Object.values(nextErrors).find(Boolean) || 'Please fix the highlighted fields.', 'danger');
      return;
    }

    const dept = departments.find((d) => Number(d.id) === Number(form.departmentId));
    const col = colleges.find((c) => Number(c.id) === Number(form.collegeId));
    const acDept = acadDepts.find((d) => Number(d.id) === Number(form.academicDepartmentId));
    const normalizedStaffId = normalizeDbuId(form.staffId);
    const effectiveUsername = rawUsername ? rawUsername.toLowerCase() : normalizedStaffId.toLowerCase();
    try {
      const saved = await ApiService.saveOfficer({
        ...form,
        staffId: normalizedStaffId,
        username: effectiveUsername,
        ...(rawPwd ? { password: rawPwd } : { password: '' }),
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        collegeId: form.collegeId ? Number(form.collegeId) : null,
        collegeName: col?.name || form.collegeName || '',
        academicDepartmentId: form.academicDepartmentId ? Number(form.academicDepartmentId) : null,
        academicDepartmentName: acDept?.name || form.academicDepartmentName || '',
        departmentId: form.academicDepartmentId ? Number(form.academicDepartmentId) : Number(form.departmentId || 0),
        departmentName: acDept?.name || dept?.name || form.departmentName || 'Department'
      });
      if (!form.id || rawPwd) {
        setLastCredentials({
          fullName: form.fullName.trim(),
          staffId: saved?.staffId || normalizedStaffId,
          username: saved?.username || effectiveUsername,
          email: form.email.trim(),
          password: rawPwd || 'Officer@2026'
        });
      }
      showToast(form.id ? 'Officer updated.' : 'Officer assigned and login account created.', 'success');
      setShowModal(false);
      await load();
    } catch (err) {
      showToast(err.message || 'Failed to save officer.', 'danger');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetTarget) return;
    if (resetPwd.length < 6 || resetPwd !== resetConfirm) {
      showToast('Passwords must match and be at least 6 characters.', 'danger');
      return;
    }
    try {
      await ApiService.adminResetPassword({
        identifierOrEmail: resetTarget.staffId || resetTarget.email,
        newPassword: resetPwd
      });
      showToast(`Password reset for ${resetTarget.fullName} (${resetTarget.staffId}).`, 'success');
      setResetTarget(null);
      setResetPwd('');
      setResetConfirm('');
    } catch (err) {
      showToast(err.message || 'Failed to reset password.', 'danger');
    }
  };

  return (
    <DashboardLayout role="ADMIN" pageTitle="Manage Officers" pageSubtitle="Department Officer Assignments" searchValue={search} onSearchChange={setSearch}>
      <div className="d-flex justify-content-between mb-3 gap-2">
        <Form.Control size="sm" type="search" placeholder="Search officers..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ maxWidth: 320 }} />
        <Button size="sm" className="btn-navy" onClick={() => { setForm({ id: null, staffId: '', username: '', password: '', fullName: '', email: '', phone: '', collegeId: '', academicDepartmentId: '', departmentId: 0, status: 'Active' }); setShowModal(true); }}>
          <i className="fas fa-user-plus me-1" />Assign Officer
        </Button>
      </div>

      {lastCredentials && (
        <Alert variant="success" dismissible onClose={() => setLastCredentials(null)} className="small">
          <strong>Officer Login Ready ({lastCredentials.fullName}):</strong> Sign in at <code>/login</code> with Staff ID <code>{lastCredentials.staffId}</code>, Username <code>{lastCredentials.username}</code>, or Email <code>{lastCredentials.email}</code> &bull; Password: <code>{lastCredentials.password}</code>
        </Alert>
      )}

      <div className="data-card">
        <Table responsive hover className="mb-0 align-middle">
          <thead className="table-light">
            <tr><th>Staff ID</th><th>Officer</th><th>College &amp; Assigned Department</th><th>Phone</th><th>Registered Date</th><th>Status</th><th className="text-end">Actions</th></tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr key={o.id}>
                <td className="fw-bold text-navy text-nowrap">{o.staffId}</td>
                <td style={{ minWidth: 190 }}><div className="fw-semibold">{o.fullName}</div><small className="text-muted">{o.email}</small></td>
                <td style={{ minWidth: 190 }}>
                  <div className="fw-semibold small">{o.academicDepartmentName || o.departmentName}</div>
                  {o.collegeName && <small className="text-muted">{o.collegeName}</small>}
                </td>
                <td className="small text-nowrap">{o.phone}</td>
                <td className="small text-nowrap text-muted">{o.createdAt || '-'}</td>
                <td className="text-nowrap"><Badge bg={o.status === 'Active' ? 'success' : 'secondary'}>{o.status}</Badge></td>
                <td className="text-end text-nowrap">
                  <Button size="sm" variant="outline-secondary" className="me-1" onClick={() => setViewTarget(o)}>View</Button>
                  <Button size="sm" variant="outline-primary" onClick={() => { setForm({ ...o, password: '', username: o.username || (o.staffId || '').toLowerCase() }); setShowModal(true); }}>Edit</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      <Modal show={showModal} onHide={() => { setShowModal(false); setErrors({}); }}>
        <Form noValidate onSubmit={handleSave}>
          <Modal.Header closeButton><Modal.Title className="fw-bold fs-5">Department Officer</Modal.Title></Modal.Header>
          <Modal.Body className="d-flex flex-column gap-2">
            <div><Form.Label>Staff ID</Form.Label><Form.Control required isInvalid={Boolean(errors.staffId)} placeholder="DBU2501001" value={form.staffId} onChange={(e) => { setForm({ ...form, staffId: e.target.value.toUpperCase() }); setErrors({ ...errors, staffId: null }); }} /><Form.Control.Feedback type="invalid">{errors.staffId}</Form.Control.Feedback></div>
            <div><Form.Label>Username</Form.Label><Form.Control isInvalid={Boolean(errors.username)} value={form.username || ''} placeholder="Leave blank to use Staff ID (e.g. dbu2501001)" onChange={(e) => { setForm({ ...form, username: e.target.value }); setErrors({ ...errors, username: null }); }} /><Form.Control.Feedback type="invalid">{errors.username}</Form.Control.Feedback></div>
            <div><Form.Label>{form.id ? 'New Password (optional)' : 'Initial Password (optional)'}</Form.Label><Form.Control type="password" isInvalid={Boolean(errors.password)} value={form.password || ''} placeholder={form.id ? 'Leave blank to keep existing password' : 'Leave blank for default: Officer@2026'} onChange={(e) => { setForm({ ...form, password: e.target.value }); setErrors({ ...errors, password: null }); }} /><Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback></div>
            <div><Form.Label>Full Name</Form.Label><Form.Control required isInvalid={Boolean(errors.fullName)} value={form.fullName} onChange={(e) => { setForm({ ...form, fullName: e.target.value }); setErrors({ ...errors, fullName: null }); }} /><Form.Control.Feedback type="invalid">{errors.fullName}</Form.Control.Feedback></div>
            <div><Form.Label>Email</Form.Label><Form.Control required type="email" isInvalid={Boolean(errors.email)} value={form.email} onChange={(e) => { setForm({ ...form, email: e.target.value }); setErrors({ ...errors, email: null }); }} /><Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback></div>
            <div><Form.Label>Phone</Form.Label><Form.Control required isInvalid={Boolean(errors.phone)} value={form.phone} onChange={(e) => { setForm({ ...form, phone: e.target.value }); setErrors({ ...errors, phone: null }); }} /><Form.Control.Feedback type="invalid">{errors.phone}</Form.Control.Feedback></div>
            <div>
              <Form.Label>Account Status</Form.Label>
              <Form.Select value={form.status || 'Active'} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </Form.Select>
            </div>
            <div>
              <Form.Label>Assigned College</Form.Label>
              <Form.Select
                value={form.collegeId || ''}
                onChange={(e) => {
                  const cid = e.target.value;
                  const col = colleges.find((c) => String(c.id) === String(cid));
                  setForm({ ...form, collegeId: cid, collegeName: col?.name || '', academicDepartmentId: '', academicDepartmentName: '' });
                }}
              >
                <option value="">Select College (for Academic Dept Officer)...</option>
                {colleges.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Form.Select>
            </div>
            <div>
              <Form.Label>Assigned Academic Department</Form.Label>
              <Form.Select
                disabled={!form.collegeId || acadDepts.length === 0}
                value={form.academicDepartmentId || ''}
                onChange={(e) => {
                  const did = e.target.value;
                  const d = acadDepts.find((x) => String(x.id) === String(did));
                  setForm({ ...form, academicDepartmentId: did, academicDepartmentName: d?.name || '', departmentId: did || form.departmentId });
                }}
              >
                <option value="">{!form.collegeId ? 'Select a college first...' : acadDepts.length === 0 ? 'No departments in this college' : 'Select Department...'}</option>
                {acadDepts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Form.Select>
            </div>
            {!form.academicDepartmentId && (
              <div>
                <Form.Label>Or Clearance Unit</Form.Label>
                <Form.Select value={form.departmentId || ''} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
                  <option value="">Select Clearance Unit...</option>
                  {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </Form.Select>
              </div>
            )}
          </Modal.Body>
          <Modal.Footer className="d-flex justify-content-between align-items-center">
            <div>
              {form.id && (
                <Button
                  type="button"
                  variant="outline-info"
                  onClick={() => {
                    const target = form;
                    setShowModal(false);
                    setResetTarget(target);
                    setResetPwd('');
                    setResetConfirm('');
                  }}
                >
                  Reset Password
                </Button>
              )}
            </div>
            <div className="d-flex gap-2">
              <Button variant="outline-secondary" onClick={() => setShowModal(false)}>Cancel</Button>
              <Button type="submit" className="btn-navy">Save</Button>
            </div>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* View Officer Profile Modal */}
      <Modal show={Boolean(viewTarget)} onHide={() => setViewTarget(null)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title className="fw-bold fs-5">Department Officer Profile</Modal.Title>
        </Modal.Header>
        <Modal.Body className="small">
          {viewTarget && (
            <Row className="g-3">
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Full Name</span><strong>{viewTarget.fullName}</strong></div></Col>
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Staff ID</span><strong>{viewTarget.staffId}</strong></div></Col>
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Username</span><strong>{viewTarget.username || (viewTarget.email || '').split('@')[0]}</strong></div></Col>
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Email</span><strong>{viewTarget.email}</strong></div></Col>
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Phone</span><strong>{viewTarget.phone || '-'}</strong></div></Col>
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Assigned College</span><strong>{viewTarget.collegeName || 'University-Wide Clearance Unit'}</strong></div></Col>
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Assigned Department / Unit</span><strong>{viewTarget.academicDepartmentName || viewTarget.departmentName}</strong></div></Col>
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Registered Date &amp; Time</span><strong>{viewTarget.createdAt || '-'}</strong></div></Col>
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Status</span><Badge bg={viewTarget.status === 'Active' ? 'success' : 'secondary'}>{viewTarget.status}</Badge></div></Col>
            </Row>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" size="sm" onClick={() => setViewTarget(null)}>Close</Button>
          {viewTarget && (
            <Button
              size="sm"
              className="btn-navy"
              onClick={() => {
                const target = viewTarget;
                setViewTarget(null);
                setForm({ ...target, username: target.username || (target.email || '').split('@')[0] });
                setShowModal(true);
              }}
            >
              Edit
            </Button>
          )}
        </Modal.Footer>
      </Modal>

      {/* Admin Officer Password Reset Modal */}
      <Modal show={Boolean(resetTarget)} onHide={() => setResetTarget(null)}>
        <Form onSubmit={handleResetPassword}>
          <Modal.Header closeButton>
            <Modal.Title className="fw-bold fs-5">
              <i className="fas fa-key text-primary me-2" />Reset Officer Password
            </Modal.Title>
          </Modal.Header>
          <Modal.Body className="d-flex flex-column gap-3">
            <div className="bg-light border rounded-3 p-2 px-3 small">
              <div><strong>Officer:</strong> {resetTarget?.fullName}</div>
              <div><strong>Staff ID:</strong> {resetTarget?.staffId}</div>
              <div><strong>Department:</strong> {resetTarget?.departmentName}</div>
            </div>
            <div>
              <Form.Label className="small fw-semibold">New Password</Form.Label>
              <Form.Control type="password" minLength={6} required placeholder="Minimum 6 characters" value={resetPwd} onChange={(e) => setResetPwd(e.target.value)} />
            </div>
            <div>
              <Form.Label className="small fw-semibold">Confirm New Password</Form.Label>
              <Form.Control type="password" minLength={6} required placeholder="Re-enter new password" value={resetConfirm} onChange={(e) => setResetConfirm(e.target.value)} />
            </div>
            <div>
              <Button
                type="button"
                size="sm"
                variant="outline-primary"
                onClick={() => { setResetPwd('DBU@2026'); setResetConfirm('DBU@2026'); }}
              >
                <i className="fas fa-wand-magic-sparkles me-1" />Use Temp Password (DBU@2026)
              </Button>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setResetTarget(null)}>Cancel</Button>
            <Button type="submit" className="btn-navy">Reset Password</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </DashboardLayout>
  );
}
