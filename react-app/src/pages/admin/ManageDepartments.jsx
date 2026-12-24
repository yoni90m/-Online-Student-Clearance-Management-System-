import React, { useEffect, useState } from 'react';
import { Badge, Button, Col, Form, Modal, Row, Tab, Tabs } from 'react-bootstrap';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { ApiService } from '../../services/api';
import {
  collectErrors,
  validateCode,
  validateEmail,
  validateLettersOnlyText,
  validatePersonName,
  validateTextName
} from '../../utils/validation';

const EMPTY_UNIT = { id: null, code: '', name: '', headName: '', email: '', location: '', description: '', active: true, required: true };
const EMPTY_COLLEGE = { id: null, name: '', description: '' };
const EMPTY_ACAD_DEPT = { id: null, collegeId: '', name: '' };

export default function ManageDepartments() {
  const { showToast } = useAuth();

  // Clearance Units state
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_UNIT);

  // Academic Colleges & Departments state
  const [colleges, setColleges] = useState([]);
  const [academicDepts, setAcademicDepts] = useState([]);
  const [collegeFilter, setCollegeFilter] = useState('ALL');
  const [showCollegeModal, setShowCollegeModal] = useState(false);
  const [collegeForm, setCollegeForm] = useState(EMPTY_COLLEGE);
  const [showAcadDeptModal, setShowAcadDeptModal] = useState(false);
  const [acadDeptForm, setAcadDeptForm] = useState(EMPTY_ACAD_DEPT);

  const load = async () => {
    const [units, cols, acDepts] = await Promise.all([
      ApiService.getDepartments(),
      ApiService.getColleges(),
      ApiService.getAcademicDepartments()
    ]);
    setDepartments(units);
    setColleges(cols);
    setAcademicDepts(acDepts);
  };

  useEffect(() => { load(); }, []);

  const filteredUnits = departments.filter((d) => {
    const q = search.trim().toLowerCase();
    return !q || d.name.toLowerCase().includes(q) || d.code.toLowerCase().includes(q);
  });

  const filteredColleges = colleges.filter((c) => {
    if (collegeFilter !== 'ALL' && String(c.id) !== String(collegeFilter)) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const collegeMatch = c.name.toLowerCase().includes(q) || (c.description || '').toLowerCase().includes(q);
    const deptMatch = academicDepts.some((d) => Number(d.collegeId) === Number(c.id) && d.name.toLowerCase().includes(q));
    return collegeMatch || deptMatch;
  });

  const handleSaveUnit = async (e) => {
    e.preventDefault();
    const { valid, errors } = collectErrors({
      code: validateCode(form.code, 'Unit Code', 16),
      name: validateLettersOnlyText(form.name, 'Unit Name', 2, 150),
      headName: validatePersonName(form.headName, 'Head Officer Name', true),
      email: validateEmail(form.email),
      location: validateTextName(form.location, 'Location', 2, 200)
    });
    if (!valid) {
      showToast(Object.values(errors).find(Boolean), 'danger');
      return;
    }
    try {
      await ApiService.saveDepartment({ ...form, code: form.code.trim().toUpperCase(), name: form.name.trim(), headName: form.headName.trim(), email: form.email.trim(), location: form.location.trim() });
      showToast('Clearance unit saved.', 'success');
      setShowModal(false);
      await load();
    } catch (err) {
      showToast(err.message || 'Failed to save clearance unit.', 'danger');
    }
  };

  const handleSaveCollege = async (e) => {
    e.preventDefault();
    const nameErr = validateLettersOnlyText(collegeForm.name, 'College Name', 2, 180);
    if (nameErr) {
      showToast(nameErr, 'danger');
      return;
    }
    try {
      await ApiService.saveCollege({ ...collegeForm, name: collegeForm.name.trim() });
      showToast('College saved.', 'success');
      setShowCollegeModal(false);
      await load();
    } catch (err) {
      showToast(err.message || 'Failed to save college.', 'danger');
    }
  };

  const handleSaveAcadDept = async (e) => {
    e.preventDefault();
    const nameErr = validateLettersOnlyText(acadDeptForm.name, 'Department Name', 2, 180);
    if (nameErr) {
      showToast(nameErr, 'danger');
      return;
    }
    try {
      await ApiService.saveAcademicDepartment({ ...acadDeptForm, name: acadDeptForm.name.trim() });
      showToast('Academic department saved.', 'success');
      setShowAcadDeptModal(false);
      await load();
    } catch (err) {
      showToast(err.message || 'Failed to save academic department.', 'danger');
    }
  };

  return (
    <DashboardLayout role="ADMIN" pageTitle="Manage Departments & Colleges" pageSubtitle="Configure Clearance Units, Colleges & Academic Departments" searchValue={search} onSearchChange={setSearch}>
      <Tabs defaultActiveKey="colleges" className="mb-4">
        <Tab eventKey="colleges" title={<><i className="fas fa-university me-2" />Colleges &amp; Academic Departments</>}>
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <div className="d-flex flex-wrap gap-2">
              <Form.Control size="sm" type="search" placeholder="Search colleges or departments..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: 260 }} />
              <Form.Select size="sm" value={collegeFilter} onChange={(e) => setCollegeFilter(e.target.value)} style={{ width: 260 }}>
                <option value="ALL">All Colleges ({colleges.length})</option>
                {colleges.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Form.Select>
            </div>
            <div className="d-flex gap-2">
              <Button size="sm" variant="outline-primary" onClick={() => { setCollegeForm(EMPTY_COLLEGE); setShowCollegeModal(true); }}>
                <i className="fas fa-plus me-1" />Add College
              </Button>
              <Button size="sm" className="btn-navy" onClick={() => { setAcadDeptForm({ id: null, collegeId: colleges[0]?.id || '', name: '' }); setShowAcadDeptModal(true); }}>
                <i className="fas fa-plus me-1" />Add Department
              </Button>
            </div>
          </div>

          <Row className="g-3">
            {filteredColleges.map((c) => {
              const q = search.trim().toLowerCase();
              const childDepts = academicDepts.filter((d) => {
                if (Number(d.collegeId) !== Number(c.id)) return false;
                if (!q || c.name.toLowerCase().includes(q)) return true;
                return d.name.toLowerCase().includes(q);
              });
              return (
                <Col md={6} key={c.id}>
                  <div className="surface-card p-4 h-100 d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                      <div>
                        <h6 className="fw-bold text-navy mb-1">{c.name}</h6>
                        <p className="small text-muted mb-0">{c.description || 'Debre Berhan University academic college.'}</p>
                      </div>
                      <div className="d-flex gap-1 flex-shrink-0">
                        <Button size="sm" variant="outline-primary" title="Edit college" onClick={() => { setCollegeForm(c); setShowCollegeModal(true); }}>
                          <i className="fas fa-pen" />
                        </Button>
                        <Button size="sm" variant="outline-success" title="Add department to this college" onClick={() => { setAcadDeptForm({ id: null, collegeId: c.id, name: '' }); setShowAcadDeptModal(true); }}>
                          <i className="fas fa-plus" />
                        </Button>
                      </div>
                    </div>

                    <div className="mt-3 pt-2 border-top flex-grow-1">
                      <div className="small fw-semibold text-muted mb-2">
                        Departments ({childDepts.length})
                      </div>
                      {childDepts.length === 0 ? (
                        <div className="small text-muted fst-italic">No confirmed departments added yet.</div>
                      ) : (
                        <div className="d-flex flex-column gap-1">
                          {childDepts.map((dept) => (
                            <div key={dept.id} className="d-flex justify-content-between align-items-center bg-light rounded-3 px-3 py-2 border">
                              <span className="small fw-semibold text-navy">{dept.name}</span>
                              <div className="d-flex gap-1">
                                <Button
                                  size="sm"
                                  variant="link"
                                  className="p-0 px-1 text-primary"
                                  title="Edit department"
                                  onClick={() => { setAcadDeptForm({ id: dept.id, collegeId: dept.collegeId, name: dept.name }); setShowAcadDeptModal(true); }}
                                >
                                  <i className="fas fa-pen small" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="link"
                                  className="p-0 px-1 text-danger"
                                  title="Delete department"
                                  onClick={async () => {
                                    await ApiService.deleteAcademicDepartment(dept.id);
                                    showToast(`Deleted ${dept.name}.`, 'warning');
                                    await load();
                                  }}
                                >
                                  <i className="fas fa-trash small" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </Col>
              );
            })}
          </Row>
        </Tab>

        <Tab eventKey="units" title={<><i className="fas fa-building-columns me-2" />Clearance Units ({departments.length})</>}>
          <div className="d-flex justify-content-between align-items-center mb-3 gap-2">
            <Form.Control size="sm" type="search" placeholder="Search clearance units..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ maxWidth: 320 }} />
            <Button size="sm" className="btn-navy" onClick={() => { setForm(EMPTY_UNIT); setShowModal(true); }}><i className="fas fa-plus me-1" />Add Clearance Unit</Button>
          </div>

          <Row className="g-3">
            {filteredUnits.map((d) => (
              <Col md={6} xl={4} key={d.id}>
                <div className="surface-card p-4 h-100 d-flex flex-column">
                  <div className="d-flex justify-content-between mb-2">
                    <Badge bg="primary" className="bg-opacity-10 text-primary">{d.code}</Badge>
                    <Badge bg={d.active ? 'success' : 'secondary'}>{d.active ? 'Active' : 'Inactive'}</Badge>
                  </div>
                  <h5 className="fw-bold mb-1">{d.name}</h5>
                  <p className="small text-muted flex-grow-1">{d.description}</p>
                  <div className="small border-top pt-2 mb-3">
                    <div><strong>Lead:</strong> {d.headName}</div>
                    <div><strong>Location:</strong> {d.location}</div>
                  </div>
                  <div className="d-flex gap-2">
                    <Button size="sm" variant="outline-primary" className="flex-grow-1" onClick={() => { setForm(d); setShowModal(true); }}>Edit</Button>
                    <Button size="sm" variant="outline-danger" onClick={async () => { await ApiService.deleteDepartment(d.id); showToast('Deleted.', 'warning'); load(); }}><i className="fas fa-trash" /></Button>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        </Tab>
      </Tabs>

      {/* Clearance Unit Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Form onSubmit={handleSaveUnit}>
          <Modal.Header closeButton><Modal.Title className="fw-bold fs-5">{form.id ? 'Edit Clearance Unit' : 'Add Clearance Unit'}</Modal.Title></Modal.Header>
          <Modal.Body className="d-flex flex-column gap-2">
            <div><Form.Label>Code</Form.Label><Form.Control required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></div>
            <div><Form.Label>Name</Form.Label><Form.Control required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><Form.Label>Head Officer</Form.Label><Form.Control required value={form.headName} onChange={(e) => setForm({ ...form, headName: e.target.value })} /></div>
            <div><Form.Label>Email</Form.Label><Form.Control required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div><Form.Label>Location</Form.Label><Form.Control required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
            <div><Form.Label>Description</Form.Label><Form.Control as="textarea" rows={2} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <Form.Check type="switch" label="Active" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" className="btn-navy">Save</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* College Modal */}
      <Modal show={showCollegeModal} onHide={() => setShowCollegeModal(false)}>
        <Form onSubmit={handleSaveCollege}>
          <Modal.Header closeButton><Modal.Title className="fw-bold fs-5">{collegeForm.id ? 'Edit College' : 'Add College'}</Modal.Title></Modal.Header>
          <Modal.Body className="d-flex flex-column gap-3">
            <div><Form.Label>College Name</Form.Label><Form.Control required value={collegeForm.name} onChange={(e) => setCollegeForm({ ...collegeForm, name: e.target.value })} placeholder="e.g. College of Computing" /></div>
            <div><Form.Label>Description</Form.Label><Form.Control as="textarea" rows={2} value={collegeForm.description || ''} onChange={(e) => setCollegeForm({ ...collegeForm, description: e.target.value })} /></div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setShowCollegeModal(false)}>Cancel</Button>
            <Button type="submit" className="btn-navy">Save College</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Academic Department Modal */}
      <Modal show={showAcadDeptModal} onHide={() => setShowAcadDeptModal(false)}>
        <Form onSubmit={handleSaveAcadDept}>
          <Modal.Header closeButton><Modal.Title className="fw-bold fs-5">{acadDeptForm.id ? 'Edit Department' : 'Add Department'}</Modal.Title></Modal.Header>
          <Modal.Body className="d-flex flex-column gap-3">
            <div>
              <Form.Label>College</Form.Label>
              <Form.Select required disabled={Boolean(acadDeptForm.id)} value={acadDeptForm.collegeId} onChange={(e) => setAcadDeptForm({ ...acadDeptForm, collegeId: e.target.value })}>
                <option value="">Choose college...</option>
                {colleges.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Form.Select>
            </div>
            <div><Form.Label>Department Name</Form.Label><Form.Control required value={acadDeptForm.name} onChange={(e) => setAcadDeptForm({ ...acadDeptForm, name: e.target.value })} placeholder="e.g. Software Engineering" /></div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setShowAcadDeptModal(false)}>Cancel</Button>
            <Button type="submit" className="btn-navy">Save Department</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </DashboardLayout>
  );
}
