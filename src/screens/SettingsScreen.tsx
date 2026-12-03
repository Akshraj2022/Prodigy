import { useState } from 'react';
import {
  AlertCircle,
  ChevronRight,
  Database,
  FileText,
  Monitor,
  Moon,
  RotateCcw,
  Shield,
  Smartphone,
  Sun,
  Trash2,
} from 'lucide-react';
import { useAppState } from '../state/AppStateContext';
import { UserSettings } from '../types/prodigy';
import { BottomSheet, ConfirmDialog } from '../components/ui/OverlayUI';
import { Button, ProdigyLogo, StatusPill } from '../components/ui/Primitives';
import './SecondaryScreens.css';

type LegalDocKey = 'terms' | 'privacy' | 'disclaimers' | null;

const QUIET_WINDOWS = ['22:00 – 08:00', '23:00 – 07:00', '00:00 – 09:00'];

const LEGAL_DOCS: Record<
  Exclude<LegalDocKey, null>,
  { title: string; subtitle: string; paragraphs: string[] }
> = {
  terms: {
    title: 'Terms of Use',
    subtitle: 'PRODIGY Stage 1 Frontend Prototype · Updated Dec 2026',
    paragraphs: [
      'PRODIGY is an interactive Stage 1 frontend prototype built to preview co-founder discovery, startup team collaboration, team group chat, and startup perks for founders aged 18–25.',
      'All founder profiles, venture workspaces, group chat messages, posts, and partner perks displayed in this build run locally on mock data with zero backend transmission or financial processing.',
      'Users uploading avatars, group icons, or post media process previews exclusively in local browser memory during this prototype session.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'Local-only Stage 1 Prototype Data Notice',
    paragraphs: [
      'No personal account credentials, analytics telemetry, payments, or external API calls are executed in Stage 1.',
      'Your edits—including uploaded images, posts, team group chat replies, and display preferences—exist solely in active browser state and revert immediately when resetting demo data or reloading.',
      'Controls under Discovery visibility demonstrate planned Stage 2 and Stage 3 account privacy controls once cloud sync is enabled.',
    ],
  },
  disclaimers: {
    title: 'Credits & Platform Disclaimers',
    subtitle: 'Important distinctions on software perks & credits',
    paragraphs: [
      'Startup Credits shown in the wallet represent simulated software vouchers, hosting credits, and partner discounts—not withdrawable cash balances, bank deposits, or equity investments.',
      'Partner credits are subject to individual third-party provider eligibility rules (such as verified student or early startup status) and expiration windows once live partner integrations launch.',
    ],
  },
};

function parseQuietWindow(win: string): [string, string] {
  const match = win.match(/^(\d{2}:\d{2})\s*[–-]\s*(\d{2}:\d{2})$/);
  return match ? [match[1], match[2]] : ['22:00', '07:00'];
}

export function SettingsScreen() {
  const {
    settings,
    updateSettings,
    clearLocalCache,
    resetDemoData,
    replayOnboarding,
    showToast,
  } = useAppState();

  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [replayDialogOpen, setReplayDialogOpen] = useState(false);
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocKey>(null);
  const [customQuietMode, setCustomQuietMode] = useState(
    !QUIET_WINDOWS.includes(settings.quietHoursWindow)
  );

  const [quietFrom, quietTo] = parseQuietWindow(settings.quietHoursWindow);
  const isCustomQuiet = customQuietMode || !QUIET_WINDOWS.includes(settings.quietHoursWindow);

  const themeOptions: {
    id: UserSettings['themeMode'];
    label: string;
    hint: string;
    icon: typeof Moon;
  }[] = [
    { id: 'dark', label: 'Dark', hint: '#0E0E10', icon: Moon },
    { id: 'light', label: 'Light', hint: '#F7F7F8', icon: Sun },
    { id: 'system', label: 'System', hint: 'Auto', icon: Monitor },
  ];

  const qualityOptions: { id: UserSettings['mediaQuality']; label: string }[] = [
    { id: 'wifi-high', label: 'High when using Wifi' },
    { id: 'always-high', label: 'Always High' },
    { id: 'data-saver', label: 'Data Saver' },
  ];

  return (
    <div className="screen-scroll">
      <div className="screen-wrap">
        <header className="screen-header">
          <div>
            <h1 className="t-h1">Settings</h1>
            <p className="t-small">Display, alerts, media & storage controls</p>
          </div>
          <StatusPill
            label={
              settings.themeMode === 'light'
                ? 'Light mode'
                : settings.themeMode === 'dark'
                  ? 'Dark mode'
                  : 'System theme'
            }
            tone="neutral"
          />
        </header>

        {/* Single unified Settings card with no category headers */}
        <section className="p-card sec-card set-single-card" aria-label="App settings">
          {/* Theme / Surface Mode */}
          <div>
            <strong className="t-card" style={{ fontSize: 14.5 }}>
              Theme / Surface mode
            </strong>
            <p className="t-small" style={{ marginBottom: 10 }}>
              Switch between #F7F7F8 Light, #0E0E10 Dark, or match your device
            </p>
            <div className="set-mode-grid">
              {themeOptions.map((opt) => {
                const Icon = opt.icon;
                const active = settings.themeMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`set-mode-btn pressable ${active ? 'is-active' : ''}`}
                    onClick={() => {
                      updateSettings({ themeMode: opt.id });
                      showToast(`Theme set to ${opt.label}`);
                    }}
                  >
                    <Icon size={17} />
                    <span className="set-mode-btn__label">{opt.label}</span>
                    <span className="t-mono set-mode-btn__hint">{opt.hint}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <SettingsToggleRow
            label="Reduced motion"
            hint="Minimize slide, scale & progress transitions for instant screen changes"
            checked={settings.reducedMotion}
            onToggle={() => {
              const next = !settings.reducedMotion;
              updateSettings({ reducedMotion: next });
              showToast(next ? 'Reduced motion enabled' : 'Standard motion restored');
            }}
          />

          <div>
            <strong className="t-card" style={{ fontSize: 14.5 }}>
              Text & layout density
            </strong>
            <p className="t-small" style={{ marginBottom: 8 }}>
              Adjust card padding and list spacing across feeds and workspaces
            </p>
            <div className="set-pill-row">
              {(['comfortable', 'compact'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`set-choice-pill pressable ${settings.density === mode ? 'is-active' : ''}`}
                  onClick={() => {
                    updateSettings({ density: mode });
                    showToast(
                      mode === 'compact' ? 'Compact spacing applied' : 'Comfortable spacing applied'
                    );
                  }}
                >
                  {mode === 'comfortable' ? 'Comfortable spacing' : 'Compact cards'}
                </button>
              ))}
            </div>
          </div>

          <SettingsToggleRow
            label="Visible in Feed search"
            hint="Let builders and mentors open your founder dossier"
            checked={settings.profileVisible}
            onToggle={() => updateSettings({ profileVisible: !settings.profileVisible })}
          />

          <SettingsToggleRow
            label="Open to co-founder matches"
            hint="Include your profile in recommended builder shelves"
            checked={settings.openToCofound}
            onToggle={() => updateSettings({ openToCofound: !settings.openToCofound })}
          />

          <div className="set-divider" />

          {/* Notifications & Quiet Hours */}
          <SettingsToggleRow
            label="Push notifications"
            hint="Master switch for all on-device app alerts and mentions"
            checked={settings.pushEnabled}
            onToggle={() => {
              const next = !settings.pushEnabled;
              updateSettings({ pushEnabled: next });
              showToast(next ? 'Push alerts enabled' : 'Push alerts paused');
            }}
          />

          <div className={`set-sublist ${!settings.pushEnabled ? 'is-muted' : ''}`}>
            <SettingsToggleRow
              label="Team & startup updates"
              hint="Group chat replies, co-founder requests & milestone updates"
              checked={settings.notifyTeamUpdates}
              disabled={!settings.pushEnabled}
              onToggle={() =>
                updateSettings({ notifyTeamUpdates: !settings.notifyTeamUpdates })
              }
            />
            <SettingsToggleRow
              label="Co-founder & feed updates"
              hint="Post replies, connection requests & profile activity"
              checked={settings.notifyProjectUpdates}
              disabled={!settings.pushEnabled}
              onToggle={() =>
                updateSettings({ notifyProjectUpdates: !settings.notifyProjectUpdates })
              }
            />
            <SettingsToggleRow
              label="Credit & partner alerts"
              hint="New startup perks unlocked & partner updates"
              checked={settings.notifyCreditFunding}
              disabled={!settings.pushEnabled}
              onToggle={() =>
                updateSettings({ notifyCreditFunding: !settings.notifyCreditFunding })
              }
            />
          </div>

          <SettingsToggleRow
            label="Quiet hours"
            hint="Silence non-urgent notifications during deep work or rest"
            checked={settings.quietHoursEnabled}
            onToggle={() =>
              updateSettings({ quietHoursEnabled: !settings.quietHoursEnabled })
            }
          />

          {settings.quietHoursEnabled && (
            <div className="set-quiet-box">
              <div className="set-pill-row">
                {QUIET_WINDOWS.map((win) => (
                  <button
                    key={win}
                    type="button"
                    className={`set-choice-pill t-mono pressable ${
                      !isCustomQuiet && settings.quietHoursWindow === win ? 'is-active' : ''
                    }`}
                    onClick={() => {
                      setCustomQuietMode(false);
                      updateSettings({ quietHoursWindow: win });
                      showToast(`Quiet hours: ${win}`);
                    }}
                  >
                    {win}
                  </button>
                ))}
                <button
                  type="button"
                  className={`set-choice-pill pressable ${isCustomQuiet ? 'is-active' : ''}`}
                  onClick={() => setCustomQuietMode(true)}
                >
                  Custom
                </button>
              </div>

              {isCustomQuiet && (
                <div className="set-custom-time-wrap">
                  <div className="set-custom-time-grid">
                    <label className="set-time-field">
                      <span className="p-field__label">From</span>
                      <input
                        type="time"
                        aria-label="Quiet hours start time"
                        className="set-time-input t-mono"
                        value={quietFrom}
                        onChange={(e) => {
                          if (!e.target.value) return;
                          updateSettings({
                            quietHoursWindow: `${e.target.value} – ${quietTo}`,
                          });
                        }}
                      />
                    </label>
                    <label className="set-time-field">
                      <span className="p-field__label">To</span>
                      <input
                        type="time"
                        aria-label="Quiet hours end time"
                        className="set-time-input t-mono"
                        value={quietTo}
                        onChange={(e) => {
                          if (!e.target.value) return;
                          updateSettings({
                            quietHoursWindow: `${quietFrom} – ${e.target.value}`,
                          });
                        }}
                      />
                    </label>
                  </div>
                  <p className="t-mono t-small" style={{ fontSize: 12 }}>
                    Active window: {settings.quietHoursWindow}
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="set-divider" />

          {/* Media, Data & Storage */}
          <SettingsToggleRow
            label="Auto-play UI previews"
            hint="Animate cards and progress fills when scrolling feeds"
            checked={settings.autoPlayPreviews}
            onToggle={() =>
              updateSettings({ autoPlayPreviews: !settings.autoPlayPreviews })
            }
          />

          <div>
            <strong className="t-card" style={{ fontSize: 14.5 }}>
              Media upload & image quality
            </strong>
            <p className="t-small" style={{ marginBottom: 8 }}>
              Control avatar and team asset loading on mobile data vs. Wi-Fi
            </p>
            <div className="set-pill-row">
              {qualityOptions.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  className={`set-choice-pill pressable ${
                    settings.mediaQuality === q.id ? 'is-active' : ''
                  }`}
                  onClick={() => {
                    updateSettings({ mediaQuality: q.id });
                    showToast(`Media quality: ${q.label}`);
                  }}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          <div className="set-storage-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="set-icon-box">
                <Database size={16} />
              </span>
              <div>
                <strong className="t-card" style={{ fontSize: 14.5 }}>
                  Local preview cache
                </strong>
                <p className="t-mono t-small">
                  {settings.cacheSizeMb > 0
                    ? `${settings.cacheSizeMb.toFixed(1)} MB stored locally`
                    : '0.0 MB cached'}
                </p>
              </div>
            </div>
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<Trash2 size={14} />}
              disabled={settings.cacheSizeMb === 0}
              onClick={clearLocalCache}
            >
              Clear
            </Button>
          </div>

          <div className="set-action-pair">
            <Button
              variant="secondary"
              fullWidth
              leftIcon={<RotateCcw size={15} />}
              onClick={() => setResetDialogOpen(true)}
            >
              Reset demo data
            </Button>
            <Button
              variant="ghost"
              fullWidth
              leftIcon={<Smartphone size={15} />}
              onClick={() => setReplayDialogOpen(true)}
            >
              Replay onboarding
            </Button>
          </div>

          <div className="set-divider" />

          {/* App Info & Legal */}
          <div className="prof-brand-foot">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ProdigyLogo size={46} />
              <div>
                <strong className="t-card" style={{ fontSize: 14.5 }}>
                  PRODIGY Mobile Prototype
                </strong>
                <p className="t-mono t-small">v1.0.0 · Build 104 (Stage 1)</p>
              </div>
            </div>
            <StatusPill label="Offline UI" tone="neutral" />
          </div>

          <div className="prof-shortcut-list">
            <button
              type="button"
              className="prof-shortcut pressable"
              onClick={() => setActiveLegalDoc('terms')}
            >
              <FileText size={16} />
              <span>Terms of Use</span>
              <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
            </button>
            <button
              type="button"
              className="prof-shortcut pressable"
              onClick={() => setActiveLegalDoc('privacy')}
            >
              <Shield size={16} />
              <span>Privacy Policy</span>
              <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
            </button>
            <button
              type="button"
              className="prof-shortcut pressable"
              onClick={() => setActiveLegalDoc('disclaimers')}
            >
              <AlertCircle size={16} />
              <span>Credits & Disclaimers</span>
              <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
            </button>
          </div>
        </section>
      </div>

      {/* Legal Bottom Sheet */}
      <BottomSheet
        open={activeLegalDoc !== null}
        onClose={() => setActiveLegalDoc(null)}
        title={activeLegalDoc ? LEGAL_DOCS[activeLegalDoc].title : ''}
        subtitle={activeLegalDoc ? LEGAL_DOCS[activeLegalDoc].subtitle : ''}
      >
        {activeLegalDoc && (
          <div className="sec-sheet-stack">
            {LEGAL_DOCS[activeLegalDoc].paragraphs.map((p, idx) => (
              <div key={idx} className="sec-sheet-box">
                <p className="t-body" style={{ fontSize: 14, lineHeight: 1.55 }}>
                  {p}
                </p>
              </div>
            ))}
            <Button variant="primary" size="lg" fullWidth onClick={() => setActiveLegalDoc(null)}>
              Understood
            </Button>
          </div>
        )}
      </BottomSheet>

      <ConfirmDialog
        open={resetDialogOpen}
        title="Reset Stage 1 demo data?"
        message="This restores starter posts, team chats, startups, credits, and profile defaults to their clean initial state."
        confirmLabel="Reset data"
        onCancel={() => setResetDialogOpen(false)}
        onConfirm={() => {
          setResetDialogOpen(false);
          resetDemoData();
        }}
      />

      <ConfirmDialog
        open={replayDialogOpen}
        title="Replay onboarding?"
        message="Walk through the 5-step founder onboarding flow again without losing your current teams or saved sprints."
        confirmLabel="Start onboarding"
        onCancel={() => setReplayDialogOpen(false)}
        onConfirm={() => {
          setReplayDialogOpen(false);
          replayOnboarding();
        }}
      />
    </div>
  );
}

function SettingsToggleRow({
  label,
  hint,
  checked,
  disabled = false,
  onToggle,
}: {
  label: string;
  hint: string;
  checked: boolean;
  disabled?: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="prof-toggle-row">
      <div style={{ flex: 1, paddingRight: 12 }}>
        <strong className="t-card" style={{ fontSize: 14.5 }}>
          {label}
        </strong>
        <p className="t-small">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        className={`prof-switch pressable ${checked ? 'is-on' : ''}`}
        onClick={onToggle}
      >
        <span className="prof-switch__knob" />
      </button>
    </div>
  );
}
