import React, { useEffect, useState } from 'react';
import { Col, ProgressBar, Row, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import ClearanceChart from '../../components/ClearanceChart';
import { ApiService } from '../../services/api';

export default function AdminDashboard() {
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [requests, setRequests] = useState([]);
  const [activities, setActivities] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    (async () => {
      const [s, d, r, a] = await Promise.all([
        ApiService.getStudents(),
        ApiService.getDepartments(),
        ApiService.getClearanceRequests(),
        ApiService.getActivities()
      ]);
      setStudents(s);
      setDepartments(d);
      setRequests(r);
      setActivities(a);
    })();
  }, []);

  const pending = requests.filter((r) => r.overallStatus === 'Pending').length;
  const cleared = requests.filter((r) => r.overallStatus === 'Fully Cleared').length;
  const rejected = requests.filter((r) => r.overallStatus === 'Rejected' || r.departmentReviews.some((d) => d.status === 'Rejected')).length;

  const q = search.trim().toLowerCase();
  const filteredActivities = activities.filter(
    (a) => !q || a.actor.toLowerCase().includes(q) || a.action.toLowerCase().includes(q) || a.status.toLowerCase().includes(q)
  );

  return (
    <DashboardLayout role="ADMIN" pageTitle="Administrator Dashboard" pageSubtitle="University-wide Clearance Overview" searchValue={search} onSearchChange={setSearch}>
      <div className="dashboard-hero-banner d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div className="small text-warning fw-semibold text-uppercase mb-1">University Administration Console</div>
          <h3 className="fw-bold text-white mb-1">University Clearance Overview</h3>
          <p className="text-white-50 small mb-0">Monitor DBU student registrations, departmental approvals, and clearance exceptions.</p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/admin/students" className="btn btn-outline-light btn-sm rounded-pill px-3"><i className="fas fa-user-plus me-1" />Manage Students</Link>
          <Link to="/admin/reports" className="btn btn-warning text-dark fw-semibold btn-sm rounded-pill px-3"><i className="fas fa-chart-bar me-1" />View Reports</Link>
        </div>
      </div>

      <Row className="g-3 mb-4">
        {[
          { label: 'Registered Students', val: students.length, icon: 'fa-user-graduate', cls: 'navy' },
          { label: 'Total Departments', val: departments.length, icon: 'fa-building-columns', cls: 'sky' },
          { label: 'Pending Requests', val: pending, icon: 'fa-clock', cls: 'amber' },
          { label: 'Fully Cleared', val: cleared, icon: 'fa-check-circle', cls: 'green' },
          { label: 'Rejected Items', val: rejected, icon: 'fa-times-circle', cls: 'red' }
        ].map((c) => (
          <Col sm={6} xl key={c.label}>
            <div className="stat-card">
              <div>
                <div className="stat-label">{c.label}</div>
                <div className="stat-value">{c.val}</div>
              </div>
              <div className={`stat-icon ${c.cls}`}><i className={`fas ${c.icon}`} /></div>
            </div>
          </Col>
        ))}
      </Row>

      <Row className="g-4">
        <Col lg={8}>
          <div className="data-card h-100">
            <div className="data-card-header">
              <h6 className="fw-bold mb-0">Recent Clearance Activities ({filteredActivities.length})</h6>
            </div>
            <div className="data-card-scroll">
              <Table responsive hover className="mb-0 align-middle">
                <thead className="table-light">
                  <tr><th>Actor</th><th>Activity</th><th>Status</th><th>Timestamp</th></tr>
                </thead>
                <tbody>
                  {filteredActivities.length === 0 ? (
                    <tr><td colSpan={4} className="text-center py-4 text-muted">No clearance activities recorded yet.</td></tr>
                  ) : (
                    filteredActivities.map((a) => (
                      <tr key={a.id}>
                        <td className="fw-semibold">{a.actor}</td>
                        <td>{a.action}</td>
                        <td><StatusBadge status={a.status} /></td>
                        <td className="small text-muted text-nowrap">{a.time}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </div>
          </div>
        </Col>
        <Col lg={4}>
          <div className="data-card mb-4">
            <div className="data-card-header">
              <h6 className="fw-bold mb-0">Clearance Distribution</h6>
            </div>
            <div className="p-3">
              <ClearanceChart cleared={cleared} pending={pending} rejected={rejected} />
            </div>
          </div>

          <div className="data-card">
            <div className="data-card-header">
              <h6 className="fw-bold mb-0">Department Approval Rate</h6>
              <Link to="/admin/departments" className="small fw-semibold">Manage</Link>
            </div>
            <div className="p-3">
              {departments.map((dept) => {
                const revs = requests.flatMap((r) => r.departmentReviews.filter((x) => Number(x.departmentId) === Number(dept.id)));
                const app = revs.filter((x) => x.status === 'Approved').length;
                const pct = revs.length ? Math.round((app / revs.length) * 100) : 0;
                return (
                  <div key={dept.id} className="mb-3">
                    <div className="d-flex justify-content-between small mb-1">
                      <span className="fw-semibold">{dept.name}</span>
                      <span className="text-muted">{app}/{revs.length} ({pct}%)</span>
                    </div>
                    <ProgressBar now={pct} style={{ height: 8 }} />
                  </div>
                );
              })}
            </div>
          </div>
        </Col>
      </Row>
    </DashboardLayout>
  );
}
