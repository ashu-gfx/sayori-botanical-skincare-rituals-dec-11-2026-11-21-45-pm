import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export type PolicyType = 'terms' | 'privacy' | 'cookies' | null;

interface PolicyModalProps {
  policy: PolicyType;
  onClose: () => void;
}

const POLICY_COPY: Record<Exclude<PolicyType, null>, { title: string; body: string[] }> = {
  terms: {
    title: 'Terms & Conditions',
    body: [
      'Welcome to SAYORI Botanical Skincare. By accessing our digital storefront or purchasing our formulations, you agree to these Terms of Service.',
      'All SAYORI formulas are crafted for external cosmetic use and dermatologist-tested in small batches. Orders placed before 2:00 PM PST ship within 1 business day from our Los Angeles studio.',
      'We offer a 30-day skin harmony guarantee on all unopened or gently tried full-size rituals.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    body: [
      'Your privacy is fundamental to our relationship. SAYORI collects only the essential shipping, contact, and skin-preference details needed to fulfill your ritual orders.',
      'We never sell, rent, or trade your personal information with third-party data brokers. All order communications are encrypted and handled strictly in accordance with California Privacy Rights Act (CPRA) standards.',
    ],
  },
  cookies: {
    title: 'Cookies Settings',
    body: [
      'SAYORI uses minimal essential storage to keep your shopping bag, routine preferences, and accessibility settings intact across visits.',
      'No intrusive third-party advertising trackers are active on this site.',
    ],
  },
};

export const PolicyModal: React.FC<PolicyModalProps> = ({ policy, onClose }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && policy) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [policy, onClose]);

  if (!policy) return null;
  const content = POLICY_COPY[policy];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={content.title}
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#201812]/60"
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-[#FAF7F2] p-7 text-[#1E1813] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#1E1813]/10 pb-4">
          <h3 className="text-lg font-semibold">{content.title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#1E1813]/15 hover:bg-[#201812] hover:text-[#FAF7F2]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-4 space-y-3 text-xs leading-relaxed text-[#4A423A]">
          {content.body.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-full bg-[#201812] py-2.5 text-xs font-medium text-[#FAF7F2] hover:bg-[#323922]"
        >
          Close
        </button>
      </div>
    </div>
  );
};
