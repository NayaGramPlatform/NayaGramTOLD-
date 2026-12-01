import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Check,
  Globe,
  LayoutDashboard,
  LogIn,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Moon,
  Rocket,
  ShieldCheck,
  Sliders,
  Smartphone,
  Sparkles,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { useFirebase } from './context/FirebaseContext';
import { useI18n } from './context/I18nContext';
import { useControlData } from './hooks/useControlData';
import { OverviewView, type NavSection } from './components/OverviewView';
import { FeatureFlagsView } from './components/FeatureFlagsView';
import { AnnouncementsView } from './components/AnnouncementsView';
import { ReleasesView } from './components/ReleasesView';
import { CommunityHubView } from './components/CommunityHubView';
import { MetricsView } from './components/MetricsView';
import { AdminsView } from './components/AdminsView';
import { AndroidSyncView } from './components/AndroidSyncView';
import { DarkAmbientCanvas } from './components/DarkAmbientCanvas';
import { BrandLogo } from './components/BrandLogo';
import { formatFriendlyError } from './firebase';

export function App() {
  const {
    user,
    isAdmin,
    isBootstrappedOwner,
    authReady,
    authBusy,
    authError,
    signInWithGoogle,
    signOutUser,
    clearAuthError,
  } = useFirebase();
  const { lang, toggleLang, theme, setTheme, ambientStars, toggleAmbientStars, t } = useI18n();
  const data = useControlData();

  const [section, setSection] = useState<NavSection>('overview');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const navGroups: Array<{
    title: string;
    items: Array<{
      id: NavSection;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
    }>;
  }> = [
    {
      title: t('groupOperations'),
      items: [
        { id: 'overview', label: t('navOverview'), icon: LayoutDashboard },
        { id: 'flags', label: t('navFlags'), icon: Sliders },
        { id: 'announcements', label: t('navAnnouncements'), icon: Megaphone },
        { id: 'releases', label: t('navReleases'), icon: Rocket },
      ],
    },
    {
      title: t('groupGrowth'),
      items: [
        { id: 'community', label: t('navCommunity'), icon: MessageSquare },
        { id: 'metrics', label: t('navMetrics'), icon: BarChart3 },
      ],
    },
    {
      title: t('groupSystem'),
      items: [
        { id: 'team', label: t('navTeam'), icon: Users },
        { id: 'android', label: t('navAndroid'), icon: Smartphone },
      ],
    },
  ];

  const allNav = navGroups.flatMap((g) => g.items);
  const activeNav = allNav.find((n) => n.id === section) ?? allNav[0];

  const selectSection = (next: NavSection) => {
    setSection(next);
    setDrawerOpen(false);
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#F6F8FC] dark:bg-[#070B16] text-slate-900 dark:text-slate-100 flex relative">
      <DarkAmbientCanvas />

      {/* Subtle architectural sapphire radial aura in Dark Mode */}
      <div
        aria-hidden="true"
        className="hidden dark:block fixed -top-24 right-0 w-[48rem] h-[30rem] pointer-events-none z-0 bg-radial from-blue-600/14 via-indigo-600/6 to-transparent blur-3xl"
      />
      <div
        aria-hidden="true"
        className="block dark:hidden fixed -top-24 right-0 w-[44rem] h-[24rem] pointer-events-none z-0 bg-radial from-blue-500/8 via-indigo-400/4 to-transparent blur-3xl"
      />

      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 bg-white/95 dark:bg-[#0B1224]/95 backdrop-blur-xl border-r border-slate-200/90 dark:border-slate-800/90 flex flex-col transition-transform duration-200 ease-out ${
          drawerOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => selectSection('overview')}
            className="flex items-center gap-3 min-w-0 text-left cursor-pointer group"
          >
            <BrandLogo size="md" />
            <span className="font-display font-bold text-[15px] tracking-tight text-slate-900 dark:text-white whitespace-nowrap truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {t('brand')}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 lg:hidden cursor-pointer rounded-lg"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              <div className="px-3 pb-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500 tracking-wide">
                {group.title}
              </div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectSection(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_6px_16px_-6px_rgba(37,99,235,0.65)]'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/90 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2.5">
          {theme === 'dark' && (
            <button
              type="button"
              onClick={toggleAmbientStars}
              className="w-full flex items-center justify-between px-3.5 py-2 text-xs font-medium text-slate-300 bg-slate-900/90 hover:bg-slate-800 border border-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                {t('ambientStars')}
              </span>
              <span className={ambientStars ? 'text-emerald-400 font-semibold' : 'text-slate-500'}>
                {ambientStars ? (lang === 'bn' ? 'চালু' : 'On') : lang === 'bn' ? 'বন্ধ' : 'Off'}
              </span>
            </button>
          )}

          {user && (
            <div className="px-3.5 py-3 bg-slate-50 dark:bg-[#080E1D] border border-slate-200 dark:border-slate-800 rounded-xl space-y-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                  {(user.displayName || user.email || 'N').slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {user.displayName || user.email}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                    {isAdmin && <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                    <span className="truncate">
                      {isBootstrappedOwner
                        ? t('ownerAccess')
                        : isAdmin
                          ? t('adminAccess')
                          : t('viewerAccess')}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void signOutUser()}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-slate-200 dark:border-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                {t('signOut')}
              </button>
            </div>
          )}
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        <header className="sticky top-0 z-30 h-14 bg-white/88 dark:bg-[#070B16]/85 backdrop-blur-xl border-b border-slate-200/90 dark:border-slate-800/90 px-3 sm:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="p-2 -ml-1 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl lg:hidden cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="lg:hidden">
                <BrandLogo size="sm" />
              </span>
              <span className="text-slate-500 dark:text-slate-400 hidden sm:inline whitespace-nowrap">
                {t('brand')}
              </span>
              <span className="text-slate-400 hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {activeNav.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              aria-label="Switch language"
              className="ng-btn-secondary !px-2.5 !py-1.5 !text-xs"
            >
              <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>{lang === 'bn' ? 'EN' : 'বাংলা'}</span>
            </button>

            <div
              role="group"
              aria-label="Theme mode"
              className="inline-flex items-center p-0.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/90 rounded-xl shrink-0"
            >
              <button
                type="button"
                aria-pressed={theme === 'light'}
                onClick={(e) => setTheme('light', e)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  theme === 'light'
                    ? 'bg-white text-blue-700 shadow-xs ring-1 ring-slate-200/80'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Sun className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{t('lightMode')}</span>
              </button>
              <button
                type="button"
                aria-pressed={theme === 'dark'}
                onClick={(e) => setTheme('dark', e)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  theme === 'dark'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Moon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{t('darkMode')}</span>
              </button>
            </div>

            {!authReady ? (
              <div className="h-8 w-20 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
            ) : !user ? (
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void signInWithGoogle()}
                className="ng-btn-primary !px-3.5 !py-1.5 !text-xs"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{t('signInGoogle')}</span>
                <span className="sm:hidden">{lang === 'bn' ? 'সাইন ইন' : 'Sign in'}</span>
              </button>
            ) : (
              <div className="hidden md:flex items-center gap-2 pl-2.5 ml-1 border-l border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                <span className="font-mono">{user.email}</span>
                {isAdmin && (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    {isBootstrappedOwner ? t('ownerAccess') : t('adminAccess')}
                  </span>
                )}
              </div>
            )}
          </div>
        </header>

        {(authError || data.firestoreError) && (
          <div className="px-4 sm:px-8 pt-4">
            <div className="max-w-6xl mx-auto p-3.5 text-xs sm:text-sm text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 rounded-xl flex items-start justify-between gap-3">
              <span className="leading-relaxed break-words min-w-0">
                {formatFriendlyError(authError || data.firestoreError, lang)}
              </span>
              {authError && (
                <button
                  type="button"
                  onClick={clearAuthError}
                  className="text-rose-700 dark:text-rose-300 font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {lang === 'bn' ? 'বন্ধ করুন' : 'Dismiss'}
                </button>
              )}
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-8 pb-24 lg:pb-8">
          <div className="max-w-6xl mx-auto">
            {section === 'overview' && (
              <OverviewView data={data} onNavigate={setSection} onNotify={notify} />
            )}
            {section === 'flags' && (
              <FeatureFlagsView flags={data.flags} loading={data.loading} onNotify={notify} />
            )}
            {section === 'announcements' && (
              <AnnouncementsView announcements={data.announcements} loading={data.loading} />
            )}
            {section === 'releases' && (
              <ReleasesView config={data.remoteConfig} loading={data.loading} />
            )}
            {section === 'community' && (
              <CommunityHubView items={data.feedbackItems} loading={data.loading} />
            )}
            {section === 'metrics' && (
              <MetricsView metrics={data.metrics} loading={data.loading} onNotify={notify} />
            )}
            {section === 'team' && (
              <AdminsView admins={data.admins} loading={data.loading} onNotify={notify} />
            )}
            {section === 'android' && <AndroidSyncView data={data} onNotify={notify} />}
          </div>
        </main>

        <footer className="px-4 sm:px-8 py-5 pb-24 lg:pb-5 border-t border-slate-200/90 dark:border-slate-800/90 text-xs text-slate-500 dark:text-slate-400">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>© {new Date().getFullYear()} NayaGram Labs · NayaGram Control Center</span>
            <div className="flex items-center gap-3">
              <a
                href="https://github.com/NayaGramPlatform/NayaGram-Control"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                GitHub Repository
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://nayagramplatform.github.io/ALAPGRAM/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                OTP Security Portal
              </a>
            </div>
          </div>
        </footer>

        {/* Mobile Bottom Navigation Bar */}
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#0B1224]/95 backdrop-blur-xl border-t border-slate-200/90 dark:border-slate-800/90 px-2 py-1.5 grid grid-cols-5 gap-1 shadow-[0_-6px_20px_-10px_rgba(15,23,42,0.18)]"
        >
          {(
            [
              { id: 'overview', label: t('navOverview'), icon: LayoutDashboard },
              { id: 'flags', label: t('navFlags'), icon: Sliders },
              { id: 'announcements', label: t('navAnnouncements'), icon: Megaphone },
              { id: 'android', label: t('navAndroid'), icon: Smartphone },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectSection(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-[10px] font-semibold transition-colors cursor-pointer min-w-0 ${
                  active
                    ? 'text-blue-600 dark:text-blue-400 bg-blue-50/90 dark:bg-blue-950/50'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate max-w-full">{tab.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-[10px] font-semibold transition-colors cursor-pointer min-w-0 ${
              drawerOpen
                ? 'text-blue-600 dark:text-blue-400 bg-blue-50/90 dark:bg-blue-950/50'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Menu className="w-4 h-4 shrink-0" />
            <span className="truncate max-w-full">{lang === 'bn' ? 'আরও' : 'More'}</span>
          </button>
        </nav>
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-5 right-4 lg:right-5 z-50 flex items-center gap-2.5 px-4 py-3 text-xs sm:text-sm font-semibold text-white bg-slate-900/95 dark:bg-[#0F1A33]/95 backdrop-blur-md border border-slate-700/80 rounded-xl shadow-2xl max-w-[calc(100vw-2rem)]"
        >
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="break-words">{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
