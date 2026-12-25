import { FormEvent, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import {
  ACAD_INFO_CONTENT,
  DEFAULT_DEPARTMENTS,
  Department,
  PSM_IMAGES,
  loadFromStorage,
  saveToStorage,
} from '../data/psmData';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal } from './ScrollReveal';

interface AcademicsSectionProps {
  departments: Department[];
  onUpdateDepartments: (depts: Department[]) => void;
  onOpenLightbox: (src: string, caption: string) => void;
  onOpenDepartments?: () => void;
  onOpenFaculty?: () => void;
}

const STAGES = [
  {
    kicker: 'STAGE 01 • PREP – V',
    title: 'Primary Section',
    desc: 'Foundational numeracy, languages, scientific curiosity, and character habits.',
  },
  {
    kicker: 'STAGE 02 • VI – VIII',
    title: 'Elementary Section',
    desc: 'Structured inquiry across sciences, computing, mathematics, and humanities.',
  },
  {
    kicker: 'STAGE 03 • IX – X',
    title: 'Secondary Section',
    desc: 'Matriculation preparation under BISE Mirpurkhas and AKU-EB pathways.',
  },
  {
    kicker: 'STAGE 04 • XI – XII',
    title: 'Higher Secondary Section',
    desc: 'Specialized Pre-Medical, Pre-Engineering, and Computer Science streams.',
  },
];

const STREAMS = [
  {
    id: 'pre-medical',
    title: 'PRE-MEDICAL',
    desc: 'Science education and preparation for medical pathways.',
    img: PSM_IMAGES.academic2,
    alt: 'PSM Pre-Medical Science Program',
  },
  {
    id: 'pre-engineering',
    title: 'PRE-ENGINEERING',
    desc: 'Mathematics, physics and engineering-focused learning.',
    img: PSM_IMAGES.visit,
    alt: 'PSM Pre-Engineering Program',
  },
  {
    id: 'computer-science',
    title: 'COMPUTER SCIENCE',
    desc: 'Computing, programming and technology education.',
    img: PSM_IMAGES.huawei,
    alt: 'PSM Computer Science Program',
  },
];

export const DEPT_STORAGE_KEY = 'psm_academics_departments';

export function loadDepartments(): Department[] {
  return loadFromStorage(DEPT_STORAGE_KEY, DEFAULT_DEPARTMENTS);
}

export function AcademicsSection({
  departments,
  onUpdateDepartments,
  onOpenLightbox,
  onOpenDepartments,
  onOpenFaculty,
}: AcademicsSectionProps) {
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  const [infoKey, setInfoKey] = useState<string | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);

  const [editIndex, setEditIndex] = useState(-1);
  const [nameInput, setNameInput] = useState('');
  const [imgInput, setImgInput] = useState<string>(PSM_IMAGES.academic1);
  const [descInput, setDescInput] = useState('');
  const [publishedInput, setPublishedInput] = useState(true);

  const clearForm = () => {
    setEditIndex(-1);
    setNameInput('');
    setImgInput(PSM_IMAGES.academic1);
    setDescInput('');
    setPublishedInput(true);
  };

  const handleSaveDept = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = nameInput.trim();
    const trimmedDesc = descInput.trim();
    if (!trimmedName || !trimmedDesc) return;

    const slug =
      trimmedName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || `dept-${Date.now()}`;

    const record: Department = {
      slug,
      name: trimmedName,
      desc: trimmedDesc,
      scope:
        editIndex >= 0 && departments[editIndex]?.scope
          ? departments[editIndex].scope
          : 'Offered as part of the official PSM academic curriculum from Prep to Class XII.',
      img: imgInput.trim() || PSM_IMAGES.academic1,
      published: publishedInput,
    };

    const next = [...departments];
    if (editIndex >= 0 && next[editIndex]) {
      next[editIndex] = record;
    } else {
      next.push(record);
    }
    onUpdateDepartments(next);
    saveToStorage(DEPT_STORAGE_KEY, next);
    clearForm();
  };

  const togglePublish = (idx: number) => {
    const next = departments.map((d, i) =>
      i === idx ? { ...d, published: !d.published } : d
    );
    onUpdateDepartments(next);
    saveToStorage(DEPT_STORAGE_KEY, next);
  };

  const handleReset = () => {
    onUpdateDepartments(DEFAULT_DEPARTMENTS);
    saveToStorage(DEPT_STORAGE_KEY, DEFAULT_DEPARTMENTS);
    clearForm();
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const visibleDepartments = departments.filter((d) => d.published !== false);
  const infoData = infoKey ? ACAD_INFO_CONTENT[infoKey] : null;

  return (
    <div id="academics-section" className="w-full bg-surface">
      {selectedDept ? (
        /* Department Detail View */
        <section aria-label="Department Details" className="w-full bg-surface min-h-[70vh]">
          <div className="max-w-[1260px] mx-auto px-4 md:px-8 py-12 lg:py-20 flex flex-col gap-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setSelectedDept(null)}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-outline bg-surface-container font-label text-label-lg text-on-surface hover:border-primary transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>All Departments</span>
              </button>
              <span className="font-label text-label-sm uppercase text-[#1D4ED8] font-semibold">
                ACADEMIC DEPARTMENT
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 flex flex-col gap-4">
                <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
                  MIR SHER MUHAMMAD KHAN TALPUR PUBLIC SCHOOL
                </span>
                <h2 className="font-display text-display-xl-mobile sm:text-[48px] font-black leading-tight uppercase text-on-surface">
                  Department of {selectedDept.name}
                </h2>
                <p className="font-body text-body-lg text-on-surface-variant leading-relaxed">
                  {selectedDept.desc}
                </p>
                <div className="bg-surface-container border border-outline rounded-[22px] p-6 flex flex-col gap-2">
                  <span className="font-label text-label-sm uppercase text-primary font-semibold">
                    ACADEMIC SCOPE &amp; PATHWAYS
                  </span>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {selectedDept.scope}
                  </p>
                </div>
              </div>
              <div className="lg:col-span-6">
                <div className="h-[320px] sm:h-[420px] rounded-[22px] overflow-hidden border border-outline shadow-[0_20px_48px_rgba(15,41,74,0.14)] bg-surface-variant">
                  <ResilientImage
                    src={selectedDept.img}
                    alt={`Department of ${selectedDept.name}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : (
        /* Main Academics Directory View */
        <section id="academics-main-view" aria-label="PSM Academics" className="w-full bg-surface">
          {/* 1. Hero */}
          <div className="max-w-[1260px] mx-auto px-4 md:px-8 pt-6 pb-10 lg:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
              <div className="lg:col-span-5 flex flex-col items-start gap-4">
                <div className="acad-reveal-1 flex items-center gap-2">
                  <span className="w-8 h-[2px] bg-[#1D4ED8]" aria-hidden="true" />
                  <span className="font-label text-label-sm uppercase tracking-widest text-primary font-semibold">
                    ACADEMIC EXCELLENCE
                  </span>
                </div>

                <h2 className="acad-reveal-2 font-display text-display-xl-mobile md:text-[42px] xl:text-[52px] font-black leading-[0.98] tracking-[-1.2px] uppercase text-on-surface text-balance">
                  LEARNING BEYOND LIMITS.
                </h2>

                <p className="acad-reveal-3 font-body text-body-lg text-on-surface-variant max-w-prose leading-relaxed text-pretty">
                  Empowering students through quality education, practical learning, creativity and
                  innovation from Prep to Class XII.
                </p>

                <div className="acad-reveal-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto pt-1">
                  <button
                    type="button"
                    onClick={() => scrollTo('academics-departments')}
                    className="group inline-flex items-center justify-center sm:justify-start gap-2 bg-primary text-on-primary rounded-full pl-6 pr-2 py-2 font-label text-label-lg transition-all duration-300 hover:bg-[#163B6B] hover:shadow-[0_12px_28px_rgba(15,41,74,0.2)] cursor-pointer whitespace-nowrap"
                  >
                    <span>Explore Departments</span>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#1D4ED8] text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="w-4 h-4" strokeWidth={2.2} />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollTo('academics-programs')}
                    className="group inline-flex items-center justify-center sm:justify-start gap-2 bg-surface-container text-on-surface border border-outline rounded-full pl-6 pr-2 py-2 font-label text-label-lg transition-all duration-300 hover:border-primary hover:bg-surface-variant/60 cursor-pointer whitespace-nowrap"
                  >
                    <span>Academic Programs</span>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary text-on-primary transition-transform duration-300 group-hover:translate-x-0.5">
                      <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
                    </span>
                  </button>
                </div>
              </div>

              {/* Right Overlapping Academic Photography */}
              <div className="lg:col-span-7 relative">
                <div className="relative pb-8 sm:pb-10 lg:pb-12 sm:pl-6 lg:pl-8">
                  <div className="absolute top-3 right-3 sm:right-5 z-30 bg-primary text-white px-4 py-1.5 rounded-full shadow-[0_12px_28px_rgba(15,41,74,0.28)] border border-white/15">
                    <span className="font-label text-label-sm uppercase tracking-widest font-semibold">
                      PREP TO CLASS XII
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenLightbox(
                        PSM_IMAGES.academic1,
                        'PSM Academic Block — Mir Sher Muhammad Khan Talpur Public School, Mirpurkhas'
                      )
                    }
                    className="group relative block w-full h-[260px] sm:h-[340px] lg:h-[380px] rounded-[22px] overflow-hidden bg-surface-variant shadow-[0_24px_56px_rgba(15,41,74,0.14)] border border-outline text-left cursor-zoom-in"
                  >
                    <ResilientImage
                      src={PSM_IMAGES.academic1}
                      alt="PSM Academic Block — Mirpurkhas"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenLightbox(
                        PSM_IMAGES.incubation,
                        'PSM Classroom & STEAM Learning Environment'
                      )
                    }
                    className="group hidden sm:block absolute left-0 bottom-0 z-20 w-[40%] max-w-[240px] h-[136px] lg:h-[156px] rounded-[22px] overflow-hidden bg-surface-container p-1.5 shadow-[0_20px_48px_rgba(13,13,13,0.18)] border border-outline cursor-zoom-in"
                  >
                    <div className="w-full h-full rounded-[16px] overflow-hidden">
                      <ResilientImage
                        src={PSM_IMAGES.incubation}
                        alt="PSM Classroom Learning"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenLightbox(
                        PSM_IMAGES.huawei,
                        'PSM Computer Science & ICT Competition Cohort'
                      )
                    }
                    className="group hidden sm:block absolute right-6 lg:right-8 -bottom-2 z-20 w-[35%] max-w-[210px] h-[120px] lg:h-[138px] rounded-[22px] overflow-hidden bg-surface-container p-1.5 shadow-[0_20px_48px_rgba(13,13,13,0.18)] border border-outline cursor-zoom-in"
                  >
                    <div className="w-full h-full rounded-[16px] overflow-hidden">
                      <ResilientImage
                        src={PSM_IMAGES.huawei}
                        alt="PSM Computer & ICT Laboratory"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </div>
                  </button>

                  <div className="grid grid-cols-2 gap-2 mt-2 sm:hidden">
                    <button
                      type="button"
                      onClick={() => onOpenLightbox(PSM_IMAGES.incubation, 'PSM Classroom Learning')}
                      className="h-24 rounded-[16px] overflow-hidden bg-surface-container border border-outline"
                    >
                      <ResilientImage src={PSM_IMAGES.incubation} alt="PSM Classroom Learning" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenLightbox(PSM_IMAGES.huawei, 'PSM Computer & ICT Laboratory')}
                      className="h-24 rounded-[16px] overflow-hidden bg-surface-container border border-outline"
                    >
                      <ResilientImage src={PSM_IMAGES.huawei} alt="PSM Computer Laboratory" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Academic Structure Timeline */}
          <div id="academics-structure" className="bg-surface-container border-y border-outline">
            <div className="max-w-[1260px] mx-auto px-4 md:px-8 py-12 lg:py-14">
              <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-9">
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
                    PREP TO CLASS XII
                  </span>
                  <h2 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface">
                    OUR ACADEMIC JOURNEY
                  </h2>
                </div>
                <p className="font-body text-body-md text-on-surface-variant max-w-sm">
                  Four structured educational stages guiding students from foundational literacy to
                  pre-university readiness.
                </p>
              </ScrollReveal>

              <div className="relative">
                <div
                  className="hidden md:block absolute top-[18px] left-0 right-0 h-[3px] rounded-full psm-journey-flow acad-progress-line"
                  aria-hidden="true"
                />
                <div
                  className="md:hidden absolute top-2 bottom-2 left-[11px] w-[3px] rounded-full bg-gradient-to-b from-[#1D4ED8] via-accent to-[#1D4ED8]/40"
                  aria-hidden="true"
                />

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-5">
                  {STAGES.map((stage, idx) => (
                    <ScrollReveal
                      key={stage.kicker}
                      delayMs={idx * 120}
                      variant="up"
                      className="relative pl-9 md:pl-0 md:pt-11"
                    >
                      <span
                        className="psm-node-pulse absolute left-[4px] md:left-4 top-3 md:top-[10px] w-[18px] h-[18px] rounded-full bg-surface-container border-[3.5px] border-[#1D4ED8]"
                        style={{ animationDelay: `${idx * 450}ms` }}
                        aria-hidden="true"
                      />
                      <article className="group h-full bg-surface border border-outline rounded-[20px] p-5 flex flex-col gap-2 hover:bg-surface-container hover:border-[#1D4ED8]/60 hover:-translate-y-1.5 hover:shadow-[0_18px_38px_-14px_rgba(15,41,74,0.16)] transition-all duration-300">
                        <span className="font-label text-[11px] uppercase tracking-[0.8px] text-[#1D4ED8] font-semibold">
                          {stage.kicker}
                        </span>
                        <h3 className="font-display text-[20px] font-extrabold uppercase text-on-surface group-hover:text-primary transition-colors leading-tight">
                          {stage.title}
                        </h3>
                        <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
                          {stage.desc}
                        </p>
                        <div
                          className="mt-auto pt-2 h-1 w-10 group-hover:w-20 bg-gradient-to-r from-[#1D4ED8] to-accent rounded-full transition-all duration-500"
                          aria-hidden="true"
                        />
                      </article>
                    </ScrollReveal>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 3. Dedicated Departments & Faculty Gateway */}
          <div id="academics-departments" className="max-w-[1260px] mx-auto px-4 md:px-8 py-8 lg:py-10">
            <ScrollReveal>
              <div className="bg-surface-container border border-outline rounded-[24px] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-[0_12px_34px_-18px_rgba(15,41,74,0.16)]">
                <div className="flex flex-col gap-1.5 max-w-xl">
                  <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
                    {visibleDepartments.length} ACADEMIC DEPARTMENTS &amp; FACULTY
                  </span>
                  <h2 className="font-display text-headline-lg-mobile sm:text-[32px] font-extrabold uppercase text-on-surface leading-tight">
                    EXPLORE DEPARTMENTS &amp; TEACHERS
                  </h2>
                  <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                    Browse our dedicated page for all {visibleDepartments.length} academic
                    departments, heads of departments, and the official PSM faculty directory.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={onOpenDepartments}
                    className="psm-cta-shine inline-flex items-center gap-2 bg-primary text-on-primary rounded-full pl-5 pr-2 py-2.5 font-label text-sm font-semibold hover:scale-[1.02] transition-transform cursor-pointer whitespace-nowrap"
                  >
                    <span>Explore {visibleDepartments.length} Departments</span>
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-accent text-on-accent">
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenFaculty}
                    className="inline-flex items-center gap-2 bg-surface border border-outline hover:border-primary text-on-surface hover:text-primary rounded-full px-5 py-2.5 font-label text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Faculty Members</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* 4. Boards & Higher Secondary Streams */}
          <div id="academics-programs" className="bg-surface-container border-y border-outline">
            <div className="max-w-[1260px] mx-auto px-4 md:px-8 py-8 lg:py-10 flex flex-col gap-6">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div className="flex flex-col gap-0.5 max-w-2xl">
                  <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
                    CLASSES IX–XII • BOARDS &amp; STREAMS
                  </span>
                  <h2 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface">
                    TWO PATHWAYS. CHOOSE YOUR FUTURE.
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:w-[520px] shrink-0">
                  <button
                    type="button"
                    onClick={() => setInfoKey('bise')}
                    className="group text-left bg-surface border border-outline rounded-[18px] px-4 py-3 flex items-center justify-between gap-3 hover:border-[#1D4ED8] hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <span className="font-label text-[10px] uppercase tracking-widest text-[#1D4ED8] font-semibold block">
                        PATHWAY 01
                      </span>
                      <h3 className="font-display text-[17px] font-extrabold uppercase text-on-surface leading-tight truncate">
                        BISE MIRPURKHAS
                      </h3>
                    </div>
                    <span className="inline-flex items-center justify-center w-7 h-7 shrink-0 rounded-full bg-primary text-on-primary transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2.2} />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setInfoKey('akueb')}
                    className="group text-left bg-primary text-white border border-primary rounded-[18px] px-4 py-3 flex items-center justify-between gap-3 hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <span className="font-label text-[10px] uppercase tracking-widest text-white/75 font-semibold block">
                        PATHWAY 02
                      </span>
                      <h3 className="font-display text-[17px] font-extrabold uppercase text-white leading-tight truncate">
                        AKU-EB
                      </h3>
                    </div>
                    <span className="inline-flex items-center justify-center w-7 h-7 shrink-0 rounded-full bg-[#1D4ED8] text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2.2} />
                    </span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {STREAMS.map((stream) => (
                  <button
                    key={stream.id}
                    type="button"
                    onClick={() => setInfoKey(stream.id)}
                    className="program-card group text-left bg-surface border border-outline rounded-[22px] overflow-hidden shadow-sm hover:border-[#1D4ED8] hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(15,41,74,0.09)] transition-all duration-300 flex flex-col cursor-pointer"
                  >
                    <div className="h-28 w-full overflow-hidden bg-surface-variant">
                      <ResilientImage
                        src={stream.img}
                        alt={stream.alt}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4 flex flex-col gap-1 flex-1 justify-between">
                      <div>
                        <h3 className="font-display text-[18px] font-extrabold uppercase text-on-surface group-hover:text-[#1D4ED8] transition-colors">
                          {stream.title}
                        </h3>
                        <p className="font-body text-[12px] text-on-surface-variant line-clamp-2 mt-0.5">
                          {stream.desc}
                        </p>
                      </div>
                      <span className="font-label text-[11px] uppercase text-primary font-semibold pt-1.5 inline-flex items-center gap-1">
                        Explore Program <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 5. Innovation & Technology Banner */}
          <div id="academics-innovation" className="bg-primary text-white">
            <div className="max-w-[1260px] mx-auto px-4 md:px-8 py-9 lg:py-11">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-6 flex flex-col items-start gap-3">
                  <span className="font-label text-label-sm uppercase tracking-widest text-white/75 font-semibold">
                    STREAM &amp; XCUBATOR
                  </span>
                  <h2 className="font-display text-headline-lg-mobile sm:text-headline-lg leading-tight uppercase text-white">
                    THE FUTURE OF LEARNING
                  </h2>
                  <p className="font-body text-body-md text-white/85 text-pretty">
                    Preparing students for modern scientific and digital careers through hands-on
                    experimentation and guided innovation.
                  </p>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-1 font-label text-[11px] uppercase tracking-wider text-white/90">
                    <span>Computer Laboratories</span>
                    <span className="text-white/40">·</span>
                    <span>Robotics</span>
                    <span className="text-white/40">·</span>
                    <span>Artificial Intelligence</span>
                    <span className="text-white/40">·</span>
                    <span>Coding</span>
                    <span className="text-white/40">·</span>
                    <span>STREAM Education</span>
                    <span className="text-white/40">·</span>
                    <span className="text-[#93C5FD] font-semibold">XCUBATOR Incubation Center</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => scrollTo('xcubator-hero')}
                    className="group inline-flex items-center gap-2 bg-white text-primary rounded-full pl-6 pr-2 py-2 mt-2 font-label text-label-lg hover:bg-surface-variant transition-all duration-300 cursor-pointer"
                  >
                    <span>Explore Innovation at PSM</span>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#1D4ED8] text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="w-4 h-4" strokeWidth={2.2} />
                    </span>
                  </button>
                </div>

                <div className="lg:col-span-6">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenLightbox(
                        PSM_IMAGES.visit,
                        'PSM STREAM Education Exhibition & Innovation Showcase'
                      )
                    }
                    className="group block w-full h-[220px] sm:h-[260px] rounded-[22px] overflow-hidden border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.3)] cursor-zoom-in"
                  >
                    <ResilientImage
                      src={PSM_IMAGES.visit}
                      alt="PSM STREAM Education Exhibition & Innovation"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Board / Program Info Modal */}
      {infoData && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="acad-info-title"
          className="fixed inset-0 z-50 bg-primary/50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setInfoKey(null);
          }}
        >
          <div className="w-full max-w-xl bg-surface-container border border-outline rounded-[22px] shadow-[0_24px_60px_rgba(13,13,13,0.28)] p-6 sm:p-8 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4 border-b border-outline pb-3">
              <div>
                <span className="font-label text-label-sm uppercase text-[#1D4ED8] font-semibold">
                  {infoData.kicker}
                </span>
                <h3
                  id="acad-info-title"
                  className="font-display text-headline-lg-mobile uppercase text-on-surface mt-1"
                >
                  {infoData.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setInfoKey(null)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-outline bg-surface text-on-surface hover:bg-surface-variant transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
              {infoData.body}
            </p>
            <div className="flex justify-end border-t border-outline pt-3">
              <button
                type="button"
                onClick={() => setInfoKey(null)}
                className="px-6 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-[#163B6B] transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Department CMS Modal */}
      {adminOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dept-admin-title"
          className="fixed inset-0 z-50 bg-primary/50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAdminOpen(false);
          }}
        >
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-surface-container border border-outline rounded-[22px] shadow-[0_24px_60px_rgba(13,13,13,0.28)] p-6 sm:p-8 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4 border-b border-outline pb-3">
              <div>
                <span className="font-label text-label-sm uppercase text-[#1D4ED8] font-semibold">
                  PSM ADMINISTRATION
                </span>
                <h3
                  id="dept-admin-title"
                  className="font-display text-headline-lg-mobile uppercase text-on-surface mt-1"
                >
                  Manage Academic Departments
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close department manager"
                onClick={() => setAdminOpen(false)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-outline bg-surface text-on-surface hover:bg-surface-variant transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveDept}
              className="bg-surface border border-outline rounded-[16px] p-4 flex flex-col gap-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    Department Name
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Mathematics"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface-container text-body-md text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    Photograph URL
                  </span>
                  <input
                    type="text"
                    required
                    value={imgInput}
                    onChange={(e) => setImgInput(e.target.value)}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface-container text-body-md text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Short Description
                </span>
                <input
                  type="text"
                  required
                  placeholder="Concise overview of department focus"
                  value={descInput}
                  onChange={(e) => setDescInput(e.target.value)}
                  className="px-3 py-2 rounded-[10px] border border-outline bg-surface-container text-body-md text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={publishedInput}
                    onChange={(e) => setPublishedInput(e.target.checked)}
                    className="w-4 h-4 accent-[#1D4ED8] rounded"
                  />
                  <span className="font-body text-body-md text-on-surface">
                    Published (visible in directory)
                  </span>
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={clearForm}
                    className="px-4 py-1.5 rounded-full border border-outline bg-surface-container font-label text-label-sm uppercase cursor-pointer"
                  >
                    New
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm uppercase hover:bg-[#163B6B] cursor-pointer"
                  >
                    Save Department
                  </button>
                </div>
              </div>
            </form>

            <div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-1">
              {departments.map((dept, i) => (
                <div
                  key={`${dept.slug}-${i}`}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-[10px] border border-outline bg-surface"
                >
                  <div className="min-w-0">
                    <p className="font-display text-[13px] font-extrabold uppercase text-on-surface truncate">
                      {dept.name}
                    </p>
                    <p className="font-body text-[11px] text-on-surface-variant truncate">
                      {dept.published !== false ? 'Published' : 'Archived'} · {dept.desc}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditIndex(i);
                        setNameInput(dept.name);
                        setImgInput(dept.img);
                        setDescInput(dept.desc);
                        setPublishedInput(dept.published !== false);
                      }}
                      className="px-2.5 py-1 rounded-full border border-outline bg-surface-container font-label text-[10px] uppercase cursor-pointer hover:border-primary"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePublish(i)}
                      className="px-2.5 py-1 rounded-full border border-outline bg-surface-container font-label text-[10px] uppercase cursor-pointer hover:border-primary"
                    >
                      {dept.published !== false ? 'Archive' : 'Publish'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-outline pt-3">
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-1.5 rounded-full border border-outline bg-surface text-on-surface font-label text-label-sm uppercase hover:bg-surface-variant transition-colors cursor-pointer"
              >
                Reset 14 Defaults
              </button>
              <button
                type="button"
                onClick={() => setAdminOpen(false)}
                className="px-6 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-lg cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
