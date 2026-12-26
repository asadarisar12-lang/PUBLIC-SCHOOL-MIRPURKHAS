import { FormEvent, useMemo, useState } from 'react';
import { GraduationCap, Plus, RotateCcw, Search, Trash2, Users } from 'lucide-react';
import {
  Department,
  FacultyCampus,
  FacultyCategory,
  FacultyMember,
} from '../data/psmData';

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
  const [search, setSearch] = useState('');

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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faculty
      .map((member, index) => ({ member, index }))
      .filter(({ member }) => {
        if (!q) return true;
        return (
          member.name.toLowerCase().includes(q) ||
          member.department.toLowerCase().includes(q) ||
          member.designation.toLowerCase().includes(q)
        );
      });
  }, [faculty, search]);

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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-surface-container border border-outline rounded-[24px] p-6 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between border-b border-outline pb-3">
          <h2 className="font-display text-xl font-black uppercase text-on-surface flex items-center gap-2">
            <Users className="w-5 h-5 text-accent" />
            <span>{editIdx >= 0 ? 'Edit Faculty Member' : 'Add Faculty Member'}</span>
          </h2>
          {editIdx >= 0 && (
            <button
              type="button"
              onClick={clearForm}
              className="font-label text-xs text-primary font-semibold cursor-pointer"
            >
              + Add New
            </button>
          )}
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
            Full Name *
          </span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Mr. Salman Ahmed"
            className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
            Designation *
          </span>
          <input
            type="text"
            required
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
            placeholder="e.g., Subject Specialist (Computer Science)"
            className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
            Department *
          </span>
          <select
            value={deptSlug}
            onChange={(e) => setDeptSlug(e.target.value)}
            className="px-3 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
          >
            {deptChoices.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
              Campus Wing
            </span>
            <select
              value={campus}
              onChange={(e) => setCampus(e.target.value as FacultyCampus)}
              className="px-3 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="Senior">Senior (VIII–XII)</option>
              <option value="Junior">Junior (Prep–VII)</option>
              <option value="Both">Both Wings</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
              Role Group
            </span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as FacultyCategory)}
              className="px-3 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="specialist">Subject Specialist / Lecturer</option>
              <option value="leadership">Leadership / HOD</option>
              <option value="primary">Primary / Elementary</option>
            </select>
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
            Qualifications (optional)
          </span>
          <input
            type="text"
            value={qualifications}
            onChange={(e) => setQualifications(e.target.value)}
            placeholder="e.g., MS Computer Science, B.Ed"
            className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
            Additional Role / Contact (optional)
          </span>
          <input
            type="text"
            value={extraRole}
            onChange={(e) => setExtraRole(e.target.value)}
            placeholder="e.g., Hostel Warden / +92 3XX XXXXXXX"
            className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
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
          className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-white py-2.5 px-5 font-label text-xs uppercase tracking-wider font-bold hover:bg-[#163B6B] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{editIdx >= 0 ? 'Update Faculty Member' : 'Add to Live Directory'}</span>
        </button>
      </form>

      <div className="lg:col-span-7 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-extrabold uppercase text-on-surface">
            Faculty Directory ({faculty.length})
          </h3>
          <button
            type="button"
            onClick={onResetFaculty}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-outline bg-surface-container text-xs font-label font-semibold text-on-surface-variant hover:text-primary cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restore Official Staff</span>
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search faculty by name, department, or role..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-outline bg-surface-container font-body text-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </div>

        <div className="flex flex-col gap-2.5 max-h-[620px] overflow-y-auto pr-1">
          {filtered.map(({ member, index }) => (
            <div
              key={`${member.name}-${member.departmentSlug}-${index}`}
              className="bg-surface-container border border-outline rounded-[18px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0 flex flex-col gap-0.5">
                <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-label font-bold uppercase">
                  <span className="text-accent">{member.department}</span>
                  <span className="text-on-surface-variant">
                    · {member.campus || 'Both'} Campus
                  </span>
                  {member.isHod && <span className="text-primary">· HOD</span>}
                </div>
                <h4 className="font-display text-base font-extrabold text-on-surface">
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
                  className="px-3 py-1.5 rounded-full border border-outline bg-surface text-xs font-label font-semibold text-on-surface hover:border-primary cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(index)}
                  aria-label={`Remove ${member.name}`}
                  className="p-2 rounded-full border border-outline bg-surface text-[#B3261E] hover:bg-[#B3261E]/10 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
