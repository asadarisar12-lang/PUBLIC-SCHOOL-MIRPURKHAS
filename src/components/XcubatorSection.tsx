import { FormEvent, useState } from 'react';
import { ArrowRight, ArrowUpRight, Code2, Cpu, Lightbulb, Sparkles, X } from 'lucide-react';
import {
  DEFAULT_XCUBATOR_PROJECTS,
  PSM_IMAGES,
  XcubatorProject,
  loadFromStorage,
  saveToStorage,
} from '../data/psmData';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal } from './ScrollReveal';

interface XcubatorSectionProps {
  onOpenLightbox: (src: string, caption: string) => void;
}

const XCUB_STORAGE_KEY = 'psm_xcubator_projects_v1';

const FOCUS_AREAS = [
  {
    icon: Cpu,
    title: 'Robotics & Engineering',
    desc: 'Building and exploring practical technology.',
  },
  {
    icon: Code2,
    title: 'Coding & Software',
    desc: 'Learning programming and developing digital projects.',
  },
  {
    icon: Sparkles,
    title: 'Artificial Intelligence',
    desc: 'Exploring AI concepts and responsible applications.',
  },
  {
    icon: Lightbulb,
    title: 'Innovation & Startups',
    desc: 'Developing ideas into useful solutions.',
  },
];

const PROCESS_STEPS = [
  { num: '01', title: 'DISCOVER', desc: 'Observe real challenges and explore how technology works.' },
  { num: '02', title: 'IDEATE', desc: 'Brainstorm practical concepts and sketch clear solutions.' },
  { num: '03', title: 'CREATE', desc: 'Build working prototypes using code, hardware, and tools.' },
  { num: '04', title: 'TEST', desc: 'Refine performance, reliability, and usability through feedback.' },
  { num: '05', title: 'PRESENT', desc: 'Demonstrate projects at exhibitions and school showcases.' },
];

const ENVIRONMENT_TILES = [
  { src: PSM_IMAGES.visit, caption: 'Robotics & STREAM Exhibition Showcase', label: 'Robotics & Exhibitions' },
  { src: PSM_IMAGES.huawei, caption: 'Computer Programming & ICT Training', label: 'Computer Programming' },
  { src: PSM_IMAGES.incubation, caption: 'Team Collaboration & Incubation Workshops', label: 'Team Collaboration' },
  { src: PSM_IMAGES.schoolActivity, caption: 'Electronics & Hands-On STEM Exploration', label: 'Electronics Projects' },
  { src: PSM_IMAGES.academic1, caption: 'PSM Academic & Innovation Block', label: 'Project Presentations' },
  { src: PSM_IMAGES.studentsCampus, caption: 'PSM Student Innovators on Campus', label: 'Innovation Exhibitions' },
];

export function XcubatorSection({ onOpenLightbox }: XcubatorSectionProps) {
  const [projects, setProjects] = useState<XcubatorProject[]>(() =>
    loadFromStorage(XCUB_STORAGE_KEY, DEFAULT_XCUBATOR_PROJECTS)
  );
  const [selectedProject, setSelectedProject] = useState<XcubatorProject | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);

  const [editIdx, setEditIdx] = useState(-1);
  const [titleInput, setTitleInput] = useState('');
  const [catInput, setCatInput] = useState('');
  const [descInput, setDescInput] = useState('');
  const [imgInput, setImgInput] = useState<string>(PSM_IMAGES.visit);
  const [pubInput, setPubInput] = useState(true);

  const clearForm = () => {
    setEditIdx(-1);
    setTitleInput('');
    setCatInput('');
    setDescInput('');
    setImgInput(PSM_IMAGES.visit);
    setPubInput(true);
  };

  const handleSaveProject = (e: FormEvent) => {
    e.preventDefault();
    if (!titleInput.trim() || !descInput.trim()) return;
    const record: XcubatorProject = {
      title: titleInput.trim(),
      cat: catInput.trim() || 'Student Project',
      desc: descInput.trim(),
      img: imgInput.trim() || PSM_IMAGES.visit,
      published: pubInput,
    };
    const next = [...projects];
    if (editIdx >= 0 && next[editIdx]) {
      next[editIdx] = record;
    } else {
      next.push(record);
    }
    setProjects(next);
    saveToStorage(XCUB_STORAGE_KEY, next);
    clearForm();
  };

  const togglePublish = (idx: number) => {
    const next = projects.map((p, i) =>
      i === idx ? { ...p, published: p.published === false } : p
    );
    setProjects(next);
    saveToStorage(XCUB_STORAGE_KEY, next);
  };

  const handleReset = () => {
    setProjects(DEFAULT_XCUBATOR_PROJECTS);
    saveToStorage(XCUB_STORAGE_KEY, DEFAULT_XCUBATOR_PROJECTS);
    clearForm();
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const visibleProjects = projects.filter((p) => p.published !== false);

  return (
    <div className="w-full bg-surface">
      {/* 1. Hero Section */}
      <section id="xcubator-hero" className="max-w-[1260px] mx-auto px-4 md:px-8 pt-10 pb-12 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5 flex flex-col items-start gap-4">
            <div className="xcub-reveal-1 flex items-center gap-2">
              <span className="w-8 h-[2px] bg-[#1D4ED8]" aria-hidden="true" />
              <span className="font-label text-label-sm uppercase tracking-widest text-primary font-semibold">
                PSM INNOVATION CENTER
              </span>
            </div>

            <h2 className="xcub-reveal-2 font-display text-display-xl-mobile md:text-[42px] xl:text-[52px] font-black leading-[0.98] tracking-[-1.2px] uppercase text-on-surface text-balance">
              IDEAS INTO INNOVATION.
            </h2>

            <p className="xcub-reveal-3 font-body text-body-lg text-on-surface-variant max-w-prose leading-relaxed text-pretty">
              Empowering students to explore technology, develop creative ideas and turn their
              imagination into real-world projects.
            </p>

            <div className="xcub-reveal-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto pt-1">
              <button
                type="button"
                onClick={() => scrollTo('xcubator-projects')}
                className="group inline-flex items-center justify-center sm:justify-start gap-2 bg-primary text-on-primary rounded-full pl-6 pr-2 py-2 font-label text-label-lg transition-all duration-300 hover:bg-[#163B6B] hover:shadow-[0_12px_28px_rgba(15,41,74,0.2)] cursor-pointer whitespace-nowrap"
              >
                <span>Explore Our Projects</span>
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#1D4ED8] text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="w-4 h-4" strokeWidth={2.2} />
                </span>
              </button>

              <button
                type="button"
                onClick={() => scrollTo('about-xcubator')}
                className="group inline-flex items-center justify-center sm:justify-start gap-2 bg-surface-container text-on-surface border border-outline rounded-full pl-6 pr-2 py-2 font-label text-label-lg transition-all duration-300 hover:border-primary hover:bg-surface-variant/60 cursor-pointer whitespace-nowrap"
              >
                <span>Discover Xcubator</span>
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary text-on-primary transition-transform duration-300 group-hover:translate-x-0.5">
                  <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
                </span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 relative">
            <div className="relative pb-8 sm:pb-10 lg:pb-12 sm:pl-6 lg:pl-8">
              <div className="absolute top-3 right-3 sm:right-5 z-30 bg-primary text-white px-4 py-1.5 rounded-full shadow-[0_12px_28px_rgba(15,41,74,0.28)] border border-white/15">
                <span className="font-label text-label-sm uppercase tracking-widest font-semibold">
                  XCUBATOR • PSM
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenLightbox(PSM_IMAGES.visit, 'PSM STREAM & Innovation Project Exhibition')
                }
                className="group relative block w-full h-[260px] sm:h-[340px] lg:h-[390px] rounded-[22px] overflow-hidden bg-surface-variant shadow-[0_24px_56px_rgba(15,41,74,0.14)] border border-outline cursor-zoom-in"
              >
                <ResilientImage
                  src={PSM_IMAGES.visit}
                  alt="PSM Robotics & STREAM Innovation Projects"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </button>

              <button
                type="button"
                onClick={() =>
                  onOpenLightbox(PSM_IMAGES.incubation, 'PSM Collaborative Innovation & Coding Lab')
                }
                className="group hidden sm:block absolute left-0 bottom-0 z-20 w-[40%] max-w-[240px] h-[136px] lg:h-[156px] rounded-[22px] overflow-hidden bg-surface-container p-1.5 shadow-[0_20px_48px_rgba(13,13,13,0.18)] border border-outline cursor-zoom-in"
              >
                <div className="w-full h-full rounded-[16px] overflow-hidden">
                  <ResilientImage
                    src={PSM_IMAGES.incubation}
                    alt="PSM Collaborative Technology Learning"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
              </button>

              <button
                type="button"
                onClick={() => onOpenLightbox(PSM_IMAGES.huawei, 'PSM ICT & Software Exploration')}
                className="group hidden sm:block absolute right-6 lg:right-8 -bottom-2 z-20 w-[35%] max-w-[210px] h-[120px] lg:h-[138px] rounded-[22px] overflow-hidden bg-surface-container p-1.5 shadow-[0_20px_48px_rgba(13,13,13,0.18)] border border-outline cursor-zoom-in"
              >
                <div className="w-full h-full rounded-[16px] overflow-hidden">
                  <ResilientImage
                    src={PSM_IMAGES.huawei}
                    alt="PSM ICT & Software Learning"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
              </button>

              <div className="grid grid-cols-2 gap-2 mt-2 sm:hidden">
                <button
                  type="button"
                  onClick={() =>
                    onOpenLightbox(PSM_IMAGES.incubation, 'PSM Collaborative Innovation Lab')
                  }
                  className="h-24 rounded-[16px] overflow-hidden bg-surface-container border border-outline"
                >
                  <ResilientImage src={PSM_IMAGES.incubation} alt="PSM Collaborative Innovation" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLightbox(PSM_IMAGES.huawei, 'PSM ICT & Software Exploration')}
                  className="h-24 rounded-[16px] overflow-hidden bg-surface-container border border-outline"
                >
                  <ResilientImage src={PSM_IMAGES.huawei} alt="PSM ICT Exploration" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. About Xcubator */}
      <section id="about-xcubator" className="bg-surface-container border-y border-outline">
        <div className="max-w-[1260px] mx-auto px-4 md:px-8 py-10 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 flex flex-col gap-3">
              <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
                ABOUT XCUBATOR
              </span>
              <h2 className="font-display text-headline-lg-mobile sm:text-[36px] font-extrabold leading-tight uppercase text-on-surface">
                WHERE CREATIVITY MEETS TECHNOLOGY.
              </h2>
              <p className="font-body text-body-lg text-on-surface-variant leading-relaxed text-pretty">
                XCUBATOR is the student innovation and incubation initiative at Mir Sher Muhammad
                Khan Talpur Public School, Mirpurkhas. Designed to bridge classroom theory with
                hands-on creation, it gives learners a dedicated space to experiment with robotics,
                software, artificial intelligence, and practical problem-solving.
              </p>
            </div>
            <div className="lg:col-span-6">
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox(
                    PSM_IMAGES.incubation,
                    'XCUBATOR — Student Innovation & Incubation Space at PSM'
                  )
                }
                className="group block w-full h-[240px] sm:h-[300px] rounded-[22px] overflow-hidden border border-outline shadow-[0_18px_42px_rgba(15,41,74,0.1)] cursor-zoom-in"
              >
                <ResilientImage
                  src={PSM_IMAGES.incubation}
                  alt="PSM Xcubator Student Innovation Space"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. What Happens Here */}
      <section id="what-happens-here" className="max-w-[1260px] mx-auto px-4 md:px-8 py-10 lg:py-12">
        <div className="flex flex-col gap-1 mb-6">
          <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
            FOCUS AREAS
          </span>
          <h2 className="font-display text-headline-lg-mobile sm:text-[32px] font-extrabold uppercase text-on-surface">
            WHAT HAPPENS HERE
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FOCUS_AREAS.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="bg-surface-container border border-outline rounded-[22px] p-5 hover:border-[#1D4ED8] hover:-translate-y-0.5 transition-all duration-300 flex flex-col gap-2"
            >
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary/10 text-primary">
                <Icon className="w-4 h-4" strokeWidth={2} />
              </span>
              <h3 className="font-display text-[18px] font-extrabold uppercase text-on-surface">
                {title}
              </h3>
              <p className="font-body text-body-md text-on-surface-variant">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Innovation Process */}
      <section id="innovation-process" className="max-w-[1260px] mx-auto px-4 md:px-8 pb-12 lg:pb-16">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-9">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
              HOW IDEAS GROW
            </span>
            <h2 className="font-display text-headline-lg-mobile sm:text-[34px] font-extrabold uppercase text-on-surface">
              INNOVATION PROCESS
            </h2>
          </div>
          <p className="font-body text-body-md text-on-surface-variant max-w-sm sm:text-right">
            From curiosity to working prototype — five guided phases inside the PSM Xcubator lab.
          </p>
        </ScrollReveal>

        <div className="relative">
          <div
            className="hidden md:block absolute top-6 left-8 right-8 h-[3px] rounded-full psm-journey-flow xcub-process-line"
            aria-hidden="true"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
            {PROCESS_STEPS.map((step, i) => (
              <ScrollReveal key={step.num} delayMs={i * 115} variant="up" className="relative">
                <article className="group relative h-full bg-surface-container border border-outline hover:border-[#1D4ED8]/60 rounded-[22px] p-5 flex flex-col gap-2.5 shadow-[0_10px_28px_-18px_rgba(15,41,74,0.14)] hover:shadow-[0_22px_48px_-16px_rgba(29,78,216,0.22)] hover:-translate-y-1.5 transition-all duration-400">
                  <div className="flex items-center justify-between">
                    <span
                      className={`psm-node-pulse inline-flex items-center justify-center w-11 h-11 rounded-full text-white font-display text-[14px] font-extrabold tabular-nums transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6 ${
                        i === PROCESS_STEPS.length - 1 ? 'bg-accent' : 'bg-primary group-hover:bg-[#1D4ED8]'
                      }`}
                      style={{ animationDelay: `${i * 380}ms` }}
                    >
                      {step.num}
                    </span>
                    <span className="font-label text-[10px] uppercase tracking-[0.9px] text-on-surface-variant/70 font-semibold">
                      Step {i + 1}/5
                    </span>
                  </div>
                  <h3 className="font-display text-[18px] font-extrabold uppercase text-on-surface group-hover:text-primary transition-colors pt-1">
                    {step.title}
                  </h3>
                  <p className="font-body text-[12.5px] text-on-surface-variant leading-relaxed">
                    {step.desc}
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
      </section>

      {/* 5. Featured Student Projects (Admin-editable) */}
      <section id="xcubator-projects" className="bg-surface-container border-t border-outline">
        <div className="max-w-[1260px] mx-auto px-4 md:px-8 py-10 lg:py-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
                STUDENT SHOWCASE
              </span>
              <h2 className="font-display text-headline-lg-mobile sm:text-[32px] font-extrabold uppercase text-on-surface">
                FEATURED PROJECTS
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {visibleProjects.map((p, idx) => (
              <article
                key={`${p.title}-${idx}`}
                className="group bg-surface border border-outline rounded-[22px] overflow-hidden shadow-sm hover:border-[#1D4ED8] hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(15,41,74,0.1)] transition-all duration-300 flex flex-col"
              >
                <div className="h-44 w-full overflow-hidden bg-surface-variant">
                  <ResilientImage
                    src={p.img}
                    alt={p.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5 flex flex-col justify-between gap-3 flex-1">
                  <div>
                    <span className="font-label text-[10px] uppercase tracking-widest text-[#1D4ED8] font-semibold">
                      {p.cat}
                    </span>
                    <h3 className="font-display text-[19px] font-extrabold uppercase text-on-surface mt-1 leading-snug">
                      {p.title}
                    </h3>
                    <p className="font-body text-body-md text-on-surface-variant mt-1">{p.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(p)}
                    className="self-start font-label text-label-sm uppercase text-primary font-semibold hover:text-[#1D4ED8] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>View Project</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Innovation Environment */}
      <section id="innovation-environment" className="bg-surface border-t border-outline">
        <div className="max-w-[1260px] mx-auto px-4 md:px-8 py-10 lg:py-12">
          <div className="flex flex-col gap-1 mb-6">
            <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
              AUTHENTIC CAMPUS SPACES
            </span>
            <h2 className="font-display text-headline-lg-mobile sm:text-[32px] font-extrabold uppercase text-on-surface">
              INNOVATION ENVIRONMENT
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4">
            {ENVIRONMENT_TILES.map((tile) => (
              <button
                key={tile.label}
                type="button"
                onClick={() => onOpenLightbox(tile.src, tile.caption)}
                className="group relative h-44 sm:h-52 rounded-[22px] overflow-hidden border border-outline bg-surface-variant text-left cursor-zoom-in"
              >
                <ResilientImage
                  src={tile.src}
                  alt={tile.caption}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/90 to-transparent px-3 py-2 font-label text-[11px] uppercase text-white">
                  {tile.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Bottom Navy CTA */}
      <section className="bg-primary text-white">
        <div className="max-w-[1260px] mx-auto px-4 md:px-8 py-12 lg:py-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl flex flex-col gap-2">
            <span className="font-label text-label-sm uppercase tracking-widest text-white/75 font-semibold">
              JOIN THE INNOVATION JOURNEY
            </span>
            <h2 className="font-display text-headline-lg-mobile sm:text-[40px] font-black leading-tight uppercase text-white">
              HAVE AN IDEA? LET&apos;S BUILD IT.
            </h2>
            <p className="font-body text-body-lg text-white/85">
              Explore, experiment and turn your ideas into something meaningful.
            </p>
          </div>
          <button
            type="button"
            onClick={() => scrollTo('xcubator-projects')}
            className="group self-start md:self-auto inline-flex items-center gap-2 bg-white text-primary rounded-full pl-6 pr-2 py-2 font-label text-label-lg hover:bg-surface-variant transition-all duration-300 shrink-0 cursor-pointer"
          >
            <span>Explore Student Projects</span>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#1D4ED8] text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              <ArrowUpRight className="w-4 h-4" strokeWidth={2.2} />
            </span>
          </button>
        </div>
      </section>

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="xcub-proj-title"
          className="fixed inset-0 z-50 bg-primary/55 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedProject(null);
          }}
        >
          <div className="w-full max-w-xl bg-surface-container border border-outline rounded-[22px] shadow-[0_24px_60px_rgba(13,13,13,0.28)] overflow-hidden flex flex-col">
            <div className="h-52 w-full bg-surface-variant overflow-hidden">
              <ResilientImage
                src={selectedProject.img}
                alt={selectedProject.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-label text-[11px] uppercase tracking-widest text-[#1D4ED8] font-semibold">
                    {selectedProject.cat}
                  </span>
                  <h3
                    id="xcub-proj-title"
                    className="font-display text-[22px] font-extrabold uppercase text-on-surface mt-0.5"
                  >
                    {selectedProject.title}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Close project"
                  onClick={() => setSelectedProject(null)}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-outline bg-surface text-on-surface hover:bg-surface-variant cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
                {selectedProject.desc}
              </p>
              <p className="font-body text-[12px] text-on-surface-variant border-t border-outline pt-2">
                Status: Editable Xcubator showcase entry (published by PSM Administration).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Admin Project Manager Modal */}
      {adminOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="xcub-admin-title"
          className="fixed inset-0 z-50 bg-primary/55 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAdminOpen(false);
          }}
        >
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-surface-container border border-outline rounded-[22px] shadow-[0_24px_60px_rgba(13,13,13,0.28)] p-6 sm:p-8 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4 border-b border-outline pb-3">
              <div>
                <span className="font-label text-label-sm uppercase text-[#1D4ED8] font-semibold">
                  XCUBATOR ADMINISTRATION
                </span>
                <h3
                  id="xcub-admin-title"
                  className="font-display text-headline-lg-mobile uppercase text-on-surface mt-1"
                >
                  Manage Featured Projects
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close project manager"
                onClick={() => setAdminOpen(false)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-outline bg-surface text-on-surface hover:bg-surface-variant cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveProject}
              className="bg-surface border border-outline rounded-[16px] p-4 flex flex-col gap-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] uppercase text-on-surface-variant">
                    Project Title
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Smart Campus Energy Monitor"
                    value={titleInput}
                    onChange={(e) => setTitleInput(e.target.value)}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface-container text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] uppercase text-on-surface-variant">
                    Category
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Robotics & Engineering"
                    value={catInput}
                    onChange={(e) => setCatInput(e.target.value)}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface-container text-body-md"
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] uppercase text-on-surface-variant">
                    Short Description
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="Concise overview of project goals"
                    value={descInput}
                    onChange={(e) => setDescInput(e.target.value)}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface-container text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] uppercase text-on-surface-variant">
                    Image URL
                  </span>
                  <input
                    type="text"
                    required
                    value={imgInput}
                    onChange={(e) => setImgInput(e.target.value)}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface-container text-body-md"
                  />
                </label>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pubInput}
                    onChange={(e) => setPubInput(e.target.checked)}
                    className="w-4 h-4 accent-[#1D4ED8] rounded"
                  />
                  <span className="font-body text-body-md text-on-surface">
                    Published (visible on page)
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
                    Save Project
                  </button>
                </div>
              </div>
            </form>

            <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
              {projects.map((p, i) => (
                <div
                  key={`${p.title}-${i}`}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-[10px] border border-outline bg-surface"
                >
                  <div className="min-w-0">
                    <p className="font-display text-[13px] font-extrabold uppercase text-on-surface truncate">
                      {p.title}
                    </p>
                    <p className="font-body text-[11px] text-on-surface-variant truncate">
                      {p.cat} · {p.published !== false ? 'Published' : 'Archived'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditIdx(i);
                        setTitleInput(p.title);
                        setCatInput(p.cat);
                        setDescInput(p.desc);
                        setImgInput(p.img);
                        setPubInput(p.published !== false);
                      }}
                      className="px-2.5 py-1 rounded-full border border-outline bg-surface-container font-label text-[10px] uppercase cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePublish(i)}
                      className="px-2.5 py-1 rounded-full border border-outline bg-surface-container font-label text-[10px] uppercase cursor-pointer"
                    >
                      {p.published !== false ? 'Archive' : 'Publish'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-outline pt-3">
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-1.5 rounded-full border border-outline bg-surface font-label text-label-sm uppercase hover:bg-surface-variant cursor-pointer"
              >
                Reset Demo Projects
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
