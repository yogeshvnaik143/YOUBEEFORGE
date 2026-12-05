import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export interface DropdownMenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onSelect: () => void;
  destructive?: boolean;
  disabled?: boolean;
}

export interface DropdownMenuSection {
  id: string;
  heading?: string;
  items: DropdownMenuItem[];
}

interface DropdownMenuProps {
  trigger: React.ReactNode;
  triggerAriaLabel: string;
  triggerClassName?: string;
  triggerTestId?: string;
  sections: DropdownMenuSection[];
  align?: 'left' | 'right';
  menuWidthClass?: string;
}

interface MenuCoords {
  top: number;
  left: number;
}

export const DropdownMenu: React.FC<DropdownMenuProps> = ({
  trigger,
  triggerAriaLabel,
  triggerClassName,
  triggerTestId,
  sections,
  align = 'right',
  menuWidthClass = 'w-56',
}) => {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<MenuCoords | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const updatePosition = useCallback(() => {
    const triggerEl = triggerRef.current;
    const menuEl = menuRef.current;
    if (!triggerEl || !menuEl) return;

    const triggerRect = triggerEl.getBoundingClientRect();
    const menuRect = menuEl.getBoundingClientRect();
    const margin = 8;
    const gap = 6;

    const preferredLeft =
      align === 'right'
        ? triggerRect.right - menuRect.width
        : triggerRect.left;

    const maxLeft = Math.max(margin, window.innerWidth - menuRect.width - margin);
    const left = Math.min(Math.max(margin, preferredLeft), maxLeft);

    const spaceBelow = window.innerHeight - triggerRect.bottom - margin;
    const spaceAbove = triggerRect.top - margin;
    let top = triggerRect.bottom + gap;

    if (spaceBelow < menuRect.height + gap && spaceAbove > spaceBelow) {
      top = Math.max(margin, triggerRect.top - menuRect.height - gap);
    } else if (top + menuRect.height > window.innerHeight - margin) {
      top = Math.max(margin, window.innerHeight - menuRect.height - margin);
    }

    setCoords({ top, left });
  }, [align]);

  useLayoutEffect(() => {
    if (!open) {
      setCoords(null);
      return;
    }
    updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleViewportChange = () => {
      updatePosition();
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
    };
  }, [open, updatePosition]);

  const visibleSections = sections.filter((s) => s.items.length > 0);

  return (
    <div className="relative inline-block text-left">
      <button
        ref={triggerRef}
        type="button"
        aria-label={triggerAriaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        data-testid={triggerTestId}
        onClick={() => setOpen((prev) => !prev)}
        className={
          triggerClassName ||
          'min-h-[38px] min-w-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-zinc-200 bg-white dark:bg-[#121212] border border-slate-200 dark:border-[#1F1F1F] hover:bg-slate-50 dark:hover:bg-[#1A1A1A] hover:border-slate-300 dark:hover:border-zinc-700 rounded-lg transition-colors'
        }
      >
        {trigger}
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label={triggerAriaLabel}
            style={{
              position: 'fixed',
              top: coords ? `${coords.top}px` : '-9999px',
              left: coords ? `${coords.left}px` : '-9999px',
              visibility: coords ? 'visible' : 'hidden',
            }}
            className={`z-[70] ${menuWidthClass} max-w-[calc(100vw-1rem)] max-h-[calc(100vh-1rem)] overflow-y-auto bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-xl shadow-xl py-1.5 focus:outline-none`}
          >
            {visibleSections.map((section, sectionIdx) => (
              <div
                key={section.id}
                className={
                  sectionIdx > 0
                    ? 'mt-1 pt-1 border-t border-slate-100 dark:border-[#1F1F1F]'
                    : ''
                }
              >
                {section.heading && (
                  <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 select-none">
                    {section.heading}
                  </div>
                )}
                {section.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    disabled={item.disabled}
                    onClick={() => {
                      if (item.disabled) return;
                      setOpen(false);
                      item.onSelect();
                    }}
                    className={`w-full min-h-[38px] px-3 py-2 text-left text-xs font-medium flex items-center gap-2.5 transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${
                      item.destructive
                        ? 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                        : 'text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-[#161616] hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {item.icon && (
                      <span
                        className={`shrink-0 ${
                          item.destructive
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-400 dark:text-zinc-500'
                        }`}
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                    )}
                    <span className="truncate">{item.label}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>,
          document.body
        )}
    </div>
  );
};
