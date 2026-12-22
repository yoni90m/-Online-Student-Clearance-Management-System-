import React, { useEffect, useState } from 'react';
import { Alert, Badge, Button, Col, Form, Row } from 'react-bootstrap';
import { Link, useSearchParams } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { ApiService } from '../../services/api';

const DEPT_VERIFICATION_CHECKS = {
  LIB: {
    title: 'Library Officer Verification',
    items: [
      'Check borrowed and unreturned books',
      'Check outstanding library fines',
      'Verify all library obligations are cleared'
    ]
  },
  FIN: {
    title: 'Finance Officer Verification',
    items: [
      'Check outstanding student payments',
      'Verify tuition, cost-sharing, and university fees',
      'Confirm all financial obligations are settled'
    ]
  },
  REG: {
    title: 'Registrar Officer Verification',
    items: [
      'Check student academic records & credit completion',
      'Verify student registration information',
      'Check academic documents, senior essay/thesis, and transcript records'
    ]
  },
  DRM: {
    title: 'Dormitory & Housing Officer Verification',
    items: [
      'Check dormitory room assignment',
      'Verify room keys, padlock, and university property returns',
      'Check outstanding dormitory payments or room damages'
    ]
  },
  ICT: {
    title: 'ICT Directorate Officer Verification',
    items: [
      'Check university ICT equipment assigned to student',
      'Verify returned computers, lab tokens, and network equipment',
      'Check university smart ID card and ICT obligations'
    ]
  },
  CAF: {
    title: 'Cafeteria & Services Officer Verification',
    items: [
      'Check outstanding cafeteria payments',
      'Verify meal-service and meal card obligations',
      'Check unpaid cafeteria bills'
    ]
  },
  BKS: {
    title: 'Book Store Officer Verification',
    items: [
      'Check outstanding bookstore payments',
      'Verify unpaid book purchases or textbook charges',
      'Check bookstore-related obligations'
    ]
  }
};

const RESOLVED_STATUSES = new Set(['Returned', 'Paid', 'Settled', 'Cleared']);

export default function ApproveClearance() {
  const { ensureRole, showToast } = useAuth();
  const user = ensureRole('DEPARTMENT_OFFICER');
  const [params] = useSearchParams();

  const [requests, setRequests] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedId, setSelectedId] = useState(params.get('requestId') || '');
  const [decision, setDecision] = useState('Approved');
  const [comment, setComment] = useState('');

  const targetDeptId = user.academicDepartmentId || user.departmentId;
  const targetDeptName = user.academicDepartmentName || user.departmentName;

  const load = async () => {
    const [list, mats, stuList, deptList] = await Promise.all([
      ApiService.getClearanceRequests(),
      ApiService.getLentMaterials(targetDeptId),
      ApiService.getStudents(),
      ApiService.getDepartments()
    ]);
    const assigned = list.filter(
      (r) =>
        (!user.academicDepartmentId || Number(r.departmentId) === Number(user.academicDepartmentId)) &&
        r.departmentReviews.some((d) => Number(d.departmentId) === Number(targetDeptId))
    );
    setRequests(assigned);
    setMaterials(mats);
    setStudents(stuList);
    setDepartments(deptList);
    if (!selectedId && assigned.length) {
      const pending = assigned.find((r) => r.departmentReviews.some((d) => Number(d.departmentId) === Number(targetDeptId) && d.status === 'Pending'));
      setSelectedId(String((pending || assigned[0]).id));
    }
  };
  useEffect(() => { load(); }, [targetDeptId]);

  const currentReq = requests.find((r) => String(r.id) === String(selectedId));
  const currentStep = currentReq?.departmentReviews.find((d) => Number(d.departmentId) === Number(targetDeptId));
  const studentRecord = currentReq ? students.find((s) => s.studentId === currentReq.studentId) : null;
  const studentMaterials = currentReq ? materials.filter((m) => m.studentId === currentReq.studentId) : [];
  const pendingMaterials = studentMaterials.filter((m) => !RESOLVED_STATUSES.has(m.status));
  const currentDept = departments.find((d) => Number(d.id) === Number(targetDeptId));
  const deptChecklist = DEPT_VERIFICATION_CHECKS[currentDept?.code] || {
    title: `${targetDeptName} Verification`,
    items: [
      'Verify student academic and departmental records',
      'Check any department-specific obligations or lent items',
      'Approve clearance or reject with a clear reason'
    ]
  };

  const handleMarkObligationCleared = async (item) => {
    const nextStatus = currentDept?.code === 'FIN' || currentDept?.code === 'CAF' || currentDept?.code === 'BKS' ? 'Paid' : 'Returned';
    await ApiService.saveLentMaterial({ ...item, status: nextStatus });
    showToast(`${item.itemName} marked as ${nextStatus}.`, 'success');
    await load();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentReq) return;
    if (decision === 'Rejected' && !comment.trim()) {
      showToast('Please enter a mandatory rejection reason.', 'danger');
      return;
    }
    try {
      await ApiService.reviewDepartmentClearance({
        requestId: currentReq.id,
        departmentId: targetDeptId,
        status: decision,
        comment: comment.trim() || `Cleared by ${targetDeptName}.`,
        officerName: user.fullName
      });
      showToast(`Request marked as ${decision}.`, decision === 'Approved' ? 'success' : 'warning');
      setComment('');
      await load();
    } catch (err) {
      showToast(err.message || 'Unable to update clearance.', 'danger');
    }
  };

  return (
    <DashboardLayout role="DEPARTMENT_OFFICER" pageTitle="Approve / Reject Clearance" pageSubtitle="Review & Submit Department Decision">
      <div className="surface-card p-4">
        <Row className="g-3 align-items-end mb-4">
          <Col md={8}>
            <Form.Label>Select Student Request</Form.Label>
            <Form.Select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
              {requests.map((r) => {
                const st = r.departmentReviews.find((d) => Number(d.departmentId) === Number(targetDeptId));
                return <option key={r.id} value={r.id}>{r.referenceNo} &mdash; {r.studentName} ({st?.status})</option>;
              })}
            </Form.Select>
          </Col>
          <Col md={4} className="text-md-end">
            <div className="small text-muted mb-1">Current Department Status</div>
            {currentStep && <StatusBadge status={currentStep.status} />}
          </Col>
        </Row>

        {currentReq && (
          <>
            <div className="p-3 bg-light border rounded mb-3 small">
              <Row className="g-2">
                <Col md={4}><strong>Student:</strong> {currentReq.studentName}</Col>
                <Col md={4}><strong>ID:</strong> {currentReq.studentId}</Col>
                <Col md={4}><strong>College:</strong> {studentRecord?.faculty || currentReq.faculty || '-'}</Col>
                <Col md={4}><strong>Department:</strong> {studentRecord?.department || currentReq.departmentName || '-'}</Col>
                <Col md={4}><strong>Program &amp; Year:</strong> {studentRecord?.program || currentReq.program} {studentRecord?.classYear ? `(${studentRecord.classYear})` : ''}</Col>
                <Col md={4}><strong>Purpose &amp; Date:</strong> {currentReq.reason} ({currentReq.submittedAt})</Col>
                {studentRecord && (
                  <>
                    <Col md={4}><strong>Academic Year:</strong> {studentRecord.studyAcademicYear || '2025/2026'}</Col>
                    <Col md={4}><strong>Account Status:</strong> <Badge bg={studentRecord.accountStatus === 'Active' ? 'success' : 'danger'}>{studentRecord.accountStatus}</Badge></Col>
                    <Col md={4}><strong>Registered Date:</strong> {studentRecord.createdAt || '-'}</Col>
                  </>
                )}
              </Row>
            </div>
            <Alert variant="light" className="border small"><strong>Student Note:</strong> {currentReq.notes || 'None'}</Alert>

            {/* Department-Specific Verification Checklist */}
            <div className="p-3 border rounded-3 bg-primary bg-opacity-10 mb-3 small">
              <div className="fw-bold text-navy mb-2">
                <i className="fas fa-clipboard-check text-primary me-2" />{deptChecklist.title}
              </div>
              <ul className="mb-0 ps-3 text-secondary">
                {deptChecklist.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            {pendingMaterials.length > 0 && (
              <Alert variant="danger" className="small">
                <strong><i className="fas fa-boxes-stacked me-1" />Unresolved Department Obligations ({pendingMaterials.length}):</strong>
                <ul className="mb-2 mt-2 ps-3">
                  {pendingMaterials.map((m) => (
                    <li key={m.id} className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
                      <span>{m.itemName} ({m.itemCode}) &mdash; <strong>{m.status}</strong> ({m.notes})</span>
                      {currentDept?.code !== 'BKS' && (
                        <Button size="sm" variant="outline-success" className="py-0 px-2" onClick={() => handleMarkObligationCleared(m)}>
                          Mark Resolved
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
                <Link to="/department/materials" className="small fw-bold">Manage in Lent Materials &amp; Obligations &rarr;</Link>
              </Alert>
            )}

            <Form onSubmit={handleSubmit}>
              <Row className="g-3">
                <Col md={4}>
                  <Form.Label>Decision</Form.Label>
                  <Form.Select value={decision} onChange={(e) => setDecision(e.target.value)}>
                    <option value="Approved">Approve Clearance</option>
                    <option value="Rejected">Reject Clearance</option>
                  </Form.Select>
                </Col>
                <Col md={8}>
                  <Form.Label>Officer Comment / Rejection Reason {decision === 'Rejected' && <span className="text-danger">*</span>}</Form.Label>
                  <Form.Control as="textarea" rows={3} required={decision === 'Rejected'} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Enter verification note or mandatory rejection reason..." />
                </Col>
              </Row>
              <div className="d-flex justify-content-end gap-2 mt-4">
                <Link to="/department/requests" className="btn btn-outline-secondary">Back</Link>
                <Button type="submit" className="btn-navy px-4">Submit Decision</Button>
              </div>
            </Form>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
