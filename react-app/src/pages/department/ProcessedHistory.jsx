import React, { useEffect, useState } from 'react';
import { Form, Table } from 'react-bootstrap';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { ApiService } from '../../services/api';

export default function ProcessedHistory() {
  const { ensureRole } = useAuth();
  const user = ensureRole('DEPARTMENT_OFFICER');
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    ApiService.getClearanceRequests().then(setRequests);
  }, []);

  const targetDeptId = user.academicDepartmentId || user.departmentId;

  const processed = requests
    .filter((r) => !user.academicDepartmentId || Number(r.departmentId) === Number(user.academicDepartmentId))
    .map((r) => {
      const step = r.departmentReviews.find((d) => Number(d.departmentId) === Number(targetDeptId));
      return step && step.status !== 'Pending' ? { req: r, step } : null;
    })
    .filter(Boolean)
    .filter(({ req, step }) => {
      const sMatch = filter === 'ALL' || step.status === filter;
      const q = search.trim().toLowerCase();
      const qMatch = !q || req.studentName.toLowerCase().includes(q) || req.studentId.toLowerCase().includes(q);
      return sMatch && qMatch;
    });

  return (
    <DashboardLayout role="DEPARTMENT_OFFICER" pageTitle="Processed History" pageSubtitle="Previously Approved & Rejected Clearances" searchValue={search} onSearchChange={setSearch}>
      <div className="d-flex justify-content-between align-items-center mb-3 gap-2">
        <Form.Control size="sm" type="search" placeholder="Search logs..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ maxWidth: 260 }} />
        <Form.Select size="sm" value={filter} onChange={(e) => setFilter(e.target.value)} style={{ maxWidth: 160 }}>
          <option value="ALL">All Decisions</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </Form.Select>
      </div>

      <div className="data-card">
        <Table responsive hover className="mb-0 align-middle">
          <thead className="table-light"><tr><th>Reference</th><th>Student</th><th>Purpose</th><th>Decision</th><th>Comment</th><th>Processed At</th></tr></thead>
          <tbody>
            {processed.map(({ req, step }) => (
              <tr key={req.id}>
                <td className="fw-bold text-primary text-nowrap">{req.referenceNo}</td>
                <td style={{ minWidth: 170 }}><div className="fw-semibold">{req.studentName}</div><small className="text-muted text-nowrap">{req.studentId}</small></td>
                <td style={{ minWidth: 140 }}>{req.reason}</td>
                <td className="text-nowrap"><StatusBadge status={step.status} /></td>
                <td className="small text-muted" style={{ minWidth: 180 }}>{step.comment}</td>
                <td className="small text-nowrap">{step.reviewedAt}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </DashboardLayout>
  );
}
