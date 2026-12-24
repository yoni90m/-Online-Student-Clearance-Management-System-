import React, { useEffect, useState } from 'react';
import { Badge, Button, Col, Form, Modal, Row, Table } from 'react-bootstrap';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { ApiService } from '../../services/api';
import {
  collectErrors,
  normalizeDbuId,
  validateCode,
  validateDbuId,
  validatePersonName,
  validateTextName
} from '../../utils/validation';

const EMPTY_ITEM = {
  id: null,
  studentId: '',
  studentName: '',
  itemCode: '',
  itemName: '',
  quantity: 1,
  lentDate: new Date().toISOString().slice(0, 10),
  status: 'Unreturned',
  notes: ''
};

export default function LentMaterials() {
  const { ensureRole, showToast } = useAuth();
  const user = ensureRole('DEPARTMENT_OFFICER');

  const [materials, setMaterials] = useState([]);
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_ITEM);

  const load = async () => {
    const [m, s, d] = await Promise.all([
      ApiService.getLentMaterials(user.departmentId),
      ApiService.getStudents(),
      ApiService.getDepartments()
    ]);
    setMaterials(m);
    setStudents(s);
    setDepartments(d);
  };

  useEffect(() => { load(); }, [user.departmentId]);

  const currentDept = departments.find((d) => Number(d.id) === Number(user.departmentId));
  const deptCode = currentDept?.code || '';
  const isBookStore = deptCode === 'BKS';
  const isLibrarian = deptCode === 'LIB';
  // CRC Matrix: Book Store records materials only; Librarian records/updates/uploads/reports/searches; Cafeteria & Departments also delete
  const canUpdate = !isBookStore;
  const canDelete = !isBookStore && !isLibrarian;
  const canUploadAndReport = !isBookStore;

  const filtered = materials.filter((m) => {
    const stMatch = statusFilter === 'ALL' || m.status === statusFilter;
    const q = search.trim().toLowerCase();
    const qMatch =
      !q ||
      m.studentId.toLowerCase().includes(q) ||
      m.studentName.toLowerCase().includes(q) ||
      m.itemName.toLowerCase().includes(q) ||
      m.itemCode.toLowerCase().includes(q);
    return stMatch && qMatch;
  });

  const unsyncedCount = materials.filter((m) => !m.syncedToCentral).length;

  const handleStudentPick = (stuId) => {
    const stu = students.find((s) => s.studentId === stuId);
    setForm((prev) => ({
      ...prev,
      studentId: stuId,
      studentName: stu ? stu.fullName : prev.studentName
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const { valid, errors } = collectErrors({
      studentId: validateDbuId(form.studentId, 'Student ID'),
      studentName: validatePersonName(form.studentName, 'Student Name'),
      itemCode: validateCode(form.itemCode, 'Item Code', 60),
      itemName: validateTextName(form.itemName, 'Item Name', 2, 200),
      quantity: Number(form.quantity) < 1 ? 'Quantity must be at least 1.' : null
    });
    if (!valid) {
      showToast(Object.values(errors).find(Boolean), 'danger');
      return;
    }
    try {
      await ApiService.saveLentMaterial({
        ...form,
        studentId: normalizeDbuId(form.studentId),
        studentName: form.studentName.trim(),
        itemCode: form.itemCode.trim().toUpperCase(),
        itemName: form.itemName.trim(),
        departmentId: user.departmentId,
        departmentName: user.departmentName
      });
      showToast(form.id ? 'Lent material record updated.' : 'Recorded material lent to student.', 'success');
      setShowModal(false);
      await load();
    } catch (err) {
      showToast(err.message || 'Unable to save material record.', 'danger');
    }
  };

  const handleDelete = async (id) => {
    await ApiService.deleteLentMaterial(id);
    showToast('Lent material record deleted.', 'warning');
    await load();
  };

  const handleUploadCentral = async () => {
    const count = await ApiService.uploadLentMaterialsToCentral(user.departmentId);
    showToast(`Uploaded ${count} pending record(s) to the DBU Central Database.`, 'success');
    await load();
  };

  const handleCsvUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const rows = lines
      .slice(lines[0]?.toLowerCase().includes('student') ? 1 : 0)
      .map((line) => {
        const [studentId, studentName, itemCode, itemName, status, notes] = line.split(',').map((c) => c.trim());
        return studentId && itemName
          ? {
              studentId,
              studentName: studentName || studentId,
              itemCode: itemCode || 'CSV-ITEM',
              itemName,
              quantity: 1,
              lentDate: new Date().toISOString().slice(0, 10),
              status: status || 'Unreturned',
              notes: notes || 'Imported from CSV',
              departmentName: user.departmentName
            }
          : null;
      })
      .filter(Boolean);

    if (rows.length) {
      await ApiService.uploadLentMaterialsToCentral(user.departmentId, rows);
      showToast(`Uploaded ${rows.length} CSV record(s) to central database.`, 'success');
      await load();
    } else {
      showToast('No valid rows found in CSV (expected: studentId,studentName,itemCode,itemName,status,notes).', 'warning');
    }
    e.target.value = '';
  };

  const handleGenerateReport = () => {
    const rows = [['Department', 'Student ID', 'Student Name', 'Item Code', 'Item Name', 'Qty', 'Lent Date', 'Status', 'Central DB', 'Notes']];
    filtered.forEach((m) =>
      rows.push([user.departmentName, m.studentId, m.studentName, m.itemCode, m.itemName, m.quantity, m.lentDate, m.status, m.syncedToCentral ? 'Synced' : 'Pending', m.notes || ''])
    );
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lent-materials-report-${user.departmentId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Generated lent materials CSV report.', 'success');
  };

  return (
    <DashboardLayout role="DEPARTMENT_OFFICER" pageTitle="Materials Lent to Students" pageSubtitle="Record, Update, Delete, Upload to Central DB & Generate Report" searchValue={search} onSearchChange={setSearch}>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 no-print">
        <div className="d-flex flex-wrap gap-2">
          <Form.Control size="sm" type="search" placeholder="Search student ID, name, or item..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: 240 }} />
          <Form.Select size="sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ width: 160 }}>
            <option value="ALL">All Statuses</option>
            <option value="Unreturned">Unreturned</option>
            <option value="Fine Due">Fine Due</option>
            <option value="Returned">Returned</option>
          </Form.Select>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <Button size="sm" className="btn-navy" onClick={() => { setForm(EMPTY_ITEM); setShowModal(true); }}>
            <i className="fas fa-plus me-1" />Record Lent Material
          </Button>
          {canUploadAndReport && (
            <>
              <Button size="sm" variant="outline-primary" onClick={handleUploadCentral}>
                <i className="fas fa-cloud-arrow-up me-1" />Upload to Central DB {unsyncedCount > 0 && `(${unsyncedCount})`}
              </Button>
              <label className="btn btn-sm btn-outline-secondary mb-0">
                <i className="fas fa-file-import me-1" />Import CSV
                <input type="file" accept=".csv" hidden onChange={handleCsvUpload} />
              </label>
              <Button size="sm" variant="success" onClick={handleGenerateReport}>
                <i className="fas fa-file-export me-1" />Generate Report
              </Button>
              <Button size="sm" variant="outline-dark" onClick={() => window.print()}>
                <i className="fas fa-print me-1" />Print
              </Button>
            </>
          )}
        </div>
      </div>

      <Row className="g-3 mb-4">
        <Col xs={6} md={3}><div className="stat-card"><div><div className="stat-label">Total Records</div><div className="stat-value">{materials.length}</div></div><div className="stat-icon navy"><i className="fas fa-boxes-stacked" /></div></div></Col>
        <Col xs={6} md={3}><div className="stat-card"><div><div className="stat-label">Unreturned</div><div className="stat-value text-danger">{materials.filter((m) => m.status === 'Unreturned').length}</div></div><div className="stat-icon red"><i className="fas fa-triangle-exclamation" /></div></div></Col>
        <Col xs={6} md={3}><div className="stat-card"><div><div className="stat-label">Fine Due</div><div className="stat-value text-warning">{materials.filter((m) => m.status === 'Fine Due').length}</div></div><div className="stat-icon amber"><i className="fas fa-coins" /></div></div></Col>
        <Col xs={6} md={3}><div className="stat-card"><div><div className="stat-label">Returned</div><div className="stat-value text-success">{materials.filter((m) => m.status === 'Returned').length}</div></div><div className="stat-icon green"><i className="fas fa-check-circle" /></div></div></Col>
      </Row>

      <div className="data-card">
        <div className="data-card-header">
          <h6 className="fw-bold mb-0">{user.departmentName} &mdash; Lent Material Ledger</h6>
          <small className="text-muted">{filtered.length} record(s)</small>
        </div>
        <Table responsive hover className="mb-0 align-middle">
          <thead className="table-light">
            <tr>
              <th>Item Code</th>
              <th>Material / Item Name</th>
              <th>Student</th>
              <th>Lent Date</th>
              <th>Status</th>
              <th>Central DB</th>
              <th className="text-end no-print">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-4 text-muted">No lent material records found for this unit.</td></tr>
            ) : (
              filtered.map((m) => (
                <tr key={m.id}>
                  <td className="fw-bold text-primary text-nowrap">{m.itemCode}</td>
                  <td style={{ minWidth: 200 }}><div className="fw-semibold">{m.itemName} (x{m.quantity})</div><small className="text-muted">{m.notes}</small></td>
                  <td style={{ minWidth: 160 }}><div className="fw-semibold">{m.studentName}</div><small className="text-muted text-nowrap">{m.studentId}</small></td>
                  <td className="small text-nowrap">{m.lentDate}</td>
                  <td className="text-nowrap">
                    <Badge bg={m.status === 'Returned' || m.status === 'Paid' || m.status === 'Cleared' ? 'success' : m.status === 'Fine Due' ? 'warning' : 'danger'}>
                      {m.status}
                    </Badge>
                  </td>
                  <td>
                    <Badge bg={m.syncedToCentral ? 'info' : 'secondary'}>
                      {m.syncedToCentral ? 'Synced' : 'Local Only'}
                    </Badge>
                  </td>
                  <td className="text-end text-nowrap no-print">
                    {canUpdate && (
                      <Button size="sm" variant="outline-primary" className="me-1" onClick={() => { setForm(m); setShowModal(true); }}>
                        <i className="fas fa-pen" />
                      </Button>
                    )}
                    {canDelete && (
                      <Button size="sm" variant="outline-danger" onClick={() => handleDelete(m.id)}>
                        <i className="fas fa-trash" />
                      </Button>
                    )}
                    {!canUpdate && !canDelete && <span className="small text-muted">Recorded</span>}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      </div>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Form onSubmit={handleSave}>
          <Modal.Header closeButton>
            <Modal.Title className="fw-bold fs-5">{form.id ? 'Update Lent Material' : 'Record Material Lent to Student'}</Modal.Title>
          </Modal.Header>
          <Modal.Body className="d-flex flex-column gap-2">
            <div>
              <Form.Label>Student ID</Form.Label>
              <Form.Select required value={form.studentId} onChange={(e) => handleStudentPick(e.target.value)}>
                <option value="">Select student...</option>
                {students.map((s) => (
                  <option key={s.id} value={s.studentId}>{s.studentId} &mdash; {s.fullName || 'Unregistered'}</option>
                ))}
              </Form.Select>
            </div>
            <Row className="g-2">
              <Col md={6}><Form.Label>Item Code</Form.Label><Form.Control required placeholder="LIB-BK-104" value={form.itemCode} onChange={(e) => setForm({ ...form, itemCode: e.target.value })} /></Col>
              <Col md={6}><Form.Label>Quantity</Form.Label><Form.Control type="number" min={1} required value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} /></Col>
            </Row>
            <div><Form.Label>Material / Property Name</Form.Label><Form.Control required placeholder="e.g. Algorithms Textbook / Room Key" value={form.itemName} onChange={(e) => setForm({ ...form, itemName: e.target.value })} /></div>
            <Row className="g-2">
              <Col md={6}><Form.Label>Lent Date</Form.Label><Form.Control type="date" required value={form.lentDate} onChange={(e) => setForm({ ...form, lentDate: e.target.value })} /></Col>
              <Col md={6}>
                <Form.Label>Status</Form.Label>
                <Form.Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="Unreturned">Unreturned</option>
                  <option value="Fine Due">Fine Due</option>
                  <option value="Unpaid">Unpaid</option>
                  <option value="Returned">Returned</option>
                  <option value="Paid">Paid</option>
                  <option value="Cleared">Cleared</option>
                </Form.Select>
              </Col>
            </Row>
            <div><Form.Label>Remarks / Notes</Form.Label><Form.Control as="textarea" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" size="sm" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" size="sm" className="btn-navy">Save Material Record</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </DashboardLayout>
  );
}
