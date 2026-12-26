import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  Building2,
  Compass,
  FileText,
  Search,
  Users,
  X,
} from 'lucide-react';
import {
  Department,
  FacultyMember,
  PSM_FACILITIES,
  PSM_FACULTY_DIRECTORY,
  PSM_HOSTELS,
  PSM_LAB_DIRECTORY,
  PSM_NOTICES,
  SL_CATEGORIES,
  SchoolNotice,
} from '../data/psmData';
import {
  SEARCH_CATEGORY_LABELS,
  SEARCH_FILTER_TABS,
  SearchFilterTab,
  SearchItemCategory,
  SearchTarget,
  buildSearchIndex,
  searchSiteIndex,
} from '../utils/siteSearch';

interface SearchModalProps {
  open: boolean;
  departments: Department[];
  faculty?: FacultyMember[] | null;
  notices?: SchoolNotice[] | null;
  onClose: () => void;
  onSelectTarget: (target: SearchTarget) => void;
}

const CATEGORY_ICON: Record<SearchItemCategory, typeof Search> = {
  page: Compass,
  department: BookOpen,
  faculty: Users,
  facility: Building2,
  'student-life': FileText,
  notice: Bell,
};

export function SearchModal({
  open,
  departments,
  faculty,
  notices,
  onClose,
  onSelectTarget,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<SearchFilterTab>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const index = useMemo(
    () =>
      buildSearchIndex({
        departments,
        faculty: faculty && faculty.length > 0 ? faculty : PSM_FACULTY_DIRECTORY,
        facilities: PSM_FACILITIES,
        labs: PSM_LAB_DIRECTORY,
        hostels: PSM_HOSTELS,
        studentLife: SL_CATEGORIES,
        notices: notices && notices.length > 0 ? notices : PSM_NOTICES,
      }),
    [departments, faculty, notices]
  );

  const results = useMemo(
    () => searchSiteIndex(index, query, activeTab, 30),
    [index, query, activeTab]
  );

  useEffect(() => {
    if (!open) return;
    setActiveIndex(0);
    const id = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);
    return () => window.clearTimeout(id);
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, activeTab]);

  useEffect(() => {
    if (!open) return;
    const activeEl = listRef.current?.querySelector<HTMLButtonElement>(
      `[data-search-idx="${activeIndex}"]`
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  if (!open) return null;

  const handleSelect = (target: SearchTarget) => {
    onClose();
    setQuery('');
    setActiveTab('all');
    onSelectTarget(target);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0
      );
      return;
    }
    if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      handleSelect(results[activeIndex].target);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search PSM Website"
      onKeyDown={handleKeyDown}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="adm-overlay-open fixed inset-0 z-50 bg-primary/55 flex items-start justify-center px-3 pt-16 sm:pt-24 pb-6"
    >
      <div className="adm-card-open w-full max-w-2xl max-h-[82vh] bg-white rounded-[24px] border border-outline shadow-[0_28px_72px_-16px_rgba(9,26,50,0.42)] flex flex-col overflow-hidden">
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-outline">
          <Search className="w-4.5 h-4.5 text-primary shrink-0" strokeWidth={2.2} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search faculty, departments, labs, hostels, notices..."
            aria-label="Search PSM directory"
            className="flex-1 min-w-0 bg-transparent text-[15px] font-body text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-surface text-on-surface-variant hover:text-primary hover:bg-surface-variant cursor-pointer transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex items-center justify-center px-2.5 h-7 rounded-lg border border-outline bg-surface font-label text-[11px] font-semibold text-on-surface-variant hover:text-primary hover:border-primary/40 cursor-pointer transition-colors"
          >
            Esc
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter search results"
          className="flex items-center gap-1 px-4 sm:px-5 py-2.5 border-b border-outline/80 bg-surface-container/60 overflow-x-auto"
        >
          {SEARCH_FILTER_TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={`px-3 py-1.5 rounded-lg font-label text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-on-surface-variant hover:text-primary hover:bg-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Results List */}
        <div
          ref={listRef}
          className="flex-1 overflow-y-auto px-2 sm:px-3 py-2.5 flex flex-col gap-1"
        >
          <div className="px-2.5 pb-1 flex items-center justify-between text-[11px] font-label uppercase tracking-wider text-on-surface-variant/80">
            <span>
              {query.trim()
                ? `${results.length} ${results.length === 1 ? 'result' : 'results'}`
                : activeTab === 'all'
                  ? 'Quick Access'
                  : SEARCH_FILTER_TABS.find((t) => t.key === activeTab)?.label}
            </span>
            <span className="hidden sm:inline normal-case tracking-normal text-on-surface-variant/70">
              Use ↑ ↓ and Enter
            </span>
          </div>

          {results.length === 0 ? (
            <div className="py-12 px-4 text-center flex flex-col items-center gap-2">
              <Search className="w-6 h-6 text-on-surface-variant/45" />
              <p className="font-display text-sm font-bold uppercase text-on-surface">
                No matching results
              </p>
              <p className="font-body text-xs text-on-surface-variant max-w-xs">
                Try another keyword such as &ldquo;Physics&rdquo;, &ldquo;Hostel&rdquo;,
                &ldquo;Admissions&rdquo;, or a teacher&apos;s name.
              </p>
            </div>
          ) : (
            results.map((item, idx) => {
              const Icon = CATEGORY_ICON[item.category];
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-search-idx={idx}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => handleSelect(item.target)}
                  className={`group w-full flex items-center gap-3 px-3 py-2.5 rounded-[14px] text-left cursor-pointer transition-colors ${
                    isSelected ? 'bg-primary/[0.065]' : 'hover:bg-primary/[0.045]'
                  }`}
                >
                  <span
                    className={`inline-flex items-center justify-center w-9 h-9 rounded-[11px] shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-primary text-white'
                        : 'bg-primary/[0.06] text-primary'
                    }`}
                  >
                    <Icon className="w-4 h-4" strokeWidth={2} />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center gap-2">
                      <span className="font-display text-[13.5px] font-bold text-on-surface truncate">
                        {item.title}
                      </span>
                      <span className="font-label text-[10px] uppercase tracking-wide text-[#0E7C47] font-semibold shrink-0">
                        {SEARCH_CATEGORY_LABELS[item.category]}
                      </span>
                    </span>
                    <span className="block font-body text-xs text-on-surface-variant truncate mt-0.5">
                      {item.subtitle}
                    </span>
                  </span>
                  <ArrowUpRight
                    className={`w-4 h-4 shrink-0 transition-all ${
                      isSelected
                        ? 'text-[#0E7C47] translate-x-0.5 -translate-y-0.5'
                        : 'text-on-surface-variant/45'
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
