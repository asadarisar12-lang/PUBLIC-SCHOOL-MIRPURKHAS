import {
  DEFAULT_ABOUT_CONFIG,
  HERO_GALLERY_ITEMS,
  PSM_CAMPUS_PHOTOS,
  PSM_CAMPUS_STATS,
  PSM_FACILITIES,
  PSM_IMAGES,
  PSM_PRINCIPAL_PROFILE,
} from './psmData';
import type {
  AboutSectionOverride,
  ExploreSectionOverride,
  FacilitiesSectionOverride,
  GallerySectionOverride,
  HeroSectionOverride,
  PrincipalSectionOverride,
  StatsSectionOverride,
} from '../utils/adminAuthHelpers';

export const DEFAULT_HERO_SECTION: HeroSectionOverride = {
  kicker: 'AN INSTITUTION OF EXCELLENCE SINCE 1980',
  headline: 'BUILDING KNOWLEDGE SHAPING TOMORROW',
  subtitle:
    'Mir Sher Muhammad Khan Talpur Public School, Mirpurkhas — advancing education, character development and innovation for future generations.',
  primaryCta: 'Explore PSM',
  secondaryCta: 'Admissions',
  col1Photos: [
    { src: PSM_IMAGES.maingate, alt: 'Main Gate — Mir Sher Muhammad Khan Talpur Public School Mirpurkhas' },
    { src: PSM_IMAGES.incubation, alt: 'PSM STEAM & Incubation Lab' },
    { src: PSM_IMAGES.academic1, alt: 'Academic Block — PSM Mirpurkhas' },
    { src: PSM_IMAGES.visit, alt: 'STEAM Education Visit — PSM Mirpurkhas' },
    { src: PSM_IMAGES.huawei, alt: 'Huawei ICT Competition — PSM Students' },
  ],
  col2Photos: [
    { src: PSM_IMAGES.huawei, alt: 'PSM Huawei ICT Competition Participants' },
    { src: PSM_IMAGES.academic2, alt: 'Academic Block — PSM Campus' },
    { src: PSM_IMAGES.incubation, alt: 'PSM Incubation Program & STEAM' },
    { src: PSM_IMAGES.admissions, alt: 'PSM Admissions & Campus Life' },
    { src: PSM_IMAGES.maingate, alt: 'PSM Main Entrance' },
  ],
  col3Photos: [
    { src: PSM_IMAGES.huawei, alt: 'PSM Huawei ICT Competition Students' },
    { src: PSM_IMAGES.visit, alt: 'PSM STEAM Exhibition & Leadership Visit' },
    { src: PSM_IMAGES.academic2, alt: 'PSM Academic Block Exterior' },
    { src: PSM_IMAGES.incubation, alt: 'PSM Collaborative Incubation Lab' },
    { src: PSM_IMAGES.maingate, alt: 'Mir Sher Muhammad Khan Talpur Public School Gate' },
  ],
};

export const DEFAULT_STATS_SECTION: StatsSectionOverride = {
  kicker: 'MIRPURKHAS DIVISION • EST. 1980',
  heading: 'PSM at a Glance',
  description:
    'Named after Mir Sher Muhammad Khan Talpur ("The Lion of Sindh") — serving day scholars and boarders across Sindh.',
  items: PSM_CAMPUS_STATS.map((s) => ({ ...s })),
};

export const DEFAULT_PRINCIPAL_SECTION: PrincipalSectionOverride = {
  kicker: 'Office of the Principal',
  name: PSM_PRINCIPAL_PROFILE.name,
  role: PSM_PRINCIPAL_PROFILE.role,
  institution: PSM_PRINCIPAL_PROFILE.institution,
  photo: PSM_PRINCIPAL_PROFILE.photo,
  phone: PSM_PRINCIPAL_PROFILE.phone,
  email: PSM_PRINCIPAL_PROFILE.email,
  qualifications: PSM_PRINCIPAL_PROFILE.qualifications,
  previousRole: PSM_PRINCIPAL_PROFILE.previousRole,
  academicFocus: PSM_PRINCIPAL_PROFILE.academicFocus,
  quote: PSM_PRINCIPAL_PROFILE.quote,
  fullMessage: [...PSM_PRINCIPAL_PROFILE.fullMessage],
};

export const DEFAULT_ABOUT_SECTION: AboutSectionOverride = {
  ...DEFAULT_ABOUT_CONFIG,
};

export const DEFAULT_EXPLORE_SECTION: ExploreSectionOverride = {
  kicker: 'EXPLORE THE SCHOOL',
  heading: 'Discover Every Page',
  subtitle: 'Select any card below or use the navigation bar above to open its dedicated page.',
  cards: [
    {
      id: 'about-psm-section',
      kicker: 'EST. 1980 • LEGACY',
      title: 'About PSM & Leadership',
      desc: 'History, Vision & Mission, S.E.R.V.I.C.E. values, Principal, and Board of Governors.',
      img: PSM_IMAGES.maingate,
    },
    {
      id: 'academics-section',
      kicker: 'PREP TO CLASS XII',
      title: 'Academics & Journey',
      desc: '4-stage Academic Journey, BISE Mirpurkhas & AKU-EB pathways, and higher streams.',
      img: PSM_CAMPUS_PHOTOS.olympiad,
    },
    {
      id: 'departments-section',
      kicker: '14 DEPARTMENTS',
      title: 'Academic Departments',
      desc: 'Explore all 14 subject departments with dedicated HODs and teaching scopes.',
      img: PSM_IMAGES.academic2,
    },
    {
      id: 'faculty-section',
      kicker: '120+ EDUCATORS',
      title: 'Faculty Members',
      desc: 'Browse HODs, coordinators, subject specialists, and teachers across every academic wing.',
      img: PSM_CAMPUS_PHOTOS.studentCouncil,
    },
    {
      id: 'campus-facilities-section',
      kicker: 'RESIDENTIAL CAMPUS',
      title: 'Facilities & Hostels',
      desc: 'Four hostels, central library, sports grounds, 24/7 medical care, and SEF seats.',
      img: PSM_CAMPUS_PHOTOS.hostel,
    },
    {
      id: 'student-life-section',
      kicker: '10 CAMPUS PILLARS',
      title: 'Student Life',
      desc: 'Sports, clubs, student council, events calendar, and media gallery.',
      img: PSM_CAMPUS_PHOTOS.sportsGround,
    },
    {
      id: 'xcubator-hero',
      kicker: 'INNOVATION CENTER',
      title: 'XCUBATOR & STEAM',
      desc: 'AI, coding, robotics, innovation tracks, and Huawei ICT competition readiness.',
      img: PSM_CAMPUS_PHOTOS.roboticsLab,
    },
    {
      id: 'view-gallery',
      kicker: 'OFFICIAL ARCHIVE',
      title: 'Life at PSM Gallery',
      desc: 'Interactive full-screen photo showcase capturing moments across campus.',
      img: PSM_CAMPUS_PHOTOS.library,
    },
    {
      id: 'resources-portal-section',
      kicker: 'DOCUMENTS & UPDATES',
      title: 'Downloads, Notices & Results',
      desc: 'Admission forms, calendars, syllabi, date sheets, live circulars, and board results.',
      img: PSM_IMAGES.admissions,
    },
    {
      id: 'community-portal-section',
      kicker: 'SERVICES & ALUMNI',
      title: 'Fees, Careers & Alumni',
      desc: 'Fee concessions, SEF/SSESP aid, faculty vacancies, tenders, and Alumni Connect.',
      img: PSM_IMAGES.schoolActivity,
    },
    {
      id: 'heritage-section',
      kicker: 'OFFICIAL ARCHIVES',
      title: 'Heritage & Records',
      desc: "Chairman's message, former principals, donors, SMT, campus & directions.",
      img: PSM_CAMPUS_PHOTOS.annualEvents,
    },
  ],
};

export const DEFAULT_FACILITIES_SECTION: FacilitiesSectionOverride = {
  kicker: 'Jhuluri Road · Mirpurkhas',
  heading: 'Campus Facilities',
  subtitle: 'Hostels, science & IT labs, library, sports hall & 24/7 care.',
  cards: PSM_FACILITIES.map((f) => ({
    id: f.id,
    kicker: f.kicker,
    title: f.title,
    desc: f.desc,
    img: f.img,
    points: [...f.points],
  })),
};

export const DEFAULT_GALLERY_SECTION: GallerySectionOverride = {
  kicker: 'OFFICIAL PSM ARCHIVE • MIRPURKHAS',
  heading: 'Life at PSM',
  subtitle: 'A glimpse into our campus, people, achievements and unforgettable moments.',
  footerText:
    'Explore the moments that define Mir Sher Muhammad Khan Talpur Public School — from academic excellence and innovation to campus life and student moments.',
  items: HERO_GALLERY_ITEMS.map((item) => ({ src: item.src, caption: item.caption })),
};
