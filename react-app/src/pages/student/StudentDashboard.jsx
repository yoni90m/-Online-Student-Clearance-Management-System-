import React, { useEffect, useState } from 'react';
import { Col, ProgressBar, Row, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { ApiService } from '../../services/api';

export default function StudentDashboard() {
  const { ensureRole } = useAuth();
  const user = ensureRole('STUDENT');

  const [clearance, setClearance] = useState(null);
  const [notifs, setNotifs] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    Promise.all([
      ApiService.getStudentClearance(user.studentId),
      ApiService.getNotifications(user.studentId)
    ]).then(([c, n]) => {
      setClearance(c);
      setNotifs(n);
    });
  }, [user.studentId]);

  const reviews = clearance?.departmentReviews || [];
  const approved = reviews.filter((r) => r.status === 'Approved').length;
  const pending = reviews.filter((r) => r.status === 'Pending').length;
  const rejected = reviews.filter((r) => r.status === 'Rejected').length;
  const pct = reviews.length ? Math.round((approved / reviews.length) * 100) : 0;

  const q = search.trim().toLowerCase();
  const filteredReviews = reviews.filter(
    (r) => !q || r.departmentName.toLowerCase().includes(q) || r.status.toLowerCase().includes(q) || (r.comment || '').toLowerCase().includes(q)
  );

  return (
    <DashboardLayout role="STUDENT" pageTitle="Student Dashboard" pageSubtitle="Personal Clearance Progress & Alerts" searchValue={search} onSearchChange={setSearch}>
      <div className="dashboard-hero-banner">
        <Row className="align-items-center g-3">
          <Col lg={8}>
            <div className="small text-info fw-semibold text-uppercase">Student Clearance Overview</div>
            <h3 className="text-white fw-bold mb-1">Welcome, {user.fullName}</h3>
            <p className="small text-white-50 mb-3">
              {user.studentId} &bull; {user.department || user.program} &bull; {user.faculty}
              {clearance?.referenceNo ? <> &bull; Ref: <strong className="text-white">{clearance.referenceNo}</strong></> : null}
              {clearance?.completedAt ? <> &bull; Cleared: <strong className="text-warning">{clearance.completedAt}</strong></> : null}
            </p>
            <div className="d-flex justify-content-between small mb-1">
              <span>Completion Progress</span>
              <span>{pct}% ({approved}/{reviews.length || 6})</span>
            </div>
            <ProgressBar now={pct} variant="info" style={{ height: 10 }} />
          </Col>
          <Col lg={4} className="text-lg-end">
            <div className="mb-2"><StatusBadge status={clearance?.overallStatus || 'Pending'} /></div>
            <div className="d-flex flex-wrap justify-content-lg-end gap-2 mt-2">
              <Link to="/student/request" className="btn btn-accent btn-sm">New Request</Link>
              <Link to="/student/status" className="btn btn-outline-light btn-sm">Status &amp; Certificate</Link>
            </div>
          </Col>
        </Row>
      </div>

      <Row className="g-3 mb-4">
        <Col xs={6} xl={3}><div className="stat-card"><div><div className="stat-label">Approved Depts</div><div className="stat-value text-success">{approved}</div></div><div className="stat-icon green"><i className="fas fa-check-circle" /></div></div></Col>
        <Col xs={6} xl={3}><div className="stat-card"><div><div className="stat-label">Pending Depts</div><div className="stat-value text-warning">{pending}</div></div><div className="stat-icon amber"><i className="fas fa-clock" /></div></div></Col>
        <Col xs={6} xl={3}><div className="stat-card"><div><div className="stat-label">Rejected Depts</div><div className="stat-value text-danger">{rejected}</div></div><div className="stat-icon red"><i className="fas fa-times-circle" /></div></div></Col>
        <Col xs={6} xl={3}><div className="stat-card"><div><div className="stat-label">Unread Alerts</div><div className="stat-value">{notifs.filter((n) => !n.read).length}</div></div><div className="stat-icon sky"><i className="fas fa-bell" /></div></div></Col>
      </Row>

      <Row className="g-4">
        <Col lg={8}>
          <div className="data-card">
            <div className="data-card-header">
              <h6 className="fw-bold mb-0">Department Clearance Breakdown</h6>
              <Link to="/student/status" className="btn btn-sm btn-outline-navy">Full Tracker</Link>
            </div>
            <Table responsive hover className="mb-0 align-middle">
              <thead className="table-light"><tr><th>Department</th><th>Status</th><th>Officer</th><th>Comments</th><th>Updated</th></tr></thead>
              <tbody>
                {filteredReviews.map((r) => (
                  <tr key={r.departmentId}>
                    <td className="fw-semibold">{r.departmentName}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td className="small">{r.officerName || '-'}</td>
                    <td className="small text-muted">{r.comment}</td>
                    <td className="small text-muted text-nowrap">{r.reviewedAt || 'Waiting'}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Col>
        <Col lg={4}>
          <div className="data-card h-100">
            <div className="data-card-header">
              <h6 className="fw-bold mb-0">Recent Notifications</h6>
              <Link to="/student/notifications" className="small fw-semibold">View All</Link>
            </div>
            <div className="p-3 d-flex flex-column gap-3 data-card-scroll">
              {notifs.length === 0 ? (
                <div className="text-center py-3 text-muted small">No notifications yet.</div>
              ) : (
                notifs.map((n) => (
                  <div key={n.id} className="border-bottom pb-2">
                    <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
                      <strong className="small">{n.title}</strong>
                      <StatusBadge status={n.type} />
                    </div>
                    <div className="small text-muted">{n.message}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </Col>
      </Row>
    </DashboardLayout>
  );
}
