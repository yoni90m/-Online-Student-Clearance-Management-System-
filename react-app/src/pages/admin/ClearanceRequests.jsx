import React, { useEffect, useState } from 'react';
import { Badge, Button, Col, Form, Modal, Row, Table } from 'react-bootstrap';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { ApiService } from '../../services/api';

export default function ClearanceRequests() {
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    ApiService.getClearanceRequests().then(setRequests);
  }, []);

  const filtered = requests.filter((r) => {
    const q = search.trim().toLowerCase();
    const qMatch = !q || r.studentName.toLowerCase().includes(q) || r.studentId.toLowerCase().includes(q) || r.referenceNo.toLowerCase().includes(q);
    const sMatch = statusFilter === 'ALL' || r.overallStatus === statusFilter;
    return qMatch && sMatch;
  });

  return (
    <DashboardLayout role="ADMIN" pageTitle="All Clearance Requests" pageSubtitle="University-wide Clearance Tracking" searchValue={search} onSearchChange={setSearch}>
      <Row className="g-2 mb-3">
        <Col md={7}><Form.Control size="sm" type="search" placeholder="Search reference, student, or ID..." value={search} onChange={(e) => setSearch(e.target.value)} /></Col>
        <Col md={5}>
          <Form.Select size="sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="ALL">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Rejected">Rejected</option>
            <option value="Fully Cleared">Fully Cleared (Registrar Archive)</option>
          </Form.Select>
        </Col>
      </Row>

      <div className="data-card">
        <Table responsive hover className="mb-0 align-middle">
          <thead className="table-light">
            <tr><th>Reference</th><th>Student</th><th>Program</th><th>Reason</th><th>Progress</th><th>Status</th><th className="text-end">Details</th></tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id}>
                <td className="fw-bold text-primary text-nowrap">{r.referenceNo}</td>
                <td style={{ minWidth: 170 }}><div className="fw-semibold">{r.studentName}</div><small className="text-muted text-nowrap">{r.studentId}</small></td>
                <td style={{ minWidth: 160 }}>{r.program}</td>
                <td style={{ minWidth: 140 }}>{r.reason}</td>
                <td className="text-nowrap">{r.departmentReviews.filter((d) => d.status === 'Approved').length}/{r.departmentReviews.length}</td>
                <td className="text-nowrap"><StatusBadge status={r.overallStatus} /></td>
                <td className="text-end text-nowrap">
                  {r.overallStatus === 'Fully Cleared' && <Badge bg="info" className="me-2">Archived</Badge>}
                  <Button size="sm" variant="outline-primary" onClick={() => setSelected(r)}>Inspect</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      <Modal show={!!selected} onHide={() => setSelected(null)} size="lg">
        <Modal.Header closeButton><Modal.Title className="fw-bold fs-5">{selected?.referenceNo} &mdash; {selected?.studentName}</Modal.Title></Modal.Header>
        <Modal.Body>
          <Table size="sm" bordered responsive className="mb-0">
            <thead className="table-light"><tr><th>Department</th><th>Status</th><th>Officer</th><th>Comment</th></tr></thead>
            <tbody>
              {selected?.departmentReviews.map((d) => (
                <tr key={d.departmentId}>
                  <td className="fw-semibold">{d.departmentName}</td>
                  <td><StatusBadge status={d.status} /></td>
                  <td className="small">{d.officerName}</td>
                  <td className="small text-muted">{d.comment}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Modal.Body>
        {selected?.overallStatus === 'Fully Cleared' && (
          <Modal.Footer>
            <small className="text-muted me-auto">Certificate No: <strong>{selected.certificateNo}</strong> (Registrar Backup)</small>
            <Button size="sm" className="btn-navy" onClick={() => window.print()}><i className="fas fa-print me-1" />Print Backup Form</Button>
          </Modal.Footer>
        )}
      </Modal>
    </DashboardLayout>
  );
}
