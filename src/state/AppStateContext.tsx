import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  FUNDING_OPPORTUNITIES,
  INITIAL_CHAT_THREADS,
  INITIAL_CREDITS,
  INITIAL_CREDIT_HISTORY,
  INITIAL_FOUNDERS,
  INITIAL_FUNDING_APPLICATIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ONBOARDING_DRAFT,
  INITIAL_POSTS,
  INITIAL_PROJECT_APPLICATIONS,
  INITIAL_STARTUPS,
  MARKETPLACE_PROJECTS,
  PARTNERS_LIST,
} from '../data/mockData';
import {
  AppNotification,
  BuilderPost,
  CreditHistoryItem,
  Founder,
  FundingApplication,
  FundingOpportunity,
  MarketplaceProject,
  NavTab,
  OnboardingDraft,
  PartnerItem,
  PortfolioProject,
  PostMedia,
  ProjectApplication,
  ScreenRoute,
  Startup,
  StartupCreditPerk,
  StartupStage,
  TeamChatThread,
  UserSettings,
} from '../types/prodigy';

interface CreateStartupInput {
  name: string;
  monogram: string;
  logoUrl?: string;
  logoBg: string;
  description: string;
  industry: string;
  problemSolved: string;
  stage: StartupStage;
  requiredRoles: string[];
  skillsNeeded: string[];
  website?: string;
}

const DEFAULT_SETTINGS: UserSettings = {
  themeMode: 'dark',
  reducedMotion: false,
  density: 'comfortable',
  pushEnabled: true,
  notifyTeamUpdates: true,
  notifyProjectUpdates: true,
  notifyCreditFunding: true,
  quietHoursEnabled: false,
  quietHoursWindow: '23:00 – 07:00',
  mediaQuality: 'wifi-high',
  autoPlayPreviews: true,
  cacheSizeMb: 2.4,
  profileVisible: true,
  openToCofound: true,
};

interface AppContextValue {
  route: ScreenRoute;
  activeTab: NavTab;
  navigate: (next: ScreenRoute) => void;
  updateDiscoverSubtab: (subtab: 'posts' | 'people' | 'startups' | 'ecosystem') => void;
  goBack: () => void;
  onboardingComplete: boolean;
  completeOnboarding: (draft: OnboardingDraft) => void;
  replayOnboarding: () => void;
  currentUser: Founder;
  updateCurrentUser: (patch: Partial<Founder>) => void;
  addPortfolioProject: (proj: Omit<PortfolioProject, 'id'>) => void;
  founders: Founder[];
  startups: Startup[];
  posts: BuilderPost[];
  chatThreads: TeamChatThread[];
  totalChatUnread: number;
  projects: MarketplaceProject[];
  credits: StartupCreditPerk[];
  creditHistory: CreditHistoryItem[];
  partners: PartnerItem[];
  fundingOpportunities: FundingOpportunity[];
  fundingApplications: FundingApplication[];
  projectApplications: ProjectApplication[];
  notifications: AppNotification[];
  unreadCount: number;
  connectedIds: string[];
  followingIds: string[];
  savedProjectIds: string[];
  appliedPartnerIds: string[];
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;
  clearLocalCache: () => void;
  resetDemoData: () => void;
  toggleConnect: (founderId: string, name: string) => void;
  toggleFollow: (founderId: string, name: string) => void;
  createPost: (tag: BuilderPost['tag'], body: string, startupId?: string, media?: PostMedia) => void;
  toggleLikePost: (postId: string) => void;
  addPostComment: (postId: string, text: string) => void;
  createChatThread: (input: {
    name: string;
    description?: string;
    iconName?: string;
    logoUrl?: string;
    logoBg?: string;
  }) => TeamChatThread;
  updateChatThread: (
    threadId: string,
    patch: Partial<Pick<TeamChatThread, 'name' | 'description' | 'iconName' | 'logoUrl' | 'logoBg'>>
  ) => void;
  sendChatMessage: (threadId: string, text: string, attachmentLabel?: string) => void;
  markThreadRead: (threadId: string) => void;
  toggleSaveProject: (projectId: string) => void;
  submitProjectApplication: (
    projectId: string,
    mode: 'individual' | 'team',
    note: string,
    startupId?: string
  ) => void;
  createStartup: (input: CreateStartupInput) => Startup;
  updateStartup: (startupId: string, patch: Partial<Startup>) => void;
  toggleMilestone: (startupId: string, milestoneId: string) => void;
  addMilestone: (startupId: string, title: string, due: string) => void;
  inviteMemberToStartup: (startupId: string, founder: Founder, roleTitle: string) => void;
  postStartupUpdate: (startupId: string, action: string) => void;
  claimCredit: (creditId: string) => void;
  applyToPartner: (partnerId: string, note: string) => void;
  submitFundingApplication: (
    opportunityId: string,
    startupName: string,
    pitchNote: string
  ) => void;
  resolveNotificationAction: (notifId: string, decision: 'accepted' | 'declined') => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (notifId: string) => void;
  toast: { id: number; message: string; tone?: 'success' | 'info' } | null;
  showToast: (message: string, tone?: 'success' | 'info') => void;
}

const AppStateContext = createContext<AppContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [routeHistory, setRouteHistory] = useState<ScreenRoute[]>([{ name: 'onboarding' }]);
  const [onboardingComplete, setOnboardingComplete] = useState(false);

  const [founders, setFounders] = useState<Founder[]>(INITIAL_FOUNDERS);
  const [startups, setStartups] = useState<Startup[]>(INITIAL_STARTUPS);
  const [posts, setPosts] = useState<BuilderPost[]>(INITIAL_POSTS);
  const [chatThreads, setChatThreads] = useState<TeamChatThread[]>(INITIAL_CHAT_THREADS);
  const [credits, setCredits] = useState<StartupCreditPerk[]>(INITIAL_CREDITS);
  const [creditHistory, setCreditHistory] = useState<CreditHistoryItem[]>(INITIAL_CREDIT_HISTORY);
  const [fundingApplications, setFundingApplications] = useState<FundingApplication[]>(
    INITIAL_FUNDING_APPLICATIONS
  );
  const [projectApplications, setProjectApplications] = useState<ProjectApplication[]>(
    INITIAL_PROJECT_APPLICATIONS
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);

  const [connectedIds, setConnectedIds] = useState<string[]>(['sora']);
  const [followingIds, setFollowingIds] = useState<string[]>(['sora', 'zayd']);
  const [savedProjectIds, setSavedProjectIds] = useState<string[]>(['proj-2']);
  const [appliedPartnerIds, setAppliedPartnerIds] = useState<string[]>(['part-vercel']);

  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);

  const [toast, setToast] = useState<{ id: number; message: string; tone?: 'success' | 'info' } | null>(
    null
  );

  // Sync themeMode, reducedMotion, density onto <html> for instant CSS updates
  useEffect(() => {
    const applyAppearance = () => {
      const root = document.documentElement;
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      const resolvedTheme =
        settings.themeMode === 'system'
          ? prefersDark
            ? 'dark'
            : 'light'
          : settings.themeMode;
      root.setAttribute('data-theme', resolvedTheme);
      root.setAttribute('data-density', settings.density);
      if (settings.reducedMotion) {
        root.setAttribute('data-motion', 'off');
      } else {
        root.removeAttribute('data-motion');
      }
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) {
        metaTheme.setAttribute('content', resolvedTheme === 'light' ? '#F7F7F8' : '#0E0E10');
      }
    };
    applyAppearance();

    if (settings.themeMode === 'system' && window.matchMedia) {
      const mql = window.matchMedia('(prefers-color-scheme: dark)');
      mql.addEventListener('change', applyAppearance);
      return () => mql.removeEventListener('change', applyAppearance);
    }
  }, [settings.themeMode, settings.reducedMotion, settings.density]);

  const showToast = (message: string, tone: 'success' | 'info' = 'success') => {
    const id = Date.now();
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 2600);
  };

  const route = routeHistory[routeHistory.length - 1];

  const updateDiscoverSubtab = (subtab: 'posts' | 'people' | 'startups' | 'ecosystem') => {
    setRouteHistory((prev) => {
      const next = [...prev];
      const last = next[next.length - 1];
      if (last.name === 'discover') {
        next[next.length - 1] = { name: 'discover', subtab };
      }
      return next;
    });
  };

  const activeTab: NavTab = useMemo(() => {
    switch (route.name) {
      case 'home':
      case 'credits':
      case 'notifications':
      case 'profile':
        return 'home';
      case 'discover':
      case 'founder':
      case 'partners':
        return 'discover';
      case 'create-startup':
      case 'startup':
        return 'create';
      case 'settings':
        return 'settings';
      case 'chat':
        return 'chat';
      default:
        return 'home';
    }
  }, [route]);

  const navigate = (next: ScreenRoute) => {
    setRouteHistory((prev) => {
      const top = prev[prev.length - 1];
      if (top.name === next.name && JSON.stringify(top) === JSON.stringify(next)) {
        return prev;
      }
      if (
        next.name === 'home' ||
        next.name === 'discover' ||
        next.name === 'settings' ||
        next.name === 'chat' ||
        next.name === 'create-startup'
      ) {
        return [next];
      }
      return [...prev, next];
    });
  };

  const goBack = () => {
    setRouteHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : [{ name: 'home' }]));
  };

  const currentUser = founders.find((f) => f.id === 'kabir') || founders[0];

  const updateCurrentUser = (patch: Partial<Founder>) => {
    setFounders((prev) => prev.map((f) => (f.id === currentUser.id ? { ...f, ...patch } : f)));
    setStartups((prev) =>
      prev.map((s) => ({
        ...s,
        members: s.members.map((m) =>
          m.founderId === currentUser.id
            ? {
                ...m,
                name: patch.name ?? m.name,
                avatar: patch.avatar ?? m.avatar,
              }
            : m
        ),
        activityFeed: s.activityFeed.map((a) =>
          a.actorName === currentUser.name
            ? {
                ...a,
                actorName: patch.name ?? a.actorName,
                actorAvatar: patch.avatar ?? a.actorAvatar,
              }
            : a
        ),
      }))
    );
    setChatThreads((prev) =>
      prev.map((t) => ({
        ...t,
        messages: t.messages.map((msg) =>
          msg.senderId === currentUser.id
            ? {
                ...msg,
                senderName: patch.name ?? msg.senderName,
                senderAvatar: patch.avatar ?? msg.senderAvatar,
              }
            : msg
        ),
      }))
    );
  };

  const addPortfolioProject = (proj: Omit<PortfolioProject, 'id'>) => {
    const created: PortfolioProject = { ...proj, id: `kp-${Date.now()}` };
    updateCurrentUser({
      previousProjects: [created, ...currentUser.previousProjects],
    });
    showToast('Added project to portfolio');
  };

  const completeOnboarding = (draft: OnboardingDraft) => {
    updateCurrentUser({
      name: draft.name.trim() || INITIAL_ONBOARDING_DRAFT.name,
      age: draft.age || 21,
      location: draft.location.trim() || INITIAL_ONBOARDING_DRAFT.location,
      headline: draft.headline.trim() || INITIAL_ONBOARDING_DRAFT.headline,
      intro: draft.intro.trim() || INITIAL_ONBOARDING_DRAFT.intro,
      avatar: draft.avatar || currentUser.avatar,
      skills: draft.skills.length ? draft.skills : INITIAL_ONBOARDING_DRAFT.skills,
      interests: draft.interests.length ? draft.interests : INITIAL_ONBOARDING_DRAFT.interests,
      availability: draft.commitment,
      remotePreference: draft.remotePreference,
      lookingFor: draft.cofounderRoles.join(', ') || 'Technical or Growth Co-founder',
      portfolioLinks: draft.portfolioUrl
        ? [
            {
              label: 'Portfolio',
              url: draft.portfolioUrl,
              handle: draft.portfolioUrl.replace(/^https?:\/\//, ''),
            },
            ...currentUser.portfolioLinks.filter((l) => l.label !== 'Portfolio'),
          ]
        : currentUser.portfolioLinks,
    });
    setOnboardingComplete(true);
    setRouteHistory([{ name: 'home' }]);
    showToast('Founder profile ready');
  };

  const replayOnboarding = () => {
    setRouteHistory([{ name: 'onboarding' }]);
  };

  const toggleConnect = (founderId: string, name: string) => {
    setConnectedIds((prev) => {
      const exists = prev.includes(founderId);
      showToast(exists ? `Withdrew request to ${name}` : `Connection request sent to ${name}`);
      return exists ? prev.filter((id) => id !== founderId) : [...prev, founderId];
    });
  };

  const toggleFollow = (founderId: string, name: string) => {
    setFollowingIds((prev) => {
      const exists = prev.includes(founderId);
      showToast(exists ? `Unfollowed ${name}` : `Following ${name}`, 'info');
      return exists ? prev.filter((id) => id !== founderId) : [...prev, founderId];
    });
  };

  const createPost = (
    tag: BuilderPost['tag'],
    body: string,
    startupId?: string,
    media?: PostMedia
  ) => {
    if (!body.trim() && !media) return;
    const created: BuilderPost = {
      id: `post-${Date.now()}`,
      authorId: currentUser.id,
      tag,
      startupId,
      media,
      body: body.trim(),
      timestamp: 'Just now',
      likes: 1,
      likedByMe: true,
      comments: [],
    };
    setPosts((prev) => [created, ...prev]);
    showToast('Post published to Feed');
  };

  const toggleLikePost = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const nextLiked = !p.likedByMe;
        return {
          ...p,
          likedByMe: nextLiked,
          likes: Math.max(0, p.likes + (nextLiked ? 1 : -1)),
        };
      })
    );
  };

  const addPostComment = (postId: string, text: string) => {
    if (!text.trim()) return;
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          comments: [
            ...p.comments,
            {
              id: `pc-${Date.now()}`,
              authorId: currentUser.id,
              authorName: currentUser.name,
              authorAvatar: currentUser.avatar,
              text: text.trim(),
              timestamp: 'Just now',
            },
          ],
        };
      })
    );
    showToast('Reply posted');
  };

  const createChatThread = (input: {
    name: string;
    description?: string;
    iconName?: string;
    logoUrl?: string;
    logoBg?: string;
  }): TeamChatThread => {
    const trimmed = input.name.trim() || 'Untitled Group';
    const monogram =
      trimmed
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'GC';
    const created: TeamChatThread = {
      id: `gc-${Date.now()}`,
      name: trimmed,
      subtitle: `${currentUser.name.split(' ')[0]} · Team Group Chat`,
      description: input.description?.trim() || undefined,
      iconName: input.iconName || 'rocket',
      logoUrl: input.logoUrl,
      logoBg: input.logoBg || '#27272E',
      monogram,
      memberIds: [currentUser.id, 'sora'],
      unreadCount: 0,
      messages: [
        {
          id: `cm-${Date.now()}`,
          senderId: currentUser.id,
          senderName: currentUser.name,
          senderAvatar: currentUser.avatar,
          senderRole: 'Founder',
          text: input.description?.trim()
            ? `Started ${trimmed}: ${input.description.trim()}`
            : `Started ${trimmed}.`,
          timestamp: 'Just now',
        },
      ],
    };
    setChatThreads((prev) => [created, ...prev]);
    showToast(`${trimmed} created`);
    return created;
  };

  const updateChatThread = (
    threadId: string,
    patch: Partial<Pick<TeamChatThread, 'name' | 'description' | 'iconName' | 'logoUrl' | 'logoBg'>>
  ) => {
    setChatThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, ...patch } : t))
    );
    showToast('Group updated');
  };

  const sendChatMessage = (threadId: string, text: string, attachmentLabel?: string) => {
    if (!text.trim() && !attachmentLabel) return;
    setChatThreads((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        return {
          ...t,
          unreadCount: 0,
          messages: [
            ...t.messages,
            {
              id: `cm-${Date.now()}`,
              senderId: currentUser.id,
              senderName: currentUser.name,
              senderAvatar: currentUser.avatar,
              senderRole: 'Founder',
              text: text.trim() || 'Shared an update',
              timestamp: 'Just now',
              attachmentLabel,
            },
          ],
        };
      })
    );
  };

  const markThreadRead = (threadId: string) => {
    setChatThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, unreadCount: 0 } : t))
    );
  };

  const toggleSaveProject = (projectId: string) => {
    setSavedProjectIds((prev) => {
      const exists = prev.includes(projectId);
      showToast(exists ? 'Removed from saved projects' : 'Project saved', 'info');
      return exists ? prev.filter((id) => id !== projectId) : [...prev, projectId];
    });
  };

  const submitProjectApplication = (
    projectId: string,
    mode: 'individual' | 'team',
    note: string,
    startupId?: string
  ) => {
    const created: ProjectApplication = {
      id: `pa-${Date.now()}`,
      projectId,
      mode,
      startupId,
      note,
      submittedAt: 'Just now',
      status: 'Submitted',
    };
    setProjectApplications((prev) => [created, ...prev]);
    showToast(mode === 'team' ? 'Team proposal submitted' : 'Proposal submitted');
  };

  const createStartup = (input: CreateStartupInput): Startup => {
    const newId = `startup-${Date.now()}`;
    const created: Startup = {
      id: newId,
      name: input.name.trim(),
      monogram: input.monogram.trim().slice(0, 2) || input.name.slice(0, 2).toUpperCase(),
      logoUrl: input.logoUrl,
      logoBg: input.logoBg,
      logoInk: '#FFFFFF',
      tagline: input.description.slice(0, 88),
      description: input.description.trim(),
      industry: input.industry,
      problemSolved: input.problemSolved.trim(),
      stage: input.stage,
      location: currentUser.location,
      website: input.website?.trim() || undefined,
      requiredRoles: input.requiredRoles,
      skillsNeeded: input.skillsNeeded,
      isUserMember: true,
      trendingScore: 90,
      members: [
        {
          founderId: currentUser.id,
          name: currentUser.name,
          avatar: currentUser.avatar,
          roleTitle: 'Founder',
          responsibility: 'Product vision, architecture, and founding sprint',
          isLead: true,
        },
      ],
      activeProjectIds: [],
      milestones: [
        {
          id: `ms-${Date.now()}-1`,
          title: 'Define v1 problem validation & user interviews',
          due: 'Next week',
          owner: currentUser.name,
          completed: false,
        },
      ],
      activityFeed: [
        {
          id: `act-${Date.now()}`,
          actorName: currentUser.name,
          actorAvatar: currentUser.avatar,
          action: `Launched ${input.name.trim()} workspace on PRODIGY.`,
          timestamp: 'Just now',
          tag: 'Team',
        },
      ],
    };

    const newThread: TeamChatThread = {
      id: `gc-${newId}`,
      startupId: newId,
      name: `${created.name} Team`,
      subtitle: `${currentUser.name.split(' ')[0]} · Founding Group Chat`,
      monogram: created.monogram,
      logoUrl: created.logoUrl,
      logoBg: created.logoBg,
      memberIds: [currentUser.id],
      unreadCount: 0,
      messages: [
        {
          id: `cm-init-${Date.now()}`,
          senderId: currentUser.id,
          senderName: currentUser.name,
          senderAvatar: currentUser.avatar,
          senderRole: 'Founder',
          text: `Created the ${created.name} team group chat. Drop sprint links and co-founder updates here.`,
          timestamp: 'Just now',
        },
      ],
    };

    setStartups((prev) => [created, ...prev]);
    setChatThreads((prev) => [newThread, ...prev]);
    updateCurrentUser({
      startupIds: [newId, ...(currentUser.startupIds || [])],
    });
    showToast(`${created.name} workspace created`);
    setRouteHistory([{ name: 'startup', startupId: newId }]);
    return created;
  };

  const updateStartup = (startupId: string, patch: Partial<Startup>) => {
    setStartups((prev) => prev.map((s) => (s.id === startupId ? { ...s, ...patch } : s)));
    setChatThreads((prev) =>
      prev.map((t) =>
        t.startupId === startupId
          ? {
              ...t,
              logoUrl: patch.logoUrl !== undefined ? patch.logoUrl : t.logoUrl,
              name: patch.name ? `${patch.name} Core` : t.name,
            }
          : t
      )
    );
    showToast('Startup profile updated');
  };

  const toggleMilestone = (startupId: string, milestoneId: string) => {
    setStartups((prev) =>
      prev.map((s) => {
        if (s.id !== startupId) return s;
        return {
          ...s,
          milestones: s.milestones.map((m) =>
            m.id === milestoneId ? { ...m, completed: !m.completed } : m
          ),
        };
      })
    );
  };

  const addMilestone = (startupId: string, title: string, due: string) => {
    if (!title.trim()) return;
    setStartups((prev) =>
      prev.map((s) => {
        if (s.id !== startupId) return s;
        return {
          ...s,
          milestones: [
            ...s.milestones,
            {
              id: `ms-${Date.now()}`,
              title: title.trim(),
              due: due.trim() || 'In 2 weeks',
              owner: currentUser.name,
              completed: false,
            },
          ],
          activityFeed: [
            {
              id: `act-${Date.now()}`,
              actorName: currentUser.name,
              actorAvatar: currentUser.avatar,
              action: `Added milestone: ${title.trim()}`,
              timestamp: 'Just now',
              tag: 'Milestone',
            },
            ...s.activityFeed,
          ],
        };
      })
    );
    showToast('Milestone added');
  };

  const inviteMemberToStartup = (startupId: string, founder: Founder, roleTitle: string) => {
    setStartups((prev) =>
      prev.map((s) => {
        if (s.id !== startupId) return s;
        if (s.members.some((m) => m.founderId === founder.id)) return s;
        return {
          ...s,
          members: [
            ...s.members,
            {
              founderId: founder.id,
              name: founder.name,
              avatar: founder.avatar,
              roleTitle: roleTitle.trim() || founder.role,
              responsibility: `Joining as ${roleTitle.trim() || founder.role}`,
            },
          ],
          activityFeed: [
            {
              id: `act-${Date.now()}`,
              actorName: currentUser.name,
              actorAvatar: currentUser.avatar,
              action: `Added ${founder.name} to the team as ${roleTitle.trim() || founder.role}.`,
              timestamp: 'Just now',
              tag: 'Team',
            },
            ...s.activityFeed,
          ],
        };
      })
    );
    setChatThreads((prev) =>
      prev.map((t) =>
        t.startupId === startupId && !t.memberIds.includes(founder.id)
          ? {
              ...t,
              memberIds: [...t.memberIds, founder.id],
              subtitle: `${t.subtitle}, ${founder.name.split(' ')[0]}`,
            }
          : t
      )
    );
    showToast(`Invited ${founder.name} to workspace`);
  };

  const postStartupUpdate = (startupId: string, action: string) => {
    if (!action.trim()) return;
    setStartups((prev) =>
      prev.map((s) => {
        if (s.id !== startupId) return s;
        return {
          ...s,
          activityFeed: [
            {
              id: `act-${Date.now()}`,
              actorName: currentUser.name,
              actorAvatar: currentUser.avatar,
              action: action.trim(),
              timestamp: 'Just now',
              tag: 'Build',
            },
            ...s.activityFeed,
          ],
        };
      })
    );
    showToast('Update posted to team feed');
  };

  const claimCredit = (creditId: string) => {
    const target = credits.find((c) => c.id === creditId);
    if (!target || target.status === 'Claimed') return;
    const code = `PRDG-${target.monogram.toUpperCase()}-${Math.floor(1000 + Math.random() * 8999)}`;
    setCredits((prev) =>
      prev.map((c) =>
        c.id === creditId
          ? { ...c, status: 'Claimed', code, expiresIn: '12 mos left' }
          : c
      )
    );
    setCreditHistory((prev) => [
      {
        id: `ch-${Date.now()}`,
        provider: target.provider,
        description: `Demo perk code generated (${code})`,
        amount: `+${target.amountLabel}`,
        date: 'Today',
        type: 'grant',
      },
      ...prev,
    ]);
    showToast(`${target.provider} demo credits activated`);
  };

  const applyToPartner = (partnerId: string, _note: string) => {
    setAppliedPartnerIds((prev) => (prev.includes(partnerId) ? prev : [...prev, partnerId]));
    const partner = PARTNERS_LIST.find((p) => p.id === partnerId);
    showToast(
      partner?.category === 'Mentor'
        ? `Office hours requested with ${partner.name}`
        : `Partner request sent to ${partner?.name || 'partner'}`
    );
  };

  const submitFundingApplication = (
    opportunityId: string,
    startupName: string,
    pitchNote: string
  ) => {
    const newApp: FundingApplication = {
      id: `fa-${Date.now()}`,
      opportunityId,
      startupName,
      submittedAt: 'Today',
      status: 'Submitted',
      pitchNote,
    };
    setFundingApplications((prev) => [newApp, ...prev]);
    showToast('Funding application saved to tracker');
  };

  const resolveNotificationAction = (notifId: string, decision: 'accepted' | 'declined') => {
    const target = notifications.find((n) => n.id === notifId);
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === notifId ? { ...n, unread: false, resolvedState: decision } : n
      )
    );
    if (decision === 'accepted' && target?.type === 'connection') {
      setConnectedIds((prev) => [...prev, 'tariq']);
      showToast('Connected with Tariq Mensah');
    } else if (decision === 'accepted' && target?.type === 'team_invite') {
      setStartups((prev) =>
        prev.map((s) =>
          s.id === 'signalway' && !s.members.some((m) => m.founderId === currentUser.id)
            ? {
                ...s,
                isUserMember: true,
                members: [
                  ...s.members,
                  {
                    founderId: currentUser.id,
                    name: currentUser.name,
                    avatar: currentUser.avatar,
                    roleTitle: 'Product UI Collaborator',
                    responsibility: 'Mobile inspection review flow',
                  },
                ],
              }
            : s
        )
      );
      showToast('Joined Signalway workspace');
    } else {
      showToast('Request declined', 'info');
    }
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast('All notifications marked read', 'info');
  };

  const markNotificationRead = (notifId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, unread: false } : n))
    );
  };

  const updateSettings = (patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const clearLocalCache = () => {
    setSettings((prev) => ({ ...prev, cacheSizeMb: 0 }));
    showToast('Local preview cache cleared', 'info');
  };

  const resetDemoData = () => {
    setFounders(INITIAL_FOUNDERS);
    setStartups(INITIAL_STARTUPS);
    setPosts(INITIAL_POSTS);
    setChatThreads(INITIAL_CHAT_THREADS);
    setCredits(INITIAL_CREDITS);
    setCreditHistory(INITIAL_CREDIT_HISTORY);
    setFundingApplications(INITIAL_FUNDING_APPLICATIONS);
    setProjectApplications(INITIAL_PROJECT_APPLICATIONS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setConnectedIds(['sora']);
    setFollowingIds(['sora', 'zayd']);
    setSavedProjectIds(['proj-2']);
    setAppliedPartnerIds(['part-vercel']);
    setSettings(DEFAULT_SETTINGS);
    showToast('Stage 1 demo state restored');
  };

  const unreadCount = notifications.filter((n) => n.unread).length;
  const totalChatUnread = chatThreads.reduce((acc, t) => acc + t.unreadCount, 0);

  return (
    <AppStateContext.Provider
      value={{
        route,
        activeTab,
        navigate,
        updateDiscoverSubtab,
        goBack,
        onboardingComplete,
        completeOnboarding,
        replayOnboarding,
        currentUser,
        updateCurrentUser,
        addPortfolioProject,
        founders,
        startups,
        posts,
        chatThreads,
        totalChatUnread,
        projects: MARKETPLACE_PROJECTS,
        credits,
        creditHistory,
        partners: PARTNERS_LIST,
        fundingOpportunities: FUNDING_OPPORTUNITIES,
        fundingApplications,
        projectApplications,
        notifications,
        unreadCount,
        connectedIds,
        followingIds,
        savedProjectIds,
        appliedPartnerIds,
        settings,
        updateSettings,
        clearLocalCache,
        resetDemoData,
        toggleConnect,
        toggleFollow,
        createPost,
        toggleLikePost,
        addPostComment,
        createChatThread,
        updateChatThread,
        sendChatMessage,
        markThreadRead,
        toggleSaveProject,
        submitProjectApplication,
        createStartup,
        updateStartup,
        toggleMilestone,
        addMilestone,
        inviteMemberToStartup,
        postStartupUpdate,
        claimCredit,
        applyToPartner,
        submitFundingApplication,
        resolveNotificationAction,
        markAllNotificationsRead,
        markNotificationRead,
        toast,
        showToast,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
