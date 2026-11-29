import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
} from 'lucide-react';
import { DonationStatus, ExpiryStatus } from '../types/lifedose';
import { getExpiryStatusLabel } from '../utils/expiry';

export const LifeDoseLogo: React.FC<{
  compact?: boolean;
  showTagline?: boolean;
}> = ({ compact = false, showTagline = false }) => {
  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <div className="w-9 h-9 rounded-xl bg-[#59418C] flex items-center justify-center shadow-sm shadow-[#59418C]/20 shrink-0">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 3.5C7.30558 3.5 3.5 7.30558 3.5 12C3.5 16.6944 7.30558 20.5 12 20.5C16.6944 20.5 20.5 16.6944 20.5 12"
            stroke="#DCD1F5"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M12 7.5V16.5M7.5 12H16.5"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="18.2" cy="5.8" r="2.2" fill="#8B72C7" />
        </svg>
      </div>
      <div className="min-w-0">
        <span
          className={`font-display font-bold tracking-tight text-[#28223A] block leading-none whitespace-nowrap ${
            compact ? 'text-lg' : 'text-xl'
          }`}
        >
          Life<span className="text-[#59418C]">Dose</span>
        </span>
        {showTagline && (
          <span className="text-[11px] font-medium text-[#59418C]/80 tracking-tight block mt-1 whitespace-nowrap">
            Care Better. Waste Less.
          </span>
        )}
      </div>
    </div>
  );
};

export const ExpiryStatusIndicator: React.FC<{
  status: ExpiryStatus;
  daysLeft?: number;
}> = ({ status, daysLeft }) => {
  const label = getExpiryStatusLabel(status);
  const config: Record<
    ExpiryStatus,
    { color: string; Icon: React.ComponentType<{ className?: string }> }
  > = {
    healthy: { color: 'text-[#15803D]', Icon: CheckCircle2 },
    warning: { color: 'text-[#B45309]', Icon: Clock },
    critical: { color: 'text-[#B91C1C]', Icon: AlertTriangle },
    expired: { color: 'text-[#991B1B]', Icon: XCircle },
  };
  const { color, Icon } = config[status];

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${color}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
      {typeof daysLeft === 'number' && (
        <span className="font-mono font-medium opacity-80 tabular-nums">
          · {daysLeft < 0 ? `${Math.abs(daysLeft)}d ago` : `${daysLeft}d`}
        </span>
      )}
    </span>
  );
};

export const DonationStatusIndicator: React.FC<{ status: DonationStatus }> = ({
  status,
}) => {
  const styles: Record<DonationStatus, string> = {
    'Pending Review': 'text-[#B45309]',
    Approved: 'text-[#59418C]',
    'In Transit': 'text-[#6D28D9]',
    Delivered: 'text-[#15803D]',
    Cancelled: 'text-[#6B647E]',
  };
  return (
    <span className={`text-xs font-semibold whitespace-nowrap ${styles[status]}`}>
      {status}
    </span>
  );
};

export const AvatarWithFallback: React.FC<{
  src: string;
  name: string;
  sizeClass?: string;
}> = ({ src, name, sizeClass = 'w-9 h-9' }) => {
  const [failed, setFailed] = useState(false);
  const initials = name
    .replace(/^(Dr\.|Mr\.|Ms\.)\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  if (failed || !src) {
    return (
      <div
        className={`${sizeClass} rounded-full bg-[#DCD1F5] text-[#59418C] font-display font-bold text-xs flex items-center justify-center shrink-0`}
        aria-label={name}
      >
        {initials || 'LD'}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} rounded-full object-cover border border-[#DCD1F5] shrink-0`}
    />
  );
};
