import { FormEvent, useState } from 'react';
import { ShieldCheck, UserCheck, UserPlus, UserX } from 'lucide-react';
import {
  ADMIN_ROLE_PRESETS,
  AdminPermission,
  AdminRole,
} from '../utils/adminAuthHelpers';
import type { AdminManagedUser } from '../utils/adminApi';
import { AdminConfirmDelete } from './AdminConfirmButton';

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
  { key: 'sections', label: 'Sections & Heritage' },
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
        className="lg:col-span-5 bg-surface-container border border-outline rounded-2xl p-6 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between border-b border-outline pb-3">
          <h2 className="font-display text-lg font-extrabold text-on-surface flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-accent shrink-0" />
            <span>{editingUser ? 'Edit Staff Access' : 'Grant Admin Access'}</span>
          </h2>
          {editingUser && (
            <button
              type="button"
              onClick={() => {
                setEditingUser(null);
                setResetPw('');
              }}
              className="font-label text-xs text-primary font-semibold hover:underline cursor-pointer whitespace-nowrap"
            >
              + Add User
            </button>
          )}
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label text-xs text-on-surface-variant font-medium">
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
            className="px-3 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </label>

        {!editingUser ? (
          <label className="flex flex-col gap-1">
            <span className="font-label text-xs text-on-surface-variant font-medium">
              Authorized Gmail Address *
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="colleague@gmail.com"
              className="px-3 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </label>
        ) : (
          <div className="rounded-lg bg-surface border border-outline px-3 py-2 text-xs font-body text-on-surface-variant">
            Account Gmail: <strong className="text-primary">{editingUser.email}</strong>
          </div>
        )}

        <label className="flex flex-col gap-1">
          <span className="font-label text-xs text-on-surface-variant font-medium">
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
            className="px-3 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label text-xs text-on-surface-variant font-medium">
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
            className="w-full px-3 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
          >
            <option value="principal">Principal / Executive</option>
            <option value="academic_editor">Academic Coordinator</option>
            <option value="admissions_officer">Admissions Desk</option>
            <option value="staff_editor">Staff &amp; HR Desk</option>
          </select>
        </label>

        <div className="flex flex-col gap-2">
          <span className="font-label text-xs text-on-surface-variant font-medium">
            Allowed Admin Sections
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {PERMISSION_LABELS.map((item) => {
              const activeList = editingUser ? editingUser.permissions : permissions;
              const checked = activeList.includes(item.key);
              return (
                <label
                  key={item.key}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-body cursor-pointer transition-colors ${
                    checked
                      ? 'bg-primary/[0.06] border-primary/40 text-primary font-medium'
                      : 'bg-surface border-outline text-on-surface-variant hover:border-primary/40'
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
                  <span className="truncate">{item.label}</span>
                </label>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-white py-2.5 px-4 font-label text-xs font-semibold hover:bg-[#163B6B] transition-colors cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>{editingUser ? 'Save Access Rules' : 'Grant Login Access'}</span>
        </button>
      </form>

      {/* Right: Authorized Admin Users Directory */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        <div className="rounded-2xl bg-primary text-white p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="font-label text-[11px] font-semibold text-[#86EFAC]">
              Primary Super Admin · Full Access
            </span>
            <h3 className="font-display text-lg font-bold mt-0.5 truncate">{primaryEmail}</h3>
            <p className="font-body text-xs text-white/80 mt-0.5">
              Permanent root administrator with access to every module and staff role.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="font-display text-lg font-extrabold text-on-surface tabular-nums">
            Delegated Staff Accounts ({users.length})
          </h3>

          {users.length === 0 ? (
            <div className="bg-surface-container border border-outline rounded-2xl p-8 text-center flex flex-col items-center gap-2">
              <UserPlus className="w-6 h-6 text-on-surface-variant/60" />
              <p className="font-label text-sm font-semibold text-on-surface">
                No delegated staff accounts yet
              </p>
              <p className="font-body text-xs text-on-surface-variant max-w-md leading-relaxed">
                Add trusted coordinators, admissions officers, or faculty leads on the left. They
                can sign in from the top bar using their Gmail and assigned password.
              </p>
            </div>
          ) : (
            <div className="bg-surface-container border border-outline rounded-2xl divide-y divide-outline/70 overflow-hidden">
              {users.map((u) => (
                <div key={u.id} className="p-4 sm:p-5 flex flex-col gap-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-1.5 text-[11px] font-label font-semibold">
                        <span className={u.active ? 'text-accent' : 'text-[#B3261E]'}>
                          {u.active ? 'Active' : 'Suspended'}
                        </span>
                        <span className="text-on-surface-variant" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-primary">{ADMIN_ROLE_PRESETS[u.role].label}</span>
                      </div>
                      <h4 className="font-display text-base font-bold text-on-surface mt-0.5">
                        {u.name}
                      </h4>
                      <p className="font-body text-xs text-on-surface-variant">{u.email}</p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onUpdateUser(u.id, { active: !u.active })}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-label font-semibold cursor-pointer whitespace-nowrap ${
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
                        className="px-3 py-1.5 rounded-lg border border-outline bg-surface text-xs font-label font-semibold text-on-surface hover:border-primary cursor-pointer"
                      >
                        Edit
                      </button>
                      <AdminConfirmDelete
                        ariaLabel={`Revoke access for ${u.email}`}
                        confirmLabel="Revoke?"
                        onConfirm={() => onDeleteUser(u.id)}
                      />
                    </div>
                  </div>

                  <p className="font-body text-xs text-on-surface-variant pt-2 border-t border-outline/60">
                    Access:{' '}
                    <span className="text-on-surface font-medium capitalize">
                      {u.permissions.length > 0 ? u.permissions.join(' · ') : 'None assigned'}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
