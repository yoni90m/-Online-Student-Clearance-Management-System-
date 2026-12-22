import React, { useEffect, useState } from 'react';
import {
  Carousel, Col, Container, Nav, Navbar, Row
} from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { ApiService } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import RightModuleDrawer from '../components/RightModuleDrawer';

const HERO_SLIDES = [
  {
    image: '/assets/images/university.jpg',
    title: 'Online Student Clearance Management System',
    ctaText: 'Start Clearance',
    ctaTo: '/login'
  },
  {
    image: '/assets/images/hero-university-2.jpg',
    title: 'Fast & Transparent Departmental Verification',
    ctaText: 'Student Registration',
    ctaTo: '/register'
  },
  {
    image: '/assets/images/hero-university-3.jpg',
    title: 'Track Approvals & Print Your Certificate',
    ctaText: 'Sign In to Track',
    ctaTo: '/login'
  }
];

export default function HomePage() {
  const [activeNav, setActiveNav] = useState('home');
  const [showDrawer, setShowDrawer] = useState(false);
  const [stats, setStats] = useState({ students: 0, depts: 0, requests: 0, cleared: 0 });

  useEffect(() => {
    ApiService.getPublicStats()
      .then((s) =>
        setStats({
          students: s.students || 0,
          depts: s.departments || 0,
          requests: s.requests || 0,
          cleared: s.cleared || 0
        })
      )
      .catch(() => {});
  }, []);

  return (
    <div id="home" className="d-flex flex-column min-vh-100">
      {/* Top Navbar Matching Screenshot */}
      <Navbar expand="lg" sticky="top" className="site-navbar" variant="dark">
        <Container>
          <Navbar.Brand as={Link} to="/" className="d-flex align-items-center gap-2 text-white fw-bold">
            <img
              src="/assets/images/logo.png"
              alt="Debre Berhan University Crest"
              width={38}
              height={38}
              className="rounded-2 bg-white p-1"
              style={{ objectFit: 'contain' }}
            />
            <div className="lh-sm">
              <div className="fw-bold fs-6 text-white">Debre Berhan University</div>
              <div className="fw-normal" style={{ fontSize: '0.72rem', color: '#facc15' }}>University Clearance System</div>
            </div>
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="mainNav" />
          <Navbar.Collapse id="mainNav">
            <Nav className="mx-auto gap-1 align-items-lg-center">
              {[
                { key: 'home', label: 'Home', href: '#home' },
                { key: 'about', label: 'About', href: '#about' },
                { key: 'how', label: 'How It Works', href: '#how-it-works' },
                { key: 'contact', label: 'Contact', href: '#contact' }
              ].map((item) => (
                <Nav.Link
                  key={item.key}
                  href={item.href}
                  onClick={() => setActiveNav(item.key)}
                  className={`nav-pill-link ${activeNav === item.key ? 'active' : ''}`}
                >
                  {item.label}
                </Nav.Link>
              ))}
            </Nav>
            <div className="d-flex align-items-center gap-2 mt-2 mt-lg-0">
              <Link to="/login" className="btn btn-outline-light btn-sm px-3 py-2">
                <i className="fas fa-user me-1" />Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm px-3 py-2">
                <i className="fas fa-user-plus me-1" />Register
              </Link>
              <button
                type="button"
                className="dbu-hamburger-btn dbu-hamburger-btn-dark ms-1"
                onClick={() => setShowDrawer(true)}
                aria-label="Open system modules menu"
                aria-expanded={showDrawer}
              >
                <i className="fas fa-bars" />
              </button>
            </div>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <RightModuleDrawer open={showDrawer} onClose={() => setShowDrawer(false)} />

      {/* Auto-Switching React Hero Image Carousel */}
      <section className="hero-carousel-wrap">
        <Carousel fade interval={3800} pause="hover" controls indicators>
          {HERO_SLIDES.map((slide, idx) => (
            <Carousel.Item key={idx}>
              <div className="hero-slide-box">
                <img src={slide.image} alt={slide.title} className="hero-slide-bg" />
                <div className="hero-slide-overlay">
                  <Container className="px-5 px-lg-4">
                    <div style={{ maxWidth: 620 }} className="text-white">
                      <h1 className="text-white fw-bold display-5 mb-4">{slide.title}</h1>
                      <div className="d-flex flex-wrap gap-2">
                        {slide.ctaTo ? (
                          <Link to={slide.ctaTo} className="btn btn-primary rounded-pill px-4 py-2 fw-semibold">
                            {slide.ctaText} <i className="fas fa-arrow-right ms-1" />
                          </Link>
                        ) : (
                          <a href={slide.ctaHref} className="btn btn-primary rounded-pill px-4 py-2 fw-semibold">
                            {slide.ctaText} <i className="fas fa-arrow-right ms-1" />
                          </a>
                        )}
                        <a href="#about" className="btn btn-outline-light rounded-pill px-4 py-2 fw-semibold">
                          Explore Portals
                        </a>
                      </div>
                    </div>
                  </Container>
                </div>
              </div>
            </Carousel.Item>
          ))}
        </Carousel>
      </section>

      {/* About / 3 Role Portals */}
      <section id="about" className="py-5">
        <Container>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
            <div>
              <h4 className="fw-bold mb-1">Debre Berhan University Clearance Portals</h4>
              <small className="text-muted">Live records: {stats.students} Students &bull; {stats.depts} Units &bull; {stats.cleared} Fully Cleared</small>
            </div>
            <div className="d-flex flex-wrap gap-2">
              <StatusBadge status="Pending" />
              <StatusBadge status="Approved" />
              <StatusBadge status="Rejected" />
              <StatusBadge status="Fully Cleared" />
            </div>
          </div>

          <Row className="g-3">
            <Col md={4}>
              <div className="portal-card portal-card-student">
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div className="portal-card-icon"><i className="fas fa-graduation-cap" /></div>
                  <div>
                    <h6 className="fw-bold mb-0">Student Portal</h6>
                    <small className="text-muted">Request &amp; track clearance</small>
                  </div>
                </div>
                <Link to="/student/dashboard" className="btn btn-primary rounded-pill btn-sm px-3 align-self-start">
                  Open Portal <i className="fas fa-arrow-right ms-1" />
                </Link>
              </div>
            </Col>
            <Col md={4}>
              <div className="portal-card portal-card-officer">
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div className="portal-card-icon"><i className="fas fa-stamp" /></div>
                  <div>
                    <h6 className="fw-bold mb-0">Department Officer</h6>
                    <small className="text-muted">Review &amp; lent materials</small>
                  </div>
                </div>
                <Link to="/department/dashboard" className="btn btn-dark rounded-pill btn-sm px-3 align-self-start" style={{ background: '#432896', borderColor: '#432896' }}>
                  Open Desk <i className="fas fa-arrow-right ms-1" />
                </Link>
              </div>
            </Col>
            <Col md={4}>
              <div className="portal-card portal-card-admin">
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div className="portal-card-icon"><i className="fas fa-user-shield" /></div>
                  <div>
                    <h6 className="fw-bold mb-0">Administrator</h6>
                    <small className="text-muted">Manage users &amp; reports</small>
                  </div>
                </div>
                <Link to="/admin/dashboard" className="btn btn-success rounded-pill btn-sm px-3 align-self-start">
                  Open Console <i className="fas fa-arrow-right ms-1" />
                </Link>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-5 flex-grow-1">
        <Container>
          <h4 className="fw-bold text-center mb-4">How It Works</h4>
          <Row className="g-3 text-center">
            {[
              { step: 1, icon: 'fa-file-signature', title: '1. Submit Request' },
              { step: 2, icon: 'fa-building-columns', title: '2. Department Review' },
              { step: 3, icon: 'fa-comments', title: '3. Resolve Remarks' },
              { step: 4, icon: 'fa-certificate', title: '4. Print Certificate' }
            ].map((s) => (
              <Col xs={6} lg={3} key={s.step}>
                <div className="surface-card university-step-card p-4 h-100">
                  <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3" style={{ width: 48, height: 48, background: '#e0f2fe', color: '#0b347b' }}>
                    <i className={`fas ${s.icon} fs-5`} />
                  </div>
                  <div className="fw-bold small text-navy">{s.title}</div>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Contact / Official DBU Cerulean Blue + Gold Footer */}
      <footer id="contact" className="site-footer">
        <Container>
          <Row className="g-4 pb-4 border-bottom border-white border-opacity-25">
            <Col md={6} lg={3}>
              <img src="/assets/images/logo.png" alt="DBU Crest" width={60} height={60} className="rounded-3 bg-white p-1 mb-3" />
              <h6>Contact Us</h6>
              <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
                <li><i className="fas fa-home me-2" />Debre Berhan University</li>
                <li><i className="fas fa-phone me-2" />+251116170797</li>
                <li><i className="fas fa-envelope me-2" />dbu@dbu.edu.et</li>
              </ul>
            </Col>

            <Col md={6} lg={3}>
              <h6>Registrar Contact</h6>
              <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
                <li><i className="fas fa-building-columns me-2" />Registrar Directorate</li>
                <li><i className="fas fa-phone me-2" />+251118900357</li>
                <li><i className="fas fa-envelope me-2" />registrar@dbu.edu.et</li>
              </ul>
            </Col>

            <Col md={6} lg={3}>
              <h6>Clearance Systems</h6>
              <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
                <li><Link to="/student/dashboard">&rsaquo; Student Portal</Link></li>
                <li><Link to="/department/dashboard">&rsaquo; Officer Desk</Link></li>
                <li><Link to="/department/materials">&rsaquo; Lent Materials</Link></li>
                <li><Link to="/admin/dashboard">&rsaquo; Admin Console</Link></li>
              </ul>
            </Col>

            <Col md={6} lg={3}>
              <h6>Clearance Records</h6>
              <ul className="list-unstyled small d-flex flex-column gap-2 mb-3">
                <li><Link to="/login">&rsaquo; Portal Sign In</Link></li>
                <li><Link to="/register">&rsaquo; Student Registration</Link></li>
              </ul>
              <div className="small text-white-50 mb-1">Registered Students</div>
              <div className="d-flex gap-1">
                {String(stats.students).padStart(4, '0').split('').map((digit, i) => (
                  <span key={i} className="dbu-visit-digit">{digit}</span>
                ))}
              </div>
            </Col>
          </Row>

          <div className="pt-3 d-flex justify-content-between align-items-center small">
            <span className="mx-auto">&copy; 2026 Debre Berhan University. All rights reserved</span>
            <button type="button" className="dbu-scroll-top-btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Scroll to top">
              <i className="fas fa-arrow-up" />
            </button>
          </div>
        </Container>
      </footer>
    </div>
  );
}
