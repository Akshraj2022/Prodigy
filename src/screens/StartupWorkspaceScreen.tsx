import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Circle,
  Edit3,
  Globe,
  Plus,
  Send,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { useAppState } from '../state/AppStateContext';
import { StartupStage } from '../types/prodigy';
import { readImageFileAsDataUrl } from '../utils/imageUpload';
import { BottomSheet } from '../components/ui/OverlayUI';
import {
  Avatar,
  Button,
  Input,
  SegmentedTabs,
  SkillTag,
  StatusPill,
  TextArea,
} from '../components/ui/Primitives';
import './StartupWorkspaceScreen.css';

const STAGES: StartupStage[] = ['Idea', 'Prototype', 'MVP Live', 'Pre-seed'];

export function StartupWorkspaceScreen({ startupId }: { startupId: string }) {
  const {
    startups,
    founders,
    goBack,
    navigate,
    toggleMilestone,
    addMilestone,
    inviteMemberToStartup,
    postStartupUpdate,
    updateStartup,
    showToast,
  } = useAppState();

  const startup = startups.find((s) => s.id === startupId) || startups[0];
  const [tab, setTab] = useState<'overview' | 'milestones' | 'activity'>('overview');

  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [newMilestoneDue, setNewMilestoneDue] = useState('');
  const [updateText, setUpdateText] = useState('');

  // Invite sheet state
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteRole, setInviteRole] = useState('Founding Engineer');

  // Edit sheet state
  const [editOpen, setEditOpen] = useState(false);
  const [editDesc, setEditDesc] = useState(startup.description);
  const [editProblem, setEditProblem] = useState(startup.problemSolved);
  const [editStage, setEditStage] = useState<StartupStage>(startup.stage);
  const [editWebsite, setEditWebsite] = useState(startup.website || '');
  const [editLogoUrl, setEditLogoUrl] = useState<string | undefined>(startup.logoUrl);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const completedMs = startup.milestones.filter((m) => m.completed).length;

  const invitableFounders = founders.filter(
    (f) => !startup.members.some((m) => m.founderId === f.id)
  );

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMilestoneTitle.trim()) return;
    addMilestone(startup.id, newMilestoneTitle, newMilestoneDue);
    setNewMilestoneTitle('');
    setNewMilestoneDue('');
  };

  const handlePostActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!updateText.trim()) return;
    postStartupUpdate(startup.id, updateText);
    setUpdateText('');
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file, 320, false);
      setEditLogoUrl(dataUrl);
      showToast('Logo ready — tap Save changes');
    } catch {
      showToast('Could not read logo file', 'info');
    }
    e.target.value = '';
  };

  const handleSaveEdit = () => {
    updateStartup(startup.id, {
      description: editDesc,
      tagline: editDesc.slice(0, 88),
      problemSolved: editProblem,
      stage: editStage,
      website: editWebsite.trim() || undefined,
      logoUrl: editLogoUrl,
    });
    setEditOpen(false);
  };

  return (
    <div className="screen-scroll">
      <div className="screen-wrap">
        <header className="sw-header">
          <button
            type="button"
            className="icon-circle-btn pressable"
            aria-label="Go back"
            onClick={goBack}
          >
            <ArrowLeft size={18} />
          </button>

          <div className="sw-header__actions">
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<Edit3 size={14} />}
              onClick={() => {
                setEditDesc(startup.description);
                setEditProblem(startup.problemSolved);
                setEditStage(startup.stage);
                setEditWebsite(startup.website || '');
                setEditLogoUrl(startup.logoUrl);
                setEditOpen(true);
              }}
            >
              Edit
            </Button>
            <Button
              size="sm"
              variant="primary"
              leftIcon={<UserPlus size={14} />}
              onClick={() => setInviteOpen(true)}
            >
              Invite
            </Button>
          </div>
        </header>

        {/* Venture Identity Banner */}
        <section className="p-card p-card--obsidian sw-hero">
          <div className="sw-hero__top">
            <div
              className="sw-hero__logo"
              style={{
                background: startup.logoBg,
                color: '#FFFFFF',
              }}
            >
              {startup.logoUrl ? (
                <img
                  src={startup.logoUrl}
                  alt={`${startup.name} logo`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }}
                />
              ) : (
                startup.monogram
              )}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="sw-hero__title-row">
                <h1 className="t-h1" style={{ color: 'var(--emphasis-text)' }}>
                  {startup.name}
                </h1>
                <StatusPill label={startup.stage} tone="accent" />
              </div>
              <p className="t-small" style={{ color: 'var(--emphasis-muted)', marginTop: 2 }}>
                {startup.industry} · {startup.location}
              </p>
            </div>
          </div>

          <p className="sw-hero__tagline">{startup.tagline}</p>

          <div className="sw-hero__stats">
            <div>
              <span className="sw-hero__stat-label">Members</span>
              <strong className="t-mono sw-hero__stat-val">{startup.members.length}</strong>
            </div>
            <div>
              <span className="sw-hero__stat-label">Milestones</span>
              <strong className="t-mono sw-hero__stat-val">
                {completedMs}/{startup.milestones.length}
              </strong>
            </div>
            <div>
              <span className="sw-hero__stat-label">Open roles</span>
              <strong className="t-mono sw-hero__stat-val">{startup.requiredRoles.length}</strong>
            </div>
          </div>
        </section>

        <SegmentedTabs
          value={tab}
          onChange={setTab}
          options={[
            { id: 'overview', label: 'Overview' },
            { id: 'milestones', label: 'Milestones', count: startup.milestones.length },
            { id: 'activity', label: 'Activity', count: startup.activityFeed.length },
          ]}
        />

        {tab === 'overview' && (
          <div className="sw-stack">
            <section className="p-card sw-card">
              <span className="t-label">Problem & thesis</span>
              <p className="t-body" style={{ fontSize: 14.5 }}>
                {startup.problemSolved}
              </p>
              <p className="t-small">{startup.description}</p>
              {startup.website && (
                <button
                  type="button"
                  className="sw-website-btn pressable"
                  onClick={() => {
                    navigator.clipboard?.writeText(startup.website || '').catch(() => {});
                    showToast(`Copied ${startup.website}`, 'info');
                  }}
                >
                  <Globe size={14} />
                  <span>{startup.website.replace(/^https?:\/\//, '')}</span>
                  <ArrowUpRight size={14} />
                </button>
              )}
            </section>

            {/* Team members & responsibilities */}
            <section className="p-card sw-card">
              <div className="sw-card__head">
                <h2 className="t-card">Team & responsibilities</h2>
                <button
                  type="button"
                  className="p-section-head__btn pressable"
                  onClick={() => setInviteOpen(true)}
                >
                  + Add member
                </button>
              </div>

              <div className="sw-members-list">
                {startup.members.map((m) => (
                  <button
                    key={m.founderId}
                    type="button"
                    className="sw-member-row pressable"
                    onClick={() => navigate({ name: 'founder', founderId: m.founderId })}
                  >
                    <Avatar src={m.avatar} name={m.name} size={42} />
                    <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                      <div className="sw-member-row__top">
                        <strong className="t-card" style={{ fontSize: 14.5 }}>
                          {m.name}
                        </strong>
                        <span className="t-label" style={{ fontSize: 12 }}>
                          {m.roleTitle}
                        </span>
                      </div>
                      <p className="t-small" style={{ marginTop: 2 }}>
                        {m.responsibility}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Open Roles & Needed Skills */}
            <section className="p-card sw-card">
              <h2 className="t-card">Recruiting roles & skills</h2>
              <div className="sw-tag-row">
                {startup.requiredRoles.map((r) => (
                  <SkillTag key={r} label={r} tone="accent" />
                ))}
                {startup.skillsNeeded.map((sk) => (
                  <SkillTag key={sk} label={sk} />
                ))}
              </div>
            </section>
          </div>
        )}

        {tab === 'milestones' && (
          <div className="sw-stack">
            <section className="p-card sw-card">
              <div className="sw-card__head">
                <h2 className="t-card">Sprint milestones</h2>
                <span className="t-mono t-small">
                  {completedMs} of {startup.milestones.length} done
                </span>
              </div>
              <div className="sw-milestone-list">
                {startup.milestones.map((ms) => (
                  <button
                    key={ms.id}
                    type="button"
                    className={`sw-milestone-row pressable ${ms.completed ? 'is-done' : ''}`}
                    onClick={() => toggleMilestone(startup.id, ms.id)}
                  >
                    {ms.completed ? (
                      <CheckCircle2 size={18} style={{ color: 'var(--status-green)', flexShrink: 0 }} />
                    ) : (
                      <Circle size={18} style={{ color: 'var(--ink-muted)', flexShrink: 0 }} />
                    )}
                    <div style={{ flex: 1, textAlign: 'left' }}>
                      <p className="sw-milestone-row__title">{ms.title}</p>
                      <span className="t-small" style={{ fontSize: 12.5 }}>
                        {ms.owner} · Due {ms.due}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            <form className="p-card sw-card" onSubmit={handleAddMilestone}>
              <h3 className="t-card">Add milestone</h3>
              <Input
                placeholder="e.g. Ship beta invite flow"
                value={newMilestoneTitle}
                onChange={(e) => setNewMilestoneTitle(e.target.value)}
              />
              <div className="sw-inline-form">
                <Input
                  placeholder="Due (e.g. Jan 10)"
                  value={newMilestoneDue}
                  onChange={(e) => setNewMilestoneDue(e.target.value)}
                />
                <Button type="submit" variant="primary" leftIcon={<Plus size={15} />}>
                  Add
                </Button>
              </div>
            </form>
          </div>
        )}

        {tab === 'activity' && (
          <div className="sw-stack">
            <form className="p-card sw-post-box" onSubmit={handlePostActivity}>
              <Input
                placeholder="Post a build log or milestone update..."
                value={updateText}
                onChange={(e) => setUpdateText(e.target.value)}
              />
              <Button type="submit" variant="primary" leftIcon={<Send size={14} />}>
                Post
              </Button>
            </form>

            <section className="p-card sw-card">
              <div className="sw-feed-list">
                {startup.activityFeed.map((item) => (
                  <div key={item.id} className="sw-feed-row">
                    <img
                      src={item.actorAvatar}
                      alt={item.actorName}
                      className="sw-feed-row__avatar"
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p className="t-body" style={{ fontSize: 14 }}>
                        <strong style={{ fontWeight: 500 }}>{item.actorName}</strong> {item.action}
                      </p>
                      <span className="t-small" style={{ fontSize: 12.5 }}>
                        {item.tag} · {item.timestamp}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>

      {/* Invite Members Sheet */}
      <BottomSheet
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title={`Invite to ${startup.name}`}
        subtitle="Select a builder and assign their starting role"
      >
        <Input
          label="Role title for invite"
          value={inviteRole}
          onChange={(e) => setInviteRole(e.target.value)}
        />
        <div className="sw-invite-list">
          {invitableFounders.map((f) => (
            <div key={f.id} className="sw-invite-row">
              <Avatar src={f.avatar} name={f.name} size={40} verified={f.verified} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong className="t-card" style={{ fontSize: 14.5 }}>
                  {f.name}
                </strong>
                <p className="t-small">{f.role} · {f.location}</p>
              </div>
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  inviteMemberToStartup(startup.id, f, inviteRole);
                  setInviteOpen(false);
                }}
              >
                Invite
              </Button>
            </div>
          ))}
        </div>
      </BottomSheet>

      {/* Edit Startup Sheet */}
      <BottomSheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={`Edit ${startup.name}`}
        subtitle="Update logo, venture profile & current stage"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            className="sw-hero__logo"
            style={{ background: startup.logoBg, color: '#FFFFFF' }}
          >
            {editLogoUrl ? (
              <img
                src={editLogoUrl}
                alt={startup.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }}
              />
            ) : (
              startup.monogram
            )}
          </div>
          <div style={{ flex: 1, display: 'flex', gap: 8, alignItems: 'center' }}>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              leftIcon={<Upload size={14} />}
              onClick={() => logoInputRef.current?.click()}
            >
              Upload logo
            </Button>
            {editLogoUrl && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                leftIcon={<X size={14} />}
                onClick={() => setEditLogoUrl(undefined)}
              >
                Remove
              </Button>
            )}
            <input
              ref={logoInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleLogoUpload}
            />
          </div>
        </div>
        <TextArea
          label="Description"
          value={editDesc}
          onChange={(e) => setEditDesc(e.target.value)}
        />
        <TextArea
          label="Problem being solved"
          value={editProblem}
          onChange={(e) => setEditProblem(e.target.value)}
        />
        <div className="cs-field-block">
          <span className="p-field__label">Stage</span>
          <div className="cs-stage-grid">
            {STAGES.map((st) => (
              <button
                key={st}
                type="button"
                className={`cs-stage-btn pressable ${editStage === st ? 'is-active' : ''}`}
                onClick={() => setEditStage(st)}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
        <Input
          label="Website"
          value={editWebsite}
          onChange={(e) => setEditWebsite(e.target.value)}
        />
        <Button variant="primary" size="lg" fullWidth onClick={handleSaveEdit}>
          Save changes
        </Button>
      </BottomSheet>
    </div>
  );
}
