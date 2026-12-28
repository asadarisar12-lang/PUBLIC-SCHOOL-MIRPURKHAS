import { FormEvent, useState } from 'react';
import { ShieldCheck, Trash2, UserCheck, UserPlus, UserX } from 'lucide-react';
import {
  ADMIN_ROLE_PRESETS,
  AdminPermission,
  AdminRole,
} from '../utils/adminAuthHelpers';
import type { AdminManagedUser } from '../utils/adminApi';

interface AdminAccessManagerProps {
  primaryEmail: string;
  users: AdminManagedUser[];
  onCreateUser: (payload: {
    name: string;
    email: string;
    password: string;
    role: AdminRole;
    permissions: AdminPermission[];
    active: boolean;
  }) => Promise<void>;
  onUpdateUser: (
    id: string,
    payload: {
      name?: string;
      role?: AdminRole;
      permissions?: AdminPermission[];
      active?: boolean;
      newPassword?: string;
    }
  ) => Promise<void>;
  onDeleteUser: (id: string) => Promise<void>;
}

const PERMISSION_LABELS: { key: Exclude<AdminPermission, 'access'>; label: string }[] = [
  { key: 'sections', label: 'Sections & Media' },
  { key: 'resources', label: 'Downloads & Subscribers' },
  { key: 'notices', label: 'Notices' },
  { key: 'admissions', label: 'Admissions' },
  { key: 'events', label: 'Events' },
  { key: 'departments', label: 'Departments' },
  { key: 'faculty', label: 'Faculty' },
  { key: 'vacancies', label: 'Vacancies' },
  { key: 'inquiries', label: 'Inquiries Inbox' },
  { key: 'settings', label: 'Site Controls' },
];

export function AdminAccessManager({
  primaryEmail,
  users,
  onCreateUser,
  onUpdateUser,
  onDeleteUser,
}: AdminAccessManagerProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<AdminRole>('academic_editor');
  const [permissions, setPermissions] = useState<AdminPermission[]>(
    ADMIN_ROLE_PRESETS.academic_editor.permissions
  );
  const [editingUser, setEditingUser] = useState<AdminManagedUser | null>(null);
  const [resetPw, setResetPw] = useState('');

  const handleRoleChange = (nextRole: AdminRole) => {
    setRole(nextRole);
    setPermissions([...ADMIN_ROLE_PRESETS[nextRole].permissions]);
  };

  const togglePerm = (perm: Exclude<AdminPermission, 'access'>) => {
    setPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password) return;
    await onCreateUser({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role,
      permissions,
      active: true,
    });
    setName('');
    setEmail('');
    setPassword('');
    handleRoleChange('academic_editor');
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    await onUpdateUser(editingUser.id, {
      name: editingUser.name,
      role: editingUser.role,
      permissions: editingUser.permissions,
      active: editingUser.active,
      ...(resetPw ? { newPassword: resetPw } : {}),
    });
    setEditingUser(null);
    setResetPw('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Grant Admin Panel Access Form */}
      <form
        onSubmit={editingUser ? handleSaveEdit : handleCreate}
        className="lg:col-span-5 bg-surface-container border border-outline rounded-[24px] p-6 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between border-b border-outline pb-3">
          <h2 className="font-display text-xl font-black uppercase text-on-surface flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-accent" />
            <span>{editingUser ? 'Edit Staff Access' : 'Grant Admin Access'}</span>
          </h2>
          {editingUser && (
            <button
              type="button"
              onClick={() => {
                setEditingUser(null);
                setResetPw('');
              }}
              className="font-label text-xs text-primary font-semibold cursor-pointer"
            >
              + Add User
            </button>
          )}
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
            Staff Full Name *
          </span>
          <input
            type="text"
            required
            value={editingUser ? editingUser.name : name}
            onChange={(e) =>
              editingUser
                ? setEditingUser({ ...editingUser, name: e.target.value })
                : setName(e.target.value)
            }
            placeholder="e.g., Prof. Muhammad Nawaz"
            className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </label>

        {!editingUser ? (
          <label className="flex flex-col gap-1">
            <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
              Authorized Gmail Address *
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="colleague@gmail.com"
              className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </label>
        ) : (
          <div className="rounded-xl bg-surface border border-outline px-3.5 py-2 text-xs font-body text-on-surface-variant">
            Account Gmail: <strong className="text-primary">{editingUser.email}</strong>
          </div>
        )}

        <label className="flex flex-col gap-1">
          <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
            {editingUser ? 'Set New Password (optional)' : 'Initial Login Password *'}
          </span>
          <input
            type="password"
            required={!editingUser}
            minLength={6}
            value={editingUser ? resetPw : password}
            onChange={(e) =>
              editingUser ? setResetPw(e.target.value) : setPassword(e.target.value)
            }
            placeholder={editingUser ? 'Leave blank to keep existing password' : 'Minimum 6 characters'}
            className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
            Access Role Preset
          </span>
          <select
            value={editingUser ? editingUser.role : role}
            onChange={(e) => {
              const nextRole = e.target.value as AdminRole;
              if (editingUser) {
                setEditingUser({
                  ...editingUser,
                  role: nextRole,
                  permissions: [...ADMIN_ROLE_PRESETS[nextRole].permissions],
                });
              } else {
                handleRoleChange(nextRole);
              }
            }}
            className="px-3 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
          >
            <option value="principal">Principal / Executive (All Content &amp; Media Modules)</option>
            <option value="academic_editor">Academic Coordinator (Sections, Notices, Events, Depts, Faculty)</option>
            <option value="admissions_officer">Admissions Desk (Notices, Admissions, Downloads, Inquiries)</option>
            <option value="staff_editor">Staff &amp; HR Desk (Notices, Faculty, Vacancies, Inquiries)</option>
          </select>
        </label>

        <div className="flex flex-col gap-2">
          <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
            Allowed Admin Sections
          </span>
          <div className="grid grid-cols-2 gap-2">
            {PERMISSION_LABELS.map((item) => {
              const activeList = editingUser ? editingUser.permissions : permissions;
              const checked = activeList.includes(item.key);
              return (
                <label
                  key={item.key}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-body cursor-pointer transition-colors ${
                    checked
                      ? 'bg-primary/[0.06] border-primary/40 text-primary font-semibold'
                      : 'bg-surface border-outline text-on-surface-variant'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      if (editingUser) {
                        const nextPerms = checked
                          ? editingUser.permissions.filter((p) => p !== item.key)
                          : [...editingUser.permissions, item.key];
                        setEditingUser({ ...editingUser, permissions: nextPerms });
                      } else {
                        togglePerm(item.key);
                      }
                    }}
                  />
                  <span>{item.label}</span>
                </label>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-white py-2.5 px-5 font-label text-xs uppercase tracking-wider font-bold hover:bg-[#163B6B] cursor-pointer"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{editingUser ? 'Save Access Rules' : 'Grant Login Access'}</span>
        </button>
      </form>

      {/* Right: Authorized Admin Users Directory */}
      <div className="lg:col-span-7 flex flex-col gap-3">
        <div className="rounded-[20px] bg-primary text-white p-5 flex items-center justify-between gap-3">
          <div>
            <span className="font-label text-[10px] uppercase tracking-widest text-emerald-300 font-bold">
              Primary Super Admin
            </span>
            <h3 className="font-display text-lg font-black mt-0.5">{primaryEmail}</h3>
            <p className="font-body text-xs text-white/80 mt-0.5">
              Permanent root administrator with full access to every section and user permissions.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-white/15 border border-white/20 font-label text-[10.5px] uppercase font-bold whitespace-nowrap">
            Full Access
          </span>
        </div>

        <h3 className="font-display text-lg font-extrabold uppercase text-on-surface mt-2">
          Delegated Staff Accounts ({users.length})
        </h3>

        {users.length === 0 ? (
          <div className="bg-surface-container border border-outline rounded-[20px] p-8 text-center font-body text-sm text-on-surface-variant">
            Only the Primary Super Admin currently has access. Add trusted coordinators, admissions
            officers, or faculty leads using the form on the left—they can log in with their Gmail
            and assigned password from the top bar.
          </div>
        ) : (
          users.map((u) => (
            <div
              key={u.id}
              className="bg-surface-container border border-outline rounded-[20px] p-4 sm:p-5 flex flex-col gap-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-label font-bold uppercase">
                    <span className={u.active ? 'text-accent' : 'text-[#B3261E]'}>
                      {u.active ? 'Active Access' : 'Suspended'}
                    </span>
                    <span className="text-primary">· {ADMIN_ROLE_PRESETS[u.role].label}</span>
                  </div>
                  <h4 className="font-display text-base font-extrabold text-on-surface mt-0.5">
                    {u.name}
                  </h4>
                  <p className="font-body text-xs text-on-surface-variant">{u.email}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onUpdateUser(u.id, { active: !u.active })}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full border text-xs font-label font-semibold cursor-pointer ${
                      u.active
                        ? 'bg-surface border-outline text-on-surface hover:border-[#B3261E] hover:text-[#B3261E]'
                        : 'bg-accent/10 border-accent/30 text-accent'
                    }`}
                  >
                    {u.active ? (
                      <>
                        <UserX className="w-3.5 h-3.5" />
                        <span>Suspend</span>
                      </>
                    ) : (
                      <>
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Activate</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingUser(u);
                      setResetPw('');
                    }}
                    className="px-3 py-1.5 rounded-full border border-outline bg-surface text-xs font-label font-semibold text-on-surface hover:border-primary cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteUser(u.id)}
                    aria-label={`Revoke access for ${u.email}`}
                    className="p-2 rounded-full border border-outline bg-surface text-[#B3261E] hover:bg-[#B3261E]/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-outline/70">
                {u.permissions.map((perm) => (
                  <span
                    key={perm}
                    className="px-2.5 py-0.5 rounded-full bg-surface border border-outline font-label text-[10.5px] font-semibold text-primary capitalize"
                  >
                    {perm}
                  </span>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
