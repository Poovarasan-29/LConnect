import { useCallback, useEffect, useRef, useState } from 'react';
import { Eye, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api.js';

export default function AdminPostsPage() {
  const [tab, setTab] = useState('anonymous');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const lockRef = useRef(false);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    try {
      const endpoint = tab === 'anonymous' ? '/admin/anonymous-posts' : '/admin/posts';
      const res = await api.get(endpoint, { params: { limit: 30 } });
      setPosts(res.data?.data?.posts || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not load posts.');
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const handleRevealAuthor = async (postId) => {
    if (lockRef.current) return;
    const reason = window.prompt('Reason for revealing this Guest author (strictly audited):', 'Moderation review');
    if (reason === null) return;

    lockRef.current = true;
    setBusyId(postId);
    try {
      const res = await api.post(`/admin/anonymous-posts/${postId}/reveal-author`, { reason });
      const revealedPost = res.data?.data?.post;
      if (revealedPost) {
        setPosts((prev) => prev.map((p) => (p.id === postId ? revealedPost : p)));
      }
      toast.success('Author identity revealed and logged in Audit Logs.');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not reveal author.');
    } finally {
      lockRef.current = false;
      setBusyId('');
    }
  };

  const handleDelete = async (postId) => {
    if (lockRef.current) return;
    const reason = window.prompt('Reason for deleting this post (audited):', 'Policy violation');
    if (reason === null) return;

    lockRef.current = true;
    setBusyId(postId);
    try {
      await api.delete(`/admin/posts/${postId}`, { data: { reason } });
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      toast.success('Post deleted (audited).');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not delete post.');
    } finally {
      lockRef.current = false;
      setBusyId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Posts &amp; Anonymous Author Inspection</h1>
          <p className="text-sm text-slate-400 mt-1">
            Guest authors remain masked until you explicitly click <strong>Reveal Author</strong> — every reveal is audited.
          </p>
        </div>

        <div className="flex gap-2">
          {[
            { id: 'anonymous', label: 'Anonymous Posts' },
            { id: 'all', label: 'All Posts' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                tab === item.id
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">Content ID</th>
              <th className="px-4 py-3">Author</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Content</th>
              <th className="px-4 py-3">Anonymous</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">Loading posts...</td></tr>
            ) : posts.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No posts found.</td></tr>
            ) : (
              posts.map((post) => (
                <tr key={post.id} className="hover:bg-slate-800/40 align-top">
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-400">{post.id.slice(-8)}</td>
                  <td className="px-4 py-3 font-semibold text-white whitespace-nowrap">
                    {post.author?.isRevealed ? post.author.fullName || post.author.name : 'Guest (Masked)'}
                  </td>
                  <td className="px-4 py-3 text-slate-300">
                    {post.author?.isRevealed ? post.author.email || '—' : 'Hidden'}
                  </td>
                  <td className="px-4 py-3 text-slate-300 max-w-xs">
                    <p className="line-clamp-3">{post.content}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 font-semibold ${
                        post.isAnonymous
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {post.isAnonymous ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-400 whitespace-nowrap">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                    {post.isAnonymous && !post.author?.isRevealed && (
                      <button
                        type="button"
                        disabled={busyId === post.id}
                        onClick={() => handleRevealAuthor(post.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1 font-semibold text-amber-300 hover:bg-amber-500/25 disabled:opacity-50"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Reveal Author
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busyId === post.id}
                      onClick={() => handleDelete(post.id)}
                      className="inline-flex items-center rounded-lg border border-rose-500/30 p-1 text-rose-400 hover:bg-rose-500/20 disabled:opacity-50 align-middle"
                      aria-label="Delete post"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
