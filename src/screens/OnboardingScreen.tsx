import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Camera, Check } from 'lucide-react';
import {
  COFOUNDER_ROLE_OPTIONS,
  INITIAL_ONBOARDING_DRAFT,
  INTEREST_OPTIONS,
  SKILL_OPTIONS,
} from '../data/mockData';
import { useAppState } from '../state/AppStateContext';
import { AvailabilityStatus, OnboardingDraft } from '../types/prodigy';
import { readImageFileAsDataUrl } from '../utils/imageUpload';
import {
  Button,
  Input,
  ProdigyLogo,
  SkillTag,
  TextArea,
} from '../components/ui/Primitives';
import './OnboardingScreen.css';

const COMMITMENTS: AvailabilityStatus[] = [
  'Full-time ready',
  '20 hrs/wk · Evenings',
  'Weekends · Exploring',
  'Open to co-found',
];

const WORK_MODES: ('Remote' | 'Hybrid' | 'In-person')[] = ['Remote', 'Hybrid', 'In-person'];

export function OnboardingScreen() {
  const { completeOnboarding, founders, showToast } = useAppState();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<OnboardingDraft>(INITIAL_ONBOARDING_DRAFT);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file, 360, true);
      setDraft((p) => ({ ...p, avatar: dataUrl }));
      showToast('Profile photo updated');
    } catch {
      showToast('Could not read image file', 'info');
    }
    e.target.value = '';
  };

  const toggleItem = (
    key: 'interests' | 'skills' | 'cofounderRoles',
    value: string
  ) => {
    setDraft((prev) => {
      const list = prev[key];
      return {
        ...prev,
        [key]: list.includes(value)
          ? list.filter((i) => i !== value)
          : [...list, value],
      };
    });
  };

  const canAdvance = () => {
    if (step === 1) return draft.interests.length > 0;
    if (step === 2) return draft.skills.length > 0;
    if (step === 3) return draft.cofounderRoles.length > 0;
    if (step === 4) return draft.name.trim().length > 1;
    return true;
  };

  const totalSteps = 5;

  return (
    <div className="screen-scroll screen-scroll--no-nav onb-root">
      <div className="screen-wrap onb-wrap">
        {step > 0 && (
          <div className="onb-topbar">
            <button
              type="button"
              className="icon-circle-btn pressable"
              aria-label="Previous step"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
            >
              <ArrowLeft size={18} />
            </button>

            <div className="onb-progress" aria-label={`Step ${step + 1} of ${totalSteps}`}>
              {Array.from({ length: totalSteps }).map((_, i) => (
                <span
                  key={i}
                  className={`onb-progress__bar ${i <= step ? 'is-filled' : ''}`}
                />
              ))}
            </div>

            <button
              type="button"
              className="onb-skip pressable"
              onClick={() => completeOnboarding(draft)}
            >
              Skip
            </button>
          </div>
        )}

        {step === 0 && (
          <div className="onb-welcome">
            <div className="onb-hero-card">
              <div className="onb-hero-card__grid" aria-hidden="true" />
              <div className="onb-hero-card__top">
                <ProdigyLogo size={114} />
                <span className="onb-stage-chip t-mono">18–25 FOUNDERS</span>
              </div>

              <div className="onb-hero-card__brand">
                <h1 className="onb-word-title">PRODIGY</h1>
                <p className="onb-tagline">Where young founders are made.</p>
              </div>

              <div className="onb-hero-card__roster">
                <div className="onb-avatar-cluster">
                  {founders.slice(1, 5).map((f) => (
                    <img key={f.id} src={f.avatar} alt={f.name} />
                  ))}
                </div>
                <span className="onb-roster-copy">
                  Co-founders, startup teams, group chat & builder perks in one workspace.
                </span>
              </div>
            </div>

            <div className="onb-pillars">
              <div className="onb-pillar">
                <span className="t-mono onb-pillar__num">01</span>
                <div>
                  <h2 className="t-card">Find complementary builders</h2>
                  <p className="t-small">
                    Pair with young engineers, designers, and GTM operators verified by shipped work.
                  </p>
                </div>
              </div>
              <div className="onb-pillar">
                <span className="t-mono onb-pillar__num">02</span>
                <div>
                  <h2 className="t-card">Build startups & perks together</h2>
                  <p className="t-small">
                    Manage milestones, collaborate in team group chat, and unlock startup credits.
                  </p>
                </div>
              </div>
            </div>

            <div className="onb-footer-actions">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                rightIcon={<ArrowRight size={17} />}
                onClick={() => setStep(1)}
              >
                Build your founder profile
              </Button>
              <Button
                variant="ghost"
                size="md"
                fullWidth
                onClick={() => completeOnboarding(draft)}
              >
                Enter prototype directly
              </Button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="onb-step">
            <div className="onb-step__head">
              <span className="t-mono onb-step__kicker">Step 2 of 5</span>
              <h1 className="t-hero">What are you interested in building?</h1>
              <p className="t-small">
                Pick the sectors you want to explore. We use this to surface relevant co-founders and grants.
              </p>
            </div>

            <div className="onb-chip-grid">
              {INTEREST_OPTIONS.map((item) => (
                <SkillTag
                  key={item}
                  label={item}
                  selected={draft.interests.includes(item)}
                  onClick={() => toggleItem('interests', item)}
                />
              ))}
            </div>

            <div className="onb-step__foot">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                disabled={!canAdvance()}
                rightIcon={<ArrowRight size={17} />}
                onClick={() => setStep(2)}
              >
                Continue ({draft.interests.length} selected)
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="onb-step">
            <div className="onb-step__head">
              <span className="t-mono onb-step__kicker">Step 3 of 5</span>
              <h1 className="t-hero">What skills do you bring?</h1>
              <p className="t-small">
                Highlight the craft you execute day-to-day on a founding team or freelance sprint.
              </p>
            </div>

            <div className="onb-chip-grid">
              {SKILL_OPTIONS.map((item) => (
                <SkillTag
                  key={item}
                  label={item}
                  selected={draft.skills.includes(item)}
                  tone={draft.skills.includes(item) ? 'accent' : 'neutral'}
                  onClick={() => toggleItem('skills', item)}
                />
              ))}
            </div>

            <div className="onb-step__foot">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                disabled={!canAdvance()}
                rightIcon={<ArrowRight size={17} />}
                onClick={() => setStep(3)}
              >
                Continue ({draft.skills.length} selected)
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="onb-step">
            <div className="onb-step__head">
              <span className="t-mono onb-step__kicker">Step 4 of 5</span>
              <h1 className="t-hero">Who are you looking to build with?</h1>
              <p className="t-small">
                Set your co-founder search, weekly pace, and collaboration setup.
              </p>
            </div>

            <div className="onb-block">
              <span className="p-field__label">Co-founder roles needed</span>
              <div className="onb-chip-grid">
                {COFOUNDER_ROLE_OPTIONS.map((role) => (
                  <SkillTag
                    key={role}
                    label={role}
                    selected={draft.cofounderRoles.includes(role)}
                    onClick={() => toggleItem('cofounderRoles', role)}
                  />
                ))}
              </div>
            </div>

            <div className="onb-block">
              <span className="p-field__label">Your availability</span>
              <div className="onb-choice-list">
                {COMMITMENTS.map((c) => {
                  const active = draft.commitment === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      className={`onb-choice pressable ${active ? 'is-active' : ''}`}
                      onClick={() => setDraft((p) => ({ ...p, commitment: c }))}
                    >
                      <span>{c}</span>
                      {active && <Check size={16} />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="onb-block">
              <span className="p-field__label">Working preference</span>
              <div className="onb-mode-row">
                {WORK_MODES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`onb-mode-pill pressable ${draft.remotePreference === m ? 'is-active' : ''}`}
                    onClick={() => setDraft((p) => ({ ...p, remotePreference: m }))}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="onb-step__foot">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                disabled={!canAdvance()}
                rightIcon={<ArrowRight size={17} />}
                onClick={() => setStep(4)}
              >
                Review founder profile
              </Button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="onb-step">
            <div className="onb-step__head">
              <span className="t-mono onb-step__kicker">Step 5 of 5</span>
              <h1 className="t-hero">Your founder profile</h1>
              <p className="t-small">
                This card is how other young builders and project clients evaluate partnering with you.
              </p>
            </div>

            <div className="p-card onb-preview-card">
              <div className="onb-preview-card__top">
                <button
                  type="button"
                  className="onb-avatar-upload pressable"
                  aria-label="Upload profile photo"
                  onClick={() => avatarInputRef.current?.click()}
                >
                  <img
                    src={draft.avatar || '/avatars/founder-kabir.jpg'}
                    alt={draft.name}
                    className="onb-preview-card__avatar"
                  />
                  <span className="onb-avatar-upload__cam">
                    <Camera size={12} />
                  </span>
                </button>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 className="t-card">{draft.name || 'Your Name'}</h3>
                  <p className="t-small">
                    Age {draft.age} · {draft.location || 'Remote'}
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  leftIcon={<Camera size={14} />}
                  onClick={() => avatarInputRef.current?.click()}
                >
                  Photo
                </Button>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleAvatarUpload}
                />
              </div>
              <p className="t-body" style={{ fontSize: 14.5 }}>
                {draft.headline}
              </p>
              <div className="onb-chip-grid">
                {draft.skills.slice(0, 4).map((s) => (
                  <SkillTag key={s} label={s} />
                ))}
              </div>
            </div>

            <div className="onb-form-stack">
              <Input
                label="Full name"
                value={draft.name}
                onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
              />
              <div className="onb-two-col">
                <Input
                  label="Age (18–25)"
                  type="number"
                  min={18}
                  max={25}
                  value={draft.age}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, age: Math.min(25, Math.max(18, Number(e.target.value) || 21)) }))
                  }
                />
                <Input
                  label="City & mode"
                  value={draft.location}
                  onChange={(e) => setDraft((p) => ({ ...p, location: e.target.value }))}
                />
              </div>
              <Input
                label="One-line builder focus"
                value={draft.headline}
                onChange={(e) => setDraft((p) => ({ ...p, headline: e.target.value }))}
              />
              <TextArea
                label="Short introduction"
                value={draft.intro}
                onChange={(e) => setDraft((p) => ({ ...p, intro: e.target.value }))}
              />
              <Input
                label="Portfolio or GitHub link"
                value={draft.portfolioUrl}
                onChange={(e) => setDraft((p) => ({ ...p, portfolioUrl: e.target.value }))}
              />
            </div>

            <div className="onb-step__foot">
              <Button
                variant="accent"
                size="lg"
                fullWidth
                disabled={!canAdvance()}
                rightIcon={<ArrowRight size={17} />}
                onClick={() => completeOnboarding(draft)}
              >
                Enter PRODIGY
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
