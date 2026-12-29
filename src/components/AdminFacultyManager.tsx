import { FormEvent, useMemo, useState } from 'react';
import { Download, GraduationCap, Plus, RotateCcw, Search, Users } from 'lucide-react';
import {
  Department,
  FacultyCampus,
  FacultyCategory,
  FacultyMember,
} from '../data/psmData';
import { buildFacultyCsv, filterFacultyMembers } from '../utils/adminListHelpers';
import { AdminConfirmDelete } from './AdminConfirmButton';

interface AdminFacultyManagerProps {
  faculty: FacultyMember[];
  departments: Department[];
  onSaveFaculty: (next: FacultyMember[]) => Promise<void>;
  onResetFaculty: () => Promise<void>;
}

export function AdminFacultyManager({
  faculty,
  departments,
  onSaveFaculty,
  onResetFaculty,
}: AdminFacultyManagerProps) {
  const [editIdx, setEditIdx] = useState(-1);
  const [name, setName] = useState('');
  const [designation, setDesignation] = useState('');
  const [deptSlug, setDeptSlug] = useState('computer-science-it');
  const [campus, setCampus] = useState<FacultyCampus>('Senior');
  const [category, setCategory] = useState<FacultyCategory>('specialist');
  const [qualifications, setQualifications] = useState('');
  const [extraRole, setExtraRole] = useState('');
  const [isHod, setIsHod] = useState(false);

  // Filters
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('all');
  const [filterCampus, setFilterCampus] = useState<'All' | 'Senior' | 'Junior' | 'Both'>('All');
  const [hodOnly, setHodOnly] = useState(false);

  const deptChoices = useMemo(() => {
    const base = departments.map((d) => ({ slug: d.slug, name: d.name }));
    const extras = [
      { slug: 'administration', name: 'Administration' },
      { slug: 'library', name: 'Central Library' },
      { slug: 'social-studies', name: 'Social Studies' },
    ];
    const map = new Map<string, string>();
    [...base, ...extras].forEach((d) => map.set(d.slug, d.name));
    return Array.from(map.entries()).map(([slug, deptName]) => ({ slug, name: deptName }));
  }, [departments]);

  const filtered = useMemo(
    () =>
      filterFacultyMembers(faculty, {
        query: search,
        departmentSlug: filterDept,
        campus: filterCampus,
        hodOnly,
      }),
    [faculty, search, filterDept, filterCampus, hodOnly]
  );

  const hasActiveFilters = Boolean(
    search.trim() || filterDept !== 'all' || filterCampus !== 'All' || hodOnly
  );

  const clearForm = () => {
    setEditIdx(-1);
    setName('');
    setDesignation('');
    setDeptSlug('computer-science-it');
    setCampus('Senior');
    setCategory('specialist');
    setQualifications('');
    setExtraRole('');
    setIsHod(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !designation.trim()) return;
    const deptName =
      deptChoices.find((d) => d.slug === deptSlug)?.name ?? 'Academics';

    const record: FacultyMember = {
      name: name.trim(),
      designation: designation.trim(),
      department: deptName,
      departmentSlug: deptSlug,
      category,
      campus,
      ...(qualifications.trim() ? { qualifications: qualifications.trim() } : {}),
      ...(isHod ? { isHod: true } : {}),
      ...(extraRole.trim() ? { extraRole: extraRole.trim() } : {}),
    };

    const nextList =
      editIdx >= 0
        ? faculty.map((m, idx) => (idx === editIdx ? record : m))
        : [record, ...faculty];

    await onSaveFaculty(nextList);
    clearForm();
  };

  const handleDelete = async (targetIdx: number) => {
    const nextList = faculty.filter((_, i) => i !== targetIdx);
    await onSaveFaculty(nextList);
    if (editIdx === targetIdx) clearForm();
  };

  const handleExportCsv = () => {
    const rows = filtered.map((f) => f.member);
    const csv = buildFacultyCsv(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `psm-faculty-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 lg:sticky lg:top-20 bg-surface-container border border-outline rounded-2xl p-6 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between border-b border-outline pb-3">
          <h2 className="font-display text-lg font-extrabold text-on-surface flex items-center gap-2">
            <Users className="w-4 h-4 text-accent shrink-0" />
            <span>{editIdx >= 0 ? 'Edit Faculty Member' : 'Add Faculty Member'}</span>
          </h2>
          {editIdx >= 0 && (
            <button
              type="button"
              onClick={clearForm}
              className="font-label text-xs text-primary font-semibold hover:underline cursor-pointer whitespace-nowrap"
            >
              + Add New
            </button>
          )}
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label text-xs text-on-surface-variant font-medium">
            Full Name *
          </span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Mr. Salman Ahmed"
            className="px-3 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label text-xs text-on-surface-variant font-medium">
            Designation *
          </span>
          <input
            type="text"
            required
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
            placeholder="e.g., Subject Specialist (Computer Science)"
            className="px-3 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label text-xs text-on-surface-variant font-medium">
            Department *
          </span>
          <select
            value={deptSlug}
            onChange={(e) => setDeptSlug(e.target.value)}
            className="px-3 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
          >
            {deptChoices.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 min-w-0">
            <span className="font-label text-xs text-on-surface-variant font-medium">
              Campus Wing
            </span>
            <select
              value={campus}
              onChange={(e) => setCampus(e.target.value as FacultyCampus)}
              className="w-full px-2.5 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="Senior">Senior (VIII–XII)</option>
              <option value="Junior">Junior (Prep–VII)</option>
              <option value="Both">Both Wings</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 min-w-0">
            <span className="font-label text-xs text-on-surface-variant font-medium">
              Role Group
            </span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as FacultyCategory)}
              className="w-full px-2.5 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="specialist">Specialist / Lecturer</option>
              <option value="leadership">Leadership / HOD</option>
              <option value="primary">Primary / Elementary</option>
            </select>
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label text-xs text-on-surface-variant font-medium">
            Qualifications (optional)
          </span>
          <input
            type="text"
            value={qualifications}
            onChange={(e) => setQualifications(e.target.value)}
            placeholder="e.g., MS Computer Science, B.Ed"
            className="px-3 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label text-xs text-on-surface-variant font-medium">
            Additional Role / Contact (optional)
          </span>
          <input
            type="text"
            value={extraRole}
            onChange={(e) => setExtraRole(e.target.value)}
            placeholder="e.g., Hostel Warden / +92 3XX XXXXXXX"
            className="px-3 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </label>

        <label className="inline-flex items-center gap-2 font-body text-sm text-on-surface cursor-pointer">
          <input
            type="checkbox"
            checked={isHod}
            onChange={(e) => setIsHod(e.target.checked)}
            className="rounded border-outline text-primary"
          />
          <span>Head of Department (HOD)</span>
        </label>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-white py-2.5 px-4 font-label text-xs font-semibold hover:bg-[#163B6B] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>{editIdx >= 0 ? 'Update Faculty Member' : 'Add to Live Directory'}</span>
        </button>
      </form>

      <div className="lg:col-span-7 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-extrabold text-on-surface tabular-nums">
            Faculty Directory ({filtered.length}/{faculty.length})
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline bg-surface-container text-xs font-label font-semibold text-primary hover:border-primary cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={onResetFaculty}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline bg-surface-container text-xs font-label font-semibold text-on-surface-variant hover:text-primary cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore Staff</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="flex flex-col gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, department, designation, or qualification…"
              aria-label="Search faculty directory"
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-outline bg-surface-container font-body text-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
              aria-label="Filter faculty by department"
              className="px-2.5 py-1.5 rounded-lg border border-outline bg-surface-container font-label text-xs font-medium text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="all">All Departments</option>
              {deptChoices.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </select>

            <select
              value={filterCampus}
              onChange={(e) =>
                setFilterCampus(e.target.value as 'All' | 'Senior' | 'Junior' | 'Both')
              }
              aria-label="Filter faculty by campus wing"
              className="px-2.5 py-1.5 rounded-lg border border-outline bg-surface-container font-label text-xs font-medium text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="All">All Campuses</option>
              <option value="Senior">Senior Wing</option>
              <option value="Junior">Junior Wing</option>
              <option value="Both">Both Wings</option>
            </select>

            <button
              type="button"
              onClick={() => setHodOnly((prev) => !prev)}
              aria-pressed={hodOnly}
              className={`px-3 py-1.5 rounded-lg border font-label text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                hodOnly
                  ? 'bg-primary text-white border-primary'
                  : 'bg-surface-container text-on-surface-variant border-outline hover:border-primary'
              }`}
            >
              HODs only
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setFilterDept('all');
                  setFilterCampus('All');
                  setHodOnly(false);
                }}
                className="font-label text-xs font-semibold text-primary hover:underline cursor-pointer ml-auto"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        <div className="bg-surface-container border border-outline rounded-2xl divide-y divide-outline/70 max-h-[620px] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="p-8 text-center flex flex-col items-center gap-2">
              <Users className="w-6 h-6 text-on-surface-variant/60" />
              <p className="font-label text-sm font-semibold text-on-surface">
                No faculty match your filters
              </p>
              <p className="font-body text-xs text-on-surface-variant">
                Adjust the search text, department, or campus wing filter.
              </p>
            </div>
          ) : (
            filtered.map(({ member, index }) => (
              <div
                key={`${member.name}-${member.departmentSlug}-${index}`}
                className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-surface/60 transition-colors"
              >
                <div className="min-w-0 flex flex-col gap-0.5">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-label font-medium">
                    <span className="text-accent font-semibold">{member.department}</span>
                    <span className="text-on-surface-variant" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-on-surface-variant">
                      {member.campus || 'Both'} Wing
                    </span>
                    {member.isHod && (
                      <>
                        <span className="text-on-surface-variant" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-primary font-semibold">HOD</span>
                      </>
                    )}
                  </div>
                  <h4 className="font-display text-sm font-bold text-on-surface">
                    {member.name}
                  </h4>
                  <p className="font-body text-xs text-on-surface-variant truncate">
                    {member.designation}
                  </p>
                  {member.qualifications && (
                    <p className="font-body text-[11px] text-primary/80 inline-flex items-center gap-1 mt-0.5">
                      <GraduationCap className="w-3 h-3 shrink-0" />
                      <span className="truncate">{member.qualifications}</span>
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditIdx(index);
                      setName(member.name);
                      setDesignation(member.designation);
                      setDeptSlug(member.departmentSlug);
                      setCampus(member.campus ?? 'Both');
                      setCategory(member.category);
                      setQualifications(member.qualifications ?? '');
                      setExtraRole(member.extraRole ?? '');
                      setIsHod(Boolean(member.isHod));
                    }}
                    className="px-3 py-1.5 rounded-lg border border-outline bg-surface text-xs font-label font-semibold text-on-surface hover:border-primary cursor-pointer"
                  >
                    Edit
                  </button>
                  <AdminConfirmDelete
                    ariaLabel={`Remove ${member.name}`}
                    onConfirm={() => handleDelete(index)}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
