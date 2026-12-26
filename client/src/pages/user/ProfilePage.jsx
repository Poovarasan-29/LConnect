import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ExternalLink, Globe, Link2, Lock, MoreHorizontal, Pencil, UserCheck, UserPlus } from 'lucide-react';
import api from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { DEFAULT_AVATARS } from '../../constants/assets.js';
import { formatDate } from '../../utils/format.js';
import PostCard from '../../components/posts/PostCard.jsx';
import LoadingButton from '../../components/common/LoadingButton.jsx';
import ExpandableText from '../../components/common/ExpandableText.jsx';
import ConnectionsModal from '../../components/user/ConnectionsModal.jsx';
import useDocumentTitle from '../../hooks/useDocumentTitle.js';
import useOutsideClick from '../../hooks/useOutsideClick.js';

export default function ProfilePage() {
  const { id } = useParams();
  const { user: currentUser, setUser } = useAuth();
  const endpoint = id ? `/users/${id}` : '/users/me';

  const [profile, setProfile] = useState(null);
  const [maskedPosts, setMaskedPosts] = useState([]);
  const [tab, setTab] = useState('posts');
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [profileMenu, setProfileMenu] = useState(false);
  const [saving, setSaving] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const [connections, setConnections] = useState('');
  const [message, setMessage] = useState('');
  const lock = useRef(false);
  const profileMenuRef = useOutsideClick(() => setProfileMenu(false), profileMenu);

  const [values, setValues] = useState({
    fullName: '', bio: '', skillsText: '', interestsText: '', githubUrl: '', linkedinUrl: '', avatar: '/avatars/avatar-1.svg',
  });

  useDocumentTitle(profile?.isSelf ? 'My Profile' : profile?.user?.fullName || 'Profile');

  const load = useCallback(async () => {
    if (!id && !currentUser?.id) return;
    try {
      const res = await api.get(endpoint);
      const data = res.data?.data;
      setProfile(data);
      if (data?.isSelf) {
        setValues({
          fullName: data.user.fullName || '',
          bio: data.user.bio || '',
          skillsText: (data.user.skills || []).join(', '),
          interestsText: (data.user.interests || []).join(', '),
          githubUrl: data.user.githubUrl || '',
          linkedinUrl: data.user.linkedinUrl || '',
          avatar: data.user.avatar || '/avatars/avatar-1.svg',
        });
        const anon = await api.get('/posts/mine', { params: { anonymousOnly: true } });
        setMaskedPosts(anon.data?.data?.posts || []);
      } else {
        setMaskedPosts([]);
      }
    } catch (err) {
      setMessage(err.friendlyMessage || 'Could not load this profile.');
    } finally {
      setLoading(false);
    }
  }, [endpoint, id, currentUser?.id]);

  useEffect(() => { setLoading(true); load(); }, [load]);

  const toggleFollow = async () => {
    if (lock.current || !profile?.user) return;
    lock.current = true;
    setFollowBusy(true);
    try {
      const res = profile.isFollowing
        ? await api.delete(`/users/${profile.user.id}/follow`)
        : await api.post(`/users/${profile.user.id}/follow`);
      setProfile((previous) => {
        const wasFollowing = Boolean(previous.isFollowing);
        return {
          ...previous,
          isFollowing: !wasFollowing,
          stats: {
            ...previous.stats,
            followersCount: res.data?.data?.followersCount ?? Math.max(0, previous.stats.followersCount + (wasFollowing ? -1 : 1)),
          },
        };
      });
    } catch (err) {
      setMessage(err.friendlyMessage || 'Could not update follow status.');
    } finally {
      lock.current = false;
      setFollowBusy(false);
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    if (lock.current) return;
    lock.current = true;
    setSaving(true);
    try {
      const res = await api.put('/users/me', {
        fullName: values.fullName.trim(),
        bio: values.bio.trim(),
        skills: values.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
        interests: values.interestsText.split(',').map((s) => s.trim()).filter(Boolean),
        githubUrl: values.githubUrl.trim(),
        linkedinUrl: values.linkedinUrl.trim(),
        avatar: values.avatar,
      });
      if (res.data?.data?.user) setUser(res.data.data.user);
      setEditMode(false);
      await load();
    } catch (err) {
      setMessage(err.friendlyMessage || 'Could not save profile.');
    } finally {
      lock.current = false;
      setSaving(false);
    }
  };

  const shareProfile = async () => {
    const url = `${window.location.origin}/lc/users/${profile?.user?.id}`;
    if (navigator.share) { await navigator.share({ title: profile?.user?.fullName, url }).catch(() => {}); return; }
    try {
      await navigator.clipboard.writeText(url);
      setMessage('Profile link copied.');
      window.setTimeout(() => setMessage(''), 1800);
    } catch { /* clipboard unavailable */ }
  };

  if (loading) return <div className="card p-10 text-center text-sm text-slate-500">Loading profile...</div>;
  if (!profile?.user) return <div className="card p-10 text-center text-sm text-slate-500">{message || 'Profile not found.'}</div>;

  const { user, stats, isSelf, isFollowing, isPrivate, connectionsAllowed, publicPosts = [], publicLearningEntries = [] } = profile;
  const canEditName = values.fullName.trim().length >= 2;
  const updateVisiblePost = (updated) => {
    setProfile((current) => ({
      ...current,
      publicPosts: (current?.publicPosts || []).map((post) => (post.id === updated.id ? updated : post)),
    }));
    setMaskedPosts((current) => current.map((post) => (post.id === updated.id ? updated : post)));
  };
  const removeVisiblePost = (postId) => {
    setProfile((current) => ({
      ...current,
      publicPosts: (current?.publicPosts || []).filter((post) => post.id !== postId),
    }));
    setMaskedPosts((current) => current.filter((post) => post.id !== postId));
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5">
      <div className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <img src={user.avatar || '/avatars/avatar-1.svg'} alt="" className="h-20 w-20 rounded-full ring-4 ring-slate-100" />
            <div className="min-w-0">
              <h1 className="truncate text-xl font-bold text-slate-900 sm:text-2xl">{user.fullName}</h1>
              {user.bio && <p className="mt-1 max-w-xl text-sm text-slate-600">{user.bio}</p>}
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                <button type="button" disabled={!connectionsAllowed} onClick={() => setConnections('followers')} className="disabled:opacity-60">
                  <strong className="text-slate-900">{stats.followersCount}</strong> followers
                </button>
                <button type="button" disabled={!connectionsAllowed} onClick={() => setConnections('following')} className="disabled:opacity-60">
                  <strong className="text-slate-900">{stats.followingCount}</strong> following
                </button>
                {!isPrivate && <span><strong className="text-slate-900">{stats.publicLearningDays}</strong> learning days</span>}
                {!isPrivate && <span><strong className="text-slate-900">{stats.publicTotalHours}h</strong> logged</span>}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            {!isSelf && (
              <button
                type="button"
                disabled={followBusy}
                onClick={toggleFollow}
                className={`${isFollowing ? 'btn-secondary' : 'btn-primary'} !py-2 !px-4 !text-xs`}
              >
                {isFollowing ? <UserCheck className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            )}
            <div ref={profileMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileMenu((value) => !value)}
                aria-label="Profile options"
                aria-expanded={profileMenu}
                className="btn-secondary !py-2 !px-3"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
              {profileMenu && (
                <div className="absolute right-0 top-full z-20 mt-2 w-40 rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
                  <button
                    type="button"
                    onClick={() => { setProfileMenu(false); shareProfile(); }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-slate-700 hover:bg-slate-50"
                  >
                    <Link2 className="h-3.5 w-3.5" />Share
                  </button>
                  {isSelf && !editMode && (
                    <button
                      type="button"
                      onClick={() => { setEditMode(true); setProfileMenu(false); }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />Edit
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {(user.skills?.length > 0 || user.githubUrl || user.linkedinUrl) && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="flex flex-wrap gap-1.5">
              {(user.skills || []).map((skill) => (
                <span key={skill} className="rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">{skill}</span>
              ))}
            </div>
            <div className="flex gap-3 text-xs">
              {user.githubUrl && <a href={user.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-brand-600">GitHub <ExternalLink className="h-3 w-3" /></a>}
              {user.linkedinUrl && <a href={user.linkedinUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-brand-600">LinkedIn <ExternalLink className="h-3 w-3" /></a>}
            </div>
          </div>
        )}

        {isSelf && editMode && (
          <form onSubmit={saveProfile} className="mt-5 space-y-4 border-t border-slate-200 pt-5">
            <div>
              <span className="mb-2 block text-xs font-semibold text-slate-700">Choose your picture</span>
              <div className="flex flex-wrap gap-3">
                {DEFAULT_AVATARS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setValues((p) => ({ ...p, avatar: av.path }))}
                    className={`rounded-full p-0.5 transition ${values.avatar === av.path ? 'ring-2 ring-brand-600 ring-offset-2' : 'opacity-75 hover:opacity-100'}`}
                  >
                    <img src={av.path} alt={av.label} className="h-11 w-11 rounded-full" />
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <input type="text" value={values.fullName} onChange={(e) => setValues((p) => ({ ...p, fullName: e.target.value }))} placeholder="Full name" className="input-field" />
              <input type="text" value={values.skillsText} onChange={(e) => setValues((p) => ({ ...p, skillsText: e.target.value }))} placeholder="Skills (comma separated)" className="input-field" />
              <input type="url" value={values.githubUrl} onChange={(e) => setValues((p) => ({ ...p, githubUrl: e.target.value }))} placeholder="GitHub link" className="input-field" />
              <input type="url" value={values.linkedinUrl} onChange={(e) => setValues((p) => ({ ...p, linkedinUrl: e.target.value }))} placeholder="LinkedIn link" className="input-field" />
            </div>

            <textarea rows={2} value={values.bio} onChange={(e) => setValues((p) => ({ ...p, bio: e.target.value }))} placeholder="A short line about what you are learning" className="input-field" />

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditMode(false)} className="btn-secondary !py-2 !text-xs">Cancel</button>
              <LoadingButton type="submit" loading={saving} loadingText="Saving..." disabled={!canEditName} className="btn-primary !py-2 !text-xs">Save</LoadingButton>
            </div>
          </form>
        )}
      </div>

      {message && <p className="rounded-xl bg-slate-100 p-3 text-sm text-slate-600">{message}</p>}

      {isPrivate ? (
        <div className="card p-10 text-center">
          <Lock className="mx-auto mb-2 h-6 w-6 text-slate-400" />
          <p className="text-sm font-semibold text-slate-800">This profile is private</p>
          <p className="mt-1 text-xs text-slate-500">Only people this learner has chosen can see their posts.</p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'posts', label: `Posts (${publicPosts.length})` },
              { id: 'learning', label: `Learning (${publicLearningEntries.length})` },
              ...(isSelf ? [{ id: 'masked', label: `My masked posts (${maskedPosts.length})` }] : []),
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${tab === item.id ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {tab === 'posts' && (
            <div className="space-y-4">
              {publicPosts.length === 0
                ? <div className="card p-8 text-center text-sm text-slate-500">No posts yet.</div>
                : publicPosts.map((post) => <PostCard key={post.id} post={post} onUpdated={updateVisiblePost} onDeleted={removeVisiblePost} />)}
            </div>
          )}

          {tab === 'learning' && (
            <div className="space-y-3">
              {publicLearningEntries.length === 0
                ? <div className="card p-8 text-center text-sm text-slate-500">No shared learning entries yet.</div>
                : publicLearningEntries.map((entry) => (
                  <div key={entry.id} className="card p-5">
                    <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                        <Globe className="h-3 w-3" /> {entry.category}
                      </span>
                      <span>{formatDate(entry.learningDate)}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">{entry.title}</h3>
                    <ExpandableText text={entry.description} limit={320} className="mt-1.5 text-xs leading-relaxed text-slate-600" />
                  </div>
                ))}
            </div>
          )}

          {tab === 'masked' && isSelf && (
            <div className="space-y-4">
              <p className="rounded-xl bg-slate-900 px-4 py-3 text-xs text-slate-200">
                Only you can see this tab. Visitors never see these posts on your profile.
              </p>
              {maskedPosts.length === 0
                ? <div className="card p-8 text-center text-sm text-slate-500">You have not posted with a mask yet.</div>
                : maskedPosts.map((post) => <PostCard key={post.id} post={post} onUpdated={updateVisiblePost} onDeleted={removeVisiblePost} />)}
            </div>
          )}
        </>
      )}

      <ConnectionsModal open={Boolean(connections)} userId={user.id} kind={connections} onClose={() => setConnections('')} />
    </div>
  );
}
