import type {
  Department,
  FacilityHighlight,
  FacultyMember,
  HostelInfo,
  LabInfo,
  SchoolNotice,
  StudentLifeCategory,
} from '../data/psmData';

export type SearchItemCategory =
  | 'page'
  | 'department'
  | 'faculty'
  | 'facility'
  | 'student-life'
  | 'notice';

export type SearchFilterTab = 'all' | SearchItemCategory;

export type SearchTarget =
  | { kind: 'section'; sectionId: string; scrollId?: string }
  | { kind: 'faculty'; departmentSlug: string }
  | { kind: 'admissions' }
  | { kind: 'team'; tab: 'leadership' | 'faculty' | 'contact' };

export interface SearchIndexItem {
  id: string;
  title: string;
  subtitle: string;
  category: SearchItemCategory;
  keywords: string;
  target: SearchTarget;
  featured?: boolean;
}

export const SEARCH_FILTER_TABS: { key: SearchFilterTab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'page', label: 'Pages' },
  { key: 'faculty', label: 'Faculty' },
  { key: 'department', label: 'Departments' },
  { key: 'facility', label: 'Facilities' },
  { key: 'student-life', label: 'Student Life' },
  { key: 'notice', label: 'Notices' },
];

export const SEARCH_CATEGORY_LABELS: Record<SearchItemCategory, string> = {
  page: 'Page',
  department: 'Department',
  faculty: 'Faculty',
  facility: 'Facility',
  'student-life': 'Student Life',
  notice: 'Notice',
};

const CORE_PAGE_ITEMS: SearchIndexItem[] = [
  {
    id: 'page-home',
    title: 'Home',
    subtitle: 'Mir Sher Muhammad Khan Talpur Public School overview',
    category: 'page',
    keywords: 'psm mirpurkhas school main overview stats',
    target: { kind: 'section', sectionId: 'view-home' },
  },
  {
    id: 'page-about',
    title: 'About PSM',
    subtitle: 'Heritage since 1980, vision, mission, and principal message',
    category: 'page',
    keywords: 'history legacy mission vision principal founded 1980',
    target: { kind: 'section', sectionId: 'about-psm-section' },
  },
  {
    id: 'page-admissions',
    title: 'Admissions 2026–27',
    subtitle: 'Apply online, entry test info, and Prep to Class XII streams',
    category: 'page',
    keywords: 'apply admission form prep class xii entry test interview fees',
    target: { kind: 'admissions' },
    featured: true,
  },
  {
    id: 'page-academics',
    title: 'Academics',
    subtitle: 'Junior & Senior sections, Pre-Medical, Pre-Engineering, CS',
    category: 'page',
    keywords: 'curriculum syllabus streams matric fsc pre-medical pre-engineering computer science',
    target: { kind: 'section', sectionId: 'academics-section' },
  },
  {
    id: 'page-departments',
    title: 'Academic Departments',
    subtitle: 'Browse all subject departments and heads of department',
    category: 'page',
    keywords: 'subjects hod mathematics physics chemistry biology english urdu sindhi computer',
    target: { kind: 'section', sectionId: 'departments-section' },
    featured: true,
  },
  {
    id: 'page-faculty',
    title: 'Faculty Directory',
    subtitle: 'Search all teachers, specialists, and leadership members',
    category: 'page',
    keywords: 'teachers staff professors lecturers instructors principal hod',
    target: { kind: 'faculty', departmentSlug: 'all' },
    featured: true,
  },
  {
    id: 'page-facilities',
    title: 'Campus Facilities',
    subtitle: 'Science labs, central library, hostels, and sports grounds',
    category: 'page',
    keywords: 'hostels library labs sports ground indoor hall transport campus',
    target: { kind: 'section', sectionId: 'campus-facilities-section' },
    featured: true,
  },
  {
    id: 'page-student-life',
    title: 'Student Life',
    subtitle: '10 pillars, clubs, sports, societies, and events calendar',
    category: 'page',
    keywords: 'pillars sports clubs societies calendar events activities houses',
    target: { kind: 'section', sectionId: 'student-life-section' },
    featured: true,
  },
  {
    id: 'page-xcubator',
    title: 'XCUBATOR Innovation Center',
    subtitle: 'Robotics, Coding & Software, Artificial Intelligence, and Innovation',
    category: 'page',
    keywords: 'robotics engineering coding software ai artificial intelligence innovation startups stream',
    target: { kind: 'section', sectionId: 'xcubator-hero' },
    featured: true,
  },
  {
    id: 'page-gallery',
    title: 'Photo Gallery',
    subtitle: 'Campus scenes, events, exhibitions, and student achievements',
    category: 'page',
    keywords: 'photos images pictures events campus tour',
    target: { kind: 'section', sectionId: 'view-gallery' },
  },
  {
    id: 'page-resources',
    title: 'Downloads, Notices & Results',
    subtitle: 'Forms, circulars, merit lists, and school announcements',
    category: 'page',
    keywords: 'downloads pdf circulars notices results merit list announcements',
    target: { kind: 'section', sectionId: 'resources-portal-section' },
    featured: true,
  },
  {
    id: 'page-community',
    title: 'Fees, Scholarships & Careers',
    subtitle: 'SEF scholarships, fee information, jobs, alumni, and tenders',
    category: 'page',
    keywords: 'fees voucher scholarship sef ssesp jobs careers alumni tenders',
    target: { kind: 'section', sectionId: 'community-portal-section' },
  },
  {
    id: 'page-leadership',
    title: 'Leadership & Governance',
    subtitle: 'Principal and Board of Governors directory',
    category: 'page',
    keywords: 'principal board governors bog management executive head',
    target: { kind: 'team', tab: 'leadership' },
  },
  {
    id: 'page-contact',
    title: 'Contact PSM Office & Directions',
    subtitle: 'Jhuluri Road, Mirpurkhas · +92 333 2684955',
    category: 'page',
    keywords: 'phone call address location map directions office hours mirpurkhas jhuluri road',
    target: { kind: 'team', tab: 'contact' },
  },
  {
    id: 'page-heritage',
    title: 'Heritage & Records',
    subtitle: "Chairman's message, former principals, achievers, donors, staff & highlights",
    category: 'page',
    keywords:
      'chairman faisal ahmed uqaili former principals 1980 archive high achievers danish kumar syed abdullah jhaman das akueb bise donors benefactors land agricultural cash sef management team smt administrative staff smart classrooms parkarian carnival',
    target: { kind: 'section', sectionId: 'heritage-section' },
    featured: true,
  },
];

export interface SearchDataInput {
  departments: Department[];
  faculty: FacultyMember[];
  facilities: FacilityHighlight[];
  labs: LabInfo[];
  hostels: HostelInfo[];
  studentLife: StudentLifeCategory[];
  notices: SchoolNotice[];
}

export function buildSearchIndex(data: SearchDataInput): SearchIndexItem[] {
  const items: SearchIndexItem[] = [...CORE_PAGE_ITEMS];

  for (const dept of data.departments) {
    if (!dept.published) continue;
    items.push({
      id: `dept-${dept.slug}`,
      title: dept.name,
      subtitle: `${dept.scope} · ${dept.desc}`,
      category: 'department',
      keywords: `${dept.slug} ${dept.name} ${dept.scope} ${dept.desc} department`,
      target: { kind: 'faculty', departmentSlug: dept.slug },
    });
  }

  for (const member of data.faculty) {
    items.push({
      id: `faculty-${member.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      title: member.name,
      subtitle: [member.designation, member.department, member.campus]
        .filter(Boolean)
        .join(' · '),
      category: 'faculty',
      keywords: [
        member.name,
        member.designation,
        member.department,
        member.campus ?? '',
        member.qualifications ?? '',
        member.extraRole ?? '',
      ].join(' '),
      target: { kind: 'faculty', departmentSlug: member.departmentSlug || 'all' },
    });
  }

  for (const fac of data.facilities) {
    items.push({
      id: `facility-${fac.id}`,
      title: fac.title,
      subtitle: `${fac.kicker} · ${fac.desc}`,
      category: 'facility',
      keywords: `${fac.title} ${fac.kicker} ${fac.desc} ${fac.points.join(' ')}`,
      target: { kind: 'section', sectionId: 'campus-facilities-section' },
    });
  }

  for (const lab of data.labs) {
    items.push({
      id: `lab-${lab.id}`,
      title: lab.name,
      subtitle: `Assistant: ${lab.assistant} · ${lab.equipment}`,
      category: 'facility',
      keywords: `${lab.name} ${lab.assistant} ${lab.equipment} lab laboratory`,
      target: { kind: 'section', sectionId: 'campus-facilities-section' },
    });
  }

  for (const hostel of data.hostels) {
    items.push({
      id: `hostel-${hostel.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      title: hostel.name,
      subtitle: `${hostel.type} · ${hostel.desc}`,
      category: 'facility',
      keywords: `${hostel.name} ${hostel.type} ${hostel.desc} hostel boarding residence`,
      target: { kind: 'section', sectionId: 'campus-facilities-section' },
    });
  }

  for (const pillar of data.studentLife) {
    items.push({
      id: `sl-${pillar.id}`,
      title: pillar.title,
      subtitle: pillar.desc,
      category: 'student-life',
      keywords: `${pillar.title} ${pillar.desc} student life pillar`,
      target: { kind: 'section', sectionId: 'student-life-section' },
    });
  }

  for (const notice of data.notices) {
    items.push({
      id: `notice-${notice.id}`,
      title: notice.title,
      subtitle: `${notice.tag} · ${notice.date}`,
      category: 'notice',
      keywords: `${notice.title} ${notice.tag} ${notice.summary} ${notice.date}`,
      target: { kind: 'section', sectionId: 'resources-portal-section' },
    });
  }

  return items;
}

export function searchSiteIndex(
  index: SearchIndexItem[],
  query: string,
  filterTab: SearchFilterTab = 'all',
  limit = 24
): SearchIndexItem[] {
  const pool =
    filterTab === 'all' ? index : index.filter((item) => item.category === filterTab);

  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    if (filterTab === 'all') {
      const featured = pool.filter((item) => item.featured);
      return featured.slice(0, limit);
    }
    return pool.slice(0, limit);
  }

  const tokens = normalized.split(/\s+/).filter(Boolean);
  const scored: { item: SearchIndexItem; score: number }[] = [];

  for (const item of pool) {
    const titleLower = item.title.toLowerCase();
    const subtitleLower = item.subtitle.toLowerCase();
    const haystack = `${titleLower} ${subtitleLower} ${item.keywords.toLowerCase()}`;

    if (!tokens.every((token) => haystack.includes(token))) {
      continue;
    }

    let score = 0;
    if (titleLower === normalized) score += 100;
    else if (titleLower.startsWith(normalized)) score += 60;
    else if (titleLower.includes(normalized)) score += 40;

    for (const token of tokens) {
      if (titleLower.startsWith(token)) score += 20;
      else if (titleLower.includes(token)) score += 12;
      else if (subtitleLower.includes(token)) score += 5;
      else score += 2;
    }

    if (item.category === 'page') score += 6;
    if (item.featured) score += 3;

    scored.push({ item, score });
  }

  scored.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));
  return scored.slice(0, limit).map((entry) => entry.item);
}
