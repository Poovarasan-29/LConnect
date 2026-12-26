import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import api from '../../services/api.js';
import { getCached, setCached } from '../../services/queryCache.js';
import useDocumentTitle from '../../hooks/useDocumentTitle.js';
import CreatePostBox from '../../components/posts/CreatePostBox.jsx';
import PostCard from '../../components/posts/PostCard.jsx';
import ThirukkuralCard from '../../components/common/ThirukkuralCard.jsx';
import UserChip from '../../components/user/UserChip.jsx';

const TABS = [
  { id: 'latest', label: 'Latest' },
  { id: 'following', label: 'Following' },
  { id: 'popular', label: 'Popular' },
  { id: 'for_you', label: 'For you' },
];

export default function HomeFeedPage() {
  useDocumentTitle('Feed');
  const [params, setParams] = useSearchParams();
  const focusPostId = params.get('post') || '';
  const focusCommentId = params.get('comment') || '';

  const [filter, setFilter] = useState('latest');
  const [hashtag, setHashtag] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [posts, setPosts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [learners, setLearners] = useState(() => getCached('feed:learners') || []);
  const [focusPost, setFocusPost] = useState(null);
  const sentinel = useRef(null);

  const cacheKey = useMemo(() => `feed:${filter}:${hashtag}:${search}`, [filter, hashtag, search]);

  const fetchPage = useCallback(
    async (pageNo) => {
      const requestParams = { filter, page: pageNo, limit: 8 };
      if (hashtag) requestParams.hashtag = hashtag;
      if (search) requestParams.search = search;
      const res = await api.get('/posts', { params: requestParams });
      return { posts: res.data?.data?.posts || [], meta: res.data?.meta || { page: pageNo, totalPages: 1 } };
    },
    [filter, hashtag, search]
  );

  useEffect(() => {
    let active = true;
    const cached = getCached(cacheKey);
    if (cached) {
      setPosts(cached.posts);
      setMeta(cached.meta);
      setLoading(false);
    } else {
      setPosts([]);
      setLoading(true);
    }

    fetchPage(1)
      .then((result) => {
        if (!active) return;
        setPosts(result.posts);
        setMeta(result.meta);
        setCached(cacheKey, result);
        setError('');
      })
      .catch((err) => active && setError(err.friendlyMessage || 'Could not load posts.'))
      .finally(() => active && setLoading(false));

    return () => { active = false; };
  }, [cacheKey, fetchPage]);

  useEffect(() => {
    let active = true;
    api
      .get('/users', { params: { limit: 6 } })
      .then((res) => {
        if (!active) return;
        const list = res.data?.data?.users || [];
        setLearners(list);
        setCached('feed:learners', list);
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!focusPostId) { setFocusPost(null); return undefined; }
    let active = true;
    api
      .get(`/posts/${focusPostId}`)
      .then((res) => active && setFocusPost(res.data?.data?.post || null))
      .catch(() => active && setFocusPost(null));
    return () => { active = false; };
  }, [focusPostId]);

  useEffect(() => {
    const node = sentinel.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || loadingMore || loading || meta.page >= meta.totalPages) return;
        setLoadingMore(true);
        fetchPage(meta.page + 1)
          .then((result) => {
            setPosts((prev) => [...prev, ...result.posts]);
            setMeta(result.meta);
          })
          .catch((err) => setError(err.friendlyMessage || 'Could not load more posts.'))
          .finally(() => setLoadingMore(false));
      },
      { rootMargin: '400px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [fetchPage, loading, loadingMore, meta]);

  const clearFocus = () => {
    params.delete('post');
    params.delete('comment');
    setParams(params, { replace: true });
  };

  const replacePost = (updated) => setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  const removePost = (id) => setPosts((prev) => prev.filter((p) => p.id !== id));

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
      <section className="mx-auto w-full max-w-[760px] space-y-4">
        <ThirukkuralCard />
        <CreatePostBox onCreated={(post) => post && setPosts((prev) => [post, ...prev])} />

        <div className="card flex flex-wrap items-center gap-2 p-2.5">
          <div className="flex flex-wrap gap-1">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${filter === tab.id ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => { e.preventDefault(); setSearch(searchInput.trim()); }}
            className="relative ml-auto min-w-[170px] flex-1 sm:max-w-xs"
          >
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search posts" className="input-field !py-2 pl-9 text-xs" />
          </form>
        </div>

        {(hashtag || search) && (
          <div className="flex flex-wrap gap-2 text-xs">
            {hashtag && (
              <button type="button" onClick={() => setHashtag('')} className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-brand-700">
                #{hashtag} <X className="h-3 w-3" />
              </button>
            )}
            {search && (
              <button type="button" onClick={() => { setSearch(''); setSearchInput(''); }} className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-3 py-1 text-slate-700">
                {search} <X className="h-3 w-3" />
              </button>
            )}
          </div>
        )}

        {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

        {focusPost && (
          <div className="space-y-2">
            <div className="flex items-center justify-between rounded-xl bg-brand-50 px-3 py-2 text-xs text-brand-700">
              <span>Showing the post from your notification</span>
              <button type="button" onClick={clearFocus} className="font-semibold">Back to feed</button>
            </div>
            <PostCard
              post={focusPost}
              defaultOpenComments
              highlightCommentId={focusCommentId}
              onUpdated={setFocusPost}
              onDeleted={clearFocus}
              onHashtagClick={setHashtag}
            />
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((n) => <div key={n} className="card h-40 animate-pulse bg-slate-100" />)}
          </div>
        ) : posts.length === 0 ? (
          <div className="card p-10 text-center text-sm text-slate-500">Nothing to show yet. Share the first update.</div>
        ) : (
          <div className="space-y-4">
            {posts.filter((p) => p.id !== focusPostId).map((post) => (
              <PostCard key={post.id} post={post} onUpdated={replacePost} onDeleted={removePost} onHashtagClick={setHashtag} />
            ))}
          </div>
        )}

        <div ref={sentinel} className="py-3 text-center text-xs text-slate-400">
          {loadingMore ? 'Loading more...' : meta.page >= meta.totalPages && posts.length > 0 ? 'You are all caught up.' : ''}
        </div>
      </section>

      <aside className="hidden w-[320px] space-y-4 xl:sticky xl:top-[4.5rem] xl:block">
        <div className="card p-4">
          <h2 className="text-sm font-bold text-slate-900">Learners to know</h2>
          <p className="mt-1 text-xs text-slate-500">People who recently joined or share your interests.</p>
          <div className="mt-4 space-y-3">
            {learners.slice(0, 6).map((learner) => (
              <UserChip key={learner.id} user={learner} align="right" subtitle={learner.skills?.[0] || 'Learning on LConnect'} />
            ))}
            {learners.length === 0 && <p className="text-xs text-slate-400">No other learners yet.</p>}
          </div>
        </div>
      </aside>
    </div>
  );
}
