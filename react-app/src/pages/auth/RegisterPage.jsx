import React, { useEffect, useState } from 'react';
import { Alert, Button, Col, Container, Form, InputGroup, ProgressBar, Row } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { API_CONFIG, ApiService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  collectErrors,
  normalizeDbuId,
  validateDbuId,
  validateEmail,
  validateLettersOnlyText,
  validatePassword,
  validatePersonName,
  validatePhone,
  validateUsername
} from '../../utils/validation';

export default function RegisterPage() {
  const { setSession, login, showToast } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    sex: '',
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
  const [errors, setErrors] = useState({});
  const [idCheck, setIdCheck] = useState(null);
  const [checkingId, setCheckingId] = useState(false);
  const [submitError, setSubmitError] = useState('');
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

  const pwdScore = (() => {
    const v = form.password;
    let s = 0;
    if (v.length >= 6) s += 25;
    if (/[A-Z]/.test(v)) s += 25;
    if (/[0-9]/.test(v)) s += 25;
    if (/[^A-Za-z0-9]/.test(v)) s += 25;
    return s;
  })();

  const validateSingleField = (field, value, nextForm = form) => {
    switch (field) {
      case 'firstName':
        return validatePersonName(value, 'First Name');
      case 'lastName':
        return validatePersonName(value, 'Last Name');
      case 'sex':
        return !value ? 'Please select sex.' : null;
      case 'studentId':
        return validateDbuId(value, 'Student ID');
      case 'username':
        return validateUsername(value);
      case 'email':
        return validateEmail(value);
      case 'phone':
        return validatePhone(value);
      case 'collegeId':
        return !value ? 'Please select your college.' : null;
      case 'departmentId':
        return deptOptions.length > 0 && !value ? 'Please select your department.' : null;
      case 'program':
        return validateLettersOnlyText(value, 'Program', 2, 150);
      case 'classYear':
        return !value ? 'Please select your class/year.' : null;
      case 'password':
        return validatePassword(value);
      case 'confirmPassword':
        return nextForm.password !== value ? 'Passwords do not match.' : null;
      case 'terms':
        return !value ? 'Please confirm your academic details.' : null;
      default:
        return null;
    }
  };

  const handleFieldChange = (field, value) => {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);
    setSubmitError('');
    if (field === 'studentId') setIdCheck(null);
    const shouldValidateLive = Boolean(errors[field])
      || (['firstName', 'lastName', 'program'].includes(field) && /[0-9]/.test(String(value)));
    if (shouldValidateLive) {
      const err = validateSingleField(field, value, nextForm);
      setErrors((prev) => ({ ...prev, [field]: err }));
    }
  };

  const verifyStudentIdWithSystem = async (rawId = form.studentId) => {
    const idErr = validateDbuId(rawId, 'Student ID');
    if (idErr) {
      setIdCheck(null);
      setErrors((prev) => ({ ...prev, studentId: idErr }));
      return false;
    }
    setCheckingId(true);
    try {
      const res = await ApiService.verifyIssuedStudentId(rawId);
      setIdCheck(res);
      if (!res.eligible) {
        setErrors((prev) => ({ ...prev, studentId: res.message }));
        return false;
      }
      setErrors((prev) => ({ ...prev, studentId: null }));
      return true;
    } catch (err) {
      setIdCheck(null);
      setErrors((prev) => ({ ...prev, studentId: err.message || 'Unable to verify Student ID.' }));
      return false;
    } finally {
      setCheckingId(false);
    }
  };

  const handleFieldBlur = (field) => {
    if (field === 'studentId') {
      verifyStudentIdWithSystem(form.studentId);
      return;
    }
    const err = validateSingleField(field, form[field], form);
    setErrors((prev) => ({ ...prev, [field]: err }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    const derivedUsername = form.username.trim().toLowerCase()
      || form.email.trim().split('@')[0].toLowerCase()
      || normalizeDbuId(form.studentId).toLowerCase();

    const { valid, errors: nextErrors } = collectErrors({
      firstName: validatePersonName(form.firstName, 'First Name'),
      lastName: validatePersonName(form.lastName, 'Last Name'),
      sex: !form.sex ? 'Please select sex.' : null,
      studentId: validateDbuId(form.studentId, 'Student ID'),
      username: validateUsername(derivedUsername),
      email: validateEmail(form.email),
      phone: validatePhone(form.phone),
      collegeId: !form.collegeId ? 'Please select your college.' : null,
      departmentId: deptOptions.length > 0 && !form.departmentId ? 'Please select your department.' : null,
      program: validateLettersOnlyText(form.program, 'Program', 2, 150),
      classYear: !form.classYear ? 'Please select your class/year.' : null,
      password: validatePassword(form.password),
      confirmPassword: form.password !== form.confirmPassword ? 'Passwords do not match.' : null,
      terms: !form.terms ? 'Please confirm your academic details.' : null
    });

    setErrors(nextErrors);
    if (!valid) {
      const firstErr = Object.values(nextErrors).find(Boolean);
      setSubmitError(firstErr || 'Please fix the highlighted fields before registering.');
      showToast(firstErr || 'Please fix the highlighted fields.', 'danger');
      return;
    }

    const fullName = `${form.firstName.trim()} ${form.lastName.trim()}`;
    const payload = {
      studentId: normalizeDbuId(form.studentId),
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
      const idOk = await verifyStudentIdWithSystem(payload.studentId);
      if (!idOk) {
        setSubmitError('Only Admin-issued DBU Student IDs that have not been registered yet can register.');
        setSubmitting(false);
        return;
      }
      const created = await ApiService.registerStudent(payload);
      const registeredId = created?.studentId || payload.studentId;
      if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
        await login({ emailOrId: registeredId, password: form.password });
      } else {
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
      const msg = err.message || 'Unable to register student.';
      setSubmitError(msg);
      showToast(msg, 'danger');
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
                <p className="small text-muted mb-2">Enter the DBU Student ID issued to you by the Administrator along with your matching legal name.</p>
                {submitError && (
                  <Alert variant="danger" className="py-2 px-3 small mb-3">
                    <i className="fas fa-circle-exclamation me-2" />{submitError}
                  </Alert>
                )}
                <Form noValidate onSubmit={handleSubmit}>
                  <Row className="g-3">
                    <Col md={4}>
                      <Form.Label>First Name</Form.Label>
                      <Form.Control required isInvalid={Boolean(errors.firstName)} placeholder="Selamawit" value={form.firstName} onChange={(e) => handleFieldChange('firstName', e.target.value)} onBlur={() => handleFieldBlur('firstName')} />
                      <Form.Control.Feedback type="invalid">{errors.firstName}</Form.Control.Feedback>
                    </Col>
                    <Col md={4}>
                      <Form.Label>Last Name</Form.Label>
                      <Form.Control required isInvalid={Boolean(errors.lastName)} placeholder="Tadesse" value={form.lastName} onChange={(e) => handleFieldChange('lastName', e.target.value)} onBlur={() => handleFieldBlur('lastName')} />
                      <Form.Control.Feedback type="invalid">{errors.lastName}</Form.Control.Feedback>
                    </Col>
                    <Col md={4}>
                      <Form.Label>Sex</Form.Label>
                      <Form.Select required isInvalid={Boolean(errors.sex)} value={form.sex} onChange={(e) => handleFieldChange('sex', e.target.value)} onBlur={() => handleFieldBlur('sex')}>
                        <option value="">Select...</option>
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">{errors.sex}</Form.Control.Feedback>
                    </Col>
                    <Col md={4}>
                      <Form.Label>Student ID <span className="badge bg-primary-subtle text-primary ms-1">Admin-Issued ID</span></Form.Label>
                      <InputGroup hasValidation>
                        <Form.Control
                          required
                          isInvalid={Boolean(errors.studentId)}
                          isValid={Boolean(idCheck?.eligible && !errors.studentId)}
                          placeholder="DBU1607550"
                          value={form.studentId}
                          onChange={(e) => handleFieldChange('studentId', e.target.value.toUpperCase())}
                          onBlur={() => handleFieldBlur('studentId')}
                          className="fw-bold text-navy"
                        />
                        <Button
                          type="button"
                          variant="outline-primary"
                          size="sm"
                          disabled={checkingId}
                          onClick={() => verifyStudentIdWithSystem(form.studentId)}
                        >
                          {checkingId ? 'Checking...' : 'Verify ID'}
                        </Button>
                        <Form.Control.Feedback type="invalid">{errors.studentId}</Form.Control.Feedback>
                      </InputGroup>
                      {idCheck?.eligible && !errors.studentId && (
                        <small className="text-success d-block mt-1"><i className="fas fa-circle-check me-1" />{idCheck.message}</small>
                      )}
                    </Col>
                    <Col md={4}>
                      <Form.Label>Username</Form.Label>
                      <Form.Control required isInvalid={Boolean(errors.username)} placeholder="abebe.kebede" value={form.username} onChange={(e) => handleFieldChange('username', e.target.value)} onBlur={() => handleFieldBlur('username')} />
                      <Form.Control.Feedback type="invalid">{errors.username || 'Enter a username.'}</Form.Control.Feedback>
                    </Col>
                    <Col md={4}>
                      <Form.Label>DBU Email</Form.Label>
                      <Form.Control required type="email" isInvalid={Boolean(errors.email)} placeholder="name@student.dbu.edu.et" value={form.email} onChange={(e) => handleFieldChange('email', e.target.value)} onBlur={() => handleFieldBlur('email')} />
                      <Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback>
                    </Col>
                    <Col md={4}>
                      <Form.Label>Phone Number</Form.Label>
                      <Form.Control required isInvalid={Boolean(errors.phone)} placeholder="+251 91 234 5678" value={form.phone} onChange={(e) => handleFieldChange('phone', e.target.value)} onBlur={() => handleFieldBlur('phone')} />
                      <Form.Control.Feedback type="invalid">{errors.phone}</Form.Control.Feedback>
                    </Col>
                    <Col md={4}>
                      <Form.Label>College</Form.Label>
                      <Form.Select
                        required
                        isInvalid={Boolean(errors.collegeId)}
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
                          setErrors((prev) => ({ ...prev, collegeId: null, departmentId: null }));
                        }}
                      >
                        <option value="">Choose college...</option>
                        {colleges.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">{errors.collegeId || 'Please select your college.'}</Form.Control.Feedback>
                    </Col>
                    <Col md={4}>
                      <Form.Label>Department</Form.Label>
                      <Form.Select
                        required={deptOptions.length > 0}
                        disabled={!form.collegeId || deptOptions.length === 0}
                        isInvalid={Boolean(errors.departmentId)}
                        value={form.departmentId}
                        onChange={(e) => {
                          const did = e.target.value;
                          const matched = deptOptions.find((d) => String(d.id) === String(did));
                          setForm({
                            ...form,
                            departmentId: did,
                            department: matched?.name || ''
                          });
                          setErrors((prev) => ({ ...prev, departmentId: null }));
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
                      <Form.Control.Feedback type="invalid">{errors.departmentId || 'Please select your department.'}</Form.Control.Feedback>
                    </Col>
                    <Col md={4}>
                      <Form.Label>Program</Form.Label>
                      <Form.Control required isInvalid={Boolean(errors.program)} placeholder="B.Sc. Software Engineering" value={form.program} onChange={(e) => handleFieldChange('program', e.target.value)} onBlur={() => handleFieldBlur('program')} />
                      <Form.Control.Feedback type="invalid">{errors.program}</Form.Control.Feedback>
                    </Col>
                    <Col md={4}>
                      <Form.Label>Class / Year</Form.Label>
                      <Form.Select required isInvalid={Boolean(errors.classYear)} value={form.classYear} onChange={(e) => handleFieldChange('classYear', e.target.value)} onBlur={() => handleFieldBlur('classYear')}>
                        <option value="">Select class/year...</option>
                        <option value="Year 5 (Graduating)">Year 5 (Graduating)</option>
                        <option value="Year 4 (Graduating)">Year 4 (Graduating)</option>
                        <option value="Year 3">Year 3</option>
                        <option value="Year 2">Year 2</option>
                        <option value="Postgraduate">Postgraduate</option>
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">{errors.classYear}</Form.Control.Feedback>
                    </Col>
                    <Col md={4}>
                      <Form.Label>Academic Year</Form.Label>
                      <Form.Select required value={form.studyAcademicYear} onChange={(e) => handleFieldChange('studyAcademicYear', e.target.value)}>
                        <option value="2025/2026">2025/2026</option>
                        <option value="2026/2027">2026/2027</option>
                      </Form.Select>
                    </Col>
                    <Col md={6}>
                      <Form.Label>Create Password</Form.Label>
                      <Form.Control required type="password" minLength={6} isInvalid={Boolean(errors.password)} value={form.password} onChange={(e) => handleFieldChange('password', e.target.value)} onBlur={() => handleFieldBlur('password')} />
                      <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
                      <ProgressBar now={pwdScore} variant={pwdScore >= 75 ? 'success' : pwdScore >= 50 ? 'info' : 'danger'} className="mt-1" style={{ height: 6 }} />
                    </Col>
                    <Col md={6}>
                      <Form.Label>Confirm Password</Form.Label>
                      <Form.Control required type="password" isInvalid={Boolean(errors.confirmPassword)} value={form.confirmPassword} onChange={(e) => handleFieldChange('confirmPassword', e.target.value)} onBlur={() => handleFieldBlur('confirmPassword')} />
                      <Form.Control.Feedback type="invalid">{errors.confirmPassword}</Form.Control.Feedback>
                    </Col>
                    <Col xs={12}>
                      <Form.Check required isInvalid={Boolean(errors.terms)} feedback={errors.terms} feedbackType="invalid" label="I confirm that my Debre Berhan University academic details are accurate." checked={form.terms} onChange={(e) => handleFieldChange('terms', e.target.checked)} />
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
