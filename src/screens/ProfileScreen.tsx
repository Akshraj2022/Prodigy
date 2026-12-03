import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Circle,
  Edit3,
  ExternalLink,
  Lock,
  Plus,
} from 'lucide-react';
import { INTEREST_OPTIONS, SKILL_OPTIONS } from '../data/mockData';
import { useAppState } from '../state/AppStateContext';
import { AvailabilityStatus, BuilderRole } from '../types/prodigy';
import { readImageFileAsDataUrl } from '../utils/imageUpload';
import { BottomSheet } from '../components/ui/OverlayUI';
import {
  Avatar,
  Button,
  Input,
  SkillTag,
  StatusPill,
  TextArea,
} from '../components/ui/Primitives';
import './FounderProfileScreen.css';
import './SecondaryScreens.css';

const ROLE_OPTIONS: BuilderRole[] = [
  'Developer',
  'Designer',
  'Marketer',
  'Product Builder',
  'Hardware',
  'ML Engineer',
];

const AVAILABILITY_OPTIONS: AvailabilityStatus[] = [
  'Full-time ready',
  '20 hrs/wk · Evenings',
  'Weekends · Exploring',
  'Open to co-found',
];

const REMOTE_OPTIONS: ('Remote' | 'Hybrid' | 'In-person')[] = ['Remote', 'Hybrid', 'In-person'];

export function ProfileScreen() {
  const {
    currentUser,
    startups,
    updateCurrentUser,
    addPortfolioProject,
    goBack,
    navigate,
    showToast,
  } = useAppState();

  const [editOpen, setEditOpen] = useState(false);
  const [editTab, setEditTab] = useState<'info' | 'skills' | 'project'>('info');

  // Edit profile state
  const [name, setName] = useState(currentUser.name);
  const [role, setRole] = useState<BuilderRole>(currentUser.role);
  const [location, setLocation] = useState(currentUser.location);
  const [remotePreference, setRemotePreference] = useState(currentUser.remotePreference);
  const [availability, setAvailability] = useState(currentUser.availability);
  const [headline, setHeadline] = useState(currentUser.headline);
  const [intro, setIntro] = useState(currentUser.intro);
  const [startupInterests, setStartupInterests] = useState(currentUser.startupInterests);
  const [lookingFor, setLookingFor] = useState(currentUser.lookingFor);
  const [editAvatar, setEditAvatar] = useState(currentUser.avatar);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Add portfolio project state (inside Edit sheet)
  const [projTitle, setProjTitle] = useState('');
  const [projRole, setProjRole] = useState('');
  const [projYear, setProjYear] = useState('2026');
  const [projMetrics, setProjMetrics] = useState('');
  const [projSummary, setProjSummary] = useState('');

  const myStartups = startups.filter((s) => s.isUserMember);

  // Private Founder Readiness calculation (moved from Home, visible only to the owner)
  const readinessChecklist = [
    { label: 'Core skills added', done: currentUser.skills.length >= 2, action: 'skills' as const },
    { label: 'Startup thesis written', done: currentUser.intro.length > 20, action: 'info' as const },
    { label: 'Previous project listed', done: currentUser.previousProjects.length >= 1, action: 'project' as const },
    { label: 'Joined or created startup', done: myStartups.length > 0, action: 'startup' as const },
    { label: 'Portfolio links verified', done: currentUser.portfolioLinks.length >= 2, action: 'info' as const },
  ];
  const completedCount = readinessChecklist.filter((i) => i.done).length;
  const completionPct = Math.round((completedCount / readinessChecklist.length) * 100);

  const openEditSheet = (tab: 'info' | 'skills' | 'project' = 'info') => {
    setName(currentUser.name);
    setRole(currentUser.role);
    setLocation(currentUser.location);
    setRemotePreference(currentUser.remotePreference);
    setAvailability(currentUser.availability);
    setHeadline(currentUser.headline);
    setIntro(currentUser.intro);
    setStartupInterests(currentUser.startupInterests);
    setLookingFor(currentUser.lookingFor);
    setEditAvatar(currentUser.avatar);
    setEditTab(tab);
    setEditOpen(true);
  };

  const handleAvatarUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    applyImmediately = false
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file, 360, true);
      if (applyImmediately) {
        updateCurrentUser({ avatar: dataUrl });
        showToast('Profile picture updated');
      } else {
        setEditAvatar(dataUrl);
        showToast('Photo selected — tap Save profile');
      }
    } catch {
      showToast('Could not read image file', 'info');
    }
    e.target.value = '';
  };

  const toggleSkill = (skill: string) => {
    const exists = currentUser.skills.includes(skill);
    updateCurrentUser({
      skills: exists
        ? currentUser.skills.filter((s) => s !== skill)
        : [...currentUser.skills, skill],
    });
  };

  const toggleInterest = (interest: string) => {
    const exists = currentUser.interests.includes(interest);
    updateCurrentUser({
      interests: exists
        ? currentUser.interests.filter((i) => i !== interest)
        : [...currentUser.interests, interest],
    });
  };

  const handleSaveProfile = () => {
    updateCurrentUser({
      name: name.trim() || currentUser.name,
      role,
      location: location.trim() || currentUser.location,
      remotePreference,
      availability,
      headline: headline.trim() || currentUser.headline,
      intro: intro.trim() || currentUser.intro,
      startupInterests: startupInterests.trim() || currentUser.startupInterests,
      lookingFor: lookingFor.trim() || currentUser.lookingFor,
      avatar: editAvatar || currentUser.avatar,
    });
    setEditOpen(false);
    showToast('Profile updated');
  };

  const handleAddProject = () => {
    if (!projTitle.trim()) return;
    addPortfolioProject({
      title: projTitle.trim(),
      role: projRole.trim() || 'Builder',
      year: projYear.trim() || '2026',
      metrics: projMetrics.trim() || 'Shipped prototype',
      summary: projSummary.trim() || 'Built and launched with early users.',
    });
    setProjTitle('');
    setProjRole('');
    setProjMetrics('');
    setProjSummary('');
    setEditOpen(false);
  };

  return (
    <div className="screen-scroll">
      <div className="screen-wrap">
        {/* Top editorial header matching public founder view — Edit button at top is the key distinction */}
        <header className="fp-header">
          <button
            type="button"
            className="icon-circle-btn pressable"
            aria-label="Go back"
            onClick={goBack}
          >
            <ArrowLeft size={18} />
          </button>

          <div className="screen-header__actions">
            <StatusPill label={currentUser.availability} tone="accent" />
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<Edit3 size={14} />}
              onClick={() => openEditSheet('info')}
            >
              Edit
            </Button>
          </div>
        </header>

        {/* Lead Identity Card — Mirrors how others view a Founder Dossier */}
        <section className="p-card fp-lead-card">
          <div className="prof-lead-top">
            <button
              type="button"
              className="onb-avatar-upload pressable"
              aria-label="Upload new profile picture"
              onClick={() => avatarInputRef.current?.click()}
            >
              <Avatar src={currentUser.avatar} name={currentUser.name} size={68} verified />
              <span className="onb-avatar-upload__cam">
                <Camera size={12} />
              </span>
            </button>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => handleAvatarUpload(e, !editOpen)}
            />

            <div className="prof-lead-meta">
              <div className="prof-identity__name">
                <h1 className="t-h1">{currentUser.name}</h1>
                <StatusPill label={`Age ${currentUser.age}`} tone="neutral" />
              </div>
              <p className="t-small">
                {currentUser.role} · {currentUser.location}
                {currentUser.location
                  .toLowerCase()
                  .includes(currentUser.remotePreference.toLowerCase())
                  ? ''
                  : ` · ${currentUser.remotePreference}`}
              </p>
            </div>
          </div>

          <p className="t-body" style={{ fontSize: 15, fontWeight: 500 }}>
            {currentUser.headline}
          </p>
          <p className="t-small">{currentUser.intro}</p>
        </section>

        {/* Private Founder Readiness Block — Only shown to the profile owner */}
        <section className="p-card prof-readiness-card" aria-label="Founder readiness private overview">
          <div className="prof-readiness-card__top">
            <div>
              <div className="prof-readiness-badge">
                <Lock size={11} />
                <span>Only shown to you</span>
              </div>
              <h2 className="t-card" style={{ marginTop: 6 }}>
                Founder readiness
              </h2>
              <p className="t-small">
                {completionPct === 100
                  ? 'Profile ready for co-founder matches'
                  : 'Complete your founder dossier to boost match visibility'}
              </p>
            </div>
            <span className="t-mono prof-readiness-pct">{completionPct}%</span>
          </div>

          <div className="prof-readiness-track" aria-hidden="true">
            <div className="prof-readiness-fill" style={{ width: `${completionPct}%` }} />
          </div>

          <div className="prof-readiness-list">
            {readinessChecklist.map((item) => (
              <button
                key={item.label}
                type="button"
                className="prof-readiness-item pressable"
                onClick={() => {
                  if (item.action === 'startup') {
                    navigate({ name: 'create-startup' });
                  } else {
                    openEditSheet(item.action);
                  }
                }}
              >
                {item.done ? (
                  <CheckCircle2 size={15} style={{ color: 'var(--status-green)', flexShrink: 0 }} />
                ) : (
                  <Circle size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                )}
                <span className={item.done ? 'is-done' : ''}>{item.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Startup Focus & Looking For — Mirrors FounderProfileScreen */}
        <section className="p-card fp-section-card">
          <div>
            <span className="t-label">Startup interests</span>
            <p className="t-body" style={{ marginTop: 6, fontSize: 14.5 }}>
              {currentUser.startupInterests}
            </p>
          </div>
          <div className="fp-looking-box">
            <span className="t-label" style={{ color: 'var(--accent-soft-ink)' }}>
              Looking for
            </span>
            <p className="t-body" style={{ marginTop: 4, fontSize: 14 }}>
              {currentUser.lookingFor}
            </p>
          </div>
        </section>

        {/* Core Skills & Interests — Mirrors FounderProfileScreen */}
        <section className="p-card fp-section-card">
          <h2 className="t-card">Skills & domains</h2>
          <div className="prof-tags">
            {currentUser.skills.map((skill) => (
              <SkillTag key={skill} label={skill} />
            ))}
            {currentUser.interests.map((interest) => (
              <SkillTag key={interest} label={interest} tone="accent" />
            ))}
          </div>
        </section>

        {/* Shipped Work / Previous Projects — Mirrors FounderProfileScreen */}
        <section className="p-card fp-section-card">
          <h2 className="t-card">Shipped work</h2>
          <div className="fp-projects-list">
            {currentUser.previousProjects.map((proj) => (
              <div key={proj.id} className="fp-project-item">
                <div className="fp-project-item__head">
                  <strong className="t-card" style={{ fontSize: 15 }}>
                    {proj.title}
                  </strong>
                  <span className="t-mono t-small">{proj.year}</span>
                </div>
                <span className="t-small" style={{ fontWeight: 500 }}>
                  {proj.role} · {proj.metrics}
                </span>
                <p className="t-small">{proj.summary}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Active Startups — Mirrors FounderProfileScreen */}
        {myStartups.length > 0 && (
          <section className="p-card fp-section-card">
            <h2 className="t-card">Active startups</h2>
            {myStartups.map((st) => (
              <button
                key={st.id}
                type="button"
                className="fp-startup-row pressable"
                onClick={() => navigate({ name: 'startup', startupId: st.id })}
              >
                <div
                  className="fp-startup-row__logo"
                  style={{ background: st.logoBg, color: st.logoInk }}
                >
                  {st.logoUrl ? (
                    <img
                      src={st.logoUrl}
                      alt={`${st.name} logo`}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        borderRadius: 'inherit',
                      }}
                    />
                  ) : (
                    st.monogram
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                  <strong className="t-card" style={{ fontSize: 15 }}>
                    {st.name}
                  </strong>
                  <p className="t-small">
                    {st.stage} · {st.members.length} members
                  </p>
                </div>
                <ArrowUpRight size={16} style={{ color: 'var(--text-muted)' }} />
              </button>
            ))}
          </section>
        )}

        {/* Portfolio Links — Mirrors FounderProfileScreen */}
        <section className="p-card fp-section-card">
          <h2 className="t-card">Links & portfolio</h2>
          <div className="fp-links-list">
            {currentUser.portfolioLinks.map((link) => (
              <button
                key={link.label + link.handle}
                type="button"
                className="prof-shortcut pressable"
                onClick={() => showToast(`Opened ${link.label}: ${link.handle}`, 'info')}
              >
                <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <strong style={{ fontSize: 14, color: 'var(--text-primary)' }}>
                    {link.label}
                  </strong>
                  <span className="t-mono t-small">{link.handle}</span>
                </span>
                <ExternalLink size={15} style={{ color: 'var(--text-muted)' }} />
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Edit Dossier Sheet — accessed from the top Edit button */}
      <BottomSheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit founder profile"
        subtitle="Update your public dossier, skills or shipped work"
      >
        <div className="prof-edit-tabs">
          <button
            type="button"
            className={`disc-mini-chip pressable ${editTab === 'info' ? 'is-active' : ''}`}
            onClick={() => setEditTab('info')}
          >
            Profile details
          </button>
          <button
            type="button"
            className={`disc-mini-chip pressable ${editTab === 'skills' ? 'is-active' : ''}`}
            onClick={() => setEditTab('skills')}
          >
            Skills & interests
          </button>
          <button
            type="button"
            className={`disc-mini-chip pressable ${editTab === 'project' ? 'is-active' : ''}`}
            onClick={() => setEditTab('project')}
          >
            Add project
          </button>
        </div>

        {editTab === 'info' && (
          <div className="sec-sheet-stack">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Avatar src={editAvatar} name={name || currentUser.name} size={52} />
              <div style={{ display: 'flex', gap: 8 }}>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  leftIcon={<Camera size={14} />}
                  onClick={() => avatarInputRef.current?.click()}
                >
                  Upload photo
                </Button>
                {editAvatar !== '/avatars/founder-kabir.jpg' && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setEditAvatar('/avatars/founder-kabir.jpg')}
                  >
                    Reset
                  </Button>
                )}
              </div>
            </div>

            <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} />

            <div className="disc-sheet-block">
              <span className="p-field__label">Primary role</span>
              <div className="prof-chip-wrap">
                {ROLE_OPTIONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={`disc-mini-chip pressable ${role === r ? 'is-active' : ''}`}
                    onClick={() => setRole(r)}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="prof-two-col">
              <Input
                label="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
              <div className="disc-sheet-block">
                <span className="p-field__label">Work style</span>
                <div className="prof-chip-wrap">
                  {REMOTE_OPTIONS.map((rm) => (
                    <button
                      key={rm}
                      type="button"
                      className={`disc-mini-chip pressable ${remotePreference === rm ? 'is-active' : ''}`}
                      onClick={() => setRemotePreference(rm)}
                    >
                      {rm}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="disc-sheet-block">
              <span className="p-field__label">Availability</span>
              <div className="prof-chip-wrap">
                {AVAILABILITY_OPTIONS.map((av) => (
                  <button
                    key={av}
                    type="button"
                    className={`disc-mini-chip pressable ${availability === av ? 'is-active' : ''}`}
                    onClick={() => setAvailability(av)}
                  >
                    {av}
                  </button>
                ))}
              </div>
            </div>

            <Input
              label="Headline"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
            />
            <TextArea
              label="Short introduction"
              value={intro}
              onChange={(e) => setIntro(e.target.value)}
            />
            <TextArea
              label="Startup focus"
              value={startupInterests}
              onChange={(e) => setStartupInterests(e.target.value)}
            />
            <TextArea
              label="What you're looking for"
              value={lookingFor}
              onChange={(e) => setLookingFor(e.target.value)}
            />

            <Button variant="primary" size="lg" fullWidth onClick={handleSaveProfile}>
              Save profile
            </Button>
          </div>
        )}

        {editTab === 'skills' && (
          <div className="sec-sheet-stack">
            <div className="disc-sheet-block">
              <span className="p-field__label">Core craft & skills</span>
              <div className="disc-sheet-tags">
                {SKILL_OPTIONS.map((sk) => (
                  <SkillTag
                    key={sk}
                    label={sk}
                    selected={currentUser.skills.includes(sk)}
                    onClick={() => toggleSkill(sk)}
                  />
                ))}
              </div>
            </div>

            <div className="disc-sheet-block">
              <span className="p-field__label">Sector interests</span>
              <div className="disc-sheet-tags">
                {INTEREST_OPTIONS.map((interest) => (
                  <SkillTag
                    key={interest}
                    label={interest}
                    tone="accent"
                    selected={currentUser.interests.includes(interest)}
                    onClick={() => toggleInterest(interest)}
                  />
                ))}
              </div>
            </div>

            <Button variant="primary" size="lg" fullWidth onClick={() => setEditOpen(false)}>
              Done
            </Button>
          </div>
        )}

        {editTab === 'project' && (
          <div className="sec-sheet-stack">
            <Input
              label="Project name"
              placeholder="e.g. TraceSync"
              value={projTitle}
              onChange={(e) => setProjTitle(e.target.value)}
            />
            <div className="prof-two-col">
              <Input
                label="Year"
                value={projYear}
                onChange={(e) => setProjYear(e.target.value)}
              />
              <Input
                label="Your role"
                placeholder="e.g. Lead Engineer"
                value={projRole}
                onChange={(e) => setProjRole(e.target.value)}
              />
            </div>
            <Input
              label="Outcome or metric"
              placeholder="e.g. 600 weekly users"
              value={projMetrics}
              onChange={(e) => setProjMetrics(e.target.value)}
            />
            <TextArea
              label="Summary"
              placeholder="What did you build and ship?"
              value={projSummary}
              onChange={(e) => setProjSummary(e.target.value)}
            />
            <Button
              variant="primary"
              size="lg"
              fullWidth
              leftIcon={<Plus size={16} />}
              onClick={handleAddProject}
            >
              Add to portfolio
            </Button>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
