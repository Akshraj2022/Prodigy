import { useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Compass,
  Heart,
  ImagePlus,
  MessageCircle,
  Plus,
  Search,
  Send,
  SlidersHorizontal,
  Video,
  X,
} from 'lucide-react';
import { INTEREST_OPTIONS, SKILL_OPTIONS } from '../data/mockData';
import { useAppState } from '../state/AppStateContext';
import { BuilderPost, PostMedia } from '../types/prodigy';
import { readImageFileAsDataUrl } from '../utils/imageUpload';
import { FounderCard, StartupCard } from '../components/domain/DomainCards';
import { BottomSheet } from '../components/ui/OverlayUI';
import {
  Avatar,
  Button,
  CardSkeleton,
  EmptyState,
  Input,
  SegmentedTabs,
  SkillTag,
  StatusPill,
  TextArea,
} from '../components/ui/Primitives';
import './DiscoverScreen.css';

const ROLE_FILTERS = ['All', 'Developer', 'Designer', 'Marketer', 'Product Builder', 'ML Engineer', 'Hardware'];
const REMOTE_FILTERS: ('All' | 'Remote' | 'Hybrid')[] = ['All', 'Remote', 'Hybrid'];

function recencyWeight(ts: string): number {
  const t = ts.toLowerCase();
  if (t.includes('just now')) return 52;
  if (t.endsWith('m ago')) return 32;
  if (t.endsWith('h ago')) return 18;
  return 8;
}

export function DiscoverScreen({
  initialSubtab = 'posts',
}: {
  initialSubtab?: 'posts' | 'people' | 'startups' | 'ecosystem';
}) {
  const {
    currentUser,
    founders,
    startups,
    posts,
    connectedIds,
    followingIds,
    navigate,
    updateDiscoverSubtab,
    toggleConnect,
    toggleFollow,
    createPost,
    toggleLikePost,
    addPostComment,
    showToast,
  } = useAppState();

  const normalizedInitial =
    initialSubtab === 'ecosystem' ? 'posts' : initialSubtab;
  const subtab = normalizedInitial;

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [remoteFilter, setRemoteFilter] = useState<'All' | 'Remote' | 'Hybrid'>('All');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [locationQuery, setLocationQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);

  // Post composer & replies state
  const [postSheetOpen, setPostSheetOpen] = useState(false);
  const [newPostTag, setNewPostTag] = useState<BuilderPost['tag']>('Build log');
  const [newPostBody, setNewPostBody] = useState('');
  const [newPostStartupId, setNewPostStartupId] = useState<string>('');
  const [newPostMedia, setNewPostMedia] = useState<PostMedia | undefined>(undefined);
  const [activeCommentsPostId, setActiveCommentsPostId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const myStartups = useMemo(() => startups.filter((s) => s.isUserMember), [startups]);
  const isSearching = query.trim().length > 0;
  const showResultTabs = isSearching || subtab !== 'posts';

  const activeFilterCount =
    (roleFilter !== 'All' ? 1 : 0) +
    (remoteFilter !== 'All' ? 1 : 0) +
    selectedSkills.length +
    selectedInterests.length +
    (locationQuery.trim() ? 1 : 0);

  const triggerBriefSkeleton = () => {
    setIsFiltering(true);
    window.setTimeout(() => setIsFiltering(false), 180);
  };

  const resolveAuthor = (authorId: string) =>
    authorId === currentUser.id
      ? currentUser
      : founders.find((f) => f.id === authorId) || currentUser;

  const algorithmicPosts = useMemo(() => {
    const scorePost = (post: BuilderPost) => {
      const author = resolveAuthor(post.authorId);
      const linkedStartup = post.startupId ? startups.find((s) => s.id === post.startupId) : undefined;
      const sharedSkills = author.skills.filter((s) => currentUser.skills.includes(s)).length;
      const sharedInterests = author.interests.filter((i) => currentUser.interests.includes(i)).length;
      const networkBoost =
        post.authorId === currentUser.id
          ? 14
          : (connectedIds.includes(post.authorId) ? 10 : 0) +
            (followingIds.includes(post.authorId) ? 6 : 0);
      const startupBoost = linkedStartup?.isUserMember
        ? 10
        : linkedStartup && currentUser.interests.includes(linkedStartup.industry)
          ? 7
          : 0;
      const engagement = post.likes * 1.4 + post.comments.length * 4;
      return (
        recencyWeight(post.timestamp) +
        sharedSkills * 3 +
        sharedInterests * 5 +
        networkBoost +
        startupBoost +
        engagement
      );
    };

    const q = query.trim().toLowerCase();
    const sorted = [...posts].sort((a, b) => scorePost(b) - scorePost(a));
    if (!q) return sorted;

    return sorted.filter((post) => {
      const author = resolveAuthor(post.authorId);
      const linkedStartup = post.startupId ? startups.find((s) => s.id === post.startupId) : undefined;
      return (
        post.body.toLowerCase().includes(q) ||
        post.tag.toLowerCase().includes(q) ||
        author.name.toLowerCase().includes(q) ||
        author.role.toLowerCase().includes(q) ||
        (linkedStartup ? linkedStartup.name.toLowerCase().includes(q) : false)
      );
    });
  }, [posts, founders, currentUser, startups, connectedIds, followingIds, query]);

  const filteredFounders = useMemo(() => {
    const q = query.trim().toLowerCase();
    const loc = locationQuery.trim().toLowerCase();
    return founders.filter((f) => {
      if (f.id === currentUser.id) return false;
      if (roleFilter !== 'All' && f.role !== roleFilter) return false;
      if (remoteFilter !== 'All' && f.remotePreference !== remoteFilter) return false;
      if (loc && !f.location.toLowerCase().includes(loc)) return false;
      if (selectedSkills.length > 0 && !selectedSkills.some((s) => f.skills.includes(s))) {
        return false;
      }
      if (
        selectedInterests.length > 0 &&
        !selectedInterests.some((i) => f.interests.includes(i))
      ) {
        return false;
      }
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.headline.toLowerCase().includes(q) ||
        f.role.toLowerCase().includes(q) ||
        f.skills.some((s) => s.toLowerCase().includes(q)) ||
        f.interests.some((i) => i.toLowerCase().includes(q))
      );
    });
  }, [
    founders,
    currentUser.id,
    roleFilter,
    remoteFilter,
    locationQuery,
    selectedSkills,
    selectedInterests,
    query,
  ]);

  const filteredStartups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return startups.filter((s) => {
      if (
        selectedInterests.length > 0 &&
        !selectedInterests.includes(s.industry)
      ) {
        return false;
      }
      if (
        selectedSkills.length > 0 &&
        !selectedSkills.some((sk) => s.skillsNeeded.includes(sk))
      ) {
        return false;
      }
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.tagline.toLowerCase().includes(q) ||
        s.industry.toLowerCase().includes(q) ||
        s.requiredRoles.some((r) => r.toLowerCase().includes(q))
      );
    });
  }, [startups, selectedInterests, selectedSkills, query]);

  const activeCommentsPost = useMemo(
    () => posts.find((p) => p.id === activeCommentsPostId) || null,
    [posts, activeCommentsPostId]
  );

  const resetAllFilters = () => {
    setQuery('');
    setRoleFilter('All');
    setRemoteFilter('All');
    setSelectedSkills([]);
    setSelectedInterests([]);
    setLocationQuery('');
    updateDiscoverSubtab('posts');
  };

  const toggleFilterTag = (list: string[], setter: (v: string[]) => void, value: string) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      if (file.type.startsWith('video/')) {
        const videoUrl = URL.createObjectURL(file);
        setNewPostMedia({ type: 'video', url: videoUrl });
        showToast('Video attached to post');
      } else {
        const imageUrl = await readImageFileAsDataUrl(file, 880, false);
        setNewPostMedia({ type: 'image', url: imageUrl });
        showToast('Photo attached to post');
      }
    } catch {
      showToast('Could not load selected media', 'info');
    }
    e.target.value = '';
  };

  const handlePublishPost = () => {
    if (!newPostBody.trim() && !newPostMedia) return;
    createPost(
      newPostTag,
      newPostBody.trim() || (newPostMedia?.type === 'video' ? 'Shared a build clip.' : 'Shared a build photo.'),
      newPostStartupId || undefined,
      newPostMedia
    );
    setNewPostBody('');
    setNewPostStartupId('');
    setNewPostMedia(undefined);
    setPostSheetOpen(false);
    updateDiscoverSubtab('posts');
    setQuery('');
  };

  const handleSendReply = () => {
    if (!activeCommentsPost || !replyDraft.trim()) return;
    addPostComment(activeCommentsPost.id, replyDraft.trim());
    setReplyDraft('');
  };

  const activeViewTab = showResultTabs ? subtab : 'posts';

  return (
    <div className="screen-scroll">
      <div className="screen-wrap">
        {/* Screen-native header */}
        <header className="screen-header">
          <div>
            <h1 className="t-h1">Feed</h1>
            <p className="t-small">
              {isSearching
                ? 'Searching across Posts, Peoples & Startups'
                : 'Founder build logs, launches & project updates'}
            </p>
          </div>
          <div className="screen-header__actions">
            {showResultTabs && (activeViewTab === 'people' || activeViewTab === 'startups') && (
              <button
                type="button"
                className={`icon-circle-btn pressable disc-filter-btn ${activeFilterCount > 0 ? 'has-filters' : ''}`}
                aria-label="Open discovery filters"
                onClick={() => setFilterOpen(true)}
              >
                <SlidersHorizontal size={17} />
                {activeFilterCount > 0 && (
                  <span className="disc-filter-badge t-mono">{activeFilterCount}</span>
                )}
              </button>
            )}
            <Button
              size="sm"
              variant="primary"
              leftIcon={<Plus size={14} />}
              onClick={() => setPostSheetOpen(true)}
            >
              Post
            </Button>
          </div>
        </header>

        {/* Search option across Posts, Peoples & Startups */}
        <div className="disc-search-wrap">
          <Input
            placeholder="Search posts, peoples or startups..."
            value={query}
            onChange={(e) => {
              const val = e.target.value;
              setQuery(val);
              if (!val.trim()) {
                updateDiscoverSubtab('posts');
              }
            }}
            leftIcon={<Search size={17} />}
          />
          {query && (
            <button
              type="button"
              className="disc-search-clear pressable"
              aria-label="Clear search"
              onClick={() => {
                setQuery('');
                updateDiscoverSubtab('posts');
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Separated search tabs appear only when searching (or when deep-linked from Home) */}
        {showResultTabs && (
          <SegmentedTabs
            value={activeViewTab}
            onChange={(tab) => {
              updateDiscoverSubtab(tab);
              triggerBriefSkeleton();
            }}
            options={[
              { id: 'posts', label: 'Posts' },
              { id: 'people', label: 'Peoples' },
              { id: 'startups', label: 'Startups' },
            ]}
          />
        )}

        {activeViewTab === 'posts' && (
          <div className="disc-list">
            {isFiltering ? (
              <>
                <CardSkeleton />
                <CardSkeleton />
              </>
            ) : algorithmicPosts.length > 0 ? (
              algorithmicPosts.map((post) => {
                const author = resolveAuthor(post.authorId);
                const isSelf = author.id === currentUser.id;
                const linkedStartup = post.startupId
                  ? startups.find((s) => s.id === post.startupId)
                  : undefined;
                const lastComment = post.comments[post.comments.length - 1];

                return (
                  <article key={post.id} className="p-card disc-post-card">
                    <div className="disc-post-card__head">
                      <button
                        type="button"
                        className="disc-post-author pressable"
                        onClick={() =>
                          navigate(
                            isSelf
                              ? { name: 'profile' }
                              : { name: 'founder', founderId: author.id }
                          )
                        }
                      >
                        <Avatar src={author.avatar} name={author.name} size={40} verified={author.verified} />
                        <div className="disc-post-author__meta">
                          <strong className="t-card" style={{ fontSize: 15 }}>
                            {author.name}
                          </strong>
                          <span className="t-small" style={{ fontSize: 12.5 }}>
                            {author.role} · {post.timestamp}
                          </span>
                        </div>
                      </button>

                      <StatusPill
                        label={post.tag}
                        tone={
                          post.tag === 'Launch' || post.tag === 'Co-founder ask'
                            ? 'accent'
                            : 'neutral'
                        }
                      />
                    </div>

                    <p className="disc-post-card__body">{post.body}</p>

                    {post.media && (
                      <div className="disc-post-media">
                        {post.media.type === 'video' ? (
                          <video
                            src={post.media.url}
                            controls
                            playsInline
                            muted
                            loop
                            preload="metadata"
                          />
                        ) : (
                          <img src={post.media.url} alt={`${author.name} update media`} />
                        )}
                      </div>
                    )}

                    {linkedStartup && (
                      <button
                        type="button"
                        className="disc-post-startup pressable"
                        onClick={() =>
                          navigate({ name: 'startup', startupId: linkedStartup.id })
                        }
                      >
                        <span
                          className="disc-post-startup__logo"
                          style={{ background: linkedStartup.logoBg, color: '#FFFFFF' }}
                        >
                          {linkedStartup.logoUrl ? (
                            <img
                              src={linkedStartup.logoUrl}
                              alt={`${linkedStartup.name} logo`}
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                borderRadius: 'inherit',
                              }}
                            />
                          ) : (
                            linkedStartup.monogram
                          )}
                        </span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <strong className="t-card" style={{ fontSize: 13.5, display: 'block' }}>
                            {linkedStartup.name}
                          </strong>
                          <span className="t-small" style={{ fontSize: 12 }}>
                            {linkedStartup.stage} · {linkedStartup.industry}
                          </span>
                        </div>
                        <ArrowUpRight size={15} style={{ color: 'var(--text-muted)' }} />
                      </button>
                    )}

                    <div className="disc-post-actions">
                      <button
                        type="button"
                        className={`disc-post-action-btn pressable ${post.likedByMe ? 'is-liked' : ''}`}
                        onClick={() => toggleLikePost(post.id)}
                      >
                        <Heart
                          size={14}
                          fill={post.likedByMe ? 'currentColor' : 'none'}
                        />
                        <span className="t-mono">{post.likes}</span>
                      </button>

                      <button
                        type="button"
                        className="disc-post-action-btn pressable"
                        onClick={() => {
                          setReplyDraft('');
                          setActiveCommentsPostId(post.id);
                        }}
                      >
                        <MessageCircle size={14} />
                        <span>
                          {post.comments.length}{' '}
                          {post.comments.length === 1 ? 'reply' : 'replies'}
                        </span>
                      </button>
                    </div>

                    {lastComment && (
                      <button
                        type="button"
                        className="disc-post-preview pressable"
                        onClick={() => {
                          setReplyDraft('');
                          setActiveCommentsPostId(post.id);
                        }}
                      >
                        <strong>{lastComment.authorName.split(' ')[0]}:</strong>
                        <span>{lastComment.text}</span>
                      </button>
                    )}
                  </article>
                );
              })
            ) : (
              <EmptyState
                icon={<Compass size={20} />}
                title="No matching posts"
                body="Try a different search keyword or switch to Peoples and Startups above."
                actionLabel="Clear search"
                onAction={resetAllFilters}
              />
            )}
          </div>
        )}

        {activeViewTab === 'people' && (
          <>
            <div className="h-rail">
              {ROLE_FILTERS.map((role) => (
                <button
                  key={role}
                  type="button"
                  className={`disc-pill pressable ${roleFilter === role ? 'is-active' : ''}`}
                  onClick={() => setRoleFilter(role)}
                >
                  {role}
                </button>
              ))}
            </div>

            <div className="disc-subfilters">
              <div className="disc-remote-row">
                {REMOTE_FILTERS.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    className={`disc-mini-chip pressable ${remoteFilter === mode ? 'is-active' : ''}`}
                    onClick={() => setRemoteFilter(mode)}
                  >
                    {mode === 'All' ? 'Any location' : mode}
                  </button>
                ))}
              </div>
              {(activeFilterCount > 0 || query) && (
                <button
                  type="button"
                  className="disc-clear-btn pressable"
                  onClick={resetAllFilters}
                >
                  <X size={13} /> Clear
                </button>
              )}
            </div>

            <div className="disc-list">
              {isFiltering ? (
                <>
                  <CardSkeleton />
                  <CardSkeleton />
                </>
              ) : filteredFounders.length > 0 ? (
                filteredFounders.map((founder) => (
                  <FounderCard
                    key={founder.id}
                    founder={founder}
                    isConnected={connectedIds.includes(founder.id)}
                    isFollowing={followingIds.includes(founder.id)}
                    onToggleConnect={() => toggleConnect(founder.id, founder.name)}
                    onToggleFollow={() => toggleFollow(founder.id, founder.name)}
                    onOpen={() => navigate({ name: 'founder', founderId: founder.id })}
                  />
                ))
              ) : (
                <EmptyState
                  icon={<Compass size={20} />}
                  title="No matching peoples"
                  body="Try adjusting your search or skill filters."
                  actionLabel="Reset search"
                  onAction={resetAllFilters}
                />
              )}
            </div>
          </>
        )}

        {activeViewTab === 'startups' && (
          <div className="disc-list">
            {isFiltering ? (
              <>
                <CardSkeleton />
                <CardSkeleton />
              </>
            ) : filteredStartups.length > 0 ? (
              filteredStartups.map((startup) => (
                <StartupCard
                  key={startup.id}
                  startup={startup}
                  onOpen={() => navigate({ name: 'startup', startupId: startup.id })}
                />
              ))
            ) : (
              <EmptyState
                icon={<Compass size={20} />}
                title="No matching startups"
                body="Reset search or industry filters to view active teams."
                actionLabel="Reset search"
                onAction={resetAllFilters}
              />
            )}
          </div>
        )}
      </div>

      {/* Filter Bottom Sheet (Peoples / Startups search) */}
      <BottomSheet
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="Filter search"
        subtitle="Combine skills, sectors, and work preferences"
      >
        <Input
          label="City or region"
          placeholder="e.g. London, Tokyo, Berlin, Remote"
          value={locationQuery}
          onChange={(e) => setLocationQuery(e.target.value)}
        />

        <div className="disc-sheet-block">
          <span className="p-field__label">Skills</span>
          <div className="disc-sheet-tags">
            {SKILL_OPTIONS.map((sk) => (
              <SkillTag
                key={sk}
                label={sk}
                selected={selectedSkills.includes(sk)}
                onClick={() => toggleFilterTag(selectedSkills, setSelectedSkills, sk)}
              />
            ))}
          </div>
        </div>

        <div className="disc-sheet-block">
          <span className="p-field__label">Startup interests</span>
          <div className="disc-sheet-tags">
            {INTEREST_OPTIONS.map((interest) => (
              <SkillTag
                key={interest}
                label={interest}
                tone="accent"
                selected={selectedInterests.includes(interest)}
                onClick={() => toggleFilterTag(selectedInterests, setSelectedInterests, interest)}
              />
            ))}
          </div>
        </div>

        <div className="disc-sheet-actions">
          <Button variant="secondary" fullWidth onClick={resetAllFilters}>
            Reset
          </Button>
          <Button
            variant="primary"
            fullWidth
            onClick={() => {
              setFilterOpen(false);
              triggerBriefSkeleton();
            }}
          >
            Apply filters
          </Button>
        </div>
      </BottomSheet>

      {/* New Builder Post Composer Sheet (supports Photo & Video upload) */}
      <BottomSheet
        open={postSheetOpen}
        onClose={() => setPostSheetOpen(false)}
        title="Share a founder post"
        subtitle="Add build logs, photos, or short clips to the Feed"
      >
        <div className="disc-sheet-block">
          <span className="p-field__label">Post category</span>
          <div className="disc-sheet-tags">
            {(['Build log', 'Co-founder ask', 'Launch', 'Question'] as const).map((tag) => (
              <button
                key={tag}
                type="button"
                className={`disc-mini-chip pressable ${newPostTag === tag ? 'is-active' : ''}`}
                onClick={() => setNewPostTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <TextArea
          label="What are you working on?"
          placeholder="Share progress, demo snapshots, or ask for technical feedback..."
          value={newPostBody}
          onChange={(e) => setNewPostBody(e.target.value)}
        />

        <div className="disc-sheet-block">
          <span className="p-field__label">Photo or video (optional)</span>
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleMediaUpload}
          />
          <input
            ref={videoInputRef}
            type="file"
            accept="video/*"
            hidden
            onChange={handleMediaUpload}
          />
          <div className="disc-composer-media-bar">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              leftIcon={<ImagePlus size={14} />}
              onClick={() => photoInputRef.current?.click()}
            >
              Add photo
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              leftIcon={<Video size={14} />}
              onClick={() => videoInputRef.current?.click()}
            >
              Add video
            </Button>
          </div>

          {newPostMedia && (
            <div className="disc-composer-preview">
              {newPostMedia.type === 'video' ? (
                <video src={newPostMedia.url} controls playsInline muted />
              ) : (
                <img src={newPostMedia.url} alt="Selected upload preview" />
              )}
              <button
                type="button"
                className="disc-composer-preview__remove pressable"
                aria-label="Remove attached media"
                onClick={() => setNewPostMedia(undefined)}
              >
                <X size={14} />
              </button>
            </div>
          )}
        </div>

        {myStartups.length > 0 && (
          <div className="disc-sheet-block">
            <span className="p-field__label">Link a startup team (optional)</span>
            <div className="disc-sheet-tags">
              <button
                type="button"
                className={`disc-mini-chip pressable ${newPostStartupId === '' ? 'is-active' : ''}`}
                onClick={() => setNewPostStartupId('')}
              >
                Personal post
              </button>
              {myStartups.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  className={`disc-mini-chip pressable ${newPostStartupId === st.id ? 'is-active' : ''}`}
                  onClick={() => setNewPostStartupId(st.id)}
                >
                  {st.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <Button
          variant="primary"
          size="lg"
          fullWidth
          disabled={!newPostBody.trim() && !newPostMedia}
          onClick={handlePublishPost}
        >
          Publish post
        </Button>
      </BottomSheet>

      {/* Post Comments / Replies Sheet */}
      <BottomSheet
        open={activeCommentsPost !== null}
        onClose={() => setActiveCommentsPostId(null)}
        title="Thread replies"
        subtitle={
          activeCommentsPost
            ? `${resolveAuthor(activeCommentsPost.authorId).name} · ${activeCommentsPost.tag}`
            : ''
        }
      >
        {activeCommentsPost && (
          <div className="sec-sheet-stack">
            <div className="sec-sheet-box">
              <p className="t-body" style={{ fontSize: 13.5, lineHeight: 1.5 }}>
                {activeCommentsPost.body}
              </p>
            </div>

            <div className="disc-comment-list">
              {activeCommentsPost.comments.length > 0 ? (
                activeCommentsPost.comments.map((c) => (
                  <div key={c.id} className="disc-comment-item">
                    <Avatar src={c.authorAvatar} name={c.authorName} size={30} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                        <strong className="t-card" style={{ fontSize: 13.5 }}>
                          {c.authorName}
                        </strong>
                        <span className="t-mono t-small" style={{ fontSize: 11.5 }}>
                          {c.timestamp}
                        </span>
                      </div>
                      <p className="t-small" style={{ color: 'var(--text-primary)', marginTop: 2 }}>
                        {c.text}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="t-small">No replies yet. Start the conversation below.</p>
              )}
            </div>

            <form
              className="disc-comment-form"
              onSubmit={(e) => {
                e.preventDefault();
                handleSendReply();
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <Input
                  placeholder="Write a helpful reply..."
                  value={replyDraft}
                  onChange={(e) => setReplyDraft(e.target.value)}
                />
              </div>
              <Button
                type="submit"
                size="md"
                variant="primary"
                disabled={!replyDraft.trim()}
                leftIcon={<Send size={14} />}
              >
                Reply
              </Button>
            </form>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
