import { useState } from 'react';
import Modal from '../../components/Modal.jsx';
import { Field } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { act } from '../../hooks/useData.js';

export default function ReportForm({ property, onClose }) {
  const { user } = useAuth();
  const [v, set] = useState({ reason: 'Fraud or scam', details: '' });
  return (
    <Modal title="Report this listing" onClose={onClose}>
      <form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); if (await act(() => api.insert('reports', { ...v, property_id: property.id, reporter_id: user.id }), 'Report sent to the administrator')) onClose(); }}>
        <Field label="Reason"><select className="input" value={v.reason} onChange={(e) => set({ ...v, reason: e.target.value })}>{['Fraud or scam', 'Incorrect information', 'Inappropriate content', 'Already rented', 'Other'].map((r) => <option key={r}>{r}</option>)}</select></Field>
        <Field label="Details"><textarea className="input" rows={3} maxLength={1000} value={v.details} onChange={(e) => set({ ...v, details: e.target.value })} /></Field>
        <button className="btn-primary w-full">Send report</button>
      </form>
    </Modal>
  );
}
