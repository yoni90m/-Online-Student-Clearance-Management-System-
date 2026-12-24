import React, { useState } from 'react';
import { Alert, Button, Col, Container, Form, InputGroup, Modal, Row } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ApiService } from '../../services/api';

export default function LoginPage() {
  const { login, showToast } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [validated, setValidated] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [recoverId, setRecoverId] = useState('');
  const [recoverResult, setRecoverResult] = useState(null);

  const handleRecoverSubmit = async (e) => {
    e.preventDefault();
    if (!recoverId.trim()) return;
    const res = await ApiService.recoverPassword({ emailOrId: recoverId.trim() });
    setRecoverResult(res);
    showToast('Password recovery instructions generated.', 'success');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidated(true);
    if (!e.currentTarget.checkValidity()) return;

    try {
      const user = await login({ emailOrId: identifier, password });
      showToast(`Signed in as ${user.fullName}`, 'success');
      if (user.role === 'ADMIN') navigate('/admin/dashboard');
      else if (user.role === 'DEPARTMENT_OFFICER') navigate('/department/dashboard');
      else navigate('/student/dashboard');
    } catch (err) {
      showToast(err.message || 'Sign in failed.', 'danger');
    }
  };

  return (
    <div className="dbu-auth-body">
      <div className="dbu-wave-left" aria-hidden="true">
        <svg viewBox="0 0 800 900" preserveAspectRatio="none">
          <path d="M0,0 L560,0 C660,210 700,450 490,900 L0,900 Z" fill="#facc15" />
          <path d="M0,0 L540,0 C635,215 670,455 465,900 L0,900 Z" fill="#1d4ed8" />
          <path d="M0,0 L505,0 C595,215 625,465 430,900 L0,900 Z" fill="#072764" />
        </svg>
      </div>

      <main className="dbu-auth-shell">
        <Container>
          <Row className="align-items-center g-4">
            {/* Left Debre Berhan University Branding Panel */}
            <Col lg={6} className="text-white">
              <div className="d-flex align-items-center gap-3 mb-4">
                <div className="bg-white rounded-4 p-2" style={{ width: 70, height: 70 }}>
                  <img src="/assets/images/logo.png" alt="DBU Crest" className="w-100 h-100 object-fit-contain" />
                </div>
                <div>
                  <div className="fs-2 fw-bold lh-1" style={{ fontFamily: 'Georgia, serif' }}>DBU</div>
                  <div className="fw-semibold">Debre Berhan University</div>
                </div>
              </div>
              <h1 className="display-5 fw-bold text-white mb-2">
                University Clearance <span className="d-block" style={{ color: '#facc15' }}>Portal</span>
              </h1>
              <p className="text-white-50 mb-4" style={{ maxWidth: 420 }}>
                Sign in to submit clearance requests, review student clearances, or manage Debre Berhan University records.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/" className="btn btn-sm btn-outline-light rounded-pill px-3">
                  <i className="fas fa-arrow-left me-1" />Home
                </Link>
                <Link to="/register" className="btn btn-sm btn-warning rounded-pill px-3 fw-semibold text-dark">
                  <i className="fas fa-user-plus me-1" />New Student Registration
                </Link>
              </div>
            </Col>

            {/* Right Clean Login Card */}
            <Col lg={6}>
              <div className="dbu-login-card ms-lg-auto" style={{ maxWidth: 470 }}>
                <div className="text-center mb-4">
                  <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-2 text-white" style={{ width: 52, height: 52, background: '#0a2d6e' }}>
                    <i className="fas fa-graduation-cap fs-5" />
                  </div>
                  <h4 className="fw-bold text-navy mb-1">Welcome Back!</h4>
                  <p className="small text-muted mb-0">Sign in to access your DBU clearance account.</p>
                </div>

                <Form noValidate validated={validated} onSubmit={handleSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-semibold text-navy">Username, Email, or Actor ID</Form.Label>
                    <InputGroup className="clean-login-input" hasValidation>
                      <InputGroup.Text><i className="far fa-user text-muted" /></InputGroup.Text>
                      <Form.Control
                        type="text"
                        placeholder="e.g. DBU1501580, username, or name@dbu.edu.et"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        required
                      />
                      <Form.Control.Feedback type="invalid" className="px-3 pb-2">Please enter your Actor ID, username, or email.</Form.Control.Feedback>
                    </InputGroup>
                  </Form.Group>

                  <Form.Group className="mb-2">
                    <Form.Label className="small fw-semibold text-navy">Password</Form.Label>
                    <InputGroup className="clean-login-input" hasValidation>
                      <InputGroup.Text><i className="fas fa-lock text-muted" /></InputGroup.Text>
                      <Form.Control
                        type={showPwd ? 'text' : 'password'}
                        placeholder="Enter your password"
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <Button variant="link" className="text-muted" onClick={() => setShowPwd(!showPwd)} aria-label="Toggle password visibility">
                        <i className={`far ${showPwd ? 'fa-eye-slash' : 'fa-eye'}`} />
                      </Button>
                      <Form.Control.Feedback type="invalid" className="px-3 pb-2">Password must be at least 6 characters.</Form.Control.Feedback>
                    </InputGroup>
                  </Form.Group>

                  <div className="text-end mb-4">
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
                      onClick={() => { setRecoverResult(null); setShowForgot(true); }}
                    >
                      Forgot password?
                    </button>
                  </div>

                  <Button type="submit" className="btn-clean-signin w-100 mb-3">
                    Sign In <i className="fas fa-arrow-right ms-1" />
                  </Button>
                </Form>

                <div className="text-center small text-secondary pt-3 mt-3 border-top">
                  New Student? <Link to="/register" className="fw-bold text-primary">Create Clearance Account</Link>
                </div>
                <div className="text-center text-muted mt-2" style={{ fontSize: '0.75rem' }}>
                  &copy; 2026 Debre Berhan University Clearance System
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </main>

      {/* Forgot Password Modal */}
      <Modal show={showForgot} onHide={() => setShowForgot(false)}>
        <Form onSubmit={handleRecoverSubmit}>
          <Modal.Header closeButton>
            <Modal.Title className="fw-bold fs-5"><i className="fas fa-key text-primary me-2" />Recover Forgotten Password</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <p className="small text-muted">
              Enter your registered DBU Actor ID (e.g. DBU1501580), username, or email address.
            </p>
            <Form.Group className="mb-3">
              <Form.Label>Actor ID, Username, or Email</Form.Label>
              <Form.Control required placeholder="e.g. DBU1501580, username, or name@dbu.edu.et" value={recoverId} onChange={(e) => setRecoverId(e.target.value)} />
            </Form.Group>
            {recoverResult && (
              <Alert variant="success" className="small mb-0">
                Recovery link &amp; temporary reset code <strong>{recoverResult.resetCode}</strong> prepared for <strong>{recoverResult.sentTo}</strong>.
              </Alert>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" size="sm" onClick={() => setShowForgot(false)}>Close</Button>
            <Button type="submit" size="sm" className="btn-navy">Send Recovery Code</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}
