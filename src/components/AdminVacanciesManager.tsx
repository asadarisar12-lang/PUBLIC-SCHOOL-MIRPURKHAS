import { FormEvent, useState } from 'react';
import { Briefcase, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { VacancyRecord } from '../utils/adminAuthHelpers';

interface AdminVacanciesManagerProps {
  vacancies: VacancyRecord[];
  onSaveVacancies: (next: VacancyRecord[]) => Promise<void>;
  onResetVacancies: () => Promise<void>;
}

export function AdminVacanciesManager({
  vacancies,
  onSaveVacancies,
  onResetVacancies,
}: AdminVacanciesManagerProps) {
  const [editIdx, setEditIdx] = useState(-1);
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('Physics');
  const [wing, setWing] = useState<VacancyRecord['wing']>('Senior');
  const [employmentType, setEmploymentType] = useState<VacancyRecord['employmentType']>('Full-Time');
  const [deadline, setDeadline] = useState('Open until filled');
  const [qualifications, setQualifications] = useState('MS / M.Sc in relevant discipline + B.Ed');
  const [description, setDescription] = useState('');
  const [active, setActive] = useState(true);

  const clearForm = () => {
    setEditIdx(-1);
    setTitle('');
    setDepartment('Physics');
    setWing('Senior');
    setEmploymentType('Full-Time');
    setDeadline('Open until filled');
    setQualifications('MS / M.Sc in relevant discipline + B.Ed');
    setDescription('');
    setActive(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    const item: VacancyRecord = {
      id:
        editIdx >= 0 && vacancies[editIdx]
          ? vacancies[editIdx].id
          : `vac-${Date.now()}`,
      title: title.trim(),
      department: department.trim() || 'Academics',
      wing,
      employmentType,
      deadline: deadline.trim() || 'Open until filled',
      qualifications: qualifications.trim() || 'Relevant degree & experience',
      description: description.trim(),
      active,
    };

    const next =
      editIdx >= 0
        ? vacancies.map((v, idx) => (idx === editIdx ? item : v))
        : [item, ...vacancies];
    await onSaveVacancies(next);
    clearForm();
  };

  const handleToggleActive = async (idx: number) => {
    const next = vacancies.map((v, i) => (i === idx ? { ...v, active: !v.active } : v));
    await onSaveVacancies(next);
  };

  const handleDelete = async (idx: number) => {
    const next = vacancies.filter((_, i) => i !== idx);
    await onSaveVacancies(next);
    if (editIdx === idx) clearForm();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-surface-container border border-outline rounded-[24px] p-6 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between border-b border-outline pb-3">
          <h2 className="font-display text-xl font-black uppercase text-on-surface flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-accent" />
            <span>{editIdx >= 0 ? 'Edit Job Opening' : 'Post Career Vacancy'}</span>
          </h2>
          {editIdx >= 0 && (
            <button
              type="button"
              onClick={clearForm}
              className="font-label text-xs text-primary font-semibold cursor-pointer"
            >
              + New Job
            </button>
          )}
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
            Position Title *
          </span>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Subject Specialist – Computer Science"
            className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
              Department
            </span>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="e.g., Science / IT"
              className="px-3 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
              Wing
            </span>
            <select
              value={wing}
              onChange={(e) => setWing(e.target.value as VacancyRecord['wing'])}
              className="px-3 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="Senior">Senior Wing</option>
              <option value="Junior">Junior Wing</option>
              <option value="Both">Both Campuses</option>
              <option value="Administration">Administration / Hostel</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
              Employment Type
            </span>
            <select
              value={employmentType}
              onChange={(e) => setEmploymentType(e.target.value as VacancyRecord['employmentType'])}
              className="px-3 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="Full-Time">Full-Time</option>
              <option value="Contract">Contract</option>
              <option value="Visiting">Visiting</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
              Application Deadline
            </span>
            <input
              type="text"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              placeholder="e.g., 30 May 2026"
              className="px-3 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
            Required Qualifications
          </span>
          <input
            type="text"
            value={qualifications}
            onChange={(e) => setQualifications(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
            Job Responsibilities *
          </span>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Teaching responsibilities, lab coordination, or hostel duties..."
            className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </label>

        <label className="inline-flex items-center gap-2 font-body text-sm text-on-surface cursor-pointer">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
          />
          <span>Publish active opening on Careers page</span>
        </label>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-white py-2.5 px-5 font-label text-xs uppercase tracking-wider font-bold hover:bg-[#163B6B] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{editIdx >= 0 ? 'Update Opening' : 'Publish Vacancy'}</span>
        </button>
      </form>

      <div className="lg:col-span-7 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-extrabold uppercase text-on-surface">
            Career Vacancies ({vacancies.length})
          </h3>
          {vacancies.length > 0 && (
            <button
              type="button"
              onClick={onResetVacancies}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-outline bg-surface-container text-xs font-label font-semibold text-on-surface-variant hover:text-primary cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Openings</span>
            </button>
          )}
        </div>

        {vacancies.length === 0 ? (
          <div className="bg-surface-container border border-outline rounded-[20px] p-8 text-center font-body text-sm text-on-surface-variant">
            No custom vacancies posted yet. Use the form on the left to publish active school jobs
            directly to the Careers &amp; Vacancies portal.
          </div>
        ) : (
          vacancies.map((vac, idx) => (
            <div
              key={vac.id}
              className="bg-surface-container border border-outline rounded-[18px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0 flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-label font-bold uppercase">
                  <span className={vac.active ? 'text-accent' : 'text-on-surface-variant'}>
                    {vac.active ? 'Open Position' : 'Paused'}
                  </span>
                  <span className="text-primary">· {vac.department}</span>
                  <span className="text-on-surface-variant">
                    · {vac.wing} · {vac.deadline}
                  </span>
                </div>
                <h4 className="font-display text-base font-extrabold text-on-surface">
                  {vac.title}
                </h4>
                <p className="font-body text-xs text-on-surface-variant line-clamp-2">
                  {vac.description}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleActive(idx)}
                  className="px-3 py-1.5 rounded-full border border-outline bg-surface text-xs font-label font-semibold cursor-pointer"
                >
                  {vac.active ? 'Pause' : 'Activate'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditIdx(idx);
                    setTitle(vac.title);
                    setDepartment(vac.department);
                    setWing(vac.wing);
                    setEmploymentType(vac.employmentType);
                    setDeadline(vac.deadline);
                    setQualifications(vac.qualifications);
                    setDescription(vac.description);
                    setActive(vac.active);
                  }}
                  className="px-3 py-1.5 rounded-full border border-outline bg-surface text-xs font-label font-semibold cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(idx)}
                  aria-label={`Delete ${vac.title}`}
                  className="p-2 rounded-full border border-outline bg-surface text-[#B3261E] hover:bg-[#B3261E]/10 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
