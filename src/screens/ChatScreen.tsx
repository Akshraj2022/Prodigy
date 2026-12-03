import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Code2,
  Compass,
  Cpu,
  Globe,
  Layers,
  MessageSquare,
  Paperclip,
  Plus,
  Rocket,
  Search,
  Send,
  Upload,
  Zap,
} from 'lucide-react';
import { useAppState } from '../state/AppStateContext';
import { TeamChatThread } from '../types/prodigy';
import { readImageFileAsDataUrl } from '../utils/imageUpload';
import { BottomSheet } from '../components/ui/OverlayUI';
import {
  Avatar,
  Button,
  EmptyState,
  Input,
  StatusPill,
  TextArea,
} from '../components/ui/Primitives';
import './SecondaryScreens.css';

const QUICK_REPLIES = [
  'Shipped latest sprint commit',
  'Free for a 15m sync today',
  'Milestone ready for review',
];

const DEMO_GC_ICONS: { id: string; label: string; bg: string; icon: typeof Rocket }[] = [
  { id: 'layers', label: 'Layers', bg: '#27272E', icon: Layers },
  { id: 'cpu', label: 'Systems', bg: '#261E18', icon: Cpu },
  { id: 'globe', label: 'Network', bg: '#1D252C', icon: Globe },
  { id: 'rocket', label: 'Launch', bg: '#C43E00', icon: Rocket },
  { id: 'code', label: 'Build', bg: '#1F2937', icon: Code2 },
  { id: 'zap', label: 'Sprint', bg: '#38251B', icon: Zap },
  { id: 'briefcase', label: 'Venture', bg: '#18362B', icon: Briefcase },
  { id: 'compass', label: 'Explore', bg: '#2A2136', icon: Compass },
];

function GroupIconGraphic({
  thread,
  size = 48,
}: {
  thread: Pick<TeamChatThread, 'name' | 'logoUrl' | 'logoBg' | 'iconName' | 'monogram'>;
  size?: number;
}) {
  const demoEntry = DEMO_GC_ICONS.find((i) => i.id === thread.iconName);
  const DemoIcon = demoEntry?.icon;
  const bg = thread.logoBg || demoEntry?.bg || '#27272E';

  return (
    <div
      className="chat-thread-card__logo"
      style={{
        width: size,
        height: size,
        borderRadius: size <= 42 ? 12 : 14,
        background: bg,
        color: '#FFFFFF',
        fontSize: size <= 42 ? 14 : 16,
      }}
    >
      {thread.logoUrl ? (
        <img
          src={thread.logoUrl}
          alt={`${thread.name} icon`}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            borderRadius: 'inherit',
          }}
        />
      ) : DemoIcon ? (
        <DemoIcon size={size <= 42 ? 18 : 20} />
      ) : (
        thread.monogram
      )}
    </div>
  );
}

export function ChatScreen({ initialThreadId }: { initialThreadId?: string }) {
  const {
    chatThreads,
    founders,
    startups,
    currentUser,
    createChatThread,
    updateChatThread,
    sendChatMessage,
    markThreadRead,
    navigate,
    showToast,
  } = useAppState();

  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(initialThreadId || null);
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState('');
  const [attachedLabel, setAttachedLabel] = useState<string | undefined>(undefined);

  // Group Info & Members sheet (opened by tapping the GC icon in header)
  const [groupInfoOpen, setGroupInfoOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editIconName, setEditIconName] = useState<string | undefined>(undefined);
  const [editLogoUrl, setEditLogoUrl] = useState<string | undefined>(undefined);
  const [editLogoBg, setEditLogoBg] = useState('#27272E');
  const editIconInputRef = useRef<HTMLInputElement>(null);

  // Create New Group Chat sheet
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newIconName, setNewIconName] = useState<string>('rocket');
  const [newLogoUrl, setNewLogoUrl] = useState<string | undefined>(undefined);
  const [newLogoBg, setNewLogoBg] = useState('#C43E00');
  const newIconInputRef = useRef<HTMLInputElement>(null);

  const feedEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialThreadId) {
      setSelectedThreadId(initialThreadId);
    }
  }, [initialThreadId]);

  const activeThread = useMemo(
    () => chatThreads.find((t) => t.id === selectedThreadId) || null,
    [chatThreads, selectedThreadId]
  );

  useEffect(() => {
    if (activeThread && activeThread.unreadCount > 0) {
      markThreadRead(activeThread.id);
    }
  }, [activeThread, markThreadRead]);

  useEffect(() => {
    if (activeThread) {
      feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [activeThread?.id, activeThread?.messages.length]);

  const filteredThreads = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chatThreads;
    return chatThreads.filter((t) => {
      const last = t.messages[t.messages.length - 1];
      return (
        t.name.toLowerCase().includes(q) ||
        (t.description && t.description.toLowerCase().includes(q)) ||
        (last && last.text.toLowerCase().includes(q))
      );
    });
  }, [chatThreads, query]);

  const activeStartup = activeThread?.startupId
    ? startups.find((s) => s.id === activeThread.startupId)
    : undefined;

  const activeMembers = useMemo(() => {
    if (!activeThread) return [];
    return activeThread.memberIds
      .map((id) => (id === currentUser.id ? currentUser : founders.find((f) => f.id === id)))
      .filter((m): m is NonNullable<typeof m> => Boolean(m));
  }, [activeThread, currentUser, founders]);

  const openGroupInfo = () => {
    if (!activeThread) return;
    setEditName(activeThread.name);
    setEditDesc(activeThread.description || '');
    setEditIconName(activeThread.iconName);
    setEditLogoUrl(activeThread.logoUrl);
    setEditLogoBg(activeThread.logoBg);
    setGroupInfoOpen(true);
  };

  const handleOpenThread = (threadId: string) => {
    setSelectedThreadId(threadId);
    markThreadRead(threadId);
  };

  const handleSend = () => {
    if (!activeThread || (!draft.trim() && !attachedLabel)) return;
    sendChatMessage(activeThread.id, draft.trim(), attachedLabel);
    setDraft('');
    setAttachedLabel(undefined);
  };

  const handleUploadCustomIcon = async (
    e: React.ChangeEvent<HTMLInputElement>,
    mode: 'edit' | 'create'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file, 320, true);
      if (mode === 'edit') {
        setEditLogoUrl(dataUrl);
        setEditIconName(undefined);
      } else {
        setNewLogoUrl(dataUrl);
      }
      showToast('Custom group icon selected');
    } catch {
      showToast('Could not read icon file', 'info');
    }
    e.target.value = '';
  };

  const handleSaveGroupInfo = () => {
    if (!activeThread) return;
    updateChatThread(activeThread.id, {
      name: editName.trim() || activeThread.name,
      description: editDesc.trim(),
      iconName: editLogoUrl ? undefined : editIconName,
      logoUrl: editLogoUrl,
      logoBg: editLogoBg,
    });
    setGroupInfoOpen(false);
  };

  const handleCreateGroup = () => {
    if (!newName.trim()) return;
    const created = createChatThread({
      name: newName.trim(),
      description: newDesc.trim() || undefined,
      iconName: newLogoUrl ? undefined : newIconName,
      logoUrl: newLogoUrl,
      logoBg: newLogoBg,
    });
    setCreateOpen(false);
    setNewName('');
    setNewDesc('');
    setNewLogoUrl(undefined);
    setNewIconName('rocket');
    setSelectedThreadId(created.id);
  };

  if (activeThread) {
    return (
      <>
        <div className="chat-room-shell">
          {/* Fixed Room Header — tap GC icon to view members, group description & custom/demo icons */}
          <header className="chat-room-header">
            <button
              type="button"
              className="icon-circle-btn pressable"
              aria-label="Back to team chats"
              onClick={() => setSelectedThreadId(null)}
            >
              <ArrowLeft size={18} />
            </button>

            <button
              type="button"
              className="chat-gc-icon-btn pressable"
              aria-label="Open group members and description"
              onClick={openGroupInfo}
            >
              <GroupIconGraphic thread={activeThread} size={42} />
            </button>

            <div style={{ flex: 1, minWidth: 0 }}>
              <h1 className="t-card" style={{ fontSize: 16 }}>
                {activeThread.name}
              </h1>
              <p className="chat-room-desc">
                {activeThread.description || 'Tap group icon for members & description'}
              </p>
            </div>
          </header>

          {/* Scrollable Message Feed */}
          <div className="chat-feed" role="log" aria-label="Team group chat messages">
            {activeThread.messages.map((msg) => {
              const isMe = msg.senderId === currentUser.id;
              return (
                <div key={msg.id} className={`chat-msg ${isMe ? 'chat-msg--me' : ''}`}>
                  {!isMe && (
                    <button
                      type="button"
                      className="pressable"
                      aria-label={`View ${msg.senderName} profile`}
                      onClick={() => navigate({ name: 'founder', founderId: msg.senderId })}
                    >
                      <Avatar src={msg.senderAvatar} name={msg.senderName} size={30} />
                    </button>
                  )}

                  <div className="chat-msg__body">
                    <div className="chat-msg__meta">
                      {!isMe && (
                        <strong style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                          {msg.senderName.split(' ')[0]}
                        </strong>
                      )}
                      {!isMe && msg.senderRole && <span>· {msg.senderRole}</span>}
                      <span className="t-mono">{msg.timestamp}</span>
                    </div>

                    <div className="chat-bubble">
                      {msg.attachmentLabel && (
                        <span className="chat-bubble__attach">
                          <Paperclip size={12} />
                          {msg.attachmentLabel}
                        </span>
                      )}
                      <span>{msg.text}</span>
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={feedEndRef} />
          </div>

          {/* Docked Message Composer — always pinned right above bottom navigation bar */}
          <div className="chat-composer">
            <div className="chat-quick-chips">
              {QUICK_REPLIES.map((snippet) => (
                <button
                  key={snippet}
                  type="button"
                  className="disc-mini-chip pressable"
                  onClick={() => setDraft(snippet)}
                >
                  {snippet}
                </button>
              ))}
              {activeStartup && activeStartup.milestones[0] && (
                <button
                  type="button"
                  className={`disc-mini-chip pressable ${attachedLabel ? 'is-active' : ''}`}
                  onClick={() =>
                    setAttachedLabel((prev) =>
                      prev ? undefined : `Milestone: ${activeStartup.milestones[0].title}`
                    )
                  }
                >
                  <Paperclip size={11} style={{ marginRight: 4 }} />
                  {attachedLabel ? 'Remove milestone' : 'Attach milestone'}
                </button>
              )}
            </div>

            {attachedLabel && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <StatusPill label={attachedLabel} tone="accent" />
              </div>
            )}

            <form
              className="chat-composer__row"
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
            >
              <input
                type="text"
                className="chat-composer__input"
                placeholder={`Message ${activeThread.name}...`}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <button
                type="submit"
                className="chat-send-btn pressable"
                aria-label="Send message"
                disabled={!draft.trim() && !attachedLabel}
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>

        {/* Group Info, Icon Picker, Description & Members Sheet (opened by tapping the GC icon) */}
        <BottomSheet
          open={groupInfoOpen}
          onClose={() => setGroupInfoOpen(false)}
          title="Group info & members"
          subtitle={`${activeMembers.length} members in ${activeThread.name}`}
        >
          <div className="sec-sheet-stack">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <GroupIconGraphic
                thread={{
                  name: editName || activeThread.name,
                  logoUrl: editLogoUrl,
                  logoBg: editLogoBg,
                  iconName: editIconName,
                  monogram: activeThread.monogram,
                }}
                size={54}
              />
              <input
                ref={editIconInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => handleUploadCustomIcon(e, 'edit')}
              />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  leftIcon={<Upload size={14} />}
                  onClick={() => editIconInputRef.current?.click()}
                >
                  Custom icon
                </Button>
                {editLogoUrl && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setEditLogoUrl(undefined)}
                  >
                    Use icon
                  </Button>
                )}
              </div>
            </div>

            <div className="disc-sheet-block">
              <span className="p-field__label">Demo icons</span>
              <div className="chat-icon-grid">
                {DEMO_GC_ICONS.map((opt) => {
                  const IconComp = opt.icon;
                  const active = !editLogoUrl && editIconName === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`chat-demo-icon-btn pressable ${active ? 'is-active' : ''}`}
                      onClick={() => {
                        setEditLogoUrl(undefined);
                        setEditIconName(opt.id);
                        setEditLogoBg(opt.bg);
                      }}
                    >
                      <IconComp size={16} />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <Input
              label="Group name"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
            />

            <TextArea
              label="Group description"
              placeholder="Describe what this team group chat is for..."
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
            />

            <Button variant="primary" fullWidth onClick={handleSaveGroupInfo}>
              Save group details
            </Button>

            <div className="disc-sheet-block" style={{ paddingTop: 4 }}>
              <span className="p-field__label">Members ({activeMembers.length})</span>
              <div className="chat-members-list">
                {activeMembers.map((member) => {
                  const isMe = member.id === currentUser.id;
                  return (
                    <button
                      key={member.id}
                      type="button"
                      className="chat-member-row pressable"
                      onClick={() => {
                        setGroupInfoOpen(false);
                        navigate(isMe ? { name: 'profile' } : { name: 'founder', founderId: member.id });
                      }}
                    >
                      <Avatar src={member.avatar} name={member.name} size={34} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <strong className="t-card" style={{ fontSize: 14, display: 'block' }}>
                          {isMe ? `${member.name} (You)` : member.name}
                        </strong>
                        <span className="t-small" style={{ fontSize: 12 }}>
                          {member.role} · {member.location}
                        </span>
                      </div>
                      <ArrowUpRight size={15} style={{ color: 'var(--text-muted)' }} />
                    </button>
                  );
                })}
              </div>
            </div>

            {activeStartup && (
              <Button
                variant="secondary"
                fullWidth
                rightIcon={<ArrowUpRight size={15} />}
                onClick={() => {
                  setGroupInfoOpen(false);
                  navigate({ name: 'startup', startupId: activeStartup.id });
                }}
              >
                Open {activeStartup.name} workspace
              </Button>
            )}
          </div>
        </BottomSheet>
      </>
    );
  }

  return (
    <div className="screen-scroll">
      <div className="screen-wrap">
        <header className="screen-header">
          <div>
            <h1 className="t-h1">Team chat</h1>
            <p className="t-small">Group channels for your startup teams</p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            leftIcon={<Plus size={14} />}
            onClick={() => setCreateOpen(true)}
          >
            New group
          </Button>
        </header>

        <Input
          placeholder="Search team group chats..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          leftIcon={<Search size={17} />}
        />

        {/* Minimal Thread Cards: Group Icon + Group Name + Recent Message ONLY */}
        <div className="sec-list">
          {filteredThreads.length > 0 ? (
            filteredThreads.map((thread) => {
              const lastMsg = thread.messages[thread.messages.length - 1];
              return (
                <button
                  key={thread.id}
                  type="button"
                  className="p-card p-card--interactive chat-thread-card pressable"
                  onClick={() => handleOpenThread(thread.id)}
                >
                  <GroupIconGraphic thread={thread} size={48} />

                  <div className="chat-thread-card__meta">
                    <strong className="t-card" style={{ fontSize: 15.5 }}>
                      {thread.name}
                    </strong>
                    <p className="chat-thread-card__preview">
                      {lastMsg
                        ? `${lastMsg.senderId === currentUser.id ? 'You' : lastMsg.senderName.split(' ')[0]}: ${lastMsg.text}`
                        : 'No messages yet'}
                    </p>
                  </div>
                </button>
              );
            })
          ) : (
            <EmptyState
              icon={<MessageSquare size={20} />}
              title="No matching team chats"
              body="Create a new group chat or clear your search."
              actionLabel="Create group chat"
              onAction={() => setCreateOpen(true)}
            />
          )}
        </div>
      </div>

      {/* New Group Chat Sheet with Demo Icons, Custom Icon Upload & Group Description */}
      <BottomSheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New group chat"
        subtitle="Pick an icon, name your group, and add a description"
      >
        <div className="sec-sheet-stack">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <GroupIconGraphic
              thread={{
                name: newName || 'New Group',
                logoUrl: newLogoUrl,
                logoBg: newLogoBg,
                iconName: newLogoUrl ? undefined : newIconName,
                monogram: 'GC',
              }}
              size={54}
            />
            <input
              ref={newIconInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => handleUploadCustomIcon(e, 'create')}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                leftIcon={<Upload size={14} />}
                onClick={() => newIconInputRef.current?.click()}
              >
                Upload custom icon
              </Button>
              {newLogoUrl && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setNewLogoUrl(undefined)}
                >
                  Reset
                </Button>
              )}
            </div>
          </div>

          <div className="disc-sheet-block">
            <span className="p-field__label">Demo icons</span>
            <div className="chat-icon-grid">
              {DEMO_GC_ICONS.map((opt) => {
                const IconComp = opt.icon;
                const active = !newLogoUrl && newIconName === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`chat-demo-icon-btn pressable ${active ? 'is-active' : ''}`}
                    onClick={() => {
                      setNewLogoUrl(undefined);
                      setNewIconName(opt.id);
                      setNewLogoBg(opt.bg);
                    }}
                  >
                    <IconComp size={16} />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <Input
            label="Group name"
            placeholder="e.g. Seed Pitch Sprint"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />

          <TextArea
            label="Group description"
            placeholder="What will your team collaborate on here?"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
          />

          <Button
            variant="primary"
            size="lg"
            fullWidth
            disabled={!newName.trim()}
            onClick={handleCreateGroup}
          >
            Create group chat
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
