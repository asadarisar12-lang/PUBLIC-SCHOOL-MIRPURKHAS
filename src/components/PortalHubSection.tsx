import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  Phone,
  Printer,
  Search,
  X,
} from 'lucide-react';
import {
  PSM_NOTICES,
  PSM_RESULTS_PORTALS,
  PSM_SCHOOL_INFO,
  SchoolNotice,
} from '../data/psmData';
import { ScrollReveal } from './ScrollReveal';
import { lockBodyScroll } from '../utils/scrollLock';
import { generatePsmPdf } from '../utils/generatePsmPdf';

type HubTab = 'notices' | 'downloads' | 'results';

interface NoticeDetails {
  shortLine: string;
  contactName: string;
  contactRole: string;
  phone?: string;
  facts: { label: string; value: string }[];
  details: string[];
}

const NOTICE_DETAILS: Record<string, NoticeDetails> = {
  'adm-2026-27': {
    shortLine: 'Prep to XII · Classes start 1 April 2026',
    contactName: 'Prof. Muhammad Nawaz',
    contactRole: 'Director Admission',
    phone: '+923337594174',
    facts: [
      { label: 'Last Date & Entry Test', value: '25 March 2026' },
      { label: 'Shortlisted Interviews', value: '26 March 2026' },
      { label: 'Classes Start', value: '1 April 2026' },
      { label: 'Classes Covered', value: 'Prep to Class XII' },
    ],
    details: [
      'Streams offered for higher secondary: Pre-Medical, Pre-Engineering, and Computer Science.',
      'Bring student B-Form / Birth Certificate, recent photographs, and previous school certificate when visiting the campus.',
      'For upcoming admission openings or seat availability, call Director Admission (+92 333 7594174) or the Principal Office (+92 333 2684955).',
    ],
  },
  'sef-ssesp': {
    shortLine: 'Around 450 SEF seats · Closed 23 Mar 2026',
    contactName: 'Prof. Engr. Jugal Kumar',
    contactRole: 'SEF Students Focal Person',
    phone: '+923360130072',
    facts: [
      { label: 'Application Deadline', value: '23 March 2026' },
      { label: 'Active SEF Scholarships', value: 'Around 450 Students' },
      { label: 'Partner Programs', value: 'SEF & SSESP (Sindh)' },
      { label: 'Eligibility Focus', value: 'SE&LD / SEF Schools' },
    ],
    details: [
      'PSM Mirpurkhas hosts around 450 students under the Sindh Education Foundation (SEF) scholarship program.',
      'Scholarship admissions support deserving students transitioning from SE&LD and SEF-assisted schools across Sindh districts.',
      'Call the SEF Focal Person directly for renewal updates, hostel guidance, and next-cycle dates.',
    ],
  },
  'convocation-7th': {
    shortLine: 'Originally 28 Mar 2026 · New date soon',
    contactName: 'Office of the Principal',
    contactRole: 'Prof. Engr. Imran Ahmed Larik',
    phone: '+923332684955',
    facts: [
      { label: 'Original Date', value: '28 March 2026' },
      { label: 'Current Status', value: 'Postponed' },
      { label: 'Reason', value: 'Administrative / Govt. Directives' },
      { label: 'New Date', value: 'To Be Announced' },
    ],
    details: [
      'The 7th Academic Convocation originally scheduled for 28 March 2026 has been postponed until further notice.',
      'Updated timing and guest invitation details will be shared with students and parents once confirmed.',
      'For urgent queries, call the Principal’s Office during working hours (Mon–Sat, 8:00 AM – 2:00 PM).',
    ],
  },
  'akueb-merit-2026': {
    shortLine: 'Initial & 1st provisional lists released',
    contactName: 'Ms. Ghulam Fatima',
    contactRole: 'Incharge AKU-EB',
    phone: '+923332684955',
    facts: [
      { label: 'Examination Board', value: 'AKU-EB Karachi' },
      { label: 'Academic Session', value: 'Session 2026' },
      { label: 'Lists Released', value: 'Initial & 1st Provisional' },
      { label: 'Released In', value: 'January & March 2026' },
    ],
    details: [
      'Provisional merit lists for successful Aga Khan University Examination Board (AKU-EB) applicants have been issued for Session 2026.',
      'Shortlisted candidates should verify their roll number, documents, and next step directly at the campus office.',
      'Ask for the AKU-EB Desk (Ms. Ghulam Fatima) when calling or visiting Mirpurkhas campus.',
    ],
  },
  'huawei-ict-2025-26': {
    shortLine: 'Student teams trained by CS & IT faculty',
    contactName: 'Computer Science & IT Dept.',
    contactRole: 'Academic Competitions Cell',
    phone: '+923332684955',
    facts: [
      { label: 'Competition', value: 'Huawei ICT 2025–26' },
      { label: 'Session', value: '2025–26' },
      { label: 'Mentorship', value: 'CS & IT Faculty' },
      { label: 'Support Hub', value: 'Xcubator & ICT Labs' },
    ],
    details: [
      'PSM scholars are participating in the Huawei ICT Competition 2025–26, alongside national academic Olympiads.',
      'Students receive practical mentorship in networking, computing, and problem-solving from the Computer Science & IT department.',
      'Interested students can speak with their CS teacher to prepare for future Olympiad screenings.',
    ],
  },
  'steam-visit-bog': {
    shortLine: 'Commissioner & SEF reviewed campus labs',
    contactName: 'Board of Governors & Admin',
    contactRole: 'Mirpurkhas Campus',
    phone: '+923332684955',
    facts: [
      { label: 'Distinguished Visitors', value: 'Commissioner Mirpurkhas & SEF' },
      { label: 'BoG Role', value: 'Chairman, Board of Governors' },
      { label: 'Focus Area', value: 'Modern STEAM Education' },
      { label: 'Innovation Center', value: 'Xcubator (Launched 2025)' },
    ],
    details: [
      'The Honorable Commissioner Mirpurkhas (Chairman, BoG) and Sindh Education Foundation (SEF) officials visited the campus to review STEAM programs.',
      'The visit highlighted student hands-on projects across Science, Technology, Robotics, Engineering, Arts, and Mathematics.',
      'Parents and students are welcome to explore Xcubator lab projects inside the XCUBATOR page.',
    ],
  },
};

interface RealDownloadDoc {
  id: string;
  category: 'Admissions' | 'School Info' | 'Scholarships' | 'Exams & Fees';
  title: string;
  tinyMeta: string;
  shortDesc: string;
  fileName: string;
  updatedLabel: string;
  officePhone: string;
  officeLabel: string;
  sections: { heading: string; lines: string[] }[];
}

const REAL_DOWNLOAD_DOCS: RealDownloadDoc[] = [
  {
    id: 'admission-sheet-2026',
    category: 'Admissions',
    title: 'Admission Checklist (2026–27)',
    tinyMeta: 'Dates & required documents',
    shortDesc: 'Exact admission dates, streams offered, documents to bring, and Director Admission contact.',
    fileName: 'PSM-Admissions-2026-27-Checklist.pdf',
    updatedLabel: 'Session 2026–27',
    officePhone: '+92 333 7594174',
    officeLabel: 'Director Admission: Prof. Muhammad Nawaz',
    sections: [
      {
        heading: 'Schedule (Session 2026–27 — Archived)',
        lines: [
          'Classes Covered: Prep to Class XII',
          'Streams Offered: Pre-Medical, Pre-Engineering, Computer Science',
          'Last Date to Apply: 25 March 2026',
          'Entry Test Date: 25 March 2026',
          'Shortlisted Interviews: 26 March 2026',
          'Classes Start: 1 April 2026',
        ],
      },
      {
        heading: 'Documents Required at Campus Office',
        lines: [
          'Student NADRA B-Form / Birth Certificate (copy)',
          'Recent passport-size photographs of the student',
          'Previous school leaving certificate / last result card',
          'Parent / Guardian CNIC copy',
        ],
      },
      {
        heading: 'Where to Submit / Ask Questions',
        lines: [
          'Campus: Near Polytechnic College, Jhuluri Road, Mirpurkhas, Sindh',
          'Office Hours: Monday – Saturday, 8:00 AM – 2:00 PM',
          'Director Admission: Prof. Muhammad Nawaz (+92 333 7594174)',
          'General Administration: +92 333 2684955',
        ],
      },
    ],
  },
  {
    id: 'prospectus-summary',
    category: 'School Info',
    title: 'School Prospectus Summary',
    tinyMeta: 'History, hostels & boards',
    shortDesc: 'School history (Est. 1980), 14 departments, 4 hostels, boards, and leadership contacts.',
    fileName: 'PSM-Mirpurkhas-Prospectus-Summary.pdf',
    updatedLabel: 'School Guide',
    officePhone: '+92 333 2684955',
    officeLabel: 'Principal: Prof. Engr. Imran Ahmed Larik',
    sections: [
      {
        heading: 'Institution Overview',
        lines: [
          'Full Name: Mir Sher Muhammad Khan Talpur Public School, Mirpurkhas',
          'Inaugurated: 2 July 1980 (by then-Governor of Sindh Lt. Gen. S. M. Abbasi)',
          'Levels: Prep / KG to Class XII (Higher Secondary)',
          'Affiliated Boards: BISE Mirpurkhas (SSC & HSSC) and AKU-EB Karachi',
          'Academic Strength: 14 Academic Departments & 120+ Faculty Members',
        ],
      },
      {
        heading: 'Campus Facilities',
        lines: [
          'Four residential hostels for boarder students',
          'Central library, science laboratories & ICT computer labs',
          '24/7 campus medical dispensary & dedicated sports grounds',
          'Xcubator Incubation & STEAM Center (launched 2025)',
        ],
      },
      {
        heading: 'Board of Governors (BoG)',
        lines: [
          'Chairman: Commissioner, Mirpurkhas Division',
          'Members: Deputy Commissioner Office, School Education & Literacy Dept. (Sindh), BISE Mirpurkhas, Finance Dept., and citizen members',
        ],
      },
    ],
  },
  {
    id: 'sef-scholarship-sheet',
    category: 'Scholarships',
    title: 'SEF & SSESP Scholarship Guide',
    tinyMeta: '~450 seats & focal contact',
    shortDesc: 'Key details on the ~450 SEF scholarships, March 2026 deadline, and focal person contact.',
    fileName: 'PSM-SEF-SSESP-Scholarship-Guide.pdf',
    updatedLabel: '2025–26 Cycle',
    officePhone: '+92 336 0130072',
    officeLabel: 'Focal Person: Prof. Engr. Jugal Kumar',
    sections: [
      {
        heading: 'Program Facts',
        lines: [
          'Partners: Sindh Education Foundation (SEF) & SSESP',
          'Total Active Scholarships: Around 450 SEF scholarship students',
          '2025–26 Application Last Date: 23 March 2026',
          'Focus: Merit transitions for students from SE&LD and SEF-assisted schools across Sindh',
        ],
      },
      {
        heading: 'How to Verify or Ask About Next Intake',
        lines: [
          'Contact Focal Person: Prof. Engr. Jugal Kumar',
          'Phone: +92 336 0130072',
          'Office Hours: Monday – Saturday, 8:00 AM – 2:00 PM',
        ],
      },
    ],
  },
  {
    id: 'exam-board-contacts',
    category: 'Exams & Fees',
    title: 'Exams & Results Help Sheet',
    tinyMeta: 'BISE, AKU-EB & app contacts',
    shortDesc: 'Who to contact for BISE Mirpurkhas, AKU-EB merit lists, and school term results.',
    fileName: 'PSM-Examinations-Results-Contacts.pdf',
    updatedLabel: 'Session 2026',
    officePhone: '+92 333 2684955',
    officeLabel: 'School Examinations Cell',
    sections: [
      {
        heading: 'Official Examination Incharges',
        lines: [
          'Sindh Board (BISE Mirpurkhas — SSC & HSSC): Mr. Zain Ul Abden',
          'AKU-EB Karachi (Merit Lists & Results): Ms. Ghulam Fatima',
          'Internal School Term Exams: Mr. Zulfiqar Ali',
          'Admissions Entry Test & Merit Lists: Prof. Muhammad Nawaz (+92 333 7594174)',
        ],
      },
      {
        heading: 'How Parents Check Term Results & Fee Vouchers',
        lines: [
          'Android App: "Public School Mirpurkhas" (by DigiCop Solutions) on Google Play',
          'App includes: Attendance, Homework, Timetables, Fee Vouchers, Date Sheets & Term Results',
          'Campus Desk: Visit during Parent-Teacher Meetings or Mon–Sat, 8:00 AM – 2:00 PM',
        ],
      },
    ],
  },
  {
    id: 'hostel-rules-sheet',
    category: 'School Info',
    title: 'Hostel, Uniform & Rules',
    tinyMeta: 'Day scholars & boarders',
    shortDesc: 'Quick printable summary of day-scholar discipline, uniform, and boarding guidelines.',
    fileName: 'PSM-Hostel-Uniform-Rules.pdf',
    updatedLabel: 'Campus Guide',
    officePhone: '+92 333 2684955',
    officeLabel: 'Administration & Hostel Wardens',
    sections: [
      {
        heading: 'Daily Campus & Uniform Standards',
        lines: [
          'Students must wear clean, complete school uniform during classes and assemblies.',
          'Punctuality for morning assembly, classes, and exams is strictly expected.',
          'Respectful conduct toward teachers, staff, and fellow students is required at all times.',
        ],
      },
      {
        heading: 'Boarders & Hostel Guidelines',
        lines: [
          'Boarders follow fixed daily routines for study hours, dining mess, games, and rest.',
          'Exit from campus requires formal warden permission and verified parent authorization.',
          '24/7 campus dispensary support is available for resident scholars.',
        ],
      },
    ],
  },
  {
    id: 'fee-accounts-sheet',
    category: 'Exams & Fees',
    title: 'Fee Challan & Concession Guide',
    tinyMeta: 'Vouchers & discount steps',
    shortDesc: 'How to get term fee vouchers, request a duplicate challan, or apply for concessions.',
    fileName: 'PSM-Fee-Challan-Guide.pdf',
    updatedLabel: 'Accounts Office',
    officePhone: '+92 333 2684955',
    officeLabel: 'Accounts & Administration Office',
    sections: [
      {
        heading: 'Where to Get Fee Vouchers',
        lines: [
          'View active fee vouchers inside the "Public School Mirpurkhas" parent mobile app.',
          'Visit the campus Accounts Office (Mon–Sat, 8:00 AM – 2:00 PM) for printed challans.',
          'Note: Exact class-wise PKR amounts are issued directly on campus challans.',
        ],
      },
      {
        heading: 'Applying for Sibling / Need-Based Concessions',
        lines: [
          'Submit a written application with student name, class, and roll number.',
          'Attach previous paid challan and supporting family/income documents.',
          'Contact: Administration Office (+92 333 2684955)',
        ],
      },
    ],
  },
];

function buildPrintableHtml(doc: RealDownloadDoc): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const sectionHtml = doc.sections
    .map(
      (sec) => `
      <div class="box">
        <h2>${esc(sec.heading)}</h2>
        <ul>
          ${sec.lines.map((l) => `<li>${esc(l)}</li>`).join('')}
        </ul>
      </div>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>${esc(doc.title)} — PSM Mirpurkhas</title>
<style>
  body { font-family: Arial, sans-serif; color: #121821; margin: 0; padding: 32px; background: #f6f7f9; }
  .sheet { max-width: 780px; margin: 0 auto; background: #fff; border: 1px solid #d4d9e2; border-radius: 16px; overflow: hidden; }
  .bar { height: 6px; background: linear-gradient(90deg, #0F294A, #1D4ED8, #0E7C47); }
  .head { padding: 24px 28px; background: #0F294A; color: #fff; }
  .kicker { font-size: 11px; letter-spacing: 1px; text-transform: uppercase; color: #6ee7b7; font-weight: bold; }
  h1 { margin: 6px 0 4px; font-size: 24px; }
  .sub { font-size: 13px; color: #e2e8f0; margin: 0; }
  .body { padding: 24px 28px; }
  .box { border: 1px solid #d4d9e2; border-radius: 12px; padding: 16px 20px; margin-bottom: 16px; background: #fafbfc; }
  h2 { font-size: 14px; text-transform: uppercase; color: #0F294A; margin: 0 0 10px; letter-spacing: 0.4px; }
  ul { margin: 0; padding-left: 18px; }
  li { font-size: 14px; line-height: 1.65; color: #2b3440; margin-bottom: 4px; }
  .foot { padding: 16px 28px; border-top: 1px solid #d4d9e2; font-size: 12px; color: #44474e; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
  @media print { body { background: #fff; padding: 0; } .sheet { border: none; } }
</style>
</head>
<body>
  <div class="sheet">
    <div class="bar"></div>
    <div class="head">
      <div class="kicker">Mir Sher Muhammad Khan Talpur Public School, Mirpurkhas • ${esc(doc.updatedLabel)}</div>
      <h1>${esc(doc.title)}</h1>
      <p class="sub">${esc(doc.shortDesc)}</p>
    </div>
    <div class="body">${sectionHtml}</div>
    <div class="foot">
      <span><strong>${esc(doc.officeLabel)}</strong> • ${esc(doc.officePhone)}</span>
      <span>Near Polytechnic College, Jhuluri Road, Mirpurkhas, Sindh</span>
    </div>
  </div>
</body>
</html>`;
}

function getStatusColor(status?: SchoolNotice['status']): string {
  switch (status) {
    case 'Postponed':
      return 'text-amber-700';
    case 'Released':
      return 'text-emerald-700';
    case 'Active':
      return 'text-sky-700';
    case 'Event':
      return 'text-indigo-700';
    case 'Closed':
    default:
      return 'text-on-surface-variant';
  }
}

function getDocIcon(category: RealDownloadDoc['category']) {
  if (category === 'Admissions') return FileText;
  if (category === 'Scholarships') return GraduationCap;
  if (category === 'Exams & Fees') return FileSpreadsheet;
  return BookOpen;
}

const NOTICE_TAGS: ('All' | SchoolNotice['tag'])[] = [
  'All',
  'Admissions',
  'Scholarships',
  'Academic',
  'Events',
];

const DOC_CATEGORIES: ('All' | RealDownloadDoc['category'])[] = [
  'All',
  'Admissions',
  'School Info',
  'Scholarships',
  'Exams & Fees',
];

const RESULT_QUICK: Record<string, { shortOffice: string; status: string; phone?: string }> = {
  'bise-mpk': {
    shortOffice: 'Mr. Zain Ul Abden · Sindh Board',
    status: 'Affiliated',
  },
  'aku-eb': {
    shortOffice: 'Ms. Ghulam Fatima · AKU-EB Desk',
    status: 'List Released',
  },
  'internal-exams': {
    shortOffice: 'Mr. Zulfiqar Ali · Term Exams',
    status: 'App & Campus',
  },
  'merit-lists': {
    shortOffice: 'Prof. Muhammad Nawaz · Admissions',
    status: '2026–27 Cycle',
    phone: '+923337594174',
  },
};

interface PortalHubSectionProps {
  liveNotices?: SchoolNotice[] | null;
}

export function PortalHubSection({ liveNotices }: PortalHubSectionProps = {}) {
  const activeNotices = liveNotices && liveNotices.length > 0 ? liveNotices : PSM_NOTICES;
  const [activeTab, setActiveTab] = useState<HubTab>('notices');
  const [noticeTag, setNoticeTag] = useState<'All' | SchoolNotice['tag']>('All');
  const [noticeQuery, setNoticeQuery] = useState('');
  const [docCategory, setDocCategory] = useState<'All' | RealDownloadDoc['category']>('All');

  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [spotlightPaused, setSpotlightPaused] = useState(false);

  const [activeNoticeId, setActiveNoticeId] = useState<string | null>(null);
  const [closingNotice, setClosingNotice] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<RealDownloadDoc | null>(null);
  const [closingDoc, setClosingDoc] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  const noticeTimerRef = useRef<number | null>(null);
  const docTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (spotlightPaused || activeNoticeId || previewDoc) return;
    const id = window.setInterval(() => {
      setSpotlightIdx((prev) => (prev + 1) % activeNotices.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, [spotlightPaused, activeNoticeId, previewDoc, activeNotices.length]);

  const currentSpotlight = activeNotices[spotlightIdx % activeNotices.length] ?? activeNotices[0];

  const stepSpotlight = useCallback(
    (dir: -1 | 1) => {
      setSpotlightIdx((prev) => (prev + dir + activeNotices.length) % activeNotices.length);
    },
    [activeNotices.length]
  );

  const filteredNotices = useMemo(() => {
    const q = noticeQuery.trim().toLowerCase();
    return activeNotices.filter((n) => {
      if (noticeTag !== 'All' && n.tag !== noticeTag) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.summary.toLowerCase().includes(q) ||
        n.date.toLowerCase().includes(q) ||
        n.tag.toLowerCase().includes(q)
      );
    });
  }, [activeNotices, noticeTag, noticeQuery]);

  const filteredDocs = useMemo(() => {
    if (docCategory === 'All') return REAL_DOWNLOAD_DOCS;
    return REAL_DOWNLOAD_DOCS.filter((d) => d.category === docCategory);
  }, [docCategory]);

  const activeNotice = useMemo(
    () => (activeNoticeId ? activeNotices.find((n) => n.id === activeNoticeId) ?? null : null),
    [activeNoticeId, activeNotices]
  );

  const activeNoticeIdx = useMemo(
    () => (activeNoticeId ? filteredNotices.findIndex((n) => n.id === activeNoticeId) : -1),
    [activeNoticeId, filteredNotices]
  );

  const openNotice = useCallback((id: string) => {
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    setClosingNotice(false);
    setActiveNoticeId(id);
  }, []);

  const closeNotice = useCallback(() => {
    if (!activeNoticeId || closingNotice) return;
    setClosingNotice(true);
    noticeTimerRef.current = window.setTimeout(() => {
      setActiveNoticeId(null);
      setClosingNotice(false);
    }, 220);
  }, [activeNoticeId, closingNotice]);

  const stepNotice = useCallback(
    (dir: -1 | 1) => {
      if (!activeNoticeId) return;
      const list = filteredNotices.length > 0 ? filteredNotices : activeNotices;
      const idx = list.findIndex((n) => n.id === activeNoticeId);
      if (idx === -1) return;
      setActiveNoticeId(list[(idx + dir + list.length) % list.length].id);
    },
    [activeNoticeId, filteredNotices, activeNotices]
  );

  const openDocPreview = useCallback((doc: RealDownloadDoc) => {
    if (docTimerRef.current) window.clearTimeout(docTimerRef.current);
    setClosingDoc(false);
    setPreviewDoc(doc);
  }, []);

  const closeDocPreview = useCallback(() => {
    if (!previewDoc || closingDoc) return;
    setClosingDoc(true);
    docTimerRef.current = window.setTimeout(() => {
      setPreviewDoc(null);
      setClosingDoc(false);
    }, 220);
  }, [previewDoc, closingDoc]);

  const handleDownloadDoc = useCallback((doc: RealDownloadDoc) => {
    generatePsmPdf(doc);
    setDownloadedId(doc.id);
    window.setTimeout(() => {
      setDownloadedId((prev) => (prev === doc.id ? null : prev));
    }, 2200);
  }, []);

  const handlePrintDoc = useCallback((doc: RealDownloadDoc) => {
    const html = buildPrintableHtml(doc);
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    const win = iframe.contentWindow;
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
      window.setTimeout(() => {
        win.print();
        window.setTimeout(() => iframe.remove(), 1200);
      }, 250);
    } else {
      iframe.remove();
    }
  }, []);

  const handleCopyText = useCallback(async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2200);
    } catch {
      // Ignore if clipboard unavailable
    }
  }, []);

  useEffect(() => {
    if (!activeNoticeId) return;
    const unlock = lockBodyScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeNotice();
      if (e.key === 'ArrowRight') stepNotice(1);
      if (e.key === 'ArrowLeft') stepNotice(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      unlock();
      window.removeEventListener('keydown', onKey);
    };
  }, [activeNoticeId, closeNotice, stepNotice]);

  useEffect(() => {
    if (!previewDoc) return;
    const unlock = lockBodyScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDocPreview();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      unlock();
      window.removeEventListener('keydown', onKey);
    };
  }, [previewDoc, closeDocPreview]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
      if (docTimerRef.current) window.clearTimeout(docTimerRef.current);
    };
  }, []);

  const activeDetails = activeNotice ? NOTICE_DETAILS[activeNotice.id] : null;

  return (
    <section
      id="resources-portal-section"
      aria-label="Notices, Downloads and Results"
      className="px-4 md:px-8 py-8 lg:py-12 bg-surface min-h-[75vh]"
    >
      <div className="max-w-[1140px] mx-auto flex flex-col gap-5">
        {/* Clean Minimal Header + 3 Tabs */}
        <ScrollReveal
          variant="scale"
          className="rounded-2xl bg-primary text-white px-5 py-6 sm:px-8 sm:py-7 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_18px_40px_-24px_rgba(15,41,74,0.45)]"
        >
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-2xl sm:text-[34px] font-black leading-tight tracking-[-0.4px]">
              Notices &amp; Downloads
            </h1>
            <p className="font-body text-xs sm:text-sm text-white/75">
              2026 school updates, A4 PDF guides &amp; exam results.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Sections"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/10 border border-white/15 self-start md:self-center shrink-0"
          >
            {(
              [
                { id: 'notices', label: 'Notices', count: activeNotices.length },
                { id: 'downloads', label: 'Downloads', count: REAL_DOWNLOAD_DOCS.length },
                { id: 'results', label: 'Results', count: PSM_RESULTS_PORTALS.length },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`ios-tap whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-lg font-display text-xs sm:text-[13px] font-bold cursor-pointer ${
                    active
                      ? 'bg-white text-primary shadow-sm'
                      : 'text-white/85 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`tabular-nums text-[11px] font-semibold ${
                      active ? 'text-accent' : 'text-white/60'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Sleek Single-Line "Latest" Alert Bar (Zero awkward wrapping) */}
        <div
          id="notices-board"
          onMouseEnter={() => setSpotlightPaused(true)}
          onMouseLeave={() => setSpotlightPaused(false)}
          className="rounded-xl bg-surface-container border border-outline flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-2"
        >
          <span className="shrink-0 px-2.5 py-1 rounded-lg bg-accent text-white font-display text-[11px] font-bold tracking-wide whitespace-nowrap">
            Latest
          </span>

          <button
            key={currentSpotlight.id}
            type="button"
            onClick={() => openNotice(currentSpotlight.id)}
            className="psm-spotlight-in flex-1 min-w-0 flex items-center justify-between gap-3 text-left cursor-pointer group py-0.5"
          >
            <span className="font-display text-xs sm:text-sm font-bold text-on-surface truncate group-hover:text-primary transition-colors">
              {currentSpotlight.title}
            </span>
            <span className="hidden sm:inline font-body text-xs text-on-surface-variant whitespace-nowrap shrink-0">
              {currentSpotlight.date}
            </span>
          </button>

          <div className="shrink-0 flex items-center gap-1 pl-2 border-l border-outline">
            <span className="hidden md:inline font-label text-[11px] text-on-surface-variant tabular-nums mr-1 whitespace-nowrap">
              {(spotlightIdx % activeNotices.length) + 1}/{activeNotices.length}
            </span>
            <button
              type="button"
              onClick={() => stepSpotlight(-1)}
              aria-label="Previous notice"
              className="ios-tap w-8 h-8 rounded-lg hover:bg-surface text-on-surface-variant hover:text-primary flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => stepSpotlight(1)}
              aria-label="Next notice"
              className="ios-tap w-8 h-8 rounded-lg hover:bg-surface text-on-surface-variant hover:text-primary flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ==================== TAB 1: NOTICES (Short & Scannable) ==================== */}
        {activeTab === 'notices' && (
          <div key="tab-notices" className="psm-faculty-card-in flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-variant/75 overflow-x-auto no-scrollbar max-w-full">
                {NOTICE_TAGS.map((tag) => {
                  const active = noticeTag === tag;
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setNoticeTag(tag)}
                      className={`ios-tap shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg font-label text-xs font-semibold cursor-pointer ${
                        active
                          ? 'bg-surface-container text-primary shadow-sm'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full sm:w-60 shrink-0">
                <Search className="w-3.5 h-3.5 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={noticeQuery}
                  onChange={(e) => setNoticeQuery(e.target.value)}
                  placeholder="Search..."
                  aria-label="Search notices"
                  className="w-full pl-9 pr-8 py-1.5 rounded-xl border border-outline bg-surface-container font-body text-xs sm:text-sm text-on-surface focus:outline-none focus:border-primary"
                />
                {noticeQuery && (
                  <button
                    type="button"
                    onClick={() => setNoticeQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredNotices.map((notice) => {
                const info = NOTICE_DETAILS[notice.id];
                return (
                  <article
                    key={notice.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => openNotice(notice.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openNotice(notice.id);
                      }
                    }}
                    className="psm-notice-card group rounded-2xl bg-surface-container border border-outline p-5 flex flex-col gap-2.5 cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-label">
                      <span className="text-on-surface-variant whitespace-nowrap">{notice.date}</span>
                      {notice.status && (
                        <span className={`font-semibold whitespace-nowrap ${getStatusColor(notice.status)}`}>
                          {notice.status}
                        </span>
                      )}
                    </div>

                    <h2 className="font-display text-[17px] font-bold text-on-surface leading-snug group-hover:text-primary transition-colors">
                      {notice.title}
                    </h2>

                    <p className="font-body text-[13px] text-on-surface-variant leading-snug">
                      {info ? info.shortLine : notice.tag}
                    </p>

                    <div className="mt-auto pt-3 border-t border-outline/70 flex items-center justify-between text-xs">
                      <span className="font-label text-on-surface-variant">{notice.tag}</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-primary group-hover:text-accent whitespace-nowrap">
                        <span>Details</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>

            {filteredNotices.length === 0 && (
              <div className="bg-surface-container border border-outline rounded-2xl p-8 text-center flex flex-col items-center gap-2.5">
                <p className="font-body text-sm text-on-surface-variant">No matching notices.</p>
                <button
                  type="button"
                  onClick={() => {
                    setNoticeTag('All');
                    setNoticeQuery('');
                  }}
                  className="ios-tap px-4 py-1.5 rounded-lg bg-primary text-white font-label text-xs font-semibold cursor-pointer"
                >
                  Reset
                </button>
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 2: PDF DOWNLOADS (Ultra-Clean File List) ==================== */}
        {activeTab === 'downloads' && (
          <div id="downloads-center" key="tab-downloads" className="psm-faculty-card-in flex flex-col gap-4">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-variant/75 overflow-x-auto no-scrollbar self-start max-w-full">
              {DOC_CATEGORIES.map((cat) => {
                const active = docCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setDocCategory(cat)}
                    className={`ios-tap shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-lg font-label text-xs font-semibold cursor-pointer ${
                      active
                        ? 'bg-surface-container text-primary shadow-sm'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredDocs.map((doc) => {
                const Icon = getDocIcon(doc.category);
                const isSaved = downloadedId === doc.id;
                return (
                  <article
                    key={doc.id}
                    className="psm-notice-card bg-surface-container border border-outline rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => openDocPreview(doc)}
                      className="flex items-center gap-3.5 min-w-0 flex-1 text-left cursor-pointer group"
                    >
                      <span className="w-11 h-11 rounded-xl bg-rose-50 border border-rose-200/80 text-rose-700 flex flex-col items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                        <span className="text-[8.5px] font-black leading-none mt-0.5 tracking-wide">
                          PDF
                        </span>
                      </span>
                      <span className="min-w-0 flex flex-col gap-0.5">
                        <span className="font-display text-sm sm:text-[15.5px] font-bold text-on-surface truncate group-hover:text-primary transition-colors">
                          {doc.title}
                        </span>
                        <span className="font-body text-xs text-on-surface-variant truncate">
                          {doc.tinyMeta}
                        </span>
                      </span>
                    </button>

                    <div className="shrink-0 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openDocPreview(doc)}
                        aria-label={`Preview ${doc.title}`}
                        className="ios-tap w-9 h-9 sm:w-auto sm:px-3 rounded-xl bg-surface border border-outline hover:border-primary text-primary inline-flex items-center justify-center gap-1.5 font-label text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                        <span className="hidden sm:inline">View</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadDoc(doc)}
                        aria-label={`Download ${doc.title} PDF`}
                        className="ios-tap h-9 px-3.5 rounded-xl bg-accent text-white inline-flex items-center justify-center gap-1.5 font-label text-xs font-semibold cursor-pointer hover:opacity-95 whitespace-nowrap"
                      >
                        {isSaved ? (
                          <>
                            <Check className="w-3.5 h-3.5 shrink-0" />
                            <span>Saved</span>
                          </>
                        ) : (
                          <>
                            <Download className="w-3.5 h-3.5 shrink-0" />
                            <span>PDF</span>
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== TAB 3: RESULTS (4 Crisp Cards) ==================== */}
        {activeTab === 'results' && (
          <div id="results-merit-lists" key="tab-results" className="psm-faculty-card-in grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {PSM_RESULTS_PORTALS.map((res) => {
              const info = RESULT_QUICK[res.id];
              return (
                <article
                  key={res.id}
                  className="psm-notice-card bg-surface-container border border-outline rounded-2xl p-5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0 flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-xs font-label">
                      <span className="font-semibold text-primary whitespace-nowrap">{res.board}</span>
                      {info && (
                        <>
                          <span className="text-on-surface-variant" aria-hidden="true">·</span>
                          <span className="font-semibold text-accent whitespace-nowrap">{info.status}</span>
                        </>
                      )}
                    </div>
                    <h2 className="font-display text-base sm:text-[17px] font-bold text-on-surface leading-snug">
                      {res.title}
                    </h2>
                    <p className="font-body text-xs text-on-surface-variant truncate">
                      {info ? info.shortOffice : res.office}
                    </p>
                  </div>

                  <a
                    href={`tel:${info?.phone ?? '+923332684955'}`}
                    className="ios-tap shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-white font-label text-xs font-semibold whitespace-nowrap"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </a>
                </article>
              );
            })}
          </div>
        )}

        {/* One Quiet Bottom Help Line */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-variant">
          <span>Office hours: Mon – Sat, 8:00 AM – 2:00 PM</span>
          <a
            href="tel:+923332684955"
            className="inline-flex items-center gap-1.5 font-semibold text-primary hover:text-accent transition-colors tabular-nums whitespace-nowrap"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Principal Office: +92 333 2684955</span>
          </a>
        </div>
      </div>

      {/* Portaled Notice Full Detail Modal */}
      {activeNotice &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="psm-notice-title"
            onClick={closeNotice}
            className={`fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-[#091A32]/65 backdrop-blur-sm ${
              closingNotice ? 'adm-overlay-close' : 'adm-overlay-open'
            }`}
          >
            <div
              key={activeNotice.id}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[24px] bg-surface-container border border-outline shadow-2xl flex flex-col ${
                closingNotice ? 'adm-card-close' : 'adm-card-open'
              }`}
            >
              <div className="p-5 sm:p-7 pb-4 border-b border-outline/80 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-on-surface-variant">
                    <span className="font-semibold text-primary">{activeNotice.tag}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="w-3.5 h-3.5" />
                      <span>{activeNotice.date}</span>
                    </span>
                    {activeNotice.status && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className={`font-semibold ${getStatusColor(activeNotice.status)}`}>
                          {activeNotice.status}
                        </span>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={closeNotice}
                    aria-label="Close notice"
                    className="ios-tap w-9 h-9 rounded-full bg-surface border border-outline flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <h2
                  id="psm-notice-title"
                  className="font-display text-2xl sm:text-[26px] font-black text-on-surface leading-tight"
                >
                  {activeNotice.title}
                </h2>
              </div>

              <div className="p-5 sm:p-7 flex flex-col gap-5">
                {activeDetails && (
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 pb-4 border-b border-outline/80">
                    {activeDetails.facts.map((fact) => (
                      <div key={fact.label} className="flex flex-col gap-0.5">
                        <dt className="font-label text-[11px] text-on-surface-variant">
                          {fact.label}
                        </dt>
                        <dd className="font-display text-sm font-bold text-primary tabular-nums">
                          {fact.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}

                <p className="font-body text-sm sm:text-[15px] text-on-surface leading-relaxed">
                  {activeNotice.summary}
                </p>

                {activeDetails && (
                  <ul className="flex flex-col gap-2.5 pt-1">
                    {activeDetails.details.map((line) => (
                      <li
                        key={line}
                        className="flex items-start gap-2.5 font-body text-xs sm:text-sm text-on-surface-variant leading-relaxed"
                      >
                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {activeDetails && (
                  <div className="pt-4 border-t border-outline/80 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="font-label text-[11px] text-on-surface-variant block">
                        Contact Person
                      </span>
                      <span className="font-display text-sm font-bold text-on-surface block">
                        {activeDetails.contactName}
                      </span>
                      <span className="font-body text-xs text-on-surface-variant">
                        {activeDetails.contactRole}
                      </span>
                    </div>
                    {activeDetails.phone && (
                      <a
                        href={`tel:${activeDetails.phone}`}
                        className="ios-tap inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-white font-label text-xs font-semibold whitespace-nowrap"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call Now</span>
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div className="p-4 sm:px-7 bg-surface border-t border-outline flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stepNotice(-1)}
                    className="ios-tap inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container border border-outline font-label text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Prev</span>
                  </button>
                  <span className="font-label text-xs font-medium text-on-surface-variant tabular-nums">
                    {activeNoticeIdx >= 0
                      ? `${activeNoticeIdx + 1} / ${filteredNotices.length}`
                      : `${activeNotices.findIndex((n) => n.id === activeNotice.id) + 1} / ${activeNotices.length}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepNotice(1)}
                    className="ios-tap inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container border border-outline font-label text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(
                        activeNotice.id,
                        `${activeNotice.title} (${activeNotice.date})\n\n${activeNotice.summary}`
                      )
                    }
                    className="ios-tap inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-surface-container border border-outline font-label text-xs font-semibold text-primary cursor-pointer whitespace-nowrap"
                  >
                    {copiedKey === activeNotice.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-accent" />
                        <span className="text-accent">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={closeNotice}
                    className="ios-tap px-4 py-1.5 rounded-lg bg-primary text-white font-label text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Portaled Document Preview + Real PDF Download & Print Modal */}
      {previewDoc &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="psm-doc-preview-title"
            onClick={closeDocPreview}
            className={`fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-[#091A32]/65 backdrop-blur-sm ${
              closingDoc ? 'adm-overlay-close' : 'adm-overlay-open'
            }`}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[24px] bg-surface-container border border-outline shadow-2xl flex flex-col ${
                closingDoc ? 'adm-card-close' : 'adm-card-open'
              }`}
            >
              <div className="p-5 sm:p-7 pb-4 border-b border-outline flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-on-surface-variant">
                    <span className="font-bold text-rose-700">A4 PDF</span>
                    <span aria-hidden="true">·</span>
                    <span>{previewDoc.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{previewDoc.updatedLabel}</span>
                  </div>
                  <h2
                    id="psm-doc-preview-title"
                    className="font-display text-2xl font-black text-on-surface mt-1 leading-tight"
                  >
                    {previewDoc.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeDocPreview}
                  aria-label="Close preview"
                  className="ios-tap w-9 h-9 rounded-full bg-surface border border-outline flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 sm:p-7 flex flex-col gap-5">
                {previewDoc.sections.map((sec, idx) => (
                  <div
                    key={sec.heading}
                    className={
                      idx > 0 ? 'pt-4 border-t border-outline/75 flex flex-col gap-2' : 'flex flex-col gap-2'
                    }
                  >
                    <h3 className="font-display text-sm font-bold text-primary">
                      {idx + 1}. {sec.heading}
                    </h3>
                    <ul className="flex flex-col gap-1.5">
                      {sec.lines.map((line) => (
                        <li
                          key={line}
                          className="flex items-start gap-2.5 font-body text-xs sm:text-sm text-on-surface-variant leading-relaxed"
                        >
                          <span className="mt-2 w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <p className="pt-4 border-t border-outline/75 font-body text-xs text-on-surface-variant">
                  {previewDoc.officeLabel} · {previewDoc.officePhone} · {PSM_SCHOOL_INFO.address}
                </p>
              </div>

              <div className="p-4 sm:px-7 bg-surface border-t border-outline flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handlePrintDoc(previewDoc)}
                  className="ios-tap inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-container border border-outline font-label text-xs font-semibold text-primary hover:border-primary cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadDoc(previewDoc)}
                    className="ios-tap inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-white font-label text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    {downloadedId === previewDoc.id ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>PDF Saved</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        <span>Download PDF</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={closeDocPreview}
                    className="ios-tap px-4 py-2 rounded-xl bg-primary text-white font-label text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
