import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ExternalLink, Globe, Pencil, UserCheck, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { DEFAULT_AVATARS } from '../../constants/assets.js';
import PostCard from '../../components/posts/PostCard.jsx';
import LoadingButton from '../../components/common/LoadingButton.jsx';

export default function ProfilePage() {
  const { id } = useParams();
  const { user: currentUser, setUser } = useAuth();
  const targetUserId = id || currentUser?.id;
  const profileEndpoint = id ? `/users/${id}` : '/users/me';

  const [profile, setProfile] = useState(null);
  const [myAnonPosts, setMyAnonPosts] = useState([]);
  const [activeTab, setActiveTab] = useState('posts');
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const [connections, setConnections] = useState(null);
  const [profileMessage, setProfileMessage] = useState('');
  const lockRef = useRef(false);

  const [editValues, setEditValues] = useState({
    fullName: '',
    bio: '',
    skillsText: '',
    interestsText: '',
    githubUrl: '',
    linkedinUrl: '',
    avatar: '/avatars/avatar-1.svg',
    profileVisibility: 'public',
    trustedViewerAccess: true,
    connectionsVisibility: 'everyone',
  });

  const loadProfile = useCallback(async () => {
    if (!targetUserId) return;
    setLoading(true);
    try {
      const res = await api.get(profileEndpoint);
      const data = res.data?.data;
      setProfile(data);

      if (data?.isSelf) {
        setEditValues({
          fullName: data.user.fullName || '',
          bio: data.user.bio || '',
          skillsText: (data.user.skills || []).join(', '),
          interestsText: (data.user.interests || []).join(', '),
          githubUrl: data.user.githubUrl || '',
          linkedinUrl: data.user.linkedinUrl || '',
          avatar: data.user.avatar || '/avatars/avatar-1.svg',
          profileVisibility: data.user.profileVisibility || 'public',
          trustedViewerAccess: data.user.trustedViewerAccess !== false,
          connectionsVisibility: data.user.connectionsVisibility || 'everyone',
        });

        const anonRes = await api.get('/posts/mine', { params: { anonymousOnly: true } });
        setMyAnonPosts(anonRes.data?.data?.posts || []);
      } else {
        setMyAnonPosts([]);
      }
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not load profile.');
    } finally {
      setLoading(false);
    }
  }, [profileEndpoint, targetUserId]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleFollowToggle = async () => {
    if (lockRef.current || !profile?.user) return;
    lockRef.current = true;
    setFollowBusy(true);
    try {
      if (profile.isFollowing) {
        const res = await api.delete(`/users/${profile.user.id}/follow`);
        setProfile((p) => ({
          ...p,
          isFollowing: false,
          stats: { ...p.stats, followersCount: res.data?.data?.followersCount ?? p.stats.followersCount - 1 },
        }));
      } else {
        const res = await api.post(`/users/${profile.user.id}/follow`);
        setProfile((p) => ({
          ...p,
          isFollowing: true,
          stats: { ...p.stats, followersCount: res.data?.data?.followersCount ?? p.stats.followersCount + 1 },
        }));
      }
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update follow status.');
    } finally {
      lockRef.current = false;
      setFollowBusy(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (lockRef.current) return;
    lockRef.current = true;
    setSaving(true);
    try {
      const res = await api.put('/users/me', {
        fullName: editValues.fullName.trim(),
        bio: editValues.bio.trim(),
        skills: editValues.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
        interests: editValues.interestsText.split(',').map((s) => s.trim()).filter(Boolean),
        githubUrl: editValues.githubUrl.trim(),
        linkedinUrl: editValues.linkedinUrl.trim(),
        avatar: editValues.avatar,
        profileVisibility: editValues.profileVisibility,
        trustedViewerAccess: editValues.trustedViewerAccess,
        connectionsVisibility: editValues.connectionsVisibility,
      });
      if (res.data?.data?.user) {
        setUser(res.data.data.user);
      }
      setProfileMessage('Profile updated.');
      setEditMode(false);
      await loadProfile();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not save profile.');
    } finally {
      lockRef.current = false;
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="card p-10 text-center text-sm text-slate-500">Loading profile...</div>;
  }

  if (!profile?.user) {
    return <div className="card p-10 text-center text-sm text-slate-500">Profile not found.</div>;
  }

  const { user, stats, isSelf, isFollowing, publicPosts, publicLearningEntries } = profile;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={user.avatar || '/avatars/avatar-1.svg'}
              alt={user.fullName}
              className="h-20 w-20 rounded-full ring-4 ring-slate-100"
            />
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{user.fullName}</h1>
              {user.bio && <p className="mt-1 text-sm text-slate-600 max-w-xl">{user.bio}</p>}
              <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
                <button type="button" onClick={async () => { try { const r = await api.get(`/users/${user.id}/followers`); setConnections({ title: 'Followers', users: r.data?.data?.users || [] }); } catch (e) { setProfileMessage(e.friendlyMessage); } }}><strong className="text-slate-900">{stats.followersCount}</strong> followers</button>
                <button type="button" onClick={async () => { try { const r = await api.get(`/users/${user.id}/following`); setConnections({ title: 'Following', users: r.data?.data?.users || [] }); } catch (e) { setProfileMessage(e.friendlyMessage); } }}><strong className="text-slate-900">{stats.followingCount}</strong> following</button>
                <span><strong className="text-slate-900">{stats.publicLearningDays}</strong> public learning days</span>
                <span><strong className="text-slate-900">{stats.publicTotalHours}h</strong> logged publicly</span>
              </div>
            </div>
          </div>

          {isSelf ? (
            <button
              type="button"
              onClick={() => setEditMode((v) => !v)}
              className="btn-secondary !py-2 !px-3.5 !text-xs"
            >
              <Pencil className="h-3.5 w-3.5" />
              {editMode ? 'Close Editor' : 'Edit Profile'}
            </button>
          ) : (
            <button
              type="button"
              disabled={followBusy}
              onClick={handleFollowToggle}
              className={isFollowing ? 'btn-secondary !py-2 !px-4 !text-xs' : 'btn-primary !py-2 !px-4 !text-xs'}
            >
              {isFollowing ? (
                <>
                  <UserCheck className="h-3.5 w-3.5" />
                  Following
                </>
              ) : (
                <>
                  <UserPlus className="h-3.5 w-3.5" />
                  Follow
                </>
              )}
            </button>
          )}
        </div>

        {(user.skills?.length > 0 || user.githubUrl || user.linkedinUrl) && (
          <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(user.skills || []).map((skill) => (
                <span key={skill} className="rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
                  {skill}
                </span>
              ))}
            </div>
            <div className="flex gap-3 text-xs">
              {user.githubUrl && (
                <a href={user.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-brand-600">
                  GitHub <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {user.linkedinUrl && (
                <a href={user.linkedinUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-brand-600">
                  LinkedIn <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        )}

        {isSelf && editMode && (
          <form onSubmit={handleSaveProfile} className="mt-5 pt-5 border-t border-slate-200 space-y-4">
            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-2">Choose Default Avatar</span>
              <div className="flex flex-wrap gap-3">
                {DEFAULT_AVATARS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setEditValues((p) => ({ ...p, avatar: av.path }))}
                    className={`rounded-full p-0.5 transition ${
                      editValues.avatar === av.path ? 'ring-2 ring-brand-600 ring-offset-2' : 'opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={av.path} alt={av.label} className="h-11 w-11 rounded-full" />
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                value={editValues.fullName}
                onChange={(e) => setEditValues((p) => ({ ...p, fullName: e.target.value }))}
                placeholder="Full Name"
                className="input-field"
              />
              <input
                type="text"
                value={editValues.skillsText}
                onChange={(e) => setEditValues((p) => ({ ...p, skillsText: e.target.value }))}
                placeholder="Skills (comma-separated)"
                className="input-field"
              />
              <input
                type="url"
                value={editValues.githubUrl}
                onChange={(e) => setEditValues((p) => ({ ...p, githubUrl: e.target.value }))}
                placeholder="GitHub URL"
                className="input-field"
              />
              <select value={editValues.profileVisibility} onChange={(e) => setEditValues((p) => ({ ...p, profileVisibility: e.target.value }))} className="input-field"><option value="public">Public profile</option><option value="private">Private profile</option></select>
              <input
                type="url"
                value={editValues.linkedinUrl}
                onChange={(e) => setEditValues((p) => ({ ...p, linkedinUrl: e.target.value }))}
                placeholder="LinkedIn URL"
                className="input-field"
              />
            </div>

            <textarea
              rows={2}
              value={editValues.bio}
              onChange={(e) => setEditValues((p) => ({ ...p, bio: e.target.value }))}
              placeholder="Short bio about your learning goals..."
              className="input-field"
            />

            <div className="flex justify-end">
              <LoadingButton type="submit" loading={saving} loadingText="Saving..." className="btn-primary !py-2 !text-xs">
                Save Profile
              </LoadingButton>
            </div>
          </form>
        )}
      </div>

      {profileMessage && <p className="rounded-xl bg-slate-100 p-3 text-sm text-slate-600">{profileMessage}</p>}

      {connections && <div className="card p-5"><div className="mb-4 flex justify-between"><h2 className="font-bold text-slate-900">{connections.title}</h2><button type="button" onClick={() => setConnections(null)}>Close</button></div><div className="grid gap-3 sm:grid-cols-2">{connections.users.map((item) => <div key={item.id} className="flex items-center gap-3"><img src={item.avatar} alt="" className="h-9 w-9 rounded-full" /><span className="text-sm font-semibold text-slate-800">{item.fullName}</span></div>)}</div></div>}

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'posts', label: `Public Posts (${publicPosts.length})` },
          { id: 'learning', label: `Public Learning (${publicLearningEntries.length})` },
          ...(isSelf ? [{ id: 'anonymous', label: `My Anonymous Posts (${myAnonPosts.length})` }] : []),
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === tab.id
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'posts' && (
        <div className="space-y-4">
          {publicPosts.length === 0 ? (
            <div className="card p-8 text-center text-sm text-slate-500">No public posts yet.</div>
          ) : (
            publicPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onDeleted={() => loadProfile()}
                onUpdated={() => loadProfile()}
              />
            ))
          )}
        </div>
      )}

      {activeTab === 'learning' && (
        <div className="space-y-3">
          {publicLearningEntries.length === 0 ? (
            <div className="card p-8 text-center text-sm text-slate-500">No public learning entries yet.</div>
          ) : (
            publicLearningEntries.map((entry) => (
              <div key={entry.id} className="card p-5">
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                    <Globe className="h-3 w-3" /> {entry.category}
                  </span>
                  <span>{entry.learningDate}</span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{entry.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{entry.description}</p>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'anonymous' && isSelf && (
        <div className="space-y-4">
          <div className="rounded-xl bg-slate-900 px-4 py-3 text-xs text-slate-200">
            Only <strong>you</strong> can see this tab. Visitors never see your anonymous posts on your profile.
          </div>
          {myAnonPosts.length === 0 ? (
            <div className="card p-8 text-center text-sm text-slate-500">You have not posted anonymously yet.</div>
          ) : (
            myAnonPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onDeleted={() => loadProfile()}
                onUpdated={() => loadProfile()}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
