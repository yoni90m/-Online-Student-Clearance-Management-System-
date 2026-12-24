import React, { useEffect, useState } from 'react';
import { Alert, Button, Col, Form, Modal, ProgressBar, Row, Table } from 'react-bootstrap';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { ApiService } from '../../services/api';

export default function ClearanceStatus() {
  const { ensureRole, showToast } = useAuth();
  const user = ensureRole('STUDENT');

  const [req, setReq] = useState(null);
  const [filter, setFilter] = useState('ALL');
  const [resubmitDept, setResubmitDept] = useState(null);
  const [resubmitNote, setResubmitNote] = useState('');
  const [certRecord, setCertRecord] = useState(null);

  const load = async () => setReq(await ApiService.getStudentClearance(user.studentId));
  useEffect(() => { load(); }, [user.studentId]);

  const handleResubmit = async (e) => {
    e.preventDefault();
    if (!req || !resubmitDept) return;
    await ApiService.resubmitRejectedStep(req.id, resubmitDept.departmentId, resubmitNote);
    setResubmitDept(null);
    setResubmitNote('');
    showToast('Clearance step resubmitted for review.', 'success');
    await load();
  };

  const isFullyClearedRecord = (record) => {
    const list = Array.isArray(record?.departmentReviews) ? record.departmentReviews : [];
    return (
      record?.overallStatus === 'Fully Cleared' &&
      list.length > 0 &&
      list.every((r) => r.status === 'Approved')
    );
  };

  const reviews = req?.departmentReviews || [];
  const approved = reviews.filter((r) => r.status === 'Approved').length;
  const remainingApprovals = Math.max(0, reviews.length - approved);
  const isFullyCleared = isFullyClearedRecord(req);
  const pct = reviews.length ? Math.round((approved / reviews.length) * 100) : 0;
  const filtered = reviews.filter((r) => filter === 'ALL' || r.status === filter);

  const handleOpenCertificate = async () => {
    if (!req) return;
    if (!isFullyCleared) {
      showToast(`Certificate download is locked until all ${reviews.length} departments approve (${remainingApprovals} remaining).`, 'warning');
      return;
    }
    try {
      const verifiedCert = await ApiService.getClearanceCertificate(req.id);
      if (!isFullyClearedRecord(verifiedCert)) {
        showToast('Certificate download is locked until all required departments approve your clearance.', 'warning');
        return;
      }
      setCertRecord(verifiedCert);
    } catch (err) {
      showToast(err.message || 'Certificate download is locked until all department approvals finish.', 'warning');
    }
  };

  return (
    <DashboardLayout role="STUDENT" pageTitle="Clearance Status & Certificate" pageSubtitle="Track Departmental Sign-offs">
      {req && (
        <div className="rounded-4 p-4 mb-4 text-white no-print" style={{ background: 'linear-gradient(135deg, #0f2942, #1e4d78)' }}>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <div className="small text-white-50">Ref: {req.referenceNo} &bull; {req.reason}</div>
              <h4 className="text-white fw-bold mb-1">{req.studentName} ({req.studentId})</h4>
              <div className="small text-white-50">{approved} of {reviews.length} departments approved</div>
            </div>
            <div className="d-flex flex-wrap align-items-center gap-2">
              <StatusBadge status={req.overallStatus} />
              <Button
                size="sm"
                className={isFullyCleared ? 'btn-accent' : 'btn-secondary'}
                disabled={!isFullyCleared}
                onClick={handleOpenCertificate}
                title={isFullyCleared ? 'Download or print your official clearance certificate' : 'Locked until all required departments approve'}
              >
                <i className={`fas ${isFullyCleared ? 'fa-certificate' : 'fa-lock'} me-1`} />
                {isFullyCleared ? 'Download / Print Certificate' : 'Certificate Locked'}
              </Button>
            </div>
          </div>
          <ProgressBar now={pct} variant="info" className="mt-3" style={{ height: 10 }} />
        </div>
      )}

      {req && !isFullyCleared && (
        <Alert variant="info" className="no-print small mb-3">
          <i className="fas fa-lock me-2" />
          Your official clearance certificate can only be downloaded after all required departments approve ({approved} of {reviews.length} approved, {remainingApprovals} remaining).
        </Alert>
      )}

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 no-print">
        <Form.Select size="sm" value={filter} onChange={(e) => setFilter(e.target.value)} style={{ maxWidth: 200 }}>
          <option value="ALL">All Departments</option>
          <option value="Approved">Approved</option>
          <option value="Pending">Pending</option>
          <option value="Rejected">Rejected</option>
        </Form.Select>
      </div>

      <Row className="g-3 mb-4 no-print">
        {filtered.map((r) => {
          const borderCls =
            r.status === 'Approved'
              ? 'border-approved'
              : r.status === 'Rejected'
              ? 'border-rejected'
              : 'border-pending';
          return (
            <Col md={6} xl={4} key={r.departmentId}>
              <div className={`dept-step-card ${borderCls} h-100 d-flex flex-column justify-content-between`}>
                <div>
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <h6 className="fw-bold mb-0">{r.departmentName}</h6>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="small text-muted mb-2">{r.comment}</p>
                </div>
                <div className="border-top pt-2 d-flex justify-content-between align-items-center">
                  <small className="text-muted">Officer: {r.officerName}</small>
                  {r.status === 'Rejected' ? (
                    <Button size="sm" variant="outline-danger" onClick={() => setResubmitDept(r)}>Resubmit</Button>
                  ) : (
                    <small className="text-muted">{r.reviewedAt || 'Pending'}</small>
                  )}
                </div>
              </div>
            </Col>
          );
        })}
      </Row>

      <Modal show={!!resubmitDept} onHide={() => setResubmitDept(null)}>
        <Form onSubmit={handleResubmit}>
          <Modal.Header closeButton><Modal.Title className="fw-bold fs-5">Resubmit: {resubmitDept?.departmentName}</Modal.Title></Modal.Header>
          <Modal.Body>
            <Form.Label>Resolution Details</Form.Label>
            <Form.Control as="textarea" rows={3} required value={resubmitNote} onChange={(e) => setResubmitNote(e.target.value)} />
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setResubmitDept(null)}>Cancel</Button>
            <Button type="submit" className="btn-navy">Send for Re-review</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal show={!!certRecord} onHide={() => setCertRecord(null)} size="xl">
        <Modal.Header closeButton className="no-print"><Modal.Title className="fw-bold fs-5">Official DBU Clearance Certificate</Modal.Title></Modal.Header>
        <Modal.Body>
          {certRecord && (
            <>
              {certRecord.overallStatus !== 'Fully Cleared' && (
                <Alert variant="warning" className="no-print small">
                  Preview Mode: Status is currently <strong>{certRecord.overallStatus}</strong>.
                </Alert>
              )}
              <div className="certificate-sheet">
                <div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-4">
                  <div className="d-flex align-items-center gap-3">
                    <img src="/assets/images/logo.png" alt="DBU" width={64} height={64} />
                    <div>
                      <h4 className="fw-bold mb-0">DEBRE BERHAN UNIVERSITY</h4>
                      <div className="small text-muted">Office of the Registrar &mdash; Official Student Clearance Certificate</div>
                    </div>
                  </div>
                  <div className="certificate-seal">
                    <span>{certRecord.overallStatus === 'Fully Cleared' ? 'DBU OFFICIAL\nCLEARED' : 'DRAFT\nPREVIEW'}</span>
                  </div>
                </div>
                <Row className="g-2 mb-4 small">
                  <Col md={6}><strong>Student Name:</strong> {certRecord.studentName}</Col>
                  <Col md={6}><strong>Student ID:</strong> {certRecord.studentId}</Col>
                  <Col md={6}><strong>Program:</strong> {certRecord.program}</Col>
                  <Col md={6}><strong>Certificate No:</strong> {certRecord.certificateNo || certRecord.referenceNo}</Col>
                </Row>
                <Table size="sm" bordered responsive className="mb-4">
                  <thead className="table-light"><tr><th>Department</th><th>Status</th><th>Officer</th><th>Date</th></tr></thead>
                  <tbody>
                    {certRecord.departmentReviews.map((d) => (
                      <tr key={d.departmentId}><td>{d.departmentName}</td><td>{d.status}</td><td>{d.officerName}</td><td>{d.reviewedAt || 'Pending'}</td></tr>
                    ))}
                  </tbody>
                </Table>
                <div className="d-flex justify-content-between align-items-end pt-3 small">
                  <div className="border-top border-dark pt-1 px-4 fw-semibold">Academic Registrar Signature</div>
                  <div className="text-muted">Verified via DBU Clear Portal</div>
                </div>
              </div>
            </>
          )}
        </Modal.Body>
        <Modal.Footer className="no-print">
          <Button variant="outline-secondary" onClick={() => setCertRecord(null)}>Close</Button>
          {isFullyClearedRecord(certRecord) && (
            <>
              <Button variant="outline-primary" onClick={() => {
                if (!isFullyClearedRecord(certRecord)) return;
                const htmlDoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>DBU Clearance Certificate - ${certRecord.studentId}</title><style>body{font-family:Arial,sans-serif;padding:32px;color:#0f172a}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #cbd5e1;padding:8px;text-align:left;font-size:13px}th{background:#f1f5f9}.box{border:4px double #0f2942;padding:24px}</style></head><body><div class="box"><h2>DEBRE BERHAN UNIVERSITY</h2><p><strong>Official Student Clearance Certificate</strong> &bull; ${certRecord.certificateNo || certRecord.referenceNo}</p><p><strong>Student:</strong> ${certRecord.studentName} (${certRecord.studentId})<br><strong>Program:</strong> ${certRecord.program} | <strong>College:</strong> ${certRecord.faculty}<br><strong>Status:</strong> ${certRecord.overallStatus}</p><table><thead><tr><th>Department</th><th>Status</th><th>Officer</th><th>Date</th></tr></thead><tbody>${certRecord.departmentReviews.map((d) => `<tr><td>${d.departmentName}</td><td>${d.status}</td><td>${d.officerName || '-'}</td><td>${d.reviewedAt || 'Pending'}</td></tr>`).join('')}</tbody></table></div></body></html>`;
                const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `DBU-Clearance-${certRecord.studentId}.html`;
                a.click();
                URL.revokeObjectURL(url);
                showToast('Saved cleared clearance form file.', 'success');
              }}><i className="fas fa-download me-1" />Save Clearance Form</Button>
              <Button className="btn-navy" onClick={() => {
                if (!isFullyClearedRecord(certRecord)) return;
                window.print();
              }}><i className="fas fa-print me-1" />Print / Save PDF</Button>
            </>
          )}
        </Modal.Footer>
      </Modal>
    </DashboardLayout>
  );
}
