import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Globe, Lock, Users, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api.js';
import CreatePostBox from '../../components/posts/CreatePostBox.jsx';
import PostCard from '../../components/posts/PostCard.jsx';
import LoadingButton from '../../components/common/LoadingButton.jsx';

export default function GroupDetailPage() {
  const { id } = useParams();
  const [details, setDetails] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionBusy, setActionBusy] = useState(false);
  const lockRef = useRef(false);

  const loadGroup = useCallback(async () => {
    setLoading(true);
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
      toast.error(err.friendlyMessage || 'Could not load group.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadGroup();
  }, [loadGroup]);

  const handleJoin = async () => {
    if (lockRef.current) return;
    lockRef.current = true;
    setActionBusy(true);
    try {
      const res = await api.post(`/groups/${id}/join`);
      toast.success(res.data?.message || 'Updated membership.');
      await loadGroup();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not join group.');
    } finally {
      lockRef.current = false;
      setActionBusy(false);
    }
  };

  const handleLeave = async () => {
    if (lockRef.current) return;
    if (!window.confirm('Leave this group?')) return;
    lockRef.current = true;
    setActionBusy(true);
    try {
      await api.post(`/groups/${id}/leave`);
      toast.success('You left the group.');
      await loadGroup();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not leave group.');
    } finally {
      lockRef.current = false;
      setActionBusy(false);
    }
  };

  const handleReviewRequest = async (userId, action) => {
    if (lockRef.current) return;
    lockRef.current = true;
    try {
      await api.post(`/groups/${id}/requests/${userId}`, { action });
      toast.success(action === 'approve' ? 'Request approved.' : 'Request rejected.');
      await loadGroup();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not process request.');
    } finally {
      lockRef.current = false;
    }
  };

  if (loading) {
    return <div className="card p-10 text-center text-sm text-slate-500">Loading community...</div>;
  }

  if (!details?.group) {
    return <div className="card p-10 text-center text-sm text-slate-500">Group not found.</div>;
  }

  const { group, canViewPosts, isManager, members, pendingRequests } = details;
  const isMember = group.membershipStatus === 'active';
  const isPending = group.membershipStatus === 'pending';

  return (
    <div className="space-y-6">
      <Link to="/app/groups" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-brand-600">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Groups
      </Link>

      <div className="card overflow-hidden">
        <img
          src={group.coverImage || '/covers/mern.svg'}
          alt={group.name}
          className="h-40 w-full object-cover"
        />
        <div className="p-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                {group.category}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {group.visibility === 'private' ? (
                  <>
                    <Lock className="h-3 w-3" /> Private
                  </>
                ) : (
                  <>
                    <Globe className="h-3 w-3" /> Public
                  </>
                )}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                <Users className="h-3.5 w-3.5" />
                {group.memberCount} member{group.memberCount === 1 ? '' : 's'}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">{group.name}</h1>
            <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">{group.description}</p>
          </div>

          <div className="shrink-0">
            {isMember ? (
              <LoadingButton
                onClick={handleLeave}
                loading={actionBusy}
                loadingText="Leaving..."
                className="btn-secondary !py-2 !px-4 !text-xs"
              >
                Leave Group
              </LoadingButton>
            ) : isPending ? (
              <span className="inline-flex items-center rounded-xl bg-amber-50 border border-amber-200 px-4 py-2 text-xs font-semibold text-amber-700">
                Request Pending
              </span>
            ) : (
              <LoadingButton
                onClick={handleJoin}
                loading={actionBusy}
                loadingText="Joining..."
                className="btn-primary !py-2 !px-4 !text-xs"
              >
                {group.visibility === 'private' ? 'Request to Join' : 'Join Group'}
              </LoadingButton>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-5">
          {isMember && (
            <CreatePostBox
              endpoint={`/groups/${id}/posts`}
              placeholder={`Start a discussion in ${group.name}... (anonymous posting supported)`}
              onCreated={(newPost) => setPosts((prev) => [newPost, ...prev])}
            />
          )}

          {!canViewPosts ? (
            <div className="card p-10 text-center">
              <Lock className="mx-auto h-7 w-7 text-slate-400 mb-2" />
              <p className="text-sm font-semibold text-slate-800">This is a private group</p>
              <p className="text-xs text-slate-500 mt-1">
                Request membership to view discussions and participate.
              </p>
            </div>
          ) : posts.length === 0 ? (
            <div className="card p-10 text-center text-sm text-slate-500">
              No discussions yet. Share the first post in this community!
            </div>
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

        <aside className="lg:col-span-4 space-y-5">
          {isManager && pendingRequests.length > 0 && (
            <div className="card p-5 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">
                Pending Requests ({pendingRequests.length})
              </h2>
              <ul className="space-y-2.5">
                {pendingRequests.map((req) => (
                  <li key={req.user.id} className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <img src={req.user.avatar} alt={req.user.fullName} className="h-7 w-7 rounded-full" />
                      <span className="font-semibold text-slate-800 truncate">{req.user.fullName}</span>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleReviewRequest(req.user.id, 'approve')}
                        className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600 hover:bg-emerald-100"
                        aria-label="Approve member"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReviewRequest(req.user.id, 'reject')}
                        className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
                        aria-label="Reject member"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {canViewPosts && (
            <div className="card p-5 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Members ({members.length})</h2>
              <ul className="space-y-2.5 max-h-80 overflow-y-auto">
                {members.map(({ user, role }) => (
                  <li key={user.id} className="flex items-center justify-between gap-2">
                    <Link to={`/app/users/${user.id}`} className="flex items-center gap-2.5 min-w-0">
                      <img src={user.avatar} alt={user.fullName} className="h-8 w-8 rounded-full" />
                      <span className="text-xs font-semibold text-slate-800 truncate hover:text-brand-600">
                        {user.fullName}
                      </span>
                    </Link>
                    {role !== 'member' && (
                      <span className="rounded bg-brand-50 px-2 py-0.5 text-[10px] font-semibold capitalize text-brand-700">
                        {role}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
