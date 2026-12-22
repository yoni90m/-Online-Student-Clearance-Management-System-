import React, { useEffect, useState } from 'react';
import { Button, Col, Form, ProgressBar, Row, Table } from 'react-bootstrap';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import ClearanceChart from '../../components/ClearanceChart';
import { useAuth } from '../../context/AuthContext';
import { ApiService } from '../../services/api';

export default function ReportsPage() {
  const { showToast } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [requests, setRequests] = useState([]);
  const [facultyFilter, setFacultyFilter] = useState('ALL');

  useEffect(() => {
    Promise.all([ApiService.getDepartments(), ApiService.getClearanceRequests()]).then(([d, r]) => {
      setDepartments(d);
      setRequests(r);
    });
  }, []);

  const filteredReqs = requests.filter((r) => facultyFilter === 'ALL' || r.faculty === facultyFilter);
  const fullyCleared = filteredReqs.filter((r) => r.overallStatus === 'Fully Cleared').length;
  const rate = filteredReqs.length ? Math.round((fullyCleared / filteredReqs.length) * 100) : 0;

  const exportCsv = () => {
    const rows = [['Reference', 'Student ID', 'Name', 'College', 'Program', 'Reason', 'Status']];
    filteredReqs.forEach((r) => rows.push([r.referenceNo, r.studentId, r.studentName, r.faculty, r.program, r.reason, r.overallStatus]));
    const csv = rows.map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dbu-clearance-report.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported clearance report to CSV.', 'success');
  };

  return (
    <DashboardLayout role="ADMIN" pageTitle="Clearance Reports" pageSubtitle="Department Turnaround & Completion Analytics">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 no-print">
        <Form.Select size="sm" value={facultyFilter} onChange={(e) => setFacultyFilter(e.target.value)} style={{ maxWidth: 280 }}>
          <option value="ALL">All Colleges</option>
          <option value="College of Computing">College of Computing</option>
          <option value="College of Engineering">College of Engineering</option>
          <option value="College of Business & Economics">College of Business &amp; Economics</option>
          <option value="College of Health Science">College of Health Science</option>
          <option value="College of Social Science & Humanities">College of Social Science &amp; Humanities</option>
        </Form.Select>
        <div className="d-flex gap-2">
          <Button size="sm" variant="outline-primary" onClick={exportCsv}><i className="fas fa-file-csv me-1" />Export CSV</Button>
          <Button size="sm" className="btn-navy" onClick={() => window.print()}><i className="fas fa-print me-1" />Print Report</Button>
        </div>
      </div>

      <Row className="g-3 mb-4">
        <Col md={8}>
          <Row className="g-3 h-100">
            <Col sm={4}><div className="stat-card"><div><div className="stat-label">Total Requests</div><div className="stat-value">{filteredReqs.length}</div></div></div></Col>
            <Col sm={4}><div className="stat-card"><div><div className="stat-label">Fully Cleared</div><div className="stat-value text-success">{fullyCleared}</div></div></div></Col>
            <Col sm={4}><div className="stat-card"><div><div className="stat-label">Completion Rate</div><div className="stat-value text-primary">{rate}%</div></div></div></Col>
          </Row>
        </Col>
        <Col md={4}>
          <div className="data-card p-3 h-100">
            <ClearanceChart
              cleared={fullyCleared}
              pending={filteredReqs.filter((r) => r.overallStatus === 'Pending').length}
              rejected={filteredReqs.filter((r) => r.overallStatus === 'Rejected').length}
            />
          </div>
        </Col>
      </Row>

      <div className="data-card mb-4">
        <div className="data-card-header"><h6 className="fw-bold mb-0">Departmental Turnaround</h6></div>
        <Table responsive className="mb-0 align-middle">
          <thead className="table-light"><tr><th>Department</th><th>Assigned</th><th>Approved</th><th>Pending</th><th>Rejected</th><th>Rate</th></tr></thead>
          <tbody>
            {departments.map((d) => {
              const revs = filteredReqs.flatMap((r) => r.departmentReviews.filter((x) => Number(x.departmentId) === Number(d.id)));
              const app = revs.filter((x) => x.status === 'Approved').length;
              const pen = revs.filter((x) => x.status === 'Pending').length;
              const rej = revs.filter((x) => x.status === 'Rejected').length;
              const pct = revs.length ? Math.round((app / revs.length) * 100) : 0;
              return (
                <tr key={d.id}>
                  <td className="fw-semibold">{d.name}</td><td>{revs.length}</td>
                  <td className="text-success fw-semibold">{app}</td><td className="text-warning fw-semibold">{pen}</td><td className="text-danger fw-semibold">{rej}</td>
                  <td style={{ minWidth: 140 }}><ProgressBar now={pct} label={`${pct}%`} style={{ height: 14 }} /></td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </div>

      <div className="data-card">
        <div className="data-card-header"><h6 className="fw-bold mb-0">Student Summary</h6></div>
        <Table responsive className="mb-0 align-middle">
          <thead className="table-light"><tr><th>Reference</th><th>ID</th><th>Name</th><th>College</th><th>Status</th></tr></thead>
          <tbody>
            {filteredReqs.map((r) => (
              <tr key={r.id}>
                <td className="fw-semibold text-primary">{r.referenceNo}</td><td>{r.studentId}</td><td>{r.studentName}</td><td>{r.faculty}</td><td><StatusBadge status={r.overallStatus} /></td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </DashboardLayout>
  );
}
