import React, { useEffect, useState } from 'react';
import { Button, Col, Form, Modal, Row, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { ApiService } from '../../services/api';

export default function StudentRequests() {
  const { ensureRole, showToast } = useAuth();
  const user = ensureRole('DEPARTMENT_OFFICER');

  const [requests, setRequests] = useState([]);
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedIds, setSelectedIds] = useState([]);
  const [studentModal, setStudentModal] = useState(null);

  const load = async () => {
    const [r, s] = await Promise.all([ApiService.getClearanceRequests(), ApiService.getStudents()]);
    setRequests(r);
    setStudents(s);
    setSelectedIds([]);
  };
  useEffect(() => { load(); }, []);

  const targetDeptId = user.academicDepartmentId || user.departmentId;
  const targetDeptName = user.academicDepartmentName || user.departmentName;

  const items = requests
    .filter((r) => !user.academicDepartmentId || Number(r.departmentId) === Number(user.academicDepartmentId))
    .map((r) => {
      const step = r.departmentReviews.find((d) => Number(d.departmentId) === Number(targetDeptId));
      return step ? { req: r, step } : null;
    })
    .filter(Boolean)
    .filter(({ req, step }) => {
      const stMatch = statusFilter === 'ALL' || step.status === statusFilter;
      const q = search.trim().toLowerCase();
      const qMatch = !q || req.studentName.toLowerCase().includes(q) || req.studentId.toLowerCase().includes(q) || req.program.toLowerCase().includes(q);
      return stMatch && qMatch;
    });

  const handleBatchApprove = async () => {
    for (const id of selectedIds) {
      await ApiService.reviewDepartmentClearance({
        requestId: id,
        departmentId: targetDeptId,
        status: 'Approved',
        comment: `Batch-approved by ${targetDeptName}.`,
        officerName: user.fullName
      });
    }
    showToast(`Approved ${selectedIds.length} request(s).`, 'success');
    await load();
  };

  return (
    <DashboardLayout role="DEPARTMENT_OFFICER" pageTitle="Student Clearance Requests" pageSubtitle="Search & Batch Approve" searchValue={search} onSearchChange={setSearch}>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h5 className="fw-bold mb-0">{targetDeptName} &mdash; {items.length} Request(s)</h5>
        <div className="d-flex flex-wrap gap-2 align-items-center">
          {selectedIds.length > 0 && (
            <Button size="sm" variant="success" onClick={handleBatchApprove}>
              <i className="fas fa-check-double me-1" />Approve Selected ({selectedIds.length})
            </Button>
          )}
          <Form.Control size="sm" type="search" placeholder="Search student..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: 220 }} />
          <Form.Select size="sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ width: 150 }}>
            <option value="ALL">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </Form.Select>
        </div>
      </div>

      <div className="data-card">
        <Table responsive hover className="mb-0 align-middle">
          <thead className="table-light">
            <tr><th style={{ width: 36 }} /><th>Reference</th><th>Student</th><th>Program</th><th>Purpose</th><th>Status</th><th className="text-end">Actions</th></tr>
          </thead>
          <tbody>
            {items.map(({ req, step }) => (
              <tr key={req.id}>
                <td>
                  {step.status === 'Pending' && (
                    <Form.Check
                      checked={selectedIds.includes(req.id)}
                      onChange={(e) => setSelectedIds((prev) => (e.target.checked ? [...prev, req.id] : prev.filter((x) => x !== req.id)))}
                    />
                  )}
                </td>
                <td className="fw-bold text-primary text-nowrap">{req.referenceNo}</td>
                <td style={{ minWidth: 170 }}><div className="fw-semibold">{req.studentName}</div><small className="text-muted text-nowrap">{req.studentId}</small></td>
                <td style={{ minWidth: 160 }}>{req.program}</td>
                <td style={{ minWidth: 140 }}>{req.reason}</td>
                <td className="text-nowrap"><StatusBadge status={step.status} /></td>
                <td className="text-end text-nowrap">
                  <Button size="sm" variant="outline-navy" className="me-1" onClick={() => setStudentModal({ req, stu: students.find((s) => s.studentId === req.studentId) })}>Info</Button>
                  <Link to={`/department/approve?requestId=${req.id}`} className="btn btn-sm btn-navy">Process</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      <Modal show={!!studentModal} onHide={() => setStudentModal(null)} size="lg">
        <Modal.Header closeButton><Modal.Title className="fw-bold fs-5">Student Information</Modal.Title></Modal.Header>
        <Modal.Body className="small">
          {studentModal && (
            <Row className="g-2">
              <Col md={6}><strong>Name:</strong> {studentModal.stu?.fullName || studentModal.req.studentName}</Col>
              <Col md={6}><strong>ID:</strong> {studentModal.stu?.studentId || studentModal.req.studentId}</Col>
              <Col md={6}><strong>College:</strong> {studentModal.stu?.faculty || studentModal.req.faculty}</Col>
              <Col md={6}><strong>Program:</strong> {studentModal.stu?.program || studentModal.req.program}</Col>
              <Col md={6}><strong>Email:</strong> {studentModal.stu?.email || '-'}</Col>
              <Col md={6}><strong>Phone:</strong> {studentModal.stu?.phone || '-'}</Col>
              <Col xs={12}><strong>Notes:</strong> {studentModal.req.notes}</Col>
            </Row>
          )}
        </Modal.Body>
      </Modal>
    </DashboardLayout>
  );
}
