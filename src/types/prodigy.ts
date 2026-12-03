export type NavTab = 'home' | 'discover' | 'create' | 'settings' | 'chat';

export type ScreenRoute =
  | { name: 'onboarding' }
  | { name: 'home' }
  | { name: 'discover'; subtab?: 'posts' | 'people' | 'startups' | 'ecosystem' }
  | { name: 'founder'; founderId: string }
  | { name: 'create-startup' }
  | { name: 'startup'; startupId: string }
  | { name: 'chat'; threadId?: string }
  | { name: 'credits' }
  | { name: 'partners' }
  | { name: 'notifications' }
  | { name: 'profile' }
  | { name: 'settings' };

export type BuilderRole =
  | 'Developer'
  | 'Designer'
  | 'Marketer'
  | 'Product Builder'
  | 'Hardware'
  | 'ML Engineer';

export type AvailabilityStatus =
  | 'Full-time ready'
  | '20 hrs/wk · Evenings'
  | 'Weekends · Exploring'
  | 'Open to co-found';

export interface PortfolioProject {
  id: string;
  title: string;
  role: string;
  year: string;
  summary: string;
  metrics: string;
  url?: string;
}

export interface PortfolioLink {
  label: 'GitHub' | 'Website' | 'Portfolio' | 'X / Twitter' | 'LinkedIn';
  url: string;
  handle: string;
}

export interface Founder {
  id: string;
  name: string;
  age: number;
  headline: string;
  role: BuilderRole;
  location: string;
  remotePreference: 'Remote' | 'Hybrid' | 'In-person';
  avatar: string;
  intro: string;
  skills: string[];
  interests: string[];
  startupInterests: string;
  lookingFor: string;
  availability: AvailabilityStatus;
  previousProjects: PortfolioProject[];
  portfolioLinks: PortfolioLink[];
  matchScore: number;
  verified?: boolean;
  startupIds?: string[];
}

export type StartupStage = 'Idea' | 'Prototype' | 'MVP Live' | 'Pre-seed';

export interface StartupMember {
  founderId: string;
  name: string;
  avatar: string;
  roleTitle: string;
  responsibility: string;
  isLead?: boolean;
}

export interface StartupMilestone {
  id: string;
  title: string;
  due: string;
  owner: string;
  completed: boolean;
}

export interface StartupActivity {
  id: string;
  actorName: string;
  actorAvatar: string;
  action: string;
  timestamp: string;
  tag: 'Milestone' | 'Team' | 'Build' | 'Credit';
}

export interface Startup {
  id: string;
  name: string;
  monogram: string;
  logoUrl?: string;
  logoBg: string;
  logoInk: string;
  tagline: string;
  description: string;
  industry: string;
  problemSolved: string;
  stage: StartupStage;
  location: string;
  website?: string;
  requiredRoles: string[];
  skillsNeeded: string[];
  members: StartupMember[];
  activeProjectIds: string[];
  milestones: StartupMilestone[];
  activityFeed: StartupActivity[];
  trendingScore?: number;
  isUserMember?: boolean;
}

export type ProjectEligibility = 'Individual & Team' | 'Team preferred' | 'Individual';

export interface MarketplaceProject {
  id: string;
  title: string;
  description: string;
  deliverables: string[];
  requiredSkills: string[];
  budget: number;
  budgetType: 'Fixed' | 'Milestone';
  duration: string;
  eligibility: ProjectEligibility;
  client: {
    name: string;
    org: string;
    verified: boolean;
    location: string;
  };
  postedAt: string;
  applicantsCount: number;
  category: 'Engineering' | 'Design' | 'Growth' | 'AI & Data';
}

export interface ProjectApplication {
  id: string;
  projectId: string;
  mode: 'individual' | 'team';
  startupId?: string;
  note: string;
  submittedAt: string;
  status: 'Submitted' | 'Under Review' | 'Shortlisted';
}

export type CreditCategory = 'Hosting' | 'API' | 'Software' | 'Discounts';

export interface StartupCreditPerk {
  id: string;
  provider: string;
  logoFile?: string;
  monogram: string;
  category: CreditCategory;
  amountLabel: string;
  amountValue: number;
  summary: string;
  eligibility: string;
  status: 'Available' | 'Claimed';
  code?: string;
  expiresIn?: string;
}

export interface CreditHistoryItem {
  id: string;
  provider: string;
  description: string;
  amount: string;
  date: string;
  type: 'grant' | 'usage';
}

export type PartnerCategory =
  | 'Technology'
  | 'Software'
  | 'Programme'
  | 'Mentor'
  | 'Incubator';

export interface PartnerItem {
  id: string;
  name: string;
  category: PartnerCategory;
  subtitle: string;
  benefit: string;
  detail: string;
  logoFile?: string;
  avatar?: string;
  monogram: string;
  location: string;
  eligibility: string;
  ctaLabel: string;
}

export type FundingType = 'Grant' | 'Competition' | 'Incubator' | 'Accelerator';

export interface FundingOpportunity {
  id: string;
  title: string;
  organizer: string;
  type: FundingType;
  amount: string;
  terms: string;
  deadline: string;
  location: string;
  summary: string;
  eligibility: string[];
  disclaimer: string;
}

export interface FundingApplication {
  id: string;
  opportunityId: string;
  startupName: string;
  submittedAt: string;
  status: 'Draft' | 'Submitted' | 'Under Review' | 'Interview';
  pitchNote: string;
}

export type NotificationType =
  | 'connection'
  | 'team_invite'
  | 'project'
  | 'application'
  | 'partner';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  time: string;
  unread: boolean;
  avatar?: string;
  actionRequired?: boolean;
  resolvedState?: 'accepted' | 'declined';
  targetRoute?: ScreenRoute;
}

export interface OnboardingDraft {
  interests: string[];
  skills: string[];
  cofounderRoles: string[];
  commitment: AvailabilityStatus;
  remotePreference: 'Remote' | 'Hybrid' | 'In-person';
  name: string;
  age: number;
  location: string;
  headline: string;
  intro: string;
  portfolioUrl: string;
  avatar?: string;
}

export interface PostComment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  timestamp: string;
}

export interface PostMedia {
  type: 'image' | 'video';
  url: string;
}

export interface BuilderPost {
  id: string;
  authorId: string;
  tag: 'Build log' | 'Co-founder ask' | 'Launch' | 'Question';
  body: string;
  startupId?: string;
  media?: PostMedia;
  timestamp: string;
  likes: number;
  likedByMe?: boolean;
  comments: PostComment[];
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  senderRole?: string;
  text: string;
  timestamp: string;
  attachmentLabel?: string;
}

export interface TeamChatThread {
  id: string;
  startupId?: string;
  name: string;
  subtitle: string;
  description?: string;
  iconName?: string;
  monogram: string;
  logoUrl?: string;
  logoBg: string;
  memberIds: string[];
  unreadCount: number;
  messages: ChatMessage[];
}

export interface UserSettings {
  themeMode: 'dark' | 'light' | 'system';
  reducedMotion: boolean;
  density: 'comfortable' | 'compact';
  pushEnabled: boolean;
  notifyTeamUpdates: boolean;
  notifyProjectUpdates: boolean;
  notifyCreditFunding: boolean;
  quietHoursEnabled: boolean;
  quietHoursWindow: string;
  mediaQuality: 'wifi-high' | 'always-high' | 'data-saver';
  autoPlayPreviews: boolean;
  cacheSizeMb: number;
  profileVisible: boolean;
  openToCofound: boolean;
}
