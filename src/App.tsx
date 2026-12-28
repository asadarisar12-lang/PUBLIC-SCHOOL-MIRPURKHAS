import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AcademicsSection, loadDepartments } from './components/AcademicsSection';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AdminPanelSection } from './components/AdminPanelSection';
import { AdmissionsModals } from './components/AdmissionsModals';
import { CampusStatsStrip } from './components/CampusStatsStrip';
import { CommunityPortalSection } from './components/CommunityPortalSection';
import { DepartmentsSection } from './components/DepartmentsSection';
import { FacilitiesSection } from './components/FacilitiesSection';
import { FacultySection } from './components/FacultySection';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { Header, NavSectionId } from './components/Header';
import { HeritageSection } from './components/HeritageSection';
import { HeroSection } from './components/HeroSection';
import { HomeExploreHub } from './components/HomeExploreHub';
import { HomePrincipalSection } from './components/HomePrincipalSection';
import { IntroOverlay } from './components/IntroOverlay';
import { LightboxItem, LightboxModal } from './components/LightboxModal';
import { PortalHubSection } from './components/PortalHubSection';
import { PrincipalMessageSection } from './components/PrincipalMessageSection';
import { SearchModal } from './components/SearchModal';
import { StudentLifeSection } from './components/StudentLifeSection';
import { TeamContactModal, TeamModalTab } from './components/TeamContactModal';
import { XcubatorSection } from './components/XcubatorSection';
import { Department, PSM_FACULTY_DIRECTORY, PSM_NOTICES } from './data/psmData';
import { AdminSessionUser, PublicCmsBundle, fetchPublicCms } from './utils/adminApi';
import { lockBodyScroll, resetBodyScrollLock, scrollToSectionId } from './utils/scrollLock';
import type { SearchTarget } from './utils/siteSearch';

type PageRoute =
  | 'home'
  | 'about'
  | 'heritage'
  | 'academics'
  | 'departments'
  | 'faculty'
  | 'facilities'
  | 'student-life'
  | 'xcubator'
  | 'gallery'
  | 'resources'
  | 'community'
  | 'admin';

const ROUTE_TO_NAV_ID: Record<PageRoute, NavSectionId> = {
  home: 'view-home',
  about: 'about-psm-section',
  heritage: 'heritage-section',
  academics: 'academics-section',
  departments: 'departments-section',
  faculty: 'faculty-section',
  facilities: 'campus-facilities-section',
  'student-life': 'student-life-section',
  xcubator: 'xcubator-hero',
  gallery: 'view-gallery',
  resources: 'resources-portal-section',
  community: 'community-portal-section',
  admin: 'admin-panel-section',
};

const NAV_ID_TO_ROUTE: Record<NavSectionId, PageRoute> = {
  'view-home': 'home',
  'about-psm-section': 'about',
  'heritage-section': 'heritage',
  'leadership-governance-section': 'about',
  'academics-section': 'academics',
  'departments-section': 'departments',
  'faculty-section': 'faculty',
  'campus-facilities-section': 'facilities',
  'student-life-section': 'student-life',
  'xcubator-hero': 'xcubator',
  'view-gallery': 'gallery',
  'resources-portal-section': 'resources',
  'community-portal-section': 'community',
  'admin-panel-section': 'admin',
  'psm-premium-footer': 'home',
};

const ACTIVE_ROUTE_KEY = 'psm_active_route';

const VALID_ROUTES: readonly PageRoute[] = [
  'home',
  'about',
  'heritage',
  'academics',
  'departments',
  'faculty',
  'facilities',
  'student-life',
  'xcubator',
  'gallery',
  'resources',
  'community',
  'admin',
];

function isValidRoute(value: string): value is PageRoute {
  return (VALID_ROUTES as readonly string[]).includes(value);
}

function getInitialRoute(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (isValidRoute(hash)) return hash;
  try {
    const saved = window.sessionStorage.getItem(ACTIVE_ROUTE_KEY)?.toLowerCase() ?? '';
    if (isValidRoute(saved)) return saved;
  } catch {
    // Ignore storage errors in restricted iframes
  }
  return 'home';
}

export default function App() {
  const [departments, setDepartments] = useState<Department[]>(() => loadDepartments());
  const [activePage, setActivePage] = useState<PageRoute>(() => getInitialRoute());
  const [facultyDeptFilter, setFacultyDeptFilter] = useState<string>('all');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [introVisible, setIntroVisible] = useState(false);
  const [admissionsOpen, setAdmissionsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<AdminSessionUser | null>(null);
  const [publicCms, setPublicCms] = useState<PublicCmsBundle | null>(null);
  const [teamTab, setTeamTab] = useState<TeamModalTab | null>(null);
  const [lightbox, setLightbox] = useState<{ items: LightboxItem[]; index: number } | null>(null);
  const introTimerRef = useRef<number | null>(null);

  const refreshPublicCms = useCallback(() => {
    fetchPublicCms()
      .then((bundle) => setPublicCms(bundle))
      .catch(() => {
        // Fallback smoothly to static defaults if backend not reachable
      });
  }, []);

  useEffect(() => {
    refreshPublicCms();
  }, [refreshPublicCms]);

  const effectiveDepartments = departments.map((dept) => {
    const ov = publicCms?.departmentOverrides?.[dept.slug];
    if (!ov) return dept;
    return {
      ...dept,
      ...(ov.scope ? { scope: ov.scope } : {}),
      ...(ov.desc ? { desc: ov.desc } : {}),
      ...(typeof ov.published === 'boolean' ? { published: ov.published } : {}),
    };
  });

  const effectiveFaculty =
    publicCms?.facultyOverride && publicCms.facultyOverride.length > 0
      ? publicCms.facultyOverride
      : PSM_FACULTY_DIRECTORY;

  const effectiveNotices =
    publicCms?.noticesOverride && publicCms.noticesOverride.length > 0
      ? publicCms.noticesOverride
      : PSM_NOTICES;

  useEffect(() => {
    try {
      window.sessionStorage.setItem(ACTIVE_ROUTE_KEY, activePage);
    } catch {
      // Ignore storage errors
    }
  }, [activePage]);

  useEffect(() => {
    const applyRouteFromLocation = () => {
      const rawHash = window.location.hash.replace(/^#\/?/, '').trim();
      const lower = rawHash.toLowerCase();

      if (isValidRoute(lower)) {
        setActivePage(lower);
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else if (rawHash && document.getElementById(rawHash)) {
        scrollToSectionId(rawHash);
      }
      // Deliberately ignore empty or unrecognized hashes so users are never
      // kicked back to the Home screen automatically.
    };

    const onPopState = (event: PopStateEvent) => {
      const stateRoute =
        event.state && typeof event.state.route === 'string' ? event.state.route : '';
      if (isValidRoute(stateRoute)) {
        setActivePage(stateRoute);
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
      applyRouteFromLocation();
    };

    window.addEventListener('hashchange', applyRouteFromLocation);
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('hashchange', applyRouteFromLocation);
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  useEffect(() => {
    const updateScrollState = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setScrollProgress(progress);
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [activePage]);

  useEffect(() => {
    const onShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, []);

  useEffect(() => {
    const shouldLock =
      admissionsOpen || searchOpen || loginOpen || teamTab !== null || lightbox !== null;
    if (shouldLock) {
      return lockBodyScroll();
    }
    return undefined;
  }, [admissionsOpen, searchOpen, loginOpen, teamTab, lightbox]);

  useEffect(() => {
    if (!admissionsOpen && !searchOpen && !loginOpen && teamTab === null && lightbox === null) {
      resetBodyScrollLock();
    }
  }, [activePage, admissionsOpen, searchOpen, loginOpen, teamTab, lightbox]);

  useEffect(() => {
    return () => {
      if (introTimerRef.current !== null) {
        window.clearTimeout(introTimerRef.current);
      }
    };
  }, []);

  const navigateToPage = useCallback((route: PageRoute, scrollTargetId?: string) => {
    setActivePage(route);
    setScrollProgress(0);
    try {
      window.sessionStorage.setItem(ACTIVE_ROUTE_KEY, route);
    } catch {
      // Ignore storage errors
    }
    const nextHash = route === 'home' ? '#home' : `#${route}`;
    if (window.location.hash !== nextHash) {
      try {
        window.history.pushState({ route }, '', nextHash);
      } catch {
        // Ignore history restrictions inside sandboxed iframes
      }
    }

    if (scrollTargetId) {
      window.requestAnimationFrame(() => {
        window.setTimeout(() => {
          const target = document.getElementById(scrollTargetId);
          if (target) {
            const y = target.getBoundingClientRect().top + window.scrollY - 88;
            window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'auto' });
          }
        }, 60);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleOpenFaculty = useCallback(
    (deptSlug?: string) => {
      setFacultyDeptFilter(deptSlug || 'all');
      navigateToPage('faculty');
    },
    [navigateToPage]
  );

  const handleNavigateSection = useCallback(
    (sectionId: NavSectionId) => {
      if (sectionId === 'psm-premium-footer') {
        const footer = document.getElementById('psm-premium-footer');
        if (footer) {
          footer.scrollIntoView({ behavior: 'smooth' });
        }
        return;
      }

      if (sectionId === 'faculty-section') {
        setFacultyDeptFilter('all');
      }

      const route = NAV_ID_TO_ROUTE[sectionId];
      const subTarget =
        sectionId === 'leadership-governance-section' ? sectionId : undefined;
      navigateToPage(route, subTarget);
    },
    [navigateToPage]
  );

  const handleBrandClick = useCallback(() => {
    navigateToPage('home');
    if (introTimerRef.current !== null) {
      window.clearTimeout(introTimerRef.current);
    }
    setIntroVisible(false);
    window.requestAnimationFrame(() => {
      setIntroVisible(true);
      introTimerRef.current = window.setTimeout(() => {
        setIntroVisible(false);
        introTimerRef.current = null;
      }, 1350);
    });
  }, [navigateToPage]);

  const handleOpenLightbox = useCallback((src: string, caption: string) => {
    setLightbox({ items: [{ src, caption }], index: 0 });
  }, []);

  const handleOpenGalleryLightbox = useCallback((items: LightboxItem[], index: number) => {
    setLightbox({ items, index });
  }, []);

  const handleSearchTarget = useCallback(
    (target: SearchTarget) => {
      if (target.kind === 'admissions') {
        setAdmissionsOpen(true);
        return;
      }
      if (target.kind === 'team') {
        setTeamTab(target.tab);
        return;
      }
      if (target.kind === 'faculty') {
        handleOpenFaculty(target.departmentSlug);
        return;
      }
      handleNavigateSection(target.sectionId as NavSectionId);
    },
    [handleNavigateSection, handleOpenFaculty]
  );

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-surface text-on-surface font-body antialiased selection:bg-primary selection:text-on-primary">
      <IntroOverlay visible={introVisible} />

      {!(activePage === 'admin' && Boolean(adminToken && adminUser)) && (
        <Header
          activeSection={ROUTE_TO_NAV_ID[activePage]}
          scrollProgress={scrollProgress}
          isAdminAuthenticated={Boolean(adminToken && adminUser)}
          onBrandClick={handleBrandClick}
          onNavigateSection={handleNavigateSection}
          onOpenAdmissions={() => setAdmissionsOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenLogin={() => setLoginOpen(true)}
          onOpenTeamModal={(tab) => setTeamTab(tab)}
        />
      )}

      {activePage !== 'admin' &&
        publicCms?.siteControls?.bannerEnabled &&
        publicCms.siteControls.bannerText && (
          <div id="psm-campus-banner" className="px-2.5 sm:px-5 mt-2">
            <div className="max-w-[1380px] mx-auto rounded-2xl bg-[#0E7C47] text-white px-4 py-2 shadow-sm border border-[#0E7C47]/20">
              <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs sm:text-[13px] font-body text-center">
                <span className="font-medium">{publicCms.siteControls.bannerText}</span>
                <button
                  type="button"
                  onClick={() => {
                    const target = publicCms.siteControls?.bannerTargetRoute;
                    if (target === 'admissions') {
                      setAdmissionsOpen(true);
                    } else if (target) {
                      navigateToPage(target);
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-white text-primary px-3 py-0.5 font-label text-[11px] font-bold hover:bg-surface cursor-pointer transition-colors shrink-0"
                >
                  {publicCms.siteControls.bannerLinkLabel || 'View Details'}
                </button>
              </div>
            </div>
          </div>
        )}

      <main key={`${activePage}-${facultyDeptFilter}`} className="psm-page-enter flex-1">
        {activePage === 'home' && (
          <>
            <HeroSection
              onExplorePsm={() => navigateToPage('about')}
              onOpenAdmissions={() => setAdmissionsOpen(true)}
              onOpenLightbox={handleOpenLightbox}
              liveHero={publicCms?.sectionsOverride?.hero ?? null}
            />
            <CampusStatsStrip liveStats={publicCms?.sectionsOverride?.stats ?? null} />
            <HomePrincipalSection
              onOpenLightbox={handleOpenLightbox}
              onOpenAbout={() => navigateToPage('about')}
              siteControls={publicCms?.siteControls ?? null}
              livePrincipal={publicCms?.sectionsOverride?.principal ?? null}
            />
            <HomeExploreHub
              onNavigateSection={handleNavigateSection}
              liveExplore={publicCms?.sectionsOverride?.explore ?? null}
            />
          </>
        )}

        {activePage === 'about' && (
          <>
            <AboutSection
              onOpenLightbox={handleOpenLightbox}
              liveAbout={publicCms?.sectionsOverride?.about ?? null}
            />
            <PrincipalMessageSection
              onOpenTeamModal={(tab) => setTeamTab(tab)}
              livePrincipal={publicCms?.sectionsOverride?.principal ?? null}
            />
          </>
        )}

        {activePage === 'heritage' && (
          <HeritageSection
            liveHeritage={publicCms?.heritageOverride ?? null}
            onOpenLightbox={handleOpenLightbox}
          />
        )}

        {activePage === 'academics' && (
          <AcademicsSection
            departments={effectiveDepartments}
            onUpdateDepartments={setDepartments}
            onOpenLightbox={handleOpenLightbox}
            onOpenDepartments={() => navigateToPage('departments')}
            onOpenFaculty={() => handleOpenFaculty('all')}
          />
        )}

        {activePage === 'departments' && (
          <DepartmentsSection
            departments={effectiveDepartments}
            onOpenLightbox={handleOpenLightbox}
            onOpenFaculty={handleOpenFaculty}
          />
        )}

        {activePage === 'faculty' && (
          <FacultySection
            initialDepartmentSlug={facultyDeptFilter}
            liveFaculty={effectiveFaculty}
          />
        )}

        {activePage === 'facilities' && (
          <FacilitiesSection
            onOpenLightbox={handleOpenLightbox}
            onOpenAdmissions={() => setAdmissionsOpen(true)}
            liveFacilities={publicCms?.sectionsOverride?.facilities ?? null}
          />
        )}

        {activePage === 'student-life' && (
          <StudentLifeSection
            onOpenGalleryLightbox={handleOpenGalleryLightbox}
            liveEvents={publicCms?.eventsOverride ?? null}
          />
        )}

        {activePage === 'xcubator' && (
          <XcubatorSection onOpenLightbox={handleOpenLightbox} />
        )}

        {activePage === 'gallery' && (
          <GallerySection
            onExploreSchool={() => navigateToPage('about')}
            onOpenAdmissions={() => setAdmissionsOpen(true)}
            onOpenGalleryLightbox={handleOpenGalleryLightbox}
            liveGallery={publicCms?.sectionsOverride?.gallery ?? null}
          />
        )}

        {activePage === 'resources' && (
          <PortalHubSection
            liveNotices={publicCms?.noticesOverride ?? null}
            liveDownloads={publicCms?.downloadsOverride ?? null}
          />
        )}

        {activePage === 'community' && (
          <CommunityPortalSection
            onOpenAdmissions={() => setAdmissionsOpen(true)}
            liveVacancies={publicCms?.vacanciesOverride ?? null}
          />
        )}

        {activePage === 'admin' && (
          <AdminPanelSection
            token={adminToken}
            admin={adminUser}
            baseDepartments={departments}
            onOpenLogin={() => setLoginOpen(true)}
            onBackToSite={() => navigateToPage('home')}
            onSignOut={() => {
              setAdminToken(null);
              setAdminUser(null);
            }}
            onCmsSynced={refreshPublicCms}
          />
        )}
      </main>

      {activePage !== 'admin' && (
        <Footer
          onNavigateSection={handleNavigateSection}
          onOpenAdmissions={() => setAdmissionsOpen(true)}
          onOpenTeamModal={(tab) => setTeamTab(tab)}
        />
      )}

      <AdmissionsModals
        cardOpen={admissionsOpen}
        onCloseCard={() => setAdmissionsOpen(false)}
        onOpenCard={() => setAdmissionsOpen(true)}
        liveConfig={publicCms?.admissionsOverride ?? null}
      />

      <TeamContactModal
        activeTab={teamTab}
        onChangeTab={setTeamTab}
        onClose={() => setTeamTab(null)}
        departments={effectiveDepartments}
      />

      <LightboxModal
        isOpen={lightbox !== null}
        items={lightbox?.items ?? []}
        currentIndex={lightbox?.index ?? 0}
        onChangeIndex={(index) =>
          setLightbox((prev) => (prev ? { ...prev, index } : prev))
        }
        onClose={() => setLightbox(null)}
      />
      <SearchModal
        open={searchOpen}
        departments={effectiveDepartments}
        faculty={effectiveFaculty}
        notices={effectiveNotices}
        onClose={() => setSearchOpen(false)}
        onSelectTarget={handleSearchTarget}
      />
      <AdminLoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onAuthenticated={(token, user) => {
          setAdminToken(token);
          setAdminUser(user);
          navigateToPage('admin');
        }}
      />
    </div>
  );
}
