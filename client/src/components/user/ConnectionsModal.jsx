import { useEffect, useState } from 'react';
import api from '../../services/api.js';
import Modal from '../common/Modal.jsx';
import UserChip from './UserChip.jsx';

export default function ConnectionsModal({ open, userId, kind, onClose }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || !userId || !kind) return undefined;
    let active = true;
    setLoading(true);
    setError('');
    api
      .get(`/users/${userId}/${kind}`)
      .then((res) => active && setUsers(res.data?.data?.users || []))
      .catch((err) => active && setError(err.friendlyMessage || 'Could not load this list.'))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [open, userId, kind]);

  return (
    <Modal open={open} title={kind === 'followers' ? 'Followers' : 'Following'} onClose={onClose}>
      {error && <p className="text-xs text-rose-600">{error}</p>}
      {loading ? (
        <p className="py-4 text-center text-xs text-slate-500">Loading...</p>
      ) : users.length === 0 ? (
        <p className="py-4 text-center text-xs text-slate-500">Nothing here yet.</p>
      ) : (
        <ul className="space-y-3">
          {users.map((person) => (
            <li key={person.id}>
              <UserChip user={person} subtitle={person.bio || ''} />
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
