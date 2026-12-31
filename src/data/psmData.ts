import maingateImg from '../assets/images/campus/maingate.jpg';
import academicBlock1Img from '../assets/images/campus/academic_block_1.jpg';
import academicBlock2Img from '../assets/images/campus/academic_block_2.jpg';
import campusAwardsImg from '../assets/images/campus/campus_awards.jpg';
import studySeminarImg from '../assets/images/campus/study_seminar.jpg';
import innovationLabImg from '../assets/images/campus/innovation_lab.jpg';
import aiWorkshopImg from '../assets/images/campus/ai_workshop.jpg';
import sportsDivisionImg from '../assets/images/campus/sports_division.jpg';
import studentCouncilImg from '../assets/images/campus/student_council.jpg';
import industrialVisitImg from '../assets/images/campus/industrial_visit.jpg';
import huaweiIctImg from '../assets/images/campus/huawei_ict.jpg';
import steamExhibitionImg from '../assets/images/campus/steam_exhibition.jpg';
import fitnessDrillsImg from '../assets/images/campus/fitness_drills.jpg';
import parkarianHousesImg from '../assets/images/campus/parkarian_houses.jpg';
import admissionsMentoringImg from '../assets/images/campus/admissions_mentoring.jpg';
import facultyCollabImg from '../assets/images/campus/faculty_collab.jpg';
import psmSchoolCrestImg from '../assets/images/psm_official_logo.png';
import psmPrincipalImg from '../assets/images/psm_principal_cropped.jpg';
import deptArtImg from '../assets/images/departments/art.jpg';
import deptBiologyImg from '../assets/images/departments/biology.jpg';
import deptChemistryImg from '../assets/images/departments/chemistry.jpg';
import deptComputerScienceImg from '../assets/images/departments/computer_science.jpg';
import deptEnglishImg from '../assets/images/departments/english.jpg';
import deptEthicsImg from '../assets/images/departments/ethics.jpg';
import deptIslamiyatImg from '../assets/images/departments/islamiyat.jpg';
import deptMathematicsImg from '../assets/images/departments/mathematics.jpg';
import deptPakistanStudiesImg from '../assets/images/departments/pakistan_studies.jpg';
import deptPhysicalEdImg from '../assets/images/departments/physical_education.jpg';
import deptPhysicsImg from '../assets/images/departments/physics.jpg';
import deptScienceImg from '../assets/images/departments/science.jpg';
import deptSindhiImg from '../assets/images/departments/sindhi.jpg';
import deptUrduImg from '../assets/images/departments/urdu.jpg';

export const PSM_DEPARTMENT_PHOTOS = {
  mathematics: deptMathematicsImg,
  physics: deptPhysicsImg,
  chemistry: deptChemistryImg,
  computerScience: deptComputerScienceImg,
  physicalEducation: deptPhysicalEdImg,
  biology: deptBiologyImg,
  english: deptEnglishImg,
  sindhi: deptSindhiImg,
  urdu: deptUrduImg,
  art: deptArtImg,
  ethics: deptEthicsImg,
  islamiyat: deptIslamiyatImg,
  pakistanStudies: deptPakistanStudiesImg,
  science: deptScienceImg,
} as const;

export const PSM_CAMPUS_PHOTOS = {
  hostel: campusAwardsImg,
  library: studySeminarImg,
  roboticsLab: innovationLabImg,
  sportsGround: sportsDivisionImg,
  studentCouncil: studentCouncilImg,
  educationalTour: industrialVisitImg,
  olympiad: huaweiIctImg,
  annualEvents: steamExhibitionImg,
  healthWellbeing: fitnessDrillsImg,
  schoolHouses: parkarianHousesImg,
  principal: psmPrincipalImg,
} as const;

export const PSM_IMAGES = {
  logo: psmSchoolCrestImg,
  maingate: maingateImg,
  incubation: aiWorkshopImg,
  academic1: academicBlock1Img,
  visit: steamExhibitionImg,
  huawei: huaweiIctImg,
  academic2: academicBlock2Img,
  admissions: admissionsMentoringImg,
  schoolActivity: facultyCollabImg,
  studentsCampus: fitnessDrillsImg,
} as const;

export interface AdmissionsConfig {
  heading: string;
  session: string;
  description: string;
  classes: string;
  streams: string;
  dateApply: string;
  dateTest: string;
  dateInterview: string;
  dateClasses: string;
  contact: string;
  logo: string;
  frequency: 'session' | 'always' | 'manual';
  enabled: boolean;
  verified: boolean;
}

export const DEFAULT_ADMISSIONS_CONFIG: AdmissionsConfig = {
  heading: 'ADMISSIONS 2026–27',
  session: '2026–27 SCHEDULE',
  description: 'Applications are invited for admission in all classes from',
  classes: 'Prep to XII',
  streams: 'PRE-MEDICAL, PRE-ENGINEERING, COMPUTER SCIENCE',
  dateApply: '25 March 2026',
  dateTest: '25 March 2026',
  dateInterview: '26 March 2026',
  dateClasses: '1 April 2026',
  contact: '+92 333 2684955',
  logo: PSM_IMAGES.logo,
  frequency: 'session',
  enabled: true,
  verified: true,
};

export interface AboutConfig {
  kicker: string;
  estBadge: string;
  headline: string;
  description: string;
  vision: string;
  mission: string;
  photoMain: string;
  photoSub1: string;
  photoSub2: string;
}

export const DEFAULT_ABOUT_CONFIG: AboutConfig = {
  kicker: 'DISCOVER PSM',
  estBadge: 'EST. 1978',
  headline: 'A LEGACY OF EDUCATION & EXCELLENCE.',
  description:
    'Mir Sher Muhammad Khan Talpur Public School, Mirpurkhas, is dedicated to academic excellence, character development and lifelong learning.',
  vision:
    'Develop lifelong learners with innovative approaches to meet 21st-century skill requirements and serve society through collaboration with stakeholders.',
  mission:
    'Innovation, creativity, lifelong learning, leadership development, community service and social responsibility.',
  photoMain: PSM_IMAGES.maingate,
  photoSub1: PSM_IMAGES.incubation,
  photoSub2: PSM_IMAGES.huawei,
};

export interface Milestone {
  year: string;
  title: string;
  summary: string;
  detail: string;
}

export const MILESTONES: Milestone[] = [
  {
    year: '1978',
    title: 'Foundation Stone (23 June)',
    summary: 'Laid the enduring vision for quality public education in Mirpurkhas.',
    detail:
      'On June 23, 1978, the foundation stone of Mir Sher Muhammad Khan Talpur Public School—named after the revered 19th-century leader known as "The Lion of Sindh"—was laid on Jhuluri Road, Mirpurkhas to establish a premier residential public institution.',
  },
  {
    year: '1980',
    title: 'Official Inauguration (2 July)',
    summary: 'Inaugurated by Governor of Sindh Lt. Gen. S. M. Abbasi.',
    detail:
      'On July 2, 1980, PSM was formally inaugurated by the then-Governor of Sindh, Lt. Gen. S. M. Abbasi, launching over four decades of academic distinction, character building, and dual-board readiness under BISE Mirpurkhas and later AKU-EB.',
  },
  {
    year: '2023',
    title: 'First STREAM Education Exhibition',
    summary: 'Pioneered regional student-led science, robotics, and arts showcases.',
    detail:
      'In 2023, PSM hosted its inaugural STREAM Education Exhibition, uniting Science, Technology, Robotics, Engineering, Arts, and Mathematics into hands-on student showcases.',
  },
  {
    year: '2025',
    title: 'Incubation Center Launch',
    summary: 'Established Xcubator to nurture student innovation and entrepreneurship.',
    detail:
      'In 2025, PSM launched the Xcubator & Incubation Center to empower young innovators with mentorship, digital labs, and startup-oriented problem solving.',
  },
];

export const CORE_VALUES = [
  { letter: 'S', label: 'Service & Support' },
  { letter: 'E', label: 'Excellence & Empowerment' },
  { letter: 'R', label: 'Recognition & Respect' },
  { letter: 'V', label: 'Values of Life & Learning' },
  { letter: 'I', label: 'Innovation & Integrity' },
  { letter: 'C', label: 'Collaboration & Creativity' },
  { letter: 'E', label: 'Engagement & Empathy' },
];

export interface Department {
  slug: string;
  name: string;
  desc: string;
  scope: string;
  img: string;
  imgPosition?: string;
  published: boolean;
}

export const DEFAULT_DEPARTMENTS: Department[] = [
  {
    slug: 'mathematics',
    name: 'Mathematics',
    desc: 'Quantitative reasoning, algebra, geometry, and analytical problem solving.',
    scope: 'Offered across Primary, Elementary, Secondary, and Higher Secondary levels under BISE Mirpurkhas and AKU-EB.',
    img: PSM_DEPARTMENT_PHOTOS.mathematics,
    imgPosition: 'object-[center_20%]',
    published: true,
  },
  {
    slug: 'physics',
    name: 'Physics',
    desc: 'Mechanics, optics, electricity, and experimental laboratory inquiry.',
    scope: 'Core science discipline for Secondary and Higher Secondary (Pre-Medical & Pre-Engineering) students.',
    img: PSM_DEPARTMENT_PHOTOS.physics,
    imgPosition: 'object-[center_45%]',
    published: true,
  },
  {
    slug: 'chemistry',
    name: 'Chemistry',
    desc: 'Chemical principles, analytical reactions, and practical lab investigation.',
    scope: 'Core science discipline for Secondary and Higher Secondary pathways with dedicated laboratory sessions.',
    img: PSM_DEPARTMENT_PHOTOS.chemistry,
    imgPosition: 'object-[center_35%]',
    published: true,
  },
  {
    slug: 'computer-science-it',
    name: 'Computer Science & IT',
    desc: 'Programming, digital literacy, networking, and Huawei ICT readiness.',
    scope: 'Includes modern computer laboratories, coding, AI concepts, and Xcubator technology initiatives.',
    img: PSM_DEPARTMENT_PHOTOS.computerScience,
    imgPosition: 'object-[center_58%]',
    published: true,
  },
  {
    slug: 'physical-education',
    name: 'Physical Education, Health & Sports Science',
    desc: 'Athletic discipline, teamwork, physical fitness, and campus sports.',
    scope: 'Supports inter-house athletics, cricket, and holistic student health across all grades.',
    img: PSM_DEPARTMENT_PHOTOS.physicalEducation,
    imgPosition: 'object-[center_58%]',
    published: true,
  },
  {
    slug: 'biology',
    name: 'Biology',
    desc: 'Life sciences, cellular biology, ecology, and pre-medical foundations.',
    scope: 'Essential science pathway for Secondary and Higher Secondary Pre-Medical cohorts.',
    img: PSM_DEPARTMENT_PHOTOS.biology,
    imgPosition: 'object-[center_30%]',
    published: true,
  },
  {
    slug: 'english',
    name: 'English',
    desc: 'Academic writing, literature, comprehension, and effective communication.',
    scope: 'Compulsory language and communication curriculum from Prep through Class XII.',
    img: PSM_DEPARTMENT_PHOTOS.english,
    imgPosition: 'object-[center_58%]',
    published: true,
  },
  {
    slug: 'sindhi',
    name: 'Sindhi',
    desc: 'Regional language proficiency, classical literature, and cultural heritage.',
    scope: 'Preserves linguistic fluency and literary appreciation across school stages.',
    img: PSM_DEPARTMENT_PHOTOS.sindhi,
    imgPosition: 'object-[center_30%]',
    published: true,
  },
  {
    slug: 'urdu',
    name: 'Urdu',
    desc: 'National language mastery, prose, poetry, and expressive composition.',
    scope: 'Compulsory language study supporting literary and communicative competence.',
    img: PSM_DEPARTMENT_PHOTOS.urdu,
    imgPosition: 'object-[center_6%]',
    published: true,
  },
  {
    slug: 'art',
    name: 'Art',
    desc: 'Visual expression, design thinking, and creative studio practice.',
    scope: 'Integrated into STREAM initiatives and annual student exhibitions.',
    img: PSM_DEPARTMENT_PHOTOS.art,
    imgPosition: 'object-[center_48%]',
    published: true,
  },
  {
    slug: 'ethics',
    name: 'Ethics',
    desc: 'Moral reasoning, civic responsibility, and respectful community living.',
    scope: 'Guides character formation and inclusive values in alignment with PSM core principles.',
    img: PSM_DEPARTMENT_PHOTOS.ethics,
    imgPosition: 'object-[center_22%]',
    published: true,
  },
  {
    slug: 'islamiyat',
    name: 'Islamiyat',
    desc: 'Islamic studies, ethical teachings, and character development.',
    scope: 'Core curriculum fostering spiritual awareness and moral integrity.',
    img: PSM_DEPARTMENT_PHOTOS.islamiyat,
    imgPosition: 'object-[center_32%]',
    published: true,
  },
  {
    slug: 'pakistan-studies',
    name: 'Pakistan Studies',
    desc: 'National history, geography, constitutional awareness, and civics.',
    scope: 'Compulsory humanities study for Secondary and Higher Secondary cohorts.',
    img: PSM_DEPARTMENT_PHOTOS.pakistanStudies,
    imgPosition: 'object-[center_28%]',
    published: true,
  },
  {
    slug: 'science',
    name: 'Science',
    desc: 'Integrated scientific inquiry for Primary and Elementary learners.',
    scope: 'Builds observation, experimentation, and curiosity before specialized IX–XII sciences.',
    img: PSM_DEPARTMENT_PHOTOS.science,
    imgPosition: 'object-[center_40%]',
    published: true,
  },
];

export const ACAD_INFO_CONTENT: Record<string, { kicker: string; title: string; body: string }> = {
  bise: {
    kicker: 'EXAMINATION BOARD PATHWAY',
    title: 'BISE Mirpurkhas',
    body: 'Mir Sher Muhammad Khan Talpur Public School offers Secondary School Certificate (SSC) and Higher Secondary School Certificate (HSSC) preparation under the Board of Intermediate and Secondary Education, Mirpurkhas for eligible students in Classes IX–XII.',
  },
  akueb: {
    kicker: 'EXAMINATION BOARD PATHWAY',
    title: 'AKU-EB (Aga Khan University Examination Board)',
    body: 'Eligible students in Classes IX–XII can follow the Aga Khan University Examination Board (AKU-EB) pathway, emphasizing conceptual understanding, analytical assessment, and practical laboratory competence.',
  },
  'pre-medical': {
    kicker: 'HIGHER SECONDARY STREAM',
    title: 'Pre-Medical (Classes XI–XII)',
    body: 'Structured around Biology, Chemistry, Physics, and compulsory languages to prepare students for medical, dental, and life-science university pathways.',
  },
  'pre-engineering': {
    kicker: 'HIGHER SECONDARY STREAM',
    title: 'Pre-Engineering (Classes XI–XII)',
    body: 'Focused on Mathematics, Physics, and Chemistry to build strong analytical and problem-solving foundations for engineering and physical science degrees.',
  },
  'computer-science': {
    kicker: 'HIGHER SECONDARY STREAM',
    title: 'Computer Science (Classes XI–XII)',
    body: 'Combines Computer Science, Mathematics, and Physics/Statistics with hands-on programming, ICT laboratories, and STEAM/Xcubator innovation projects.',
  },
};

export interface GalleryItem {
  src: string;
  caption: string;
  cat?: string;
}

export const HERO_GALLERY_ITEMS: GalleryItem[] = [
  { src: PSM_IMAGES.maingate, caption: 'PSM Main Gate — Mir Sher Muhammad Khan Talpur Public School, Mirpurkhas' },
  { src: PSM_IMAGES.academic1, caption: 'PSM Academic Block 1 & Blooming Gardens — Mirpurkhas' },
  { src: PSM_IMAGES.academic2, caption: 'PSM Academic Block 2 — Campus Architecture' },
  { src: PSM_CAMPUS_PHOTOS.roboticsLab, caption: 'PSM Xcubator AI, Coding & Innovation Lab' },
  { src: PSM_IMAGES.incubation, caption: 'Educators & Mentors — AI Project Workshop at Xcubator' },
  { src: PSM_CAMPUS_PHOTOS.library, caption: 'PSM Seminar & Collaborative Study Session' },
  { src: PSM_CAMPUS_PHOTOS.studentCouncil, caption: 'PSM Student Council & Leadership Session' },
  { src: PSM_CAMPUS_PHOTOS.sportsGround, caption: 'Mirpurkhas Division — Govt of Sindh Sports Championship' },
  { src: PSM_CAMPUS_PHOTOS.schoolHouses, caption: 'PSM Parkarian House Jerseys & Prefects' },
  { src: PSM_IMAGES.huawei, caption: 'PSM Students at Huawei ICT Competition 2025–2026 Pakistan' },
  { src: PSM_IMAGES.visit, caption: 'PSM STEAM Education Exhibition & Leadership Visit' },
  { src: PSM_CAMPUS_PHOTOS.hostel, caption: 'PSM Campus Grounds & Tournament Awards Ceremony' },
  { src: PSM_CAMPUS_PHOTOS.healthWellbeing, caption: 'PSM Outdoor Physical Training & Martial Arts Drills' },
  { src: PSM_IMAGES.admissions, caption: 'PSM Student Academic Mentoring & Guidance' },
];

export const SL_GALLERY_ITEMS: GalleryItem[] = [
  { src: PSM_CAMPUS_PHOTOS.sportsGround, caption: 'Mirpurkhas Division Sports Championship — Blue Turf', cat: 'Sports' },
  { src: PSM_CAMPUS_PHOTOS.hostel, caption: 'PSM Campus Courtyard & Trophy Ceremony', cat: 'Hostel Life' },
  { src: PSM_CAMPUS_PHOTOS.library, caption: 'PSM Collaborative Study & Research Seminar', cat: 'Educational Activities' },
  { src: PSM_CAMPUS_PHOTOS.roboticsLab, caption: 'PSM Xcubator AI & Innovation Lab Sessions', cat: 'Student Projects' },
  { src: PSM_IMAGES.schoolActivity, caption: 'PSM Faculty & Student Project Collaboration', cat: 'School Events' },
  { src: PSM_IMAGES.studentsCampus, caption: 'PSM Outdoor Fitness & Martial Arts Training', cat: 'Sports' },
  { src: PSM_IMAGES.visit, caption: 'PSM STEAM Exhibition & Student Models', cat: 'Student Projects' },
  { src: PSM_IMAGES.incubation, caption: 'PSM Xcubator AI Project Workshop', cat: 'Educational Activities' },
  { src: PSM_IMAGES.huawei, caption: 'PSM Cohort — Huawei ICT Competition 2025–2026', cat: 'Competitions' },
  { src: PSM_CAMPUS_PHOTOS.schoolHouses, caption: 'PSM Parkarian Four House Jerseys & Prefects', cat: 'Cultural Activities' },
  { src: PSM_IMAGES.maingate, caption: 'Mir Sher Muhammad Khan Talpur Public School Main Gate', cat: 'Hostel Life' },
  { src: PSM_CAMPUS_PHOTOS.educationalTour, caption: 'PSM Guided Educational & Industrial Study Tour', cat: 'Educational Tours' },
];

export interface StudentLifeCategory {
  id: string;
  title: string;
  desc: string;
  img: string;
  span: string;
  h: string;
}

export const SL_CATEGORIES: StudentLifeCategory[] = [
  {
    id: 'sports-athletics',
    title: 'Sports & Athletics',
    desc: '11 campus sports, teams, tournaments, and athletic facilities.',
    img: PSM_CAMPUS_PHOTOS.sportsGround,
    span: 'lg:col-span-6 sm:col-span-2',
    h: 'h-52 sm:h-60',
  },
  {
    id: 'clubs-societies',
    title: 'Clubs & Societies',
    desc: 'Science, Robotics, IT, Debate, Drama, Literary, and Art clubs.',
    img: PSM_CAMPUS_PHOTOS.roboticsLab,
    span: 'lg:col-span-6 sm:col-span-2',
    h: 'h-52 sm:h-60',
  },
  {
    id: 'student-council',
    title: 'Student Council',
    desc: 'Head Boy, Head Girl, and class leadership structure.',
    img: PSM_CAMPUS_PHOTOS.studentCouncil,
    span: 'lg:col-span-4',
    h: 'h-44',
  },
  {
    id: 'hostel-life',
    title: 'Hostel Life',
    desc: 'Shah Abdul Latif, Mir Achan, Girhori & Girls Hostels.',
    img: PSM_CAMPUS_PHOTOS.hostel,
    span: 'lg:col-span-4',
    h: 'h-44',
  },
  {
    id: 'library-reading',
    title: 'Library & Reading',
    desc: 'Quiet study spaces, curated collections, and reading programs.',
    img: PSM_CAMPUS_PHOTOS.library,
    span: 'lg:col-span-4',
    h: 'h-44',
  },
  {
    id: 'educational-tours',
    title: 'Educational Tours',
    desc: 'Guided study visits and chronological tour archives.',
    img: PSM_CAMPUS_PHOTOS.educationalTour,
    span: 'lg:col-span-3',
    h: 'h-40',
  },
  {
    id: 'competitions-olympiads',
    title: 'Competitions & Olympiads',
    desc: 'CATSO, ICC Olympiads, Science, Math, Debate & ICT.',
    img: PSM_CAMPUS_PHOTOS.olympiad,
    span: 'lg:col-span-3',
    h: 'h-40',
  },
  {
    id: 'events-celebrations',
    title: 'Events & Celebrations',
    desc: 'Annual functions, STREAM Exhibition, and Sports Days.',
    img: PSM_CAMPUS_PHOTOS.annualEvents,
    span: 'lg:col-span-3',
    h: 'h-40',
  },
  {
    id: 'health-wellbeing',
    title: 'Health & Wellbeing',
    desc: 'Campus medical support, fitness, and physical education.',
    img: PSM_CAMPUS_PHOTOS.healthWellbeing,
    span: 'lg:col-span-3',
    h: 'h-40',
  },
  {
    id: 'school-houses',
    title: 'School Houses',
    desc: 'House identity, inter-house contests, and verified leaderboard.',
    img: PSM_CAMPUS_PHOTOS.schoolHouses,
    span: 'lg:col-span-12',
    h: 'h-36',
  },
];

export interface SlCmsRecord {
  title: string;
  meta: string;
  desc: string;
  date: string;
  status: 'published' | 'draft';
}

export type SlCmsModuleKey =
  | 'sports'
  | 'clubs'
  | 'council'
  | 'hostels'
  | 'library'
  | 'tours'
  | 'competitions'
  | 'events'
  | 'health'
  | 'houses'
  | 'achievements'
  | 'galleries';

export type SlCmsData = Record<SlCmsModuleKey, SlCmsRecord[]>;

export const SL_CMS_MODULE_LABELS: Record<SlCmsModuleKey, string> = {
  sports: 'Sports & Teams',
  clubs: 'Clubs & Societies',
  council: 'Student Council',
  hostels: 'Hostels',
  library: 'Library Information',
  tours: 'Educational Tours',
  competitions: 'Competitions & Olympiads',
  events: 'Events & Calendar',
  health: 'Health & Wellbeing',
  houses: 'School Houses & Leaderboard',
  achievements: 'Student Achievements',
  galleries: 'Galleries',
};

export const DEFAULT_SL_CMS: SlCmsData = {
  sports: [
    { title: 'Cricket', meta: 'Team Sports', desc: 'Inter-house and inter-school cricket training and matches on PSM grounds.', date: 'Active', status: 'published' },
    { title: 'Football', meta: 'Team Sports', desc: 'Structured team tactics, fitness conditioning, and campus tournaments.', date: 'Active', status: 'published' },
    { title: 'Hockey', meta: 'Team Sports', desc: 'Field hockey skills, coordination, and competitive school fixtures.', date: 'Active', status: 'published' },
    { title: 'Volleyball', meta: 'Team Sports', desc: 'Outdoor court volleyball practice and inter-house matches.', date: 'Active', status: 'published' },
    { title: 'Basketball', meta: 'Team Sports', desc: 'Court drills, teamwork, and student basketball sessions.', date: 'Active', status: 'published' },
    { title: 'Badminton', meta: 'Racket & Indoor', desc: 'Singles and doubles badminton practice and school championships.', date: 'Active', status: 'published' },
    { title: 'Table Tennis', meta: 'Racket & Indoor', desc: 'Fast-paced indoor table tennis training and student ladders.', date: 'Active', status: 'published' },
    { title: 'Athletics', meta: 'Track & Mind', desc: 'Track and field sprints, relays, and annual Sports Day events.', date: 'Active', status: 'published' },
    { title: 'Gymnastics', meta: 'Track & Mind', desc: 'Flexibility, balance, and physical coordination training.', date: 'Active', status: 'published' },
    { title: 'Chess', meta: 'Track & Mind', desc: 'Strategic board play and analytical thinking competitions.', date: 'Active', status: 'published' },
    { title: 'Carrom', meta: 'Track & Mind', desc: 'Indoor precision board sport for inter-house recreation.', date: 'Active', status: 'published' },
  ],
  clubs: [
    { title: 'Science Club', meta: 'Proposed • Pending Admin Verification', desc: 'Experimental inquiry, science fairs, and hands-on lab projects.', date: 'Proposed', status: 'published' },
    { title: 'Computer & IT Club', meta: 'Proposed • Pending Admin Verification', desc: 'Programming, digital literacy, and ICT competition readiness.', date: 'Proposed', status: 'published' },
    { title: 'Robotics Club', meta: 'Proposed • Pending Admin Verification', desc: 'Engineering prototypes, automation, and STREAM robotics.', date: 'Proposed', status: 'published' },
    { title: 'Debate Society', meta: 'Proposed • Pending Admin Verification', desc: 'Public speaking, parliamentary debate, and persuasive argumentation.', date: 'Proposed', status: 'published' },
    { title: 'Drama Club', meta: 'Proposed • Pending Admin Verification', desc: 'Stage performance, scripting, and cultural storytelling.', date: 'Proposed', status: 'published' },
    { title: 'Literary Society', meta: 'Proposed • Pending Admin Verification', desc: 'Creative writing, poetry, and multilingual literary appreciation.', date: 'Proposed', status: 'published' },
    { title: 'Art & Creativity Club', meta: 'Proposed • Pending Admin Verification', desc: 'Visual arts, design, and campus exhibition showcases.', date: 'Proposed', status: 'published' },
  ],
  council: [],
  hostels: [
    { title: 'Shah Abdul Latif Hostel', meta: "Boys' Hostel", desc: 'Supervised residential wing with study hours, mess dining, and campus access.', date: 'Active', status: 'published' },
    { title: 'Mir Achan House', meta: "Boys' Hostel", desc: 'Structured boarding environment fostering discipline and peer community.', date: 'Active', status: 'published' },
    { title: 'Girhori Hostel', meta: "Boys' Hostel", desc: 'Dedicated residential facility supporting out-of-district students.', date: 'Active', status: 'published' },
    { title: 'Girls Hostel', meta: "Girls' Hostel", desc: 'Dedicated, supervised residential accommodation for female students.', date: 'Active', status: 'published' },
  ],
  library: [
    { title: 'PSM Central Library & Reading Room', meta: 'Campus Facility', desc: 'Quiet reading environment supporting Prep–XII coursework, reference study, and guided reading.', date: 'Active', status: 'published' },
  ],
  tours: [],
  competitions: [
    { title: 'CATSO Participation', meta: 'Olympiad & Assessment', desc: 'Verified student participation in CATSO academic competitions.', date: 'School Archive', status: 'published' },
    { title: 'ICC Olympiads', meta: 'Olympiad & Assessment', desc: 'Student participation in ICC Olympiad assessments.', date: 'School Archive', status: 'published' },
    { title: 'Huawei ICT & STREAM Competitions', meta: 'ICT & Science', desc: 'Technology, coding, and STREAM exhibition participation.', date: 'School Archive', status: 'published' },
  ],
  events: [
    { title: 'Annual Sports Day', meta: 'Sports Days', desc: 'Campus-wide athletics, track events, and inter-house sports competition.', date: '2026-02-20', status: 'published' },
    { title: 'STREAM Education Exhibition', meta: 'Educational Exhibitions', desc: 'Student-led science, technology, robotics, engineering, arts, and mathematics showcase.', date: '2026-03-15', status: 'published' },
    { title: 'Admissions 2026–27 Entry Test', meta: 'Admissions', desc: 'Admission applications and written entry test for Prep to Class XII.', date: '2026-03-25', status: 'published' },
    { title: 'Admissions Interviews', meta: 'Admissions', desc: 'Scheduled student and parent interviews for qualified applicants.', date: '2026-03-26', status: 'published' },
    { title: 'New Session Classes Begin', meta: 'Admissions & Session', desc: 'Commencement of the 2026–27 academic session across all wings.', date: '2026-04-01', status: 'published' },
    { title: 'Annual Prize Distribution Ceremony', meta: 'Prize Distribution Ceremonies', desc: 'Recognizing verified academic and co-curricular excellence.', date: '2026-04-10', status: 'published' },
    { title: 'Independence Day Celebrations', meta: 'School Ceremonies', desc: 'Flag hoisting, student speeches, and cultural tributes on 14 August.', date: '2026-08-14', status: 'published' },
  ],
  health: [
    { title: 'Campus Medical & First-Aid Room', meta: 'Medical Facilities', desc: 'On-campus first-aid support and student health coordination.', date: 'Active', status: 'published' },
    { title: 'Physical Education & Fitness', meta: 'Fitness Activities', desc: 'Structured physical education and daily sports participation across grades.', date: 'Active', status: 'published' },
  ],
  houses: [],
  achievements: [],
  galleries: SL_GALLERY_ITEMS.map((g) => ({
    title: g.caption,
    meta: g.cat || 'Campus',
    desc: g.src,
    date: 'Verified',
    status: 'published',
  })),
};

export interface XcubatorProject {
  title: string;
  cat: string;
  desc: string;
  img: string;
  published: boolean;
}

export const DEFAULT_XCUBATOR_PROJECTS: XcubatorProject[] = [
  {
    title: 'Automated Plant Irrigation Prototype',
    cat: 'Robotics & Engineering (Demo)',
    desc: 'Sensor-driven microcontroller prototype exploring water-efficient campus gardening.',
    img: PSM_IMAGES.visit,
    published: true,
  },
  {
    title: 'Student Study Planner Web App',
    cat: 'Coding & Software (Demo)',
    desc: 'Lightweight digital timetable and homework tracker built to practice web fundamentals.',
    img: PSM_IMAGES.incubation,
    published: true,
  },
  {
    title: 'AI Study Assistant Concept',
    cat: 'Artificial Intelligence (Demo)',
    desc: 'Responsible AI exploration focused on summarizing science concepts for peer revision.',
    img: PSM_IMAGES.huawei,
    published: true,
  },
];

export interface FooterConfig {
  schoolName: string;
  tagline: string;
  fb: string;
  web: string;
  copyright: string;
}

export const DEFAULT_FOOTER_CONFIG: FooterConfig = {
  schoolName: 'MIR SHER MUHAMMAD KHAN TALPUR PUBLIC SCHOOL',
  tagline: 'Building Knowledge. Shaping Tomorrow.',
  fb: 'https://www.facebook.com/publicSchoolMirpurkhas',
  web: 'https://psm.edu.pk/',
  copyright: '© 2026 Mir Sher Muhammad Khan Talpur Public School, Mirpurkhas. All rights reserved.',
};

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback)) {
      return (Array.isArray(parsed) && parsed.length ? parsed : fallback) as T;
    }
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function computeScheduleStatus(cfg: AdmissionsConfig): { label: string; isOpen: boolean } {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const applyTs = Date.parse(cfg.dateApply);
  const classesTs = Date.parse(cfg.dateClasses);

  if (isNaN(applyTs)) {
    return {
      label: `${cfg.session} • ${cfg.verified ? 'VERIFIED' : 'PROVISIONAL'}`,
      isOpen: false,
    };
  }

  if (today > applyTs && (!isNaN(classesTs) ? today > classesTs : true)) {
    return { label: `${cfg.session} • CLOSED (ARCHIVED)`, isOpen: false };
  }
  if (today > applyTs) {
    return { label: `${cfg.session} • APPLICATIONS CLOSED`, isOpen: false };
  }
  if (cfg.verified) {
    return { label: `${cfg.session} • ADMISSIONS OPEN`, isOpen: true };
  }
  return { label: `${cfg.session} • UPCOMING SCHEDULE`, isOpen: false };
}

export const PSM_SCHOOL_INFO = {
  fullName: 'Mir Sher Muhammad Khan Talpur Public School, Mirpurkhas',
  namesake: 'Mir Sher Muhammad Khan Talpur ("The Lion of Sindh")',
  foundationDate: '23 June 1978',
  inaugurationDate: '2 July 1980',
  address: 'Near Polytechnic College, Jhuluri Road, Mirpurkhas, Sindh, Pakistan',
  website: 'https://psm.edu.pk/',
  email: 'Principal@psm.edu.pk',
  officeHours: '8:00 AM – 2:00 PM (Mon – Sat)',
  governance:
    'Governed by the Board of Governors (BoG), chaired by the Commissioner of Mirpurkhas Division alongside official and prominent citizen members.',
} as const;

export const PSM_PRINCIPAL_PROFILE = {
  name: 'Prof. Engr. Imran Ahmed Larik',
  role: 'Principal / Executive Head',
  institution: 'Mir Sher Muhammad Khan Talpur Public School, Mirpurkhas',
  photo: psmPrincipalImg,
  phone: '+92 333 2684955',
  email: 'Principal@psm.edu.pk',
  qualifications: 'BE (MUET) · M.Ed (AKU-EB) · M.Phil / MS Education',
  previousRole: 'Formerly served as Principal at Public School Hyderabad',
  academicFocus: 'BISE Mirpurkhas & AKU-EB, STREAM, XCUBATOR & teacher development',
  quote:
    'Education is not merely the acquisition of knowledge, but the holistic development of every student — nurturing academic excellence, character building, leadership, and innovation.',
  fullMessage: [
    'Welcome to Mir Sher Muhammad Khan Talpur Public School, Mirpurkhas. Our institution reflects the vision, values, achievements, and aspirations of a school dedicated to excellence in education since 1980.',
    'At PSM, we believe education is not merely the acquisition of knowledge, but the holistic development of every student. We strive to create an environment where young minds think critically, embrace challenges, and grow into confident, compassionate, and responsible citizens.',
    'Our students benefit from qualified faculty, modern teaching methodologies, science and computer laboratories, an Innovation & Incubation Center, smart learning resources, and extensive sports facilities under both BISE Mirpurkhas and AKU-EB Karachi.',
    'I am deeply grateful to our Board of Governors for their visionary leadership. Together, let us continue our journey of learning, innovation, and excellence.',
  ],
} as const;

export interface CampusStat {
  value: number;
  suffix: string;
  label: string;
  sublabel: string;
}

export const PSM_CAMPUS_STATS: CampusStat[] = [
  { value: 10000, suffix: '+', label: 'Students Enrolled', sublabel: 'Prep to Class XII' },
  { value: 120, suffix: '+', label: 'Faculty Members', sublabel: 'Dedicated educators' },
  { value: 45, suffix: '+', label: 'Years of Legacy', sublabel: 'Inaugurated July 1980' },
  { value: 14, suffix: '', label: 'Departments', sublabel: 'Sciences, IT & Humanities' },
  { value: 4, suffix: '', label: 'Residential Hostels', sublabel: 'Separate Boys & Girls' },
  { value: 2, suffix: '', label: 'Exam Boards', sublabel: 'BISE Mirpurkhas & AKU-EB' },
];

export interface LeadershipContact {
  role: string;
  name: string;
  phone: string;
  focus: string;
  featured?: boolean;
}

export const PSM_LEADERSHIP_DIRECTORY: LeadershipContact[] = [
  {
    role: 'Principal / Executive Head',
    name: 'Prof. Engr. Imran Ahmed Larik',
    phone: '+92 333 2684955',
    focus: 'Institutional governance, academic excellence, STREAM transformation, and official campus leadership.',
    featured: true,
  },
  {
    role: 'Director Admission',
    name: 'Prof. Muhammad Nawaz',
    phone: '+92 333 7594174',
    focus: 'Prep to Class XII admissions, entry tests, prospectus issuance, and board stream placement.',
  },
  {
    role: 'SEF Students Focal Person',
    name: 'Prof. Engr. Jugal Kumar',
    phone: '+92 336 0130072',
    focus: 'Sindh Education Foundation (SEF) & SSESP merit scholarship cohorts and student welfare.',
  },
  {
    role: 'Incubation Center Incharge',
    name: 'Engr. Rajesh Kumar',
    phone: '+92 303 0086267',
    focus: 'Xcubator Innovation Center, AI, coding, robotics projects, and Huawei ICT competitions.',
  },
];

export interface HostelInfo {
  name: string;
  type: string;
  desc: string;
}

export const PSM_HOSTELS: HostelInfo[] = [
  {
    name: 'Shah Abdul Latif Hostel',
    type: 'Boys House',
    desc: 'Study routine, mentorship & sports.',
  },
  {
    name: 'Girhori Hostel',
    type: 'Boys House',
    desc: 'Disciplined boarding & athletics.',
  },
  {
    name: 'Mir Achan House',
    type: 'Boys House',
    desc: 'Leadership & evening prep hours.',
  },
  {
    name: 'Girls Hostel',
    type: 'Secure Girls Wing',
    desc: 'Separate wing under House Mistress.',
  },
];

export interface LabInfo {
  id: string;
  name: string;
  assistant: string;
  equipment: string;
}

export const PSM_LAB_DIRECTORY: LabInfo[] = [
  {
    id: 'physics-lab',
    name: 'Physics Lab',
    assistant: 'Sadia Aftab',
    equipment: 'LCD projectors, optics & STEM kits',
  },
  {
    id: 'chemistry-lab',
    name: 'Chemistry Lab',
    assistant: 'M. Majeed',
    equipment: 'Fume hoods, titration & pH meters',
  },
  {
    id: 'biology-lab',
    name: 'Biology Lab',
    assistant: 'Suresh',
    equipment: 'Microscopes, models & botanical garden',
  },
  {
    id: 'computer-lab',
    name: 'Computer Lab',
    assistant: 'Mir Abdul Muhaymin Talpur',
    equipment: 'Coding, IT & smart classroom setup',
  },
];

export interface FacilityHighlight {
  id: string;
  kicker: string;
  title: string;
  desc: string;
  img: string;
  points: string[];
}

export const PSM_FACILITIES: FacilityHighlight[] = [
  {
    id: 'hostels',
    kicker: 'Boarding',
    title: 'Four Campus Hostels',
    desc: 'Separate boys and girls boarding with evening study hours.',
    img: PSM_CAMPUS_PHOTOS.hostel,
    points: ['Shah Abdul Latif Hostel', 'Girhori Hostel', 'Mir Achan House', 'Girls Hostel'],
  },
  {
    id: 'library',
    kicker: 'Reading & Study',
    title: 'Central Library',
    desc: 'Quiet study hall serving both Senior and Junior campuses.',
    img: PSM_CAMPUS_PHOTOS.library,
    points: ['Senior & Junior access', 'Reference & exam books', 'Head: Mr. Muhammad Saleh'],
  },
  {
    id: 'labs',
    kicker: 'STEAM & Tech',
    title: 'Science, IT & Xcubator',
    desc: 'Dedicated practical labs plus 12-month student startup hub.',
    img: PSM_CAMPUS_PHOTOS.roboticsLab,
    points: ['Fume hoods & titration', 'Digital microscopes', 'AI, Coding & Robotics'],
  },
  {
    id: 'sports',
    kicker: 'Athletics',
    title: 'Sports Grounds & Indoor Hall',
    desc: 'Outdoor fields, courts, indoor games, and fitness gear.',
    img: PSM_CAMPUS_PHOTOS.sportsGround,
    points: ['Cricket, Football & Hockey', 'Basketball & Volleyball', 'Table Tennis, Chess & Gym'],
  },
];

export type FacultyCategory = 'leadership' | 'specialist' | 'primary';
export type FacultyCampus = 'Senior' | 'Junior' | 'Both';

export interface FacultyMember {
  name: string;
  designation: string;
  department: string;
  departmentSlug: string;
  category: FacultyCategory;
  campus?: FacultyCampus;
  qualifications?: string;
  isHod?: boolean;
  extraRole?: string;
}

export const PSM_FACULTY_DIRECTORY: FacultyMember[] = [
  // Administration & Leadership
  {
    name: 'Prof. Engr. Imran Ahmed Larik',
    designation: 'Principal / Executive Head',
    department: 'Administration',
    departmentSlug: 'administration',
    category: 'leadership',
    campus: 'Both',
    qualifications: 'BE-MUET, M.Ed (AKU-EB), MS Education',
    isHod: true,
    extraRole: 'Office: +92 333 2684955',
  },
  // Mathematics
  {
    name: 'Prof. Muhammad Nawaz',
    designation: 'Lecturer & Head of Mathematics / Admission',
    department: 'Mathematics',
    departmentSlug: 'mathematics',
    category: 'leadership',
    campus: 'Senior',
    isHod: true,
    extraRole: 'Admissions: +92 333 7594174',
  },
  {
    name: 'Ms. Sehar Aijaz',
    designation: 'Subject Specialist & Coordinator',
    department: 'Mathematics',
    departmentSlug: 'mathematics',
    category: 'specialist',
    campus: 'Senior',
  },
  {
    name: 'Mr. Hamza Taj',
    designation: 'Subject Specialist',
    department: 'Mathematics',
    departmentSlug: 'mathematics',
    category: 'specialist',
    campus: 'Senior',
  },
  {
    name: 'Mr. Muhammad Saleem',
    designation: 'EST (Elementary School Teacher)',
    department: 'Mathematics',
    departmentSlug: 'mathematics',
    category: 'primary',
    campus: 'Junior',
    extraRole: 'Elementary Staff',
  },
  {
    name: 'Ms. Nimra Safdar',
    designation: 'PST (Primary School Teacher)',
    department: 'Mathematics',
    departmentSlug: 'mathematics',
    category: 'primary',
    campus: 'Junior',
    extraRole: 'Primary Staff',
  },
  {
    name: 'Mrs. Shaista Inayat',
    designation: 'PST (Primary School Teacher)',
    department: 'Mathematics',
    departmentSlug: 'mathematics',
    category: 'primary',
    campus: 'Junior',
    extraRole: 'GK & Mathematics · Primary Staff',
  },
  // Computer Science & IT
  {
    name: 'Prof. Engr. Jugal Kumar',
    designation: 'Lecturer & Head of CS / ITC Department',
    department: 'Computer Science & IT',
    departmentSlug: 'computer-science-it',
    category: 'leadership',
    campus: 'Senior',
    isHod: true,
    extraRole: 'SEF Focal Person: +92 336 0130072',
  },
  {
    name: 'Mr. Rajesh Kumar',
    designation: 'Subject Specialist (CS / IT)',
    department: 'Computer Science & IT',
    departmentSlug: 'computer-science-it',
    category: 'specialist',
    campus: 'Senior',
    extraRole: 'Incharge Incubation Center & Website',
  },
  {
    name: 'Ms. Laiba Farooque',
    designation: 'EST (Computer Science) & Coordinator',
    department: 'Computer Science & IT',
    departmentSlug: 'computer-science-it',
    category: 'primary',
    campus: 'Junior',
    extraRole: 'CS Coordinator & Computer Lab Incharge',
  },
  {
    name: 'Ms. Fiza Khattoon',
    designation: 'PST (Computer)',
    department: 'Computer Science & IT',
    departmentSlug: 'computer-science-it',
    category: 'primary',
    campus: 'Junior',
    extraRole: 'Primary Staff',
  },
  // Physics
  {
    name: 'Mr. Zain Ul Abden',
    designation: 'Subject Specialist & Head of Physics',
    department: 'Physics',
    departmentSlug: 'physics',
    category: 'leadership',
    campus: 'Senior',
    isHod: true,
    extraRole: 'Incharge Sindh Board',
  },
  {
    name: 'Ms. Aneela Laghari',
    designation: 'Subject Specialist & Coordinator (Physics)',
    department: 'Physics',
    departmentSlug: 'physics',
    category: 'specialist',
    campus: 'Senior',
  },
  {
    name: 'Mr. Talha Rehman',
    designation: 'Subject Specialist & Section Coordinator',
    department: 'Physics',
    departmentSlug: 'physics',
    category: 'leadership',
    campus: 'Senior',
    extraRole: 'Incharge Elementary & Internet System',
  },
  {
    name: 'Mr. Razi Sheikh',
    designation: 'Subject Specialist',
    department: 'Physics',
    departmentSlug: 'physics',
    category: 'specialist',
    campus: 'Senior',
  },
  // Chemistry
  {
    name: 'Ms. Ghulam Fatima',
    designation: 'Subject Specialist & Head of Chemistry',
    department: 'Chemistry',
    departmentSlug: 'chemistry',
    category: 'leadership',
    campus: 'Senior',
    isHod: true,
    extraRole: 'Incharge AKU-EB',
  },
  {
    name: 'Mr. Ahmed Ali',
    designation: 'Subject Specialist & HoD Chemistry',
    department: 'Chemistry',
    departmentSlug: 'chemistry',
    category: 'leadership',
    campus: 'Senior',
    isHod: true,
    extraRole: 'CPDT Coordinator',
  },
  {
    name: 'Mr. Zulfiqar Ali',
    designation: 'Subject Specialist & Coordinator',
    department: 'Chemistry',
    departmentSlug: 'chemistry',
    category: 'specialist',
    campus: 'Senior',
    extraRole: 'Internal Exam Incharge',
  },
  {
    name: 'Ms. Ayesha Zulfiqar',
    designation: 'Subject Specialist',
    department: 'Chemistry',
    departmentSlug: 'chemistry',
    category: 'specialist',
    campus: 'Senior',
  },
  // Biology
  {
    name: 'Mr. Muhammad Khan Khoso',
    designation: 'Subject Specialist & Head of Biology',
    department: 'Biology',
    departmentSlug: 'biology',
    category: 'leadership',
    campus: 'Senior',
    isHod: true,
  },
  {
    name: 'Ms. Faiza Tahir',
    designation: 'Subject Specialist & Coordinator (Biology)',
    department: 'Biology',
    departmentSlug: 'biology',
    category: 'specialist',
    campus: 'Senior',
    extraRole: 'Science Subject Head',
  },
  // English
  {
    name: 'Mr. Zakeer Ali',
    designation: 'Subject Specialist & Head of English',
    department: 'English',
    departmentSlug: 'english',
    category: 'leadership',
    campus: 'Senior',
    isHod: true,
  },
  {
    name: 'Ms. Muneeba Hussain',
    designation: 'Subject Specialist & Coordinator (English)',
    department: 'English',
    departmentSlug: 'english',
    category: 'specialist',
    campus: 'Senior',
  },
  {
    name: 'Mr. Manthar Ali',
    designation: 'Subject Specialist',
    department: 'English',
    departmentSlug: 'english',
    category: 'specialist',
    campus: 'Senior',
    extraRole: 'Incharge Messing, Events, CCTV & House Master',
  },
  {
    name: 'Ms. Nida Hanif',
    designation: 'EST (English)',
    department: 'English',
    departmentSlug: 'english',
    category: 'primary',
    campus: 'Junior',
    extraRole: 'Elementary Staff',
  },
  {
    name: 'Ms. Muqadas Soomro',
    designation: 'EST (English)',
    department: 'English',
    departmentSlug: 'english',
    category: 'primary',
    campus: 'Junior',
    extraRole: 'Elementary Staff',
  },
  {
    name: 'Mrs. Mehwish Aman',
    designation: 'PST (Primary School Teacher)',
    department: 'English',
    departmentSlug: 'english',
    category: 'primary',
    campus: 'Junior',
    extraRole: 'Primary Staff',
  },
  {
    name: 'Ms. Farzana Anjum',
    designation: 'PST (English, Math & Social Studies)',
    department: 'English',
    departmentSlug: 'english',
    category: 'primary',
    campus: 'Junior',
    extraRole: 'Primary Staff',
  },
  // Sindhi & Primary Head
  {
    name: 'Prof. Muhammad Usman',
    designation: 'Lecturer & Head of Sindhi Department',
    department: 'Sindhi',
    departmentSlug: 'sindhi',
    category: 'leadership',
    campus: 'Senior',
    isHod: true,
  },
  {
    name: 'Mrs. Saiqa Khaskheli',
    designation: 'Section Head (Primary) & Sindhi Teacher',
    department: 'Sindhi',
    departmentSlug: 'sindhi',
    category: 'leadership',
    campus: 'Junior',
    isHod: true,
    extraRole: 'Head of Primary Section',
  },
  {
    name: 'Ms. Abida Parveen Jhandeer',
    designation: 'PST (Primary School Teacher)',
    department: 'Sindhi',
    departmentSlug: 'sindhi',
    category: 'primary',
    campus: 'Junior',
    extraRole: 'Primary Staff',
  },
  {
    name: 'Mr. Muhammad Saleh',
    designation: 'Library Head & Sindhi Faculty',
    department: 'Library',
    departmentSlug: 'library',
    category: 'leadership',
    campus: 'Both',
    isHod: true,
    extraRole: 'Central Library (Senior & Junior Campus)',
  },
  // Urdu
  {
    name: 'Mrs. Shaista Erum',
    designation: 'Subject Specialist & Head of Urdu',
    department: 'Urdu',
    departmentSlug: 'urdu',
    category: 'leadership',
    campus: 'Senior',
    isHod: true,
    extraRole: 'House Mistress, Girls Hostel',
  },
  {
    name: 'Mr. Obaid ur Rehman',
    designation: 'Subject Specialist & Coordinator',
    department: 'Urdu',
    departmentSlug: 'urdu',
    category: 'specialist',
    campus: 'Senior',
  },
  {
    name: 'Mrs. Tahira Tabassum',
    designation: 'PST (Primary School Teacher)',
    department: 'Urdu',
    departmentSlug: 'urdu',
    category: 'primary',
    campus: 'Junior',
    extraRole: 'Primary Staff',
  },
  // Pakistan Studies & Social Studies
  {
    name: 'Ms. Sana Shaikh',
    designation: 'Subject Specialist & Head of Pakistan Studies',
    department: 'Pakistan Studies',
    departmentSlug: 'pakistan-studies',
    category: 'leadership',
    campus: 'Senior',
    isHod: true,
  },
  {
    name: 'Ms. Ashna Rathore',
    designation: 'EST (Social Studies)',
    department: 'Social Studies',
    departmentSlug: 'social-studies',
    category: 'primary',
    campus: 'Junior',
    extraRole: 'Elementary Staff',
  },
  // Art
  {
    name: 'Ms. Shazmeen Abrar',
    designation: 'EST (Arts) & Head of Arts Department',
    department: 'Art',
    departmentSlug: 'art',
    category: 'leadership',
    campus: 'Junior',
    isHod: true,
  },
  // Islamiyat & Ethics
  {
    name: 'Ms. Kainat Mustafa',
    designation: 'EST & Head of Islamiyat / Ethics',
    department: 'Islamiyat',
    departmentSlug: 'islamiyat',
    category: 'leadership',
    campus: 'Junior',
    isHod: true,
  },
  {
    name: 'Mr. Abdul Kabeer Hashmi',
    designation: 'EST (Elementary School Teacher)',
    department: 'Islamiyat',
    departmentSlug: 'islamiyat',
    category: 'primary',
    campus: 'Junior',
    extraRole: 'Elementary Staff',
  },
  {
    name: 'Mr. Muhammad Idrees Dars',
    designation: 'EST (Elementary School Teacher)',
    department: 'Islamiyat',
    departmentSlug: 'islamiyat',
    category: 'primary',
    campus: 'Junior',
    extraRole: 'Primary Staff',
  },
  {
    name: 'Ms. Sobia',
    designation: 'EST (Ethics)',
    department: 'Ethics',
    departmentSlug: 'ethics',
    category: 'primary',
    campus: 'Junior',
    extraRole: 'Elementary Staff',
  },
  // Physical Education
  {
    name: 'Ms. Zam Zam',
    designation: 'EST & Head of Sports Department',
    department: 'Physical Education, Health & Sports Science',
    departmentSlug: 'physical-education',
    category: 'leadership',
    campus: 'Junior',
    isHod: true,
  },
  {
    name: 'Ms. Aisha',
    designation: 'PST (Sports Teacher)',
    department: 'Physical Education, Health & Sports Science',
    departmentSlug: 'physical-education',
    category: 'primary',
    campus: 'Junior',
    extraRole: 'Primary Staff',
  },
  // Science & ECCE (Junior Campus)
  {
    name: 'Ms. Kaynat Khan',
    designation: 'EST (Science)',
    department: 'Science',
    departmentSlug: 'science',
    category: 'primary',
    campus: 'Junior',
    extraRole: 'Elementary Staff',
  },
  {
    name: 'Ms. Rubab Zahra',
    designation: 'EST (Science)',
    department: 'Science',
    departmentSlug: 'science',
    category: 'primary',
    campus: 'Junior',
    extraRole: 'Elementary Staff',
  },
  {
    name: 'Ms. Aqsa M. Essa',
    designation: 'PST (ECCE & Science)',
    department: 'Science',
    departmentSlug: 'science',
    category: 'primary',
    campus: 'Junior',
    extraRole: 'Primary Staff',
  },
];

/* =========================================================================
 * Extended Institutional Data for PSM Mirpurkhas
 * ========================================================================= */

export interface BogMemberBody {
  title: string;
  role: string;
  description: string;
  type: 'chair' | 'official' | 'citizen';
}

export const PSM_BOG_BODIES: BogMemberBody[] = [
  {
    title: 'Commissioner, Mirpurkhas Division',
    role: 'Chairman, Board of Governors',
    description: 'Presides over institutional governance, strategic direction, and annual policy approvals.',
    type: 'chair',
  },
  {
    title: "Deputy Commissioner's Office",
    role: 'Official Member',
    description: 'Supports district administration coordination, campus security, and civic facilitation.',
    type: 'official',
  },
  {
    title: 'School Education & Literacy Department',
    role: 'Official Member (Govt. of Sindh)',
    description: 'Ensures alignment with provincial education standards, public policies, and merit scholarships.',
    type: 'official',
  },
  {
    title: 'BISE Mirpurkhas Representative',
    role: 'Official Examination Member',
    description: 'Coordinates Secondary (SSC) and Higher Secondary (HSSC) board affiliations and academic oversight.',
    type: 'official',
  },
  {
    title: 'Finance Department Representative',
    role: 'Official Financial Member',
    description: 'Guides financial stewardship, fee transparency, audit compliance, and infrastructure budgets.',
    type: 'official',
  },
  {
    title: 'Non-Official & Prominent Citizen Members',
    role: 'Public Representatives & Educationists',
    description: 'Elected representatives, noted educationists, and civil society members championing community interests.',
    type: 'citizen',
  },
];

export type DownloadCategory =
  | 'forms'
  | 'academic'
  | 'exams'
  | 'fees';

export interface DownloadResource {
  id: string;
  category: DownloadCategory;
  title: string;
  scope: string;
  description: string;
  format: string;
  href: string;
}

export const PSM_DOWNLOAD_RESOURCES: DownloadResource[] = [
  {
    id: 'admission-form',
    category: 'forms',
    title: 'Admission Application Form',
    scope: 'Prep to Class XII',
    description: 'Official admission form and registration guidelines for new scholars (also issued at the Administration Office).',
    format: 'Form Guide',
    href: '#resources',
  },
  {
    id: 'school-prospectus',
    category: 'forms',
    title: 'School Prospectus & Overview',
    scope: 'All Wings & Hostels',
    description: 'Institutional history, academic streams (Pre-Medical, Pre-Engineering, CS), hostel details, and campus facilities.',
    format: 'School Guide',
    href: '#resources',
  },
  {
    id: 'academic-calendar',
    category: 'academic',
    title: 'Annual Academic Calendar',
    scope: 'Session 2026–27',
    description: 'Term schedules, national holidays, STREAM Exhibition window, and annual Sports Day dates.',
    format: 'Calendar',
    href: '#resources',
  },
  {
    id: 'syllabi-guides',
    category: 'academic',
    title: 'Class-wise Syllabi & Course Outlines',
    scope: 'BISE Mirpurkhas & AKU-EB',
    description: 'Structured curriculum progressions across Primary, Elementary, Secondary, and Higher Secondary levels.',
    format: 'Syllabus',
    href: '#resources',
  },
  {
    id: 'book-lists',
    category: 'academic',
    title: 'Grade-wise Book Lists',
    scope: 'Prep to Class XII',
    description: 'Annual recommended textbooks and reading materials updated each academic session.',
    format: 'Circular',
    href: '#resources',
  },
  {
    id: 'date-sheets',
    category: 'exams',
    title: 'Examination Date Sheets',
    scope: 'Internal, SSC & HSSC',
    description: 'Mid-term, final-term, and board practical schedules published by the Examinations Cell.',
    format: 'Schedule',
    href: '#resources',
  },
  {
    id: 'fee-challans',
    category: 'fees',
    title: 'Fee Challans & Term Bills',
    scope: 'Day Scholars & Boarders',
    description: 'Access term fee vouchers via the PSM Parent Mobile App or the Accounts Office.',
    format: 'App / Office',
    href: '#resources',
  },
];

export interface RealDownloadDoc {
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
  pdfUrl?: string;
  pdfSizeBytes?: number;
}

export const DEFAULT_DOWNLOAD_DOCS: RealDownloadDoc[] = [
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

export interface SchoolNotice {
  id: string;
  tag: 'Admissions' | 'Academic' | 'Events' | 'Scholarships' | 'Digital Campus';
  date: string;
  status?: 'Closed' | 'Postponed' | 'Released' | 'Active' | 'Event';
  title: string;
  summary: string;
  linkLabel: string;
  href: string;
  pinned?: boolean;
}

export const PSM_NOTICES: SchoolNotice[] = [
  {
    id: 'adm-2026-27',
    tag: 'Admissions',
    date: '25 March 2026',
    status: 'Closed',
    title: 'Admissions 2026–27 Schedule (Prep to Class XII)',
    summary: 'Last date & Entry Test: 25 March 2026. Interviews: 26 March 2026. Classes start: 1 April 2026. Streams: Pre-Medical, Pre-Engineering, and Computer Science.',
    linkLabel: 'Read Notice',
    href: '#resources',
    pinned: true,
  },
  {
    id: 'sef-ssesp',
    tag: 'Scholarships',
    date: '23 March 2026',
    status: 'Closed',
    title: 'SEF Scholarship Programme 2025–26 (450+ Seats)',
    summary: 'Applications closed on 23 March 2026 for Sindh Education Foundation (SEF) & SSESP scholarships. PSM hosts around 450 SEF scholarship students across Sindh.',
    linkLabel: 'Read Notice',
    href: '#resources',
    pinned: true,
  },
  {
    id: 'convocation-7th',
    tag: 'Events',
    date: '28 March 2026',
    status: 'Postponed',
    title: '7th Academic Convocation — Postponed',
    summary: 'The 7th Academic Convocation, originally planned for 28 March 2026, has been postponed following updated administrative directives until a new date is announced.',
    linkLabel: 'Read Notice',
    href: '#resources',
    pinned: true,
  },
  {
    id: 'akueb-merit-2026',
    tag: 'Academic',
    date: 'Jan & Mar 2026',
    status: 'Released',
    title: 'AKU-EB Provisional Merit List (Session 2026)',
    summary: 'The initial and first provisional merit lists for successful Aga Khan University Examination Board (AKU-EB) applicants have been released for Session 2026.',
    linkLabel: 'Read Notice',
    href: '#resources',
  },
  {
    id: 'huawei-ict-2025-26',
    tag: 'Academic',
    date: 'Session 2025–26',
    status: 'Event',
    title: 'Huawei ICT Competition 2025–26 Participation',
    summary: 'PSM students are competing in the Huawei ICT Competition 2025–26 with mentorship and lab training from the Computer Science & IT faculty.',
    linkLabel: 'Read Notice',
    href: '#resources',
  },
  {
    id: 'steam-visit-bog',
    tag: 'Events',
    date: '2026 Update',
    status: 'Active',
    title: 'STEAM Education Visit — Commissioner Mirpurkhas & SEF',
    summary: 'Honorable Commissioner Mirpurkhas (Chairman, Board of Governors) and Sindh Education Foundation (SEF) officials visited PSM to review modern STEAM Education programs.',
    linkLabel: 'Read Notice',
    href: '#resources',
  },
];

export interface ResultPortalItem {
  id: string;
  board: string;
  title: string;
  description: string;
  office: string;
  href: string;
}

export const PSM_RESULTS_PORTALS: ResultPortalItem[] = [
  {
    id: 'bise-mpk',
    board: 'BISE Mirpurkhas',
    title: 'SSC (IX–X) & HSSC (XI–XII) Board Results',
    description: 'Annual and supplementary examination results affiliated with the Board of Intermediate and Secondary Education, Mirpurkhas.',
    office: 'Incharge Sindh Board: Mr. Zain Ul Abden',
    href: '#resources',
  },
  {
    id: 'aku-eb',
    board: 'AKU-EB Karachi',
    title: 'Aga Khan University Examination Board Results',
    description: 'Conceptual assessment outcomes and practical laboratory performance updates for AKU-EB registered cohorts.',
    office: 'Incharge AKU-EB: Ms. Ghulam Fatima',
    href: '#resources',
  },
  {
    id: 'internal-exams',
    board: 'School Exams Cell',
    title: 'Term Results & Assessment Reports',
    description: 'Mid-term, final-term, and monthly progress reports accessible directly through the Parent Mobile App and campus office.',
    office: 'Internal Exam Incharge: Mr. Zulfiqar Ali',
    href: '#resources',
  },
  {
    id: 'merit-lists',
    board: 'Admissions Office',
    title: 'Entry Test & Admission Merit Lists',
    description: 'Verified selection lists for Prep–XII candidates following written entry tests and shortlisted interviews.',
    office: 'Director Admission: Prof. Muhammad Nawaz (+92 333 7594174)',
    href: '#resources',
  },
];

export const PSM_PARENT_APP_URL =
  'https://play.google.com/store/search?q=Public%20School%20Mirpurkhas%20DigiCop&c=apps';

export const PSM_PARENT_APP_FEATURES = [
  {
    title: 'Daily Attendance',
    desc: 'Instant visibility into student presence across classes and sections.',
  },
  {
    title: 'Homework & Assignments',
    desc: 'Track daily diary updates, course books, and subject progression.',
  },
  {
    title: 'Class Timetables',
    desc: 'View updated weekly period schedules from Prep through Class XII.',
  },
  {
    title: 'Fee Vouchers',
    desc: 'Access term bills and fee voucher details conveniently from your phone.',
  },
  {
    title: 'Date Sheets & Results',
    desc: 'Check exam schedules, term results, and student academic portfolios.',
  },
  {
    title: 'Circulars & Direct Messaging',
    desc: 'Receive event invites, holiday notices, leave requests, and office messages.',
  },
];

export interface GuidelineTab {
  id: 'hostel' | 'uniform' | 'conduct';
  title: string;
  subtitle: string;
  rules: string[];
}

export const PSM_CAMPUS_GUIDELINES: GuidelineTab[] = [
  {
    id: 'hostel',
    title: 'Hostel Rules',
    subtitle: '4 Separate Boarding Wings',
    rules: [
      'Supervised evening study hours',
      'Fixed mess, assembly & sports schedule',
      '24/7 on-campus medical dispensary',
      'Written parent approval for outings',
      'Separate boys & girls wings',
    ],
  },
  {
    id: 'uniform',
    title: 'Uniform Guide',
    subtitle: 'Neat Dress Code Across All Classes',
    rules: [
      'Clean, pressed official PSM uniform',
      'School badge & clean shoes daily',
      'House kit on PT & sports days',
      'Seasonal details at Admissions Office',
    ],
  },
  {
    id: 'conduct',
    title: 'Code of Conduct',
    subtitle: 'Built on S.E.R.V.I.C.E. Values',
    rules: [
      'On-time arrival & daily attendance',
      'Respect teachers, peers & campus',
      'Strict honesty in exams & classwork',
      'No unauthorized phones in class',
    ],
  },
];

export interface AlumniRecord {
  id: string;
  fullName: string;
  graduationYear: string;
  streamOrHouse: string;
  currentRole: string;
  emailOrPhone: string;
  message: string;
  submittedAt: string;
}




