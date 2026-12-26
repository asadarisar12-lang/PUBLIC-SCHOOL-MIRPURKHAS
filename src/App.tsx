import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AcademicsSection, loadDepartments } from './components/AcademicsSection';
import { AdmissionsModals } from './components/AdmissionsModals';
import { CampusStatsStrip } from './components/CampusStatsStrip';
import { CommunityPortalSection } from './components/CommunityPortalSection';
import { DepartmentsSection } from './components/DepartmentsSection';
import { FacilitiesSection } from './components/FacilitiesSection';
import { FacultySection } from './components/FacultySection';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { Header, NavSectionId } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HomeExploreHub } from './components/HomeExploreHub';
import { IntroOverlay } from './components/IntroOverlay';
import { LightboxItem, LightboxModal } from './components/LightboxModal';
import { PortalHubSection } from './components/PortalHubSection';
import { PrincipalMessageSection } from './components/PrincipalMessageSection';
import { StudentLifeSection } from './components/StudentLifeSection';
import { TeamContactModal, TeamModalTab } from './components/TeamContactModal';
import { XcubatorSection } from './components/XcubatorSection';
import { Department } from './data/psmData';
import { lockBodyScroll, resetBodyScrollLock, scrollToSectionId } from './utils/scrollLock';

type PageRoute =
  | 'home'
  | 'about'
  | 'academics'
  | 'departments'
  | 'faculty'
  | 'facilities'
  | 'student-life'
  | 'xcubator'
  | 'gallery'
  | 'resources'
  | 'community';

const ROUTE_TO_NAV_ID: Record<PageRoute, NavSectionId> = {
  home: 'view-home',
  about: 'about-psm-section',
  academics: 'academics-section',
  departments: 'departments-section',
  faculty: 'faculty-section',
  facilities: 'campus-facilities-section',
  'student-life': 'student-life-section',
  xcubator: 'xcubator-hero',
  gallery: 'view-gallery',
  resources: 'resources-portal-section',
  community: 'community-portal-section',
};

const NAV_ID_TO_ROUTE: Record<NavSectionId, PageRoute> = {
  'view-home': 'home',
  'about-psm-section': 'about',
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
  'psm-premium-footer': 'home',
};

const ACTIVE_ROUTE_KEY = 'psm_active_route';

const VALID_ROUTES: readonly PageRoute[] = [
  'home',
  'about',
  'academics',
  'departments',
  'faculty',
  'facilities',
  'student-life',
  'xcubator',
  'gallery',
  'resources',
  'community',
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
  const [teamTab, setTeamTab] = useState<TeamModalTab | null>(null);
  const [lightbox, setLightbox] = useState<{ items: LightboxItem[]; index: number } | null>(null);
  const introTimerRef = useRef<number | null>(null);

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
        window.scrollTo({ top: 0, behavior: 'smooth' });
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
        window.scrollTo({ top: 0, behavior: 'smooth' });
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
    const shouldLock = admissionsOpen || teamTab !== null || lightbox !== null;
    if (shouldLock) {
      return lockBodyScroll();
    }
    return undefined;
  }, [admissionsOpen, teamTab, lightbox]);

  useEffect(() => {
    if (!admissionsOpen && teamTab === null && lightbox === null) {
      resetBodyScrollLock();
    }
  }, [activePage, admissionsOpen, teamTab, lightbox]);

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
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }, 60);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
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

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-surface text-on-surface font-body antialiased selection:bg-primary selection:text-on-primary">
      <IntroOverlay visible={introVisible} />

      <Header
        activeSection={ROUTE_TO_NAV_ID[activePage]}
        scrollProgress={scrollProgress}
        onBrandClick={handleBrandClick}
        onNavigateSection={handleNavigateSection}
        onOpenAdmissions={() => setAdmissionsOpen(true)}
        onOpenTeamModal={(tab) => setTeamTab(tab)}
      />

      <main key={`${activePage}-${facultyDeptFilter}`} className="psm-page-enter flex-1">
        {activePage === 'home' && (
          <>
            <HeroSection
              onExplorePsm={() => navigateToPage('about')}
              onOpenAdmissions={() => setAdmissionsOpen(true)}
              onOpenLightbox={handleOpenLightbox}
            />
            <CampusStatsStrip />
            <HomeExploreHub onNavigateSection={handleNavigateSection} />
          </>
        )}

        {activePage === 'about' && (
          <>
            <AboutSection onOpenLightbox={handleOpenLightbox} />
            <PrincipalMessageSection onOpenTeamModal={(tab) => setTeamTab(tab)} />
          </>
        )}

        {activePage === 'academics' && (
          <AcademicsSection
            departments={departments}
            onUpdateDepartments={setDepartments}
            onOpenLightbox={handleOpenLightbox}
            onOpenDepartments={() => navigateToPage('departments')}
            onOpenFaculty={() => handleOpenFaculty('all')}
          />
        )}

        {activePage === 'departments' && (
          <DepartmentsSection
            departments={departments}
            onOpenLightbox={handleOpenLightbox}
            onOpenFaculty={handleOpenFaculty}
          />
        )}

        {activePage === 'faculty' && (
          <FacultySection initialDepartmentSlug={facultyDeptFilter} />
        )}

        {activePage === 'facilities' && (
          <FacilitiesSection
            onOpenLightbox={handleOpenLightbox}
            onOpenAdmissions={() => setAdmissionsOpen(true)}
          />
        )}

        {activePage === 'student-life' && (
          <StudentLifeSection onOpenGalleryLightbox={handleOpenGalleryLightbox} />
        )}

        {activePage === 'xcubator' && (
          <XcubatorSection onOpenLightbox={handleOpenLightbox} />
        )}

        {activePage === 'gallery' && (
          <GallerySection
            onExploreSchool={() => navigateToPage('about')}
            onOpenAdmissions={() => setAdmissionsOpen(true)}
            onOpenGalleryLightbox={handleOpenGalleryLightbox}
          />
        )}

        {activePage === 'resources' && <PortalHubSection />}

        {activePage === 'community' && (
          <CommunityPortalSection onOpenAdmissions={() => setAdmissionsOpen(true)} />
        )}
      </main>

      <Footer
        onNavigateSection={handleNavigateSection}
        onOpenAdmissions={() => setAdmissionsOpen(true)}
        onOpenTeamModal={(tab) => setTeamTab(tab)}
      />

      <AdmissionsModals
        cardOpen={admissionsOpen}
        onCloseCard={() => setAdmissionsOpen(false)}
        onOpenCard={() => setAdmissionsOpen(true)}
      />

      <TeamContactModal
        activeTab={teamTab}
        onChangeTab={setTeamTab}
        onClose={() => setTeamTab(null)}
        departments={departments}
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
    </div>
  );
}
