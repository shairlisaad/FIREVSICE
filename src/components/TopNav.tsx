import React, { useState } from 'react';
import { StaffProfile } from '../types/studio';

interface TopNavProps {
  activeTab: 'intake' | 'requests';
  staff: StaffProfile;
  requestCount: number;
  onNavigateTab: (tab: 'intake' | 'requests') => void;
  onSignOut: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  staff,
  requestCount,
  onNavigateTab,
  onSignOut,
}) => {
  const [avatarFailed, setAvatarFailed] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-surface-container-low border-b border-outline-variant">
      <div className="flex justify-between items-center gap-8 w-full max-w-7xl mx-auto px-4 md:px-8 py-4">
        <div className="flex items-center gap-8">
          <button
            type="button"
            onClick={() => onNavigateTab('intake')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
          >
            <div className="w-8 h-8 rounded-lg bg-primary-container/20 border border-primary-container/40 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[20px]">auto_awesome_mosaic</span>
            </div>
            <span className="text-[18px] leading-[26px] font-semibold text-on-surface tracking-tight font-display whitespace-nowrap">
              Creative Studio Intake
            </span>
          </button>

          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigateTab('intake')}
              className={`text-[14px] leading-[20px] font-medium pb-1 transition-colors duration-200 whitespace-nowrap shrink-0 ${
                activeTab === 'intake'
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-on-surface-variant hover:text-on-surface border-b-2 border-transparent'
              }`}
            >
              New Request
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('requests')}
              className={`text-[14px] leading-[20px] font-medium pb-1 transition-colors duration-200 whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                activeTab === 'requests'
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-on-surface-variant hover:text-on-surface border-b-2 border-transparent'
              }`}
            >
              <span>My Requests</span>
              <span className="text-[12px] text-outline tabular-nums">({requestCount})</span>
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {/* Mobile quick tab switcher */}
          <div className="flex md:hidden items-center gap-1 bg-surface-container border border-outline-variant rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => onNavigateTab('intake')}
              className={`px-2.5 py-1 rounded-md text-[12px] font-medium whitespace-nowrap ${
                activeTab === 'intake'
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-on-surface-variant'
              }`}
            >
              New
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('requests')}
              className={`px-2.5 py-1 rounded-md text-[12px] font-medium whitespace-nowrap tabular-nums ${
                activeTab === 'requests'
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-on-surface-variant'
              }`}
            >
              Requests ({requestCount})
            </button>
          </div>

          <div className="flex items-center gap-2.5 bg-surface-container border border-outline-variant rounded-full pl-1.5 pr-3.5 py-1">
            {!avatarFailed ? (
              <img
                src={staff.avatarUrl}
                alt={`${staff.name} profile avatar`}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-7 h-7 rounded-full object-cover border border-outline-variant shrink-0"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center text-[11px] font-semibold text-primary shrink-0">
                {staff.initials}
              </div>
            )}
            <span className="hidden sm:inline text-[12px] leading-[16px] font-medium text-on-surface whitespace-nowrap">
              {staff.name} · {staff.department}
            </span>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            title="Sign out"
            aria-label="Sign out of studio portal"
            className="w-9 h-9 rounded-lg border border-outline-variant bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface flex items-center justify-center transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};
