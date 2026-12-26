import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Globe, Lock, ShieldCheck, Users, UserCog, X } from 'lucide-react';
import api from '../../services/api.js';
import { clearCached } from '../../services/queryCache.js';
import CreatePostBox from '../../components/posts/CreatePostBox.jsx';
import PostCard from '../../components/posts/PostCard.jsx';
import LoadingButton from '../../components/common/LoadingButton.jsx';
import Modal from '../../components/common/Modal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import UserChip from '../../components/user/UserChip.jsx';
import useDocumentTitle from '../../hooks/useDocumentTitle.js';

const ROLE_LABEL = { admin: 'Owner', moderator: 'Moderator', member: 'Member' };

export default function GroupDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [details, setDetails] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showMembers, setShowMembers] = useState(false);
  const [ownerExit, setOwnerExit] = useState(null);
  const [successor, setSuccessor] = useState('');
  const [confirmLeave, setConfirmLeave] = useState(false);
  const lock = useRef(false);

  useDocumentTitle(details?.group?.name || 'Group');

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/groups/${id}`);
      const data = res.data?.data;
      setDetails(data);
      if (data?.canViewPosts) {
        const postRes = await api.get(`/groups/${id}/posts`);
        setPosts(postRes.data?.data?.posts || []);
      } else {
        setPosts([]);
      }
    } catch (err) {
      setError(err.friendlyMessage || 'Could not load this group.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { setLoading(true); load(); }, [load]);

  const join = async () => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await api.post(`/groups/${id}/join`);
      clearCached('groups:');
      await load();
    } catch (err) {
      setError(err.friendlyMessage || 'Could not join this group.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };

  const leave = async (payload = {}) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      const res = await api.post(`/groups/${id}/leave`, payload);
      clearCached('groups:');
      if (res.data?.data?.groupDeleted) { navigate('/lc/groups'); return; }
      setOwnerExit(null);
      await load();
    } catch (err) {
      if (err.code === 'OWNER_ACTION_REQUIRED') {
        setOwnerExit(err.details?.candidates || []);
        setSuccessor('');
      } else {
        setError(err.friendlyMessage || 'Could not leave this group.');
      }
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };

  const review = async (userId, action) => {
    if (lock.current) return;
    lock.current = true;
    try {
      await api.post(`/groups/${id}/requests/${userId}`, { action });
      await load();
    } catch (err) {
      setError(err.friendlyMessage || 'Could not process this request.');
    } finally {
      lock.current = false;
    }
  };

  const setRole = async (userId, role) => {
    if (lock.current) return;
    lock.current = true;
    try {
      await api.put(`/groups/${id}/members/${userId}/role`, { role });
      await load();
    } catch (err) {
      setError(err.friendlyMessage || 'Could not change this role.');
    } finally {
      lock.current = false;
    }
  };

  if (loading) return <div className="card p-10 text-center text-sm text-slate-500">Loading group...</div>;
  if (!details?.group) return <div className="card p-10 text-center text-sm text-slate-500">{error || 'Group not found.'}</div>;

  const { group, canViewPosts, isManager, isOwner, members = [], pendingRequests = [] } = details;
  const isMember = group.membershipStatus === 'active';
  const isPending = group.membershipStatus === 'pending';

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-5">
      <Link to="/lc/groups" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-brand-600">
        <ArrowLeft className="h-3.5 w-3.5" />Back to groups
      </Link>

      {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

      <div className="card overflow-hidden">
        <img src={group.coverImage || '/covers/mern.svg'} alt="" className="h-36 w-full object-cover sm:h-40" />
        <div className="flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">{group.category}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {group.visibility === 'private' ? <><Lock className="h-3 w-3" /> Private</> : <><Globe className="h-3 w-3" /> Public</>}
              </span>
              <button type="button" onClick={() => setShowMembers(true)} className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-brand-600">
                <Users className="h-3.5 w-3.5" />{group.memberCount} member{group.memberCount === 1 ? '' : 's'}
              </button>
              {group.membershipRole && group.membershipRole !== 'member' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  <ShieldCheck className="h-3 w-3" />You are {ROLE_LABEL[group.membershipRole]}
                </span>
              )}
            </div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">{group.name}</h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600">{group.description}</p>
          </div>

          <div className="shrink-0">
            {isMember ? (
              <LoadingButton onClick={() => setConfirmLeave(true)} loading={busy} loadingText="Working..." className="btn-secondary !py-2 !px-4 !text-xs">
                Leave group
              </LoadingButton>
            ) : isPending ? (
              <span className="inline-flex items-center rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-700">
                Waiting for approval
              </span>
            ) : (
              <LoadingButton onClick={join} loading={busy} loadingText="Working..." className="btn-primary !py-2 !px-4 !text-xs">
                {group.visibility === 'private' ? 'Ask to join' : 'Join group'}
              </LoadingButton>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {isMember && (
            <CreatePostBox
              endpoint={`/groups/${id}/posts`}
              placeholder={`Start a discussion in ${group.name}...`}
              onCreated={(post) => post && setPosts((prev) => [post, ...prev])}
            />
          )}

          {!canViewPosts ? (
            <div className="card p-10 text-center">
              <Lock className="mx-auto mb-2 h-6 w-6 text-slate-400" />
              <p className="text-sm font-semibold text-slate-800">This group is private</p>
              <p className="mt-1 text-xs text-slate-500">Ask to join to read and take part in the discussions.</p>
            </div>
          ) : posts.length === 0 ? (
            <div className="card p-10 text-center text-sm text-slate-500">No discussions yet. Share the first post.</div>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onUpdated={(updated) => setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))}
                onDeleted={(postId) => setPosts((prev) => prev.filter((p) => p.id !== postId))}
              />
            ))
          )}
        </div>

        <aside className="space-y-4 lg:col-span-4">
          {isManager && pendingRequests.length > 0 && (
            <div className="card space-y-3 p-4">
              <h2 className="text-sm font-bold text-slate-900">Requests to join ({pendingRequests.length})</h2>
              <ul className="space-y-2.5">
                {pendingRequests.map((req) => (
                  <li key={req.user.id} className="flex items-center justify-between gap-2">
                    <UserChip user={req.user} size="sm" align="right" />
                    <div className="flex shrink-0 gap-1">
                      <button type="button" onClick={() => review(req.user.id, 'approve')} aria-label="Approve" className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600 hover:bg-emerald-100">
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => review(req.user.id, 'reject')} aria-label="Decline" className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="card space-y-3 p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Members ({members.length})</h2>
              <button type="button" onClick={() => setShowMembers(true)} className="text-xs font-semibold text-brand-600">See all</button>
            </div>
            <ul className="space-y-2.5">
              {members.slice(0, 8).map(({ user, role }) => (
                <li key={user.id} className="flex items-center justify-between gap-2">
                  <UserChip user={user} size="sm" align="right" />
                  {role !== 'member' && (
                    <span className="shrink-0 rounded bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-700">{ROLE_LABEL[role]}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      <Modal
        open={showMembers}
        title={`Members (${members.length})`}
        description={isOwner ? 'Owners can make trusted members moderators so they can review join requests.' : undefined}
        onClose={() => setShowMembers(false)}
      >
        <ul className="space-y-3">
          {members.map(({ user, role }) => (
            <li key={user.id} className="flex items-center justify-between gap-3">
              <UserChip user={user} size="sm" />
              {isOwner && role !== 'admin' ? (
                <span className="flex shrink-0 items-center gap-1.5">
                  <UserCog className="h-3.5 w-3.5 text-slate-400" />
                  <select value={role} onChange={(e) => setRole(user.id, e.target.value)} className="input-field !w-auto !py-1 !text-xs">
                    <option value="member">Member</option>
                    <option value="moderator">Moderator</option>
                  </select>
                </span>
              ) : (
                <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">{ROLE_LABEL[role]}</span>
              )}
            </li>
          ))}
        </ul>
      </Modal>

      <ConfirmDialog
        open={confirmLeave}
        title="Leave group"
        message={`You will stop seeing discussions from ${group.name}. You can ask to join again later.`}
        confirmLabel="Leave"
        onConfirm={() => leave()}
        onClose={() => setConfirmLeave(false)}
      />

      <Modal
        open={Array.isArray(ownerExit)}
        title="You own this group"
        description="Choose someone to take over, or delete the group before you leave."
        onClose={() => setOwnerExit(null)}
        footer={
          <>
            <button type="button" onClick={() => leave({ deleteGroup: true })} className="btn-danger !py-2 !text-xs">Delete group</button>
            <button type="button" disabled={!successor} onClick={() => leave({ transferToUserId: successor })} className="btn-primary !py-2 !text-xs">
              Hand over and leave
            </button>
          </>
        }
      >
        {ownerExit?.length ? (
          <ul className="space-y-2">
            {ownerExit.map((candidate) => (
              <li key={candidate.id}>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-2.5">
                  <input type="radio" name="successor" value={candidate.id} checked={successor === candidate.id} onChange={() => setSuccessor(candidate.id)} />
                  <img src={candidate.avatar} alt="" className="h-8 w-8 rounded-full" />
                  <span className="text-sm font-semibold text-slate-800">{candidate.fullName}</span>
                </label>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-600">You are the only member left, so leaving will delete this group.</p>
        )}
      </Modal>
    </div>
  );
}
