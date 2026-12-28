import { type ComponentType } from 'react';
import {
  ArrowUpRight,
  LogOut,
  ShieldCheck,
  X,
} from 'lucide-react';
import { PSM_IMAGES } from '../data/psmData';
import type { AdminPermission } from '../utils/adminAuthHelpers';
import { ResilientImage } from './ResilientImage';

export type AdminTabKey =
  | 'overview'
  | 'sections'
  | 'heritage'
  | 'notices'
  | 'resources'
  | 'admissions'
  | 'events'
  | 'departments'
  | 'faculty'
  | 'vacancies'
  | 'inquiries'
  | 'settings'
  | 'access'
  | 'security';

export interface AdminNavItem {
  key: AdminTabKey;
  label: string;
  description: string;
  group: 'workspace' | 'content' | 'directory' | 'system';
  icon: ComponentType<{ className?: string }>;
  permission?: AdminPermission;
}

const GROUP_LABELS: Record<AdminNavItem['group'], string> = {
  workspace: 'Workspace',
  content: 'Website & Content',
  directory: 'School Directory',
  system: 'Inbox & System',
};

const GROUP_ORDER: AdminNavItem['group'][] = ['workspace', 'content', 'directory', 'system'];

interface AdminSidebarProps {
  items: AdminNavItem[];
  activeTab: AdminTabKey;
  counts: Partial<Record<AdminTabKey, { value: number; highlight?: boolean }>>;
  roleLabel: string;
  adminEmail: string;
  adminName: string;
  mobileOpen: boolean;
  onSelectTab: (tab: AdminTabKey) => void;
  onCloseMobile: () => void;
  onBackToSite: () => void;
  onSignOut: () => void;
}

function getInitials(name: string, email: string): string {
  const source = name.trim() || email.split('@')[0] || 'AD';
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function AdminSidebar({
  items,
  activeTab,
  counts,
  roleLabel,
  adminEmail,
  adminName,
  mobileOpen,
  onSelectTab,
  onCloseMobile,
  onBackToSite,
  onSignOut,
}: AdminSidebarProps) {
  const initials = getInitials(adminName, adminEmail);

  const sidebarContent = (
    <aside
      aria-label="Admin Navigation"
      className="h-full w-[264px] shrink-0 bg-[#0B1F3A] text-white flex flex-col border-r border-white/10"
    >
      {/* Brand Lockup */}
      <div className="h-16 px-4 flex items-center justify-between gap-2 border-b border-white/10 shrink-0">
        <button
          type="button"
          onClick={() => onSelectTab('overview')}
          className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-lg bg-white p-1 shrink-0 overflow-hidden shadow-sm">
            <ResilientImage
              src={PSM_IMAGES.logo}
              alt="PSM Mirpurkhas Crest"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0 leading-tight">
            <span className="block font-display text-sm font-black uppercase tracking-tight text-white truncate">
              PSM Console
            </span>
            <span className="block font-body text-[11px] text-white/65 truncate">
              Admin Workspace
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-white/75 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Grouped Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 flex flex-col gap-3">
        {GROUP_ORDER.map((group) => {
          const groupItems = items.filter((i) => i.group === group);
          if (groupItems.length === 0) return null;
          return (
            <div key={group} className="flex flex-col gap-0.5">
              <span className="px-2.5 pb-0.5 font-label text-[10.5px] font-semibold tracking-wide text-white/50">
                {GROUP_LABELS[group]}
              </span>
              {groupItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.key;
                const badge = counts[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      onSelectTab(item.key);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-[6px] rounded-lg text-left transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                      isActive
                        ? 'bg-white text-[#0F294A] shadow-sm font-semibold'
                        : 'text-white/80 hover:text-white hover:bg-white/10 font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-[#0E7C47]' : 'text-white/65'
                        }`}
                      />
                      <span className="font-body text-[13px] truncate">{item.label}</span>
                    </span>
                    {badge && badge.value > 0 && (
                      <span
                        className={`font-label text-[11px] tabular-nums shrink-0 ${
                          badge.highlight
                            ? isActive
                              ? 'px-1.5 py-0.5 rounded-md bg-[#0E7C47] text-white font-bold'
                              : 'px-1.5 py-0.5 rounded-md bg-[#0E7C47] text-white font-bold'
                            : isActive
                              ? 'text-[#0F294A]/70 font-semibold'
                              : 'text-white/55 font-medium'
                        }`}
                      >
                        {badge.value}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Footer Actions & Profile */}
      <div className="p-2.5 border-t border-white/10 flex flex-col gap-1.5 shrink-0 bg-[#091A32]">
        <button
          type="button"
          onClick={onBackToSite}
          className="w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg text-white/85 hover:text-white hover:bg-white/10 border border-white/10 font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>Public Site</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-white/70 shrink-0" />
        </button>

        <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg bg-white/[0.06]">
          <div className="w-8 h-8 rounded-lg bg-[#0E7C47] text-white font-display text-xs font-black flex items-center justify-center shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <span className="flex items-center gap-1 font-label text-[12px] font-semibold text-white truncate">
              <ShieldCheck className="w-3 h-3 text-[#86EFAC] shrink-0" />
              <span className="truncate">{roleLabel}</span>
            </span>
            <span className="block font-body text-[11px] text-white/60 truncate">
              {adminEmail}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg bg-[#B3261E]/90 hover:bg-[#B3261E] text-white font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <div className="hidden lg:block sticky top-0 h-screen shrink-0">{sidebarContent}</div>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-[70] flex"
          role="dialog"
          aria-modal="true"
          aria-label="Admin Navigation Menu"
        >
          <div
            className="fixed inset-0 bg-[#091A32]/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full max-w-[85vw] shadow-2xl">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
