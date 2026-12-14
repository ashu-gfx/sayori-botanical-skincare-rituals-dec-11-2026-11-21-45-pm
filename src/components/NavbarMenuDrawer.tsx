import React, { useEffect } from 'react';
import { X, ShoppingBag, ArrowUpRight } from 'lucide-react';
import { SayoriWordmark } from './SayoriWordmark';

interface NavbarMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (sectionId: string) => void;
  onOpenShop: () => void;
  cartCount: number;
}

const NAV_ITEMS = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About SAYORI' },
  { id: 'results', label: 'Clinical Results' },
  { id: 'ingredients', label: 'Science & Ingredients' },
  { id: 'testimonials', label: 'Customer Stories' },
  { id: 'faq', label: 'FAQ' },
];

export const NavbarMenuDrawer: React.FC<NavbarMenuDrawerProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onOpenShop,
  cartCount,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#201812]/55 transition-opacity duration-200"
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col justify-between bg-[#201812] p-8 text-[#FAF7F2] shadow-2xl">
        <div>
          <div className="flex items-center justify-between border-b border-white/10 pb-6">
            <SayoriWordmark className="text-3xl" color="#FAF7F2" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#FAF7F2] transition-colors hover:bg-white hover:text-[#201812] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF7F2]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="mt-10 flex flex-col gap-2" aria-label="Primary sections">
            {NAV_ITEMS.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  onClose();
                }}
                className="group flex items-center justify-between rounded-xl px-3 py-3 text-left transition-colors hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <span className="flex items-baseline gap-4">
                  <span className="text-xs tabular-nums text-[#9D9387]">
                    0{index + 1}
                  </span>
                  <span className="text-xl font-medium tracking-tight text-[#FAF7F2] transition-transform duration-200 group-hover:translate-x-1">
                    {item.label}
                  </span>
                </span>
                <ArrowUpRight className="h-4 w-4 text-[#9D9387] opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
              </button>
            ))}
          </nav>
        </div>

        <div className="border-t border-white/10 pt-6">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenShop();
            }}
            className="flex w-full items-center justify-between rounded-full border border-white/30 bg-[#323922] px-6 py-3.5 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#3F482B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span className="flex items-center gap-2.5">
              <ShoppingBag className="h-4 w-4" />
              <span>Shop SAYORI Collection</span>
            </span>
            <span className="tabular-nums text-xs text-[#D8D0C4]">
              {cartCount > 0 ? `${cartCount} in bag` : 'Explore'}
            </span>
          </button>
          <p className="mt-4 text-xs text-[#9D9387]">
            456 Elm Street, Suite 3, Los Angeles, CA 90001 · hello@sayori.com
          </p>
        </div>
      </aside>
    </div>
  );
};
