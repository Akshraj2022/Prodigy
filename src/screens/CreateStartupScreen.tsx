import { useRef, useState } from 'react';
import { ArrowRight, Check, Plus, Rocket, Upload, X } from 'lucide-react';
import {
  COFOUNDER_ROLE_OPTIONS,
  INTEREST_OPTIONS,
  SKILL_OPTIONS,
} from '../data/mockData';
import { useAppState } from '../state/AppStateContext';
import { StartupStage } from '../types/prodigy';
import { readImageFileAsDataUrl } from '../utils/imageUpload';
import { Button, Input, SkillTag, TextArea } from '../components/ui/Primitives';
import './CreateStartupScreen.css';

const LOGO_COLORS = [
  { label: 'Carbon', hex: '#27272E' },
  { label: 'Ember', hex: '#C43E00' },
  { label: 'Pine', hex: '#18362B' },
  { label: 'Slate', hex: '#263042' },
  { label: 'Umber', hex: '#38251B' },
];

const STAGES: StartupStage[] = ['Idea', 'Prototype', 'MVP Live', 'Pre-seed'];

export function CreateStartupScreen() {
  const { startups, createStartup, navigate, showToast } = useAppState();
  const userStartups = startups.filter((s) => s.isUserMember);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [monogram, setMonogram] = useState('Nx');
  const [logoUrl, setLogoUrl] = useState<string | undefined>(undefined);
  const [logoBg, setLogoBg] = useState(LOGO_COLORS[0].hex);
  const [description, setDescription] = useState('');
  const [industry, setIndustry] = useState(INTEREST_OPTIONS[2]);
  const [problemSolved, setProblemSolved] = useState('');
  const [stage, setStage] = useState<StartupStage>('Prototype');
  const [requiredRoles, setRequiredRoles] = useState<string[]>(['Growth & GTM Lead']);
  const [customRole, setCustomRole] = useState('');
  const [skillsNeeded, setSkillsNeeded] = useState<string[]>(['TypeScript', 'Product Design']);
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const derivedMonogram =
    monogram.trim() ||
    (name.trim()
      ? name
          .trim()
          .split(/\s+/)
          .map((w) => w[0])
          .join('')
          .slice(0, 2)
      : 'Pr');

  const toggleArr = (list: string[], setter: (v: string[]) => void, item: string) => {
    setter(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const addCustomRole = () => {
    const trimmed = customRole.trim();
    if (!trimmed) return;
    if (!requiredRoles.includes(trimmed)) {
      setRequiredRoles((prev) => [...prev, trimmed]);
    }
    setCustomRole('');
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file, 320, false);
      setLogoUrl(dataUrl);
      showToast('Startup logo uploaded');
    } catch {
      showToast('Could not read logo file', 'info');
    }
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) nextErrors.name = 'Enter a startup name';
    if (description.trim().length < 12) {
      nextErrors.description = 'Add a short 1–2 line summary of what you are building';
    }
    if (problemSolved.trim().length < 10) {
      nextErrors.problemSolved = 'Describe the concrete problem your team is solving';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    createStartup({
      name,
      monogram: derivedMonogram,
      logoUrl,
      logoBg,
      description,
      industry,
      problemSolved,
      stage,
      requiredRoles,
      skillsNeeded,
      website,
    });
  };

  return (
    <div className="screen-scroll">
      <div className="screen-wrap">
        <header className="screen-header">
          <div>
            <h1 className="t-h1">Launch startup</h1>
            <p className="t-small">Create a shared workspace for co-founders, milestones & perks</p>
          </div>
        </header>

        {userStartups.length > 0 && (
          <div className="cs-active-bar">
            <span className="t-label">Your active workspaces</span>
            <div className="cs-active-pills">
              {userStartups.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  className="cs-workspace-pill pressable"
                  onClick={() => navigate({ name: 'startup', startupId: st.id })}
                >
                  <span
                    className="cs-workspace-pill__dot"
                    style={{ background: st.logoBg }}
                  >
                    {st.logoUrl ? (
                      <img
                        src={st.logoUrl}
                        alt={st.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }}
                      />
                    ) : (
                      st.monogram
                    )}
                  </span>
                  <span>{st.name}</span>
                  <ArrowRight size={14} />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Live Startup Badge Preview & Upload */}
        <section className="p-card cs-logo-preview">
          <div className="cs-logo-preview__top">
            <div className="cs-logo-tile" style={{ background: logoBg }}>
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt="Uploaded startup logo"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }}
                />
              ) : (
                derivedMonogram
              )}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h2 className="t-card">{name.trim() || 'Untitled Venture'}</h2>
              <p className="t-small">
                {industry} · {stage}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              leftIcon={<Upload size={14} />}
              onClick={() => logoInputRef.current?.click()}
            >
              Upload
            </Button>
            {logoUrl && (
              <button
                type="button"
                className="icon-circle-btn pressable"
                style={{ width: 36, height: 36 }}
                aria-label="Remove uploaded logo"
                onClick={() => setLogoUrl(undefined)}
              >
                <X size={15} />
              </button>
            )}
            <input
              ref={logoInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleLogoUpload}
            />
          </div>

          <div className="cs-logo-controls">
            <div className="cs-swatch-row">
              {LOGO_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  aria-label={`Select ${c.label} logo backdrop`}
                  className={`cs-swatch pressable ${logoBg === c.hex ? 'is-active' : ''}`}
                  style={{ background: c.hex }}
                  onClick={() => setLogoBg(c.hex)}
                >
                  {logoBg === c.hex && <Check size={13} color="#ffffff" />}
                </button>
              ))}
            </div>
            <input
              aria-label="Logo monogram"
              className="cs-mono-input t-mono"
              maxLength={2}
              value={monogram}
              onChange={(e) => setMonogram(e.target.value)}
              placeholder="2L"
            />
          </div>
        </section>

        <form className="cs-form" onSubmit={handleSubmit}>
          <Input
            label="Startup name"
            placeholder="e.g. Tracefield, Clearledger, Railpack"
            value={name}
            error={errors.name}
            onChange={(e) => {
              setName(e.target.value);
              setErrors((prev) => ({ ...prev, name: '' }));
            }}
          />

          <TextArea
            label="Description"
            placeholder="What does the product do and who uses it first?"
            value={description}
            error={errors.description}
            onChange={(e) => {
              setDescription(e.target.value);
              setErrors((prev) => ({ ...prev, description: '' }));
            }}
          />

          <div className="cs-field-block">
            <span className="p-field__label">Industry</span>
            <div className="h-rail">
              {INTEREST_OPTIONS.map((ind) => (
                <button
                  key={ind}
                  type="button"
                  className={`disc-pill pressable ${industry === ind ? 'is-active' : ''}`}
                  onClick={() => setIndustry(ind)}
                >
                  {ind}
                </button>
              ))}
            </div>
          </div>

          <TextArea
            label="Problem being solved"
            placeholder="What specific bottleneck or manual pain are you fixing?"
            value={problemSolved}
            error={errors.problemSolved}
            onChange={(e) => {
              setProblemSolved(e.target.value);
              setErrors((prev) => ({ ...prev, problemSolved: '' }));
            }}
          />

          <div className="cs-field-block">
            <span className="p-field__label">Current stage</span>
            <div className="cs-stage-grid">
              {STAGES.map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`cs-stage-btn pressable ${stage === st ? 'is-active' : ''}`}
                  onClick={() => setStage(st)}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="cs-field-block">
            <span className="p-field__label">Required team roles</span>
            <div className="cs-tags">
              {Array.from(new Set([...COFOUNDER_ROLE_OPTIONS, ...requiredRoles])).map((r) => (
                <SkillTag
                  key={r}
                  label={r}
                  selected={requiredRoles.includes(r)}
                  onClick={() => toggleArr(requiredRoles, setRequiredRoles, r)}
                />
              ))}
            </div>
            <div className="cs-inline-add">
              <Input
                placeholder="Add custom role (e.g. Rust Audio Dev)"
                value={customRole}
                onChange={(e) => setCustomRole(e.target.value)}
              />
              <Button
                type="button"
                variant="secondary"
                leftIcon={<Plus size={15} />}
                onClick={addCustomRole}
              >
                Add
              </Button>
            </div>
          </div>

          <div className="cs-field-block">
            <span className="p-field__label">Skills needed</span>
            <div className="cs-tags">
              {SKILL_OPTIONS.map((sk) => (
                <SkillTag
                  key={sk}
                  label={sk}
                  tone="accent"
                  selected={skillsNeeded.includes(sk)}
                  onClick={() => toggleArr(skillsNeeded, setSkillsNeeded, sk)}
                />
              ))}
            </div>
          </div>

          <Input
            label="Website (optional)"
            placeholder="https://yourventure.app"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />

          <Button
            type="submit"
            variant="accent"
            size="lg"
            fullWidth
            leftIcon={<Rocket size={17} />}
          >
            Create startup workspace
          </Button>
        </form>
      </div>
    </div>
  );
}
