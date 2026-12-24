import React, { useEffect, useState } from 'react';
import { Badge, Button, Col, Form, InputGroup, Modal, Pagination, Row, Table } from 'react-bootstrap';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { ApiService } from '../../services/api';
import {
  collectErrors,
  normalizeDbuId,
  validateDbuId,
  validateEmail,
  validateLettersOnlyText,
  validatePersonName,
  validatePhone,
  validateUsername
} from '../../utils/validation';

const EMPTY = { id: null, entryYear: '2019', studentId: '', firstName: '', lastName: '', fullName: '', sex: '', email: '', phone: '', collegeId: '', departmentId: '', faculty: '', department: '', program: '', classYear: '', academicYear: '', studyAcademicYear: '2025/2026', accountStatus: 'Active' };

export default function ManageStudents() {
  const { showToast } = useAuth();
  const [students, setStudents] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [deptOptions, setDeptOptions] = useState([]);
  const [search, setSearch] = useState('');
  const [facultyFilter, setFacultyFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [viewTarget, setViewTarget] = useState(null);
  const [resetTarget, setResetTarget] = useState(null);
  const [resetPwd, setResetPwd] = useState('');
  const [resetConfirm, setResetConfirm] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState('ALL');

  const load = async () => {
    const [sList, cList] = await Promise.all([ApiService.getStudents(), ApiService.getColleges()]);
    setStudents(sList);
    setColleges(cList);
  };
  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!form.collegeId) {
      setDeptOptions([]);
      return;
    }
    ApiService.getAcademicDepartments(form.collegeId)
      .then((list) => setDeptOptions(list || []))
      .catch(() => setDeptOptions([]));
  }, [form.collegeId]);

  const filtered = students.filter((s) => {
    const q = search.trim().toLowerCase();
    const qMatch = !q
      || (s.fullName || '').toLowerCase().includes(q)
      || (s.studentId || '').toLowerCase().includes(q)
      || (s.program || '').toLowerCase().includes(q)
      || (s.email || '').toLowerCase().includes(q);
    const fMatch = facultyFilter === 'ALL' || s.faculty === facultyFilter;
    return qMatch && fMatch;
  });

  const numericPageSize = pageSize === 'ALL' ? Math.max(1, filtered.length) : Number(pageSize);
  const totalPages = pageSize === 'ALL' ? 1 : Math.max(1, Math.ceil(filtered.length / numericPageSize));
  const safePage = Math.min(page, totalPages);
  const pagedStudents = pageSize === 'ALL'
    ? filtered
    : filtered.slice((safePage - 1) * numericPageSize, safePage * numericPageSize);

  const handleSave = async (e) => {
    e.preventDefault();
    const firstTrim = (form.firstName || '').trim();
    const lastTrim = (form.lastName || '').trim();
    const computedFull = firstTrim || lastTrim ? `${firstTrim} ${lastTrim}`.trim() : (form.fullName || '').trim();
    const emailTrim = (form.email || '').trim();
    const phoneTrim = (form.phone || '').trim();
    const progTrim = (form.program || '').trim();
    const derivedUsername = (form.username || (emailTrim ? emailTrim.split('@')[0] : '')).trim().toLowerCase();

    const isEditing = Boolean(form.id);
    const { valid, errors: nextErrors } = collectErrors({
      studentId: validateDbuId(form.studentId, 'Student ID'),
      firstName: isEditing || firstTrim ? validatePersonName(firstTrim, 'First Name') : null,
      lastName: isEditing || lastTrim ? validatePersonName(lastTrim, 'Last Name') : null,
      email: isEditing || emailTrim ? validateEmail(emailTrim) : null,
      username: derivedUsername ? validateUsername(derivedUsername) : null,
      phone: isEditing || phoneTrim ? validatePhone(phoneTrim) : null,
      program: isEditing || progTrim ? validateLettersOnlyText(progTrim, 'Program', 2, 150) : null
    });
    setErrors(nextErrors);
    if (!valid) {
      showToast(Object.values(nextErrors).find(Boolean) || 'Please fix the highlighted fields.', 'danger');
      return;
    }

    const payload = {
      ...form,
      studentId: normalizeDbuId(form.studentId),
      firstName: firstTrim,
      lastName: lastTrim,
      fullName: computedFull,
      email: emailTrim,
      username: derivedUsername,
      phone: phoneTrim,
      program: progTrim,
      academicYear: form.classYear || form.academicYear
    };
    try {
      if (form.id) {
        await ApiService.updateStudent(form.id, payload);
        showToast('Student updated.', 'success');
      } else {
        const created = await ApiService.createStudent(payload);
        showToast(`Issued Student ID ${created.studentId}. Student can now register at /register.`, 'success');
      }
      setShowModal(false);
      await load();
    } catch (err) {
      showToast(err.message || 'Unable to save student.', 'danger');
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
        identifierOrEmail: resetTarget.studentId || resetTarget.email,
        newPassword: resetPwd
      });
      showToast(`Password reset for ${resetTarget.fullName} (${resetTarget.studentId}).`, 'success');
      setResetTarget(null);
      setResetPwd('');
      setResetConfirm('');
    } catch (err) {
      showToast(err.message || 'Failed to reset password.', 'danger');
    }
  };

  return (
    <DashboardLayout role="ADMIN" pageTitle="Manage Students" pageSubtitle="Student Directory & Accounts" searchValue={search} onSearchChange={setSearch}>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div className="d-flex gap-2 flex-wrap">
          <Form.Control size="sm" type="search" placeholder="Search students..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: 240 }} />
          <Form.Select size="sm" value={facultyFilter} onChange={(e) => setFacultyFilter(e.target.value)} style={{ width: 260 }}>
            <option value="ALL">All Colleges</option>
            {colleges.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </Form.Select>
        </div>
        <Button
          size="sm"
          className="btn-navy"
          onClick={() => {
            setForm(EMPTY);
            setErrors({});
            setShowModal(true);
          }}
        >
          <i className="fas fa-plus me-1" />Issue Student ID
        </Button>
      </div>

      <div className="data-card">
        <Table responsive hover className="mb-0 align-middle">
          <thead className="table-light">
            <tr><th>Student ID</th><th>Name</th><th>College &amp; Department</th><th>Program</th><th>Registration</th><th>Status</th><th className="text-end">Actions</th></tr>
          </thead>
          <tbody>
            {pagedStudents.map((s) => (
              <tr key={s.id}>
                <td className="fw-bold text-navy text-nowrap">{s.studentId}</td>
                <td style={{ minWidth: 190 }}>
                  <div className="fw-semibold">{s.fullName || <span className="text-muted fst-italic">Awaiting student registration</span>}</div>
                  <small className="text-muted">{s.email || '-'}</small>
                </td>
                <td style={{ minWidth: 180 }}><div className="small fw-semibold">{s.faculty || '-'}</div><small className="text-muted">{s.department || '-'}</small></td>
                <td style={{ minWidth: 160 }}>{s.program || '-'}</td>
                <td className="small text-nowrap">
                  <Badge bg={s.registered ? 'info' : 'warning'} text={s.registered ? undefined : 'dark'}>
                    {s.registered ? 'Registered' : 'ID Issued (Pending)'}
                  </Badge>
                </td>
                <td className="text-nowrap"><Badge bg={s.accountStatus === 'Active' ? 'success' : 'danger'}>{s.accountStatus}</Badge></td>
                <td className="text-end text-nowrap">
                  <Button size="sm" variant="outline-secondary" className="me-1" onClick={() => setViewTarget(s)}>View</Button>
                  <Button size="sm" variant="outline-primary" className="me-1" onClick={() => { setForm(s); setShowModal(true); }}>Edit</Button>
                  <Button size="sm" variant="outline-danger" onClick={async () => { await ApiService.deleteStudent(s.id); showToast('Removed.', 'warning'); load(); }}>Delete</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
        <div className="p-3 border-top d-flex flex-wrap justify-content-between align-items-center gap-2">
          <small className="text-muted">Showing {pagedStudents.length} of {filtered.length} students</small>
          <div className="d-flex align-items-center gap-2">
            <Form.Select
              size="sm"
              aria-label="Rows per page"
              value={pageSize}
              onChange={(e) => { setPageSize(e.target.value); setPage(1); }}
              style={{ width: 'auto' }}
            >
              <option value="ALL">Show All ({filtered.length})</option>
              <option value="10">10 / page</option>
              <option value="25">25 / page</option>
              <option value="50">50 / page</option>
            </Form.Select>
            {totalPages > 1 && (
              <Pagination size="sm" className="mb-0">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <Pagination.Item key={p} active={p === safePage} onClick={() => setPage(p)}>{p}</Pagination.Item>
                ))}
              </Pagination>
            )}
          </div>
        </div>
      </div>

      <Modal show={showModal} onHide={() => { setShowModal(false); setErrors({}); }} size="lg">
        <Form noValidate onSubmit={handleSave}>
          <Modal.Header closeButton><Modal.Title className="fw-bold fs-5">{form.id ? 'Edit Student' : 'Issue Student ID'}</Modal.Title></Modal.Header>
          <Modal.Body>
            {!form.id && (
              <div className="alert alert-info py-2 px-3 small mb-3">
                <i className="fas fa-id-card me-2" />
                Enter or generate a unique <strong>DBU Student ID</strong> to save in the database. Other fields are optional—the student will fill in their First Name, Last Name, Email, and details when registering on <code>/register</code>.
              </div>
            )}
            <Row className="g-3">
              {!form.id && (
                <Col md={4}>
                  <Form.Label>Batch Year (for Generate)</Form.Label>
                  <Form.Select
                    value={form.entryYear || '2019'}
                    onChange={(e) => setForm({ ...form, entryYear: e.target.value })}
                  >
                    <option value="2019">2019 (DBU19xxxx)</option>
                    <option value="2018">2018 (DBU18xxxx)</option>
                    <option value="2017">2017 (DBU17xxxx)</option>
                    <option value="2016">2016 (DBU16xxxx)</option>
                    <option value="2015">2015 (DBU15xxxx)</option>
                    <option value="2026">2026 (DBU26xxxx)</option>
                  </Form.Select>
                </Col>
              )}
              <Col md={form.id ? 4 : 8}>
                <Form.Label>Student ID Number <span className="badge bg-primary-subtle text-primary">Required • Unique DBU</span></Form.Label>
                <InputGroup hasValidation>
                  <Form.Control required isInvalid={Boolean(errors.studentId)} placeholder="DBU190001" className="fw-bold text-navy" value={form.studentId} onChange={(e) => { setForm({ ...form, studentId: e.target.value.toUpperCase() }); setErrors({ ...errors, studentId: null }); }} />
                  {!form.id && (
                    <Button
                      type="button"
                      variant="outline-primary"
                      size="sm"
                      onClick={async () => {
                        try {
                          const nextId = await ApiService.getNextAdminStudentId(form.entryYear || '2019');
                          setForm({ ...form, studentId: nextId });
                          setErrors({ ...errors, studentId: null });
                        } catch (err) {
                          showToast(err.message || 'Unable to generate ID.', 'danger');
                        }
                      }}
                    >
                      Generate ID
                    </Button>
                  )}
                  <Form.Control.Feedback type="invalid">{errors.studentId}</Form.Control.Feedback>
                </InputGroup>
              </Col>
              <Col md={4}><Form.Label>First Name {!form.id && <small className="text-muted">(Optional)</small>}</Form.Label><Form.Control required={Boolean(form.id)} isInvalid={Boolean(errors.firstName)} value={form.firstName || ''} onChange={(e) => { setForm({ ...form, firstName: e.target.value }); setErrors({ ...errors, firstName: null }); }} /><Form.Control.Feedback type="invalid">{errors.firstName}</Form.Control.Feedback></Col>
              <Col md={4}><Form.Label>Last Name {!form.id && <small className="text-muted">(Optional)</small>}</Form.Label><Form.Control required={Boolean(form.id)} isInvalid={Boolean(errors.lastName)} value={form.lastName || ''} onChange={(e) => { setForm({ ...form, lastName: e.target.value }); setErrors({ ...errors, lastName: null }); }} /><Form.Control.Feedback type="invalid">{errors.lastName}</Form.Control.Feedback></Col>
              <Col md={4}><Form.Label>Sex {!form.id && <small className="text-muted">(Optional)</small>}</Form.Label><Form.Select value={form.sex || ''} onChange={(e) => setForm({ ...form, sex: e.target.value })}><option value="">Let student choose...</option><option value="Female">Female</option><option value="Male">Male</option></Form.Select></Col>
              <Col md={4}><Form.Label>Email {!form.id && <small className="text-muted">(Optional)</small>}</Form.Label><Form.Control required={Boolean(form.id)} type="email" isInvalid={Boolean(errors.email)} value={form.email || ''} onChange={(e) => { setForm({ ...form, email: e.target.value }); setErrors({ ...errors, email: null }); }} /><Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback></Col>
              <Col md={4}><Form.Label>Username {!form.id && <small className="text-muted">(Optional)</small>}</Form.Label><Form.Control isInvalid={Boolean(errors.username)} value={form.username || ''} onChange={(e) => { setForm({ ...form, username: e.target.value }); setErrors({ ...errors, username: null }); }} /><Form.Control.Feedback type="invalid">{errors.username}</Form.Control.Feedback></Col>
              <Col md={4}><Form.Label>Phone {!form.id && <small className="text-muted">(Optional)</small>}</Form.Label><Form.Control required={Boolean(form.id)} isInvalid={Boolean(errors.phone)} value={form.phone || ''} onChange={(e) => { setForm({ ...form, phone: e.target.value }); setErrors({ ...errors, phone: null }); }} /><Form.Control.Feedback type="invalid">{errors.phone}</Form.Control.Feedback></Col>
              <Col md={6}><Form.Label>Address</Form.Label><Form.Control value={form.address || ''} placeholder="Campus / Residential address" onChange={(e) => setForm({ ...form, address: e.target.value })} /></Col>
              <Col md={6}><Form.Label>Emergency Contact</Form.Label><Form.Control value={form.emergencyContact || ''} placeholder="Name (+251 ...)" onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })} /></Col>
              <Col md={6}>
                <Form.Label>College {!form.id && <small className="text-muted">(Optional)</small>}</Form.Label>
                <Form.Select
                  required={Boolean(form.id)}
                  value={form.collegeId || (colleges.find((c) => c.name === form.faculty)?.id || '')}
                  onChange={(e) => {
                    const cid = e.target.value;
                    const matched = colleges.find((c) => String(c.id) === String(cid));
                    setForm({ ...form, collegeId: cid, faculty: matched?.name || '', departmentId: '', department: '' });
                  }}
                >
                  <option value="">Choose college...</option>
                  {colleges.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Form.Select>
              </Col>
              <Col md={6}>
                <Form.Label>Department {!form.id && <small className="text-muted">(Optional)</small>}</Form.Label>
                {deptOptions.length > 0 ? (
                  <Form.Select
                    required={Boolean(form.id)}
                    value={form.departmentId || (deptOptions.find((d) => d.name === form.department)?.id || '')}
                    onChange={(e) => {
                      const did = e.target.value;
                      const matched = deptOptions.find((d) => String(d.id) === String(did));
                      setForm({ ...form, departmentId: did, department: matched?.name || '' });
                    }}
                  >
                    <option value="">Choose department...</option>
                    {deptOptions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </Form.Select>
                ) : (
                  <Form.Control value={form.department || ''} placeholder="Department" onChange={(e) => setForm({ ...form, department: e.target.value })} />
                )}
              </Col>
              <Col md={4}><Form.Label>Program {!form.id && <small className="text-muted">(Optional)</small>}</Form.Label><Form.Control required={Boolean(form.id)} isInvalid={Boolean(errors.program)} value={form.program || ''} onChange={(e) => { setForm({ ...form, program: e.target.value }); setErrors({ ...errors, program: null }); }} /><Form.Control.Feedback type="invalid">{errors.program}</Form.Control.Feedback></Col>
              <Col md={4}><Form.Label>Class / Year</Form.Label><Form.Control required={Boolean(form.id)} value={form.classYear || form.academicYear || ''} placeholder="e.g. Year 4 (Graduating)" onChange={(e) => setForm({ ...form, classYear: e.target.value })} /></Col>
              <Col md={4}><Form.Label>Academic Year</Form.Label><Form.Control required value={form.studyAcademicYear || '2025/2026'} onChange={(e) => setForm({ ...form, studyAcademicYear: e.target.value })} /></Col>
              {form.id && (
                <Col md={4}>
                  <Form.Label>Account Status</Form.Label>
                  <Form.Select value={form.accountStatus || 'Active'} onChange={(e) => setForm({ ...form, accountStatus: e.target.value })}>
                    <option value="Active">Active</option>
                    <option value="Suspended">Suspended</option>
                  </Form.Select>
                </Col>
              )}
            </Row>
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
              <Button type="submit" className="btn-navy">Save Student</Button>
            </div>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* View Student Details Modal */}
      <Modal show={Boolean(viewTarget)} onHide={() => setViewTarget(null)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title className="fw-bold fs-5">Student Information</Modal.Title>
        </Modal.Header>
        <Modal.Body className="small">
          {viewTarget && (
            <Row className="g-3">
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Full Name</span><strong>{viewTarget.fullName}</strong></div></Col>
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Student ID</span><strong>{viewTarget.studentId}</strong></div></Col>
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Username</span><strong>{viewTarget.username || (viewTarget.email || '').split('@')[0]}</strong></div></Col>
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Email</span><strong>{viewTarget.email}</strong></div></Col>
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Phone</span><strong>{viewTarget.phone || '-'}</strong></div></Col>
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Emergency Contact</span><strong>{viewTarget.emergencyContact || '-'}</strong></div></Col>
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">College</span><strong>{viewTarget.faculty || '-'}</strong></div></Col>
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Department</span><strong>{viewTarget.department || '-'}</strong></div></Col>
              <Col md={4}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Program</span><strong>{viewTarget.program || '-'}</strong></div></Col>
              <Col md={4}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Class / Year</span><strong>{viewTarget.classYear || viewTarget.academicYear || '-'}</strong></div></Col>
              <Col md={4}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Status</span><Badge bg={viewTarget.accountStatus === 'Active' ? 'success' : 'danger'}>{viewTarget.accountStatus}</Badge></div></Col>
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Registered Date &amp; Time</span><strong>{viewTarget.createdAt || '-'}</strong></div></Col>
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Address</span><strong>{viewTarget.address || '-'}</strong></div></Col>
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
                setForm(target);
                setShowModal(true);
              }}
            >
              Edit
            </Button>
          )}
        </Modal.Footer>
      </Modal>

      {/* Admin Password Reset Modal */}
      <Modal show={Boolean(resetTarget)} onHide={() => setResetTarget(null)}>
        <Form onSubmit={handleResetPassword}>
          <Modal.Header closeButton>
            <Modal.Title className="fw-bold fs-5">
              <i className="fas fa-key text-primary me-2" />Reset Student Password
            </Modal.Title>
          </Modal.Header>
          <Modal.Body className="d-flex flex-column gap-3">
            <div className="bg-light border rounded-3 p-2 px-3 small">
              <div><strong>Student:</strong> {resetTarget?.fullName}</div>
              <div><strong>Actor ID:</strong> {resetTarget?.studentId}</div>
              <div><strong>Email:</strong> {resetTarget?.email}</div>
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
