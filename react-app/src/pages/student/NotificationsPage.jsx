import React, { useEffect, useState } from 'react';
import { Badge, Button, Form } from 'react-bootstrap';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { ApiService } from '../../services/api';

export default function NotificationsPage({ role = 'STUDENT' }) {
  const { ensureRole, showToast } = useAuth();
  const user = ensureRole(role);
  const recipientKey = role === 'DEPARTMENT_OFFICER' ? user.identifier : user.studentId;
  const [notifs, setNotifs] = useState([]);
  const [filter, setFilter] = useState('ALL');

  const load = async () => setNotifs(await ApiService.getNotifications(recipientKey));
  useEffect(() => { load(); }, [recipientKey]);

  const filtered = notifs.filter((n) => (filter === 'UNREAD' ? !n.read : filter === 'ALL' ? true : n.type === filter));

  return (
    <DashboardLayout role={role} pageTitle="Notifications" pageSubtitle="Department Remarks & Alerts">
      <div className="d-flex justify-content-between align-items-center mb-3 gap-2">
        <Form.Select size="sm" value={filter} onChange={(e) => setFilter(e.target.value)} style={{ maxWidth: 220 }}>
          <option value="ALL">All Notifications</option>
          <option value="UNREAD">Unread Only</option>
          <option value="Approved">Approvals</option>
          <option value="Rejected">Rejections</option>
        </Form.Select>
        <Button size="sm" variant="outline-primary" onClick={async () => { await ApiService.markAllNotificationsRead(recipientKey); showToast('Marked all read.', 'success'); load(); }}>
          Mark All as Read
        </Button>
      </div>

      <div className="data-card">
        {filtered.map((n) => (
          <div key={n.id} className={`p-3 border-bottom d-flex justify-content-between align-items-start gap-3 ${!n.read ? 'bg-primary bg-opacity-10' : ''}`}>
            <div>
              <div className="d-flex align-items-center gap-2 mb-1">
                <StatusBadge status={n.type} />
                <strong>{n.title}</strong>
                {!n.read && <Badge bg="primary">New</Badge>}
              </div>
              <p className="small text-secondary mb-1">{n.message}</p>
              <small className="text-muted">{n.createdAt}</small>
            </div>
            {!n.read && <Button size="sm" variant="outline-primary" onClick={async () => { await ApiService.markNotificationRead(n.id); load(); }}>Mark Read</Button>}
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
