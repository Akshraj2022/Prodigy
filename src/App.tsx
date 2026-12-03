import { useEffect, useRef } from 'react';
import { AppStateProvider, useAppState } from './state/AppStateContext';
import { FloatingNav } from './components/ui/FloatingNav';
import { ToastBanner } from './components/ui/OverlayUI';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { HomeScreen } from './screens/HomeScreen';
import { DiscoverScreen } from './screens/DiscoverScreen';
import { FounderProfileScreen } from './screens/FounderProfileScreen';
import { CreateStartupScreen } from './screens/CreateStartupScreen';
import { StartupWorkspaceScreen } from './screens/StartupWorkspaceScreen';
import { CreditsScreen } from './screens/CreditsScreen';
import { PartnersScreen } from './screens/PartnersScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { ChatScreen } from './screens/ChatScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { NavTab, ScreenRoute } from './types/prodigy';

const TOP_GLOW_ROUTES = new Set<ScreenRoute['name']>([
  'discover',
  'create-startup',
  'chat',
  'profile',
  'settings',
  'notifications',
]);

function ProdigyShell() {
  const { route, activeTab, navigate, totalChatUnread, toast } = useAppState();
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scroller = viewportRef.current?.querySelector('.screen-scroll');
    if (scroller) {
      scroller.scrollTop = 0;
    }
  }, [route]);

  const handleNavSelect = (tab: NavTab) => {
    switch (tab) {
      case 'home':
        navigate({ name: 'home' });
        break;
      case 'discover':
        navigate({ name: 'discover', subtab: 'posts' });
        break;
      case 'create':
        navigate({ name: 'create-startup' });
        break;
      case 'settings':
        navigate({ name: 'settings' });
        break;
      case 'chat':
        navigate({ name: 'chat' });
        break;
    }
  };

  const renderScreen = () => {
    switch (route.name) {
      case 'onboarding':
        return <OnboardingScreen />;
      case 'home':
        return <HomeScreen />;
      case 'discover':
        return <DiscoverScreen initialSubtab={route.subtab} />;
      case 'founder':
        return <FounderProfileScreen founderId={route.founderId} />;
      case 'create-startup':
        return <CreateStartupScreen />;
      case 'startup':
        return <StartupWorkspaceScreen startupId={route.startupId} />;
      case 'chat':
        return <ChatScreen initialThreadId={route.threadId} />;
      case 'credits':
        return <CreditsScreen />;
      case 'partners':
        return <PartnersScreen />;
      case 'notifications':
        return <NotificationsScreen />;
      case 'profile':
        return <ProfileScreen />;
      case 'settings':
        return <SettingsScreen />;
    }
  };

  const showBottomNav = route.name !== 'onboarding';
  const showTopGlow = TOP_GLOW_ROUTES.has(route.name);

  return (
    <div className="app-backdrop">
      <main className="app-viewport" ref={viewportRef}>
        {showTopGlow && (
          <div className="logo-top-glow" aria-hidden="true">
            <div className="logo-top-glow__flow" />
          </div>
        )}
        <ToastBanner toast={toast} />
        <div
          key={`${route.name}-${'founderId' in route ? route.founderId : 'startupId' in route ? route.startupId : 'threadId' in route ? (route.threadId || '') : ''}`}
          className="screen-stage"
        >
          {renderScreen()}
        </div>
        {showBottomNav && (
          <FloatingNav
            activeTab={activeTab}
            onSelect={handleNavSelect}
            unreadCount={totalChatUnread}
          />
        )}
      </main>
    </div>
  );
}

export function App() {
  return (
    <AppStateProvider>
      <ProdigyShell />
    </AppStateProvider>
  );
}

export default App;
