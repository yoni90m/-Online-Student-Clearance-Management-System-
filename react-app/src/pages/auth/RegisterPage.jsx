import React, { useEffect, useState } from 'react';
import { Button, Col, Container, Form, ProgressBar, Row } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { API_CONFIG, ApiService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function RegisterPage() {
  const { setSession, login, showToast } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    sex: '',
    entryYear: '2019',
    studentId: '',
    username: '',
    email: '',
    phone: '',
    collegeId: '',
    departmentId: '',
    faculty: '',
    department: '',
    program: '',
    classYear: '',
    studyAcademicYear: '2025/2026',
    password: '',
    confirmPassword: '',
    terms: false
  });
  const [colleges, setColleges] = useState([]);
  const [deptOptions, setDeptOptions] = useState([]);
  const [validated, setValidated] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    ApiService.getColleges().then(setColleges).catch(() => {});
  }, []);

  useEffect(() => {
    if (!form.collegeId) {
      setDeptOptions([]);
      return;
    }
    let active = true;
    ApiService.getAcademicDepartments(form.collegeId)
      .then((list) => {
        if (active) setDeptOptions(list || []);
      })
      .catch(() => {
        if (active) setDeptOptions([]);
      });
    return () => { active = false; };
  }, [form.collegeId]);

  useEffect(() => {
    let active = true;
    ApiService.getNextStudentId(form.entryYear)
      .then((nextId) => {
        if (active) setForm((prev) => ({ ...prev, studentId: nextId }));
      })
      .catch(() => {});
    return () => { active = false; };
  }, [form.entryYear]);

  const pwdScore = (() => {
    const v = form.password;
    let s = 0;
    if (v.length >= 6) s += 25;
    if (/[A-Z]/.test(v)) s += 25;
    if (/[0-9]/.test(v)) s += 25;
    if (/[^A-Za-z0-9]/.test(v)) s += 25;
    return s;
  })();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidated(true);
    if (!e.currentTarget.checkValidity() || form.password !== form.confirmPassword) {
      if (form.password !== form.confirmPassword) showToast('Passwords do not match.', 'danger');
      return;
    }

    const fullName = `${form.firstName.trim()} ${form.lastName.trim()}`;
    const derivedUsername = form.username.trim().toLowerCase() || form.email.trim().split('@')[0].toLowerCase() || form.studentId.trim().toLowerCase();
    const payload = {
      entryYear: form.entryYear,
      autoGenerateId: true,
      studentId: form.studentId.trim().toUpperCase(),
      username: derivedUsername,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      fullName,
      sex: form.sex,
      email: form.email.trim(),
      phone: form.phone.trim(),
      collegeId: form.collegeId ? Number(form.collegeId) : undefined,
      departmentId: form.departmentId ? Number(form.departmentId) : undefined,
      faculty: form.faculty,
      department: form.department.trim(),
      program: form.program.trim(),
      classYear: form.classYear,
      academicYear: form.classYear,
      studyAcademicYear: form.studyAcademicYear,
      password: form.password
    };

    setSubmitting(true);
    try {
      let registeredId = payload.studentId;
      if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
        const created = await ApiService.request('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
        registeredId = created?.studentId || registeredId;
        await login({ emailOrId: registeredId, password: form.password });
      } else {
        const created = await ApiService.createStudent(payload);
        registeredId = created.studentId;
        setSession({
          id: created.id,
          role: 'STUDENT',
          roleLabel: 'Student',
          fullName: created.fullName,
          email: created.email,
          username: created.username || derivedUsername,
          identifier: created.studentId,
          studentId: created.studentId,
          program: created.program,
          faculty: created.faculty,
          department: created.department,
          collegeId: created.collegeId,
          departmentId: created.departmentId
        });
      }
      showToast(`Student registered with ID ${registeredId}! Redirecting...`, 'success');
      navigate('/student/dashboard');
    } catch (err) {
      showToast(err.message || 'Unable to register student.', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dbu-auth-body">
      <div className="dbu-wave-left" aria-hidden="true">
        <svg viewBox="0 0 800 900" preserveAspectRatio="none">
          <path d="M0,0 L540,0 C640,210 680,450 470,900 L0,900 Z" fill="#facc15" />
          <path d="M0,0 L520,0 C615,215 650,455 445,900 L0,900 Z" fill="#1d4ed8" />
          <path d="M0,0 L485,0 C575,215 605,465 410,900 L0,900 Z" fill="#072764" />
        </svg>
      </div>

      <main className="dbu-auth-shell">
        <Container>
          <Row className="align-items-center g-4">
            <Col lg={4} className="text-white">
              <div className="d-flex align-items-center gap-3 mb-4">
                <div className="bg-white rounded-4 p-2" style={{ width: 68, height: 68 }}>
                  <img src="/assets/images/logo.png" alt="DBU Crest" className="w-100 h-100 object-fit-contain" />
                </div>
                <div>
                  <div className="fs-2 fw-bold lh-1" style={{ fontFamily: 'Georgia, serif' }}>DBU</div>
                  <div className="fw-semibold">Debre Berhan University</div>
                </div>
              </div>
              <h1 className="display-6 fw-bold text-white mb-2">
                Student Account <span className="d-block" style={{ color: '#facc15' }}>Registration</span>
              </h1>
              <p className="text-white-50 mb-4">Register your Student profile with School, Department, Program, Class/Year, and Academic Year.</p>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/" className="btn btn-sm btn-outline-light rounded-pill px-3">Home</Link>
                <Link to="/login" className="btn btn-sm btn-warning rounded-pill px-3 fw-semibold text-dark">Already Registered? Sign In</Link>
              </div>
            </Col>

            <Col lg={8}>
              <div className="dbu-register-card">
                <h4 className="fw-bold text-navy mb-1">Create Student Account</h4>
                <p className="small text-muted mb-3">All Student Class attributes for Debre Berhan University clearance</p>
                <Form noValidate validated={validated} onSubmit={handleSubmit}>
                  <Row className="g-3">
                    <Col md={4}>
                      <Form.Label>First Name</Form.Label>
                      <Form.Control required placeholder="Selamawit" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
                    </Col>
                    <Col md={4}>
                      <Form.Label>Last Name</Form.Label>
                      <Form.Control required placeholder="Tadesse" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
                    </Col>
                    <Col md={4}>
                      <Form.Label>Sex</Form.Label>
                      <Form.Select required value={form.sex} onChange={(e) => setForm({ ...form, sex: e.target.value })}>
                        <option value="">Select...</option>
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                      </Form.Select>
                    </Col>
                    <Col md={3}>
                      <Form.Label>Batch / Entry Year</Form.Label>
                      <Form.Select value={form.entryYear} onChange={(e) => setForm({ ...form, entryYear: e.target.value })}>
                        <option value="2019">2019 (DBU19xxxx)</option>
                        <option value="2018">2018 (DBU18xxxx)</option>
                        <option value="2017">2017 (DBU17xxxx)</option>
                        <option value="2016">2016 (DBU16xxxx)</option>
                        <option value="2015">2015 (DBU15xxxx)</option>
                        <option value="2026">2026 (DBU26xxxx)</option>
                      </Form.Select>
                    </Col>
                    <Col md={3}>
                      <Form.Label>Student ID <span className="badge bg-primary-subtle text-primary ms-1">Auto Unique</span></Form.Label>
                      <Form.Control readOnly required value={form.studentId} className="bg-light fw-bold text-navy" />
                    </Col>
                    <Col md={3}>
                      <Form.Label>Username</Form.Label>
                      <Form.Control required placeholder="abebe.kebede" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
                      <Form.Control.Feedback type="invalid">Enter a username.</Form.Control.Feedback>
                    </Col>
                    <Col md={3}>
                      <Form.Label>DBU Email</Form.Label>
                      <Form.Control required type="email" placeholder="name@student.dbu.edu.et" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                    </Col>
                    <Col md={4}>
                      <Form.Label>Phone Number</Form.Label>
                      <Form.Control required placeholder="+251 91 234 5678" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                    </Col>
                    <Col md={4}>
                      <Form.Label>College</Form.Label>
                      <Form.Select
                        required
                        value={form.collegeId}
                        onChange={(e) => {
                          const cid = e.target.value;
                          const matched = colleges.find((c) => String(c.id) === String(cid));
                          setForm({
                            ...form,
                            collegeId: cid,
                            faculty: matched?.name || '',
                            departmentId: '',
                            department: ''
                          });
                        }}
                      >
                        <option value="">Choose college...</option>
                        {colleges.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">Please select your college.</Form.Control.Feedback>
                    </Col>
                    <Col md={4}>
                      <Form.Label>Department</Form.Label>
                      <Form.Select
                        required={deptOptions.length > 0}
                        disabled={!form.collegeId || deptOptions.length === 0}
                        value={form.departmentId}
                        onChange={(e) => {
                          const did = e.target.value;
                          const matched = deptOptions.find((d) => String(d.id) === String(did));
                          setForm({
                            ...form,
                            departmentId: did,
                            department: matched?.name || ''
                          });
                        }}
                      >
                        <option value="">
                          {!form.collegeId
                            ? 'Select a college first...'
                            : deptOptions.length === 0
                            ? 'No confirmed departments for this college yet'
                            : 'Choose department...'}
                        </option>
                        {deptOptions.map((d) => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">Please select your department.</Form.Control.Feedback>
                    </Col>
                    <Col md={4}>
                      <Form.Label>Program</Form.Label>
                      <Form.Control required placeholder="B.Sc. Software Engineering" value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })} />
                    </Col>
                    <Col md={4}>
                      <Form.Label>Class / Year</Form.Label>
                      <Form.Select required value={form.classYear} onChange={(e) => setForm({ ...form, classYear: e.target.value })}>
                        <option value="">Select class/year...</option>
                        <option value="Year 5 (Graduating)">Year 5 (Graduating)</option>
                        <option value="Year 4 (Graduating)">Year 4 (Graduating)</option>
                        <option value="Year 3">Year 3</option>
                        <option value="Year 2">Year 2</option>
                        <option value="Postgraduate">Postgraduate</option>
                      </Form.Select>
                    </Col>
                    <Col md={4}>
                      <Form.Label>Academic Year</Form.Label>
                      <Form.Select required value={form.studyAcademicYear} onChange={(e) => setForm({ ...form, studyAcademicYear: e.target.value })}>
                        <option value="2025/2026">2025/2026</option>
                        <option value="2026/2027">2026/2027</option>
                      </Form.Select>
                    </Col>
                    <Col md={6}>
                      <Form.Label>Create Password</Form.Label>
                      <Form.Control required type="password" minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                      <ProgressBar now={pwdScore} variant={pwdScore >= 75 ? 'success' : pwdScore >= 50 ? 'info' : 'danger'} className="mt-1" style={{ height: 6 }} />
                    </Col>
                    <Col md={6}>
                      <Form.Label>Confirm Password</Form.Label>
                      <Form.Control required type="password" isInvalid={validated && form.password !== form.confirmPassword} value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
                    </Col>
                    <Col xs={12}>
                      <Form.Check required label="I confirm that my Debre Berhan University academic details are accurate." checked={form.terms} onChange={(e) => setForm({ ...form, terms: e.target.checked })} />
                    </Col>
                  </Row>
                  <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top">
                    <span className="small text-muted">Already registered? <Link to="/login">Sign In</Link></span>
                    <Button type="submit" className="btn-navy px-4" disabled={submitting}>
                      {submitting ? (
                        <><span className="spinner-border spinner-border-sm me-2" />Registering...</>
                      ) : (
                        <><i className="fas fa-user-check me-2" />Save &amp; Register Student</>
                      )}
                    </Button>
                  </div>
                </Form>
              </div>
            </Col>
          </Row>
        </Container>
      </main>
    </div>
  );
}
