import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Search, X } from 'lucide-react';
import api from '../../services/api.js';
import CreatePostBox from '../../components/posts/CreatePostBox.jsx';
import PostCard from '../../components/posts/PostCard.jsx';
import ThirukkuralCard from '../../components/common/ThirukkuralCard.jsx';

const FEED_TABS = [
  { id: 'for_you', label: 'For You' },
  { id: 'following', label: 'Following' },
  { id: 'latest', label: 'Latest' },
  { id: 'popular', label: 'Popular' },
];

export default function HomeFeedPage() {
  const [filter, setFilter] = useState('latest');
  const [hashtag, setHashtag] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const loadFeed = useCallback(async () => {
    setLoading(true);
    try {
      const params = { filter, page, limit: 10 };
      if (hashtag) params.hashtag = hashtag;
      if (search) params.search = search;
      const res = await api.get('/posts', { params });
      setPosts(res.data?.data?.posts || []);
      setMeta(res.data?.meta || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not load feed.');
    } finally {
      setLoading(false);
    }
  }, [filter, page, hashtag, search]);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Home Feed</h1>
        <p className="text-sm text-slate-600 mt-1">
          Share your daily progress, technical notes, or ask anonymously as Guest.
        </p>
      </div>

      <ThirukkuralCard />

      <CreatePostBox
        onCreated={(newPost) => {
          setPosts((prev) => [newPost, ...prev]);
        }}
      />

      <div className="card p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {FEED_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setFilter(tab.id);
                setPage(1);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                filter === tab.id
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSearch(searchInput.trim());
            setPage(1);
          }}
          className="relative flex-1 min-w-[180px] max-w-xs"
        >
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search posts..."
            className="input-field !py-1.5 pl-8 text-xs"
          />
        </form>
      </div>

      {(hashtag || search) && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {hashtag && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 font-semibold text-brand-700">
              #{hashtag}
              <button type="button" onClick={() => setHashtag('')} aria-label="Clear hashtag">
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
          {search && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-3 py-1 font-semibold text-slate-700">
              &ldquo;{search}&rdquo;
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSearchInput('');
                }}
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
        </div>
      )}

      {loading ? (
        <div className="card p-8 text-center text-sm text-slate-500">Loading community feed...</div>
      ) : posts.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-sm font-semibold text-slate-800">No posts found</p>
          <p className="text-xs text-slate-500 mt-1">
            {filter === 'following'
              ? 'Follow more learners from Explore to see their public updates here.'
              : 'Be the first to share what you learned today!'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onUpdated={(updated) => setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))}
              onDeleted={(id) => setPosts((prev) => prev.filter((p) => p.id !== id))}
              onHashtagClick={(tag) => {
                setHashtag(tag);
                setPage(1);
              }}
            />
          ))}

          {meta.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-500">
                Page {meta.page} of {meta.totalPages} ({meta.total} posts)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="btn-secondary !py-1.5 !px-3 !text-xs"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="btn-secondary !py-1.5 !px-3 !text-xs"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
