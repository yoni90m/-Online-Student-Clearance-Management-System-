import React, { useEffect, useState } from 'react';
import { Badge, Button, Col, Modal, Row, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { API_CONFIG, ApiService } from '../../services/api';

export default function OfficerDashboard() {
  const { ensureRole } = useAuth();
  const user = ensureRole('DEPARTMENT_OFFICER');

  const [requests, setRequests] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [officerInfo, setOfficerInfo] = useState(null);
  const [checkTarget, setCheckTarget] = useState(null);
  const [search, setSearch] = useState('');

  const targetDeptId = user.academicDepartmentId || user.departmentId;
  const targetDeptName = user.academicDepartmentName || user.departmentName;

  useEffect(() => {
    Promise.all([
      ApiService.getClearanceRequests(),
      ApiService.getLentMaterials(targetDeptId),
      ApiService.getStudents(),
      ApiService.getDepartments()
    ]).then(([reqs, mats, stuList, deptList]) => {
      setRequests(reqs);
      setMaterials(mats);
      setStudents(stuList);
      setDepartments(deptList);
    });
    if (API_CONFIG.USE_LOCAL_DEMO_DATA) {
      ApiService.getOfficers()
        .then((list) => {
          const found = list.find((o) => o.staffId === user.identifier || o.email === user.email);
          if (found) setOfficerInfo(found);
        })
        .catch(() => {});
    } else {
      ApiService.request('/officers/me').then(setOfficerInfo).catch(() => {});
    }
  }, [user.identifier, user.email, targetDeptId]);

  const currentDept = departments.find((d) => Number(d.id) === Number(targetDeptId));
  const deptCode = currentDept?.code || '';
  const DEPT_TITLES = {
    LIB: 'Borrowed Books & Library Fines',
    FIN: 'Student Tuition, Lab & Fee Obligations',
    REG: 'Student Academic & Registration Audit',
    DRM: 'Dormitory Room Keys & Property Inventory',
    ICT: 'ICT Equipment & University Smart ID Records',
    CAF: 'Cafeteria Meal Cards & Unpaid Bills',
    BKS: 'Book Store Textbooks & Charges'
  };
  const deptSectionTitle = DEPT_TITLES[deptCode] || `${targetDeptName} Obligations`;

  const assigned = requests
    .filter((r) => !user.academicDepartmentId || Number(r.departmentId) === Number(user.academicDepartmentId))
    .map((r) => {
      const step = r.departmentReviews.find((d) => Number(d.departmentId) === Number(targetDeptId));
      return step ? { req: r, step } : null;
    })
    .filter(Boolean);

  const pending = assigned.filter((x) => x.step.status === 'Pending');
  const approved = assigned.filter((x) => x.step.status === 'Approved');
  const rejected = assigned.filter((x) => x.step.status === 'Rejected');
  const myWorkQueue = assigned.filter((x) => x.step.status !== 'Approved');

  const q = search.trim().toLowerCase();
  const filtered = (q ? assigned : myWorkQueue).filter(
    ({ req, step }) =>
      !q ||
      req.studentName.toLowerCase().includes(q) ||
      req.studentId.toLowerCase().includes(q) ||
      (req.faculty || '').toLowerCase().includes(q) ||
      (req.departmentName || '').toLowerCase().includes(q) ||
      step.status.toLowerCase().includes(q)
  );

  return (
    <DashboardLayout role="DEPARTMENT_OFFICER" pageTitle="Department Officer Dashboard" pageSubtitle="Assigned Clearance Queue" searchValue={search} onSearchChange={setSearch}>
      <div className="dashboard-hero-banner d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div className="small text-warning fw-semibold text-uppercase">Department Clearance Desk</div>
          <h3 className="text-white fw-bold mb-1">{targetDeptName}</h3>
          <p className="small text-white-50 mb-0">
            Officer: <strong className="text-white">{officerInfo?.fullName || user.fullName}</strong> ({officerInfo?.staffId || user.identifier})
            {(officerInfo?.collegeName || user.collegeName) ? <> &bull; College: <strong className="text-white">{officerInfo?.collegeName || user.collegeName}</strong></> : null}
          </p>
        </div>
        <Link to="/department/profile" className="btn btn-outline-light btn-sm rounded-pill px-3">
          <i className="fas fa-id-card me-1" />My Profile
        </Link>
      </div>

      {/* Officer Personal & Assignment Information */}
      <div className="surface-card p-3 p-md-4 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h6 className="fw-bold text-navy mb-0">
            <i className="fas fa-user-tie text-primary me-2" />My Officer Information
          </h6>
          <Badge bg={(officerInfo?.status || 'Active') === 'Active' ? 'success' : 'secondary'}>
            {officerInfo?.status || 'Active'}
          </Badge>
        </div>
        <Row className="g-2 small">
          <Col sm={6} lg={3}>
            <div className="p-2 px-3 bg-light rounded-3 border">
              <span className="text-muted d-block">Full Name</span>
              <strong className="text-navy">{officerInfo?.fullName || user.fullName}</strong>
            </div>
          </Col>
          <Col sm={6} lg={3}>
            <div className="p-2 px-3 bg-light rounded-3 border">
              <span className="text-muted d-block">Staff ID &amp; Username</span>
              <strong className="text-navy">{officerInfo?.staffId || user.identifier} &bull; {user.username || (user.email || '').split('@')[0]}</strong>
            </div>
          </Col>
          <Col sm={6} lg={3}>
            <div className="p-2 px-3 bg-light rounded-3 border">
              <span className="text-muted d-block">Email &amp; Phone</span>
              <strong className="text-navy">{officerInfo?.email || user.email}</strong>
              <div className="text-muted">{officerInfo?.phone || user.phone || 'Not set'}</div>
            </div>
          </Col>
          <Col sm={6} lg={3}>
            <div className="p-2 px-3 bg-light rounded-3 border">
              <span className="text-muted d-block">Assigned College &amp; Dept</span>
              <strong className="text-navy">{officerInfo?.academicDepartmentName || officerInfo?.departmentName || targetDeptName}</strong>
              {(officerInfo?.collegeName || user.collegeName) && (
                <div className="text-muted">{officerInfo?.collegeName || user.collegeName}</div>
              )}
            </div>
          </Col>
        </Row>
      </div>

      <Row className="g-3 mb-4">
        <Col xs={6} xl={3}><div className="stat-card"><div><div className="stat-label">Total Assigned</div><div className="stat-value">{assigned.length}</div></div><div className="stat-icon navy"><i className="fas fa-inbox" /></div></div></Col>
        <Col xs={6} xl={3}><div className="stat-card"><div><div className="stat-label">Pending Requests</div><div className="stat-value text-warning">{pending.length}</div></div><div className="stat-icon amber"><i className="fas fa-clock" /></div></div></Col>
        <Col xs={6} xl={3}><div className="stat-card"><div><div className="stat-label">Approved Requests</div><div className="stat-value text-success">{approved.length}</div></div><div className="stat-icon green"><i className="fas fa-check-circle" /></div></div></Col>
        <Col xs={6} xl={3}><div className="stat-card"><div><div className="stat-label">Rejected Requests</div><div className="stat-value text-danger">{rejected.length}</div></div><div className="stat-icon red"><i className="fas fa-times-circle" /></div></div></Col>
      </Row>

      <div className="data-card mb-4">
        <div className="data-card-header">
          <div>
            <h6 className="fw-bold mb-0">My Action Queue ({targetDeptName})</h6>
            <small className="text-muted">Showing pending &amp; unresolved requests for your department ({approved.length} already cleared in History)</small>
          </div>
          <div className="d-flex gap-2">
            {deptCode !== 'REG' && (
              <Link to="/department/materials" className="btn btn-sm btn-outline-primary"><i className="fas fa-boxes-stacked me-1" />{deptSectionTitle}</Link>
            )}
            <Link to="/department/history" className="btn btn-sm btn-outline-secondary"><i className="fas fa-clock-rotate-left me-1" />History ({approved.length})</Link>
            <Link to="/department/requests" className="btn btn-sm btn-outline-navy">All Requests</Link>
          </div>
        </div>
        <Table responsive hover className="mb-0 align-middle">
          <thead className="table-light">
            <tr><th>Student ID</th><th>Student Name</th><th>Department</th><th>Request Date</th><th>{targetDeptName} Status &amp; Remarks</th><th className="text-end">Action</th></tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-4 text-muted">
                  <i className="fas fa-inbox fa-lg d-block mb-2 opacity-50" />
                  No student clearance requests assigned to <strong>{targetDeptName}</strong> yet.
                </td>
              </tr>
            ) : (
              filtered.map(({ req, step }) => (
                <tr key={req.id}>
                  <td className="fw-bold text-primary">{req.studentId}</td>
                  <td><div className="fw-semibold">{req.studentName}</div><small className="text-muted">{req.referenceNo}</small></td>
                  <td className="small"><div>{req.departmentName || req.program || '-'}</div><span className="text-muted">{req.faculty || '-'}</span></td>
                  <td className="small text-nowrap">{req.submittedAt}</td>
                  <td>
                    <StatusBadge status={step.status} />
                    <div className="small text-muted mt-1">{step.comment}</div>
                  </td>
                  <td className="text-end text-nowrap">
                    <Button
                      size="sm"
                      variant="outline-primary"
                      className="me-1"
                      onClick={() => setCheckTarget({ req, step })}
                    >
                      <i className="fas fa-eye me-1" />Check
                    </Button>
                    <Link to={`/department/approve?requestId=${req.id}`} className="btn btn-sm btn-navy">
                      Process
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      </div>

      {/* Department-Specific Obligations / Academic Department Students / Registrar Audit Table */}
      <div className="data-card">
        <div className="data-card-header">
          <h6 className="fw-bold mb-0">
            <i className="fas fa-clipboard-list text-primary me-2" />
            {user.academicDepartmentId ? `${targetDeptName} Students` : deptSectionTitle}
          </h6>
          {!user.academicDepartmentId && deptCode !== 'REG' && (
            <Link to="/department/materials" className="btn btn-sm btn-outline-primary">Manage Records</Link>
          )}
        </div>
        {(deptCode === 'REG' || Boolean(user.academicDepartmentId)) ? (
          <Table responsive hover className="mb-0 align-middle">
            <thead className="table-light">
              <tr><th>Student ID</th><th>Full Name</th><th>College &amp; Department</th><th>Program &amp; Year</th><th>Status</th></tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id}>
                  <td className="fw-bold text-navy">{s.studentId}</td>
                  <td><div className="fw-semibold">{s.fullName || 'Awaiting registration'}</div><small className="text-muted">{s.email || '-'}</small></td>
                  <td className="small"><div>{s.faculty || '-'}</div><span className="text-muted">{s.department || '-'}</span></td>
                  <td className="small">{s.program || '-'} ({s.classYear || s.academicYear || '-'})</td>
                  <td><Badge bg={s.accountStatus === 'Active' ? 'success' : 'danger'}>{s.accountStatus}</Badge></td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <Table responsive hover className="mb-0 align-middle">
            <thead className="table-light">
              <tr><th>Code</th><th>Obligation / Item</th><th>Student</th><th>Date</th><th>Status</th></tr>
            </thead>
            <tbody>
              {materials.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-3 text-muted small">No pending obligations recorded for {targetDeptName}.</td></tr>
              ) : (
                materials.map((m) => (
                  <tr key={m.id}>
                    <td className="fw-bold text-primary">{m.itemCode}</td>
                    <td><div className="fw-semibold">{m.itemName}</div><small className="text-muted">{m.notes}</small></td>
                    <td className="small"><strong>{m.studentName}</strong> ({m.studentId})</td>
                    <td className="small text-nowrap">{m.lentDate}</td>
                    <td><Badge bg={m.status === 'Returned' || m.status === 'Paid' || m.status === 'Cleared' ? 'success' : m.status === 'Fine Due' ? 'warning' : 'danger'}>{m.status}</Badge></td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        )}
      </div>

      {/* Quick Check Student Request Modal */}
      <Modal show={Boolean(checkTarget)} onHide={() => setCheckTarget(null)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title className="fw-bold fs-5">
            <i className="fas fa-clipboard-check text-primary me-2" />Check Student Clearance Request
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="small">
          {checkTarget && (
            <Row className="g-3">
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Student Name</span><strong>{checkTarget.req.studentName}</strong></div></Col>
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Student ID &amp; Ref</span><strong>{checkTarget.req.studentId} &bull; {checkTarget.req.referenceNo}</strong></div></Col>
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">College</span><strong>{checkTarget.req.faculty || '-'}</strong></div></Col>
              <Col md={6}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Department &amp; Program</span><strong>{checkTarget.req.departmentName || '-'} ({checkTarget.req.program || '-'})</strong></div></Col>
              <Col md={4}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Purpose</span><strong>{checkTarget.req.reason}</strong></div></Col>
              <Col md={4}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Submitted At</span><strong>{checkTarget.req.submittedAt}</strong></div></Col>
              <Col md={4}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Department Status</span><StatusBadge status={checkTarget.step.status} /></div></Col>
              <Col xs={12}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Student Note</span><span>{checkTarget.req.notes || 'None'}</span></div></Col>
              <Col xs={12}><div className="p-2 px-3 bg-light rounded-3 border"><span className="text-muted d-block">Current Remarks</span><span>{checkTarget.step.comment || 'Waiting for review'}</span></div></Col>
            </Row>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" size="sm" onClick={() => setCheckTarget(null)}>Close</Button>
          {checkTarget && (
            <Link to={`/department/approve?requestId=${checkTarget.req.id}`} className="btn btn-sm btn-navy">
              Approve / Reject Request
            </Link>
          )}
        </Modal.Footer>
      </Modal>
    </DashboardLayout>
  );
}
