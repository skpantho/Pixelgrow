import React, { useEffect } from 'react';
import { X, ArrowUpRight } from 'lucide-react';
import { PortfolioItem } from '../types';
import { SafeImage } from './SafeImage';
import { sanitizeUrl } from '../lib/validation';

interface PortfolioLightboxProps {
  item: PortfolioItem | null;
  onClose: () => void;
  onStartSimilar: (category: string) => void;
}

export const PortfolioLightbox: React.FC<PortfolioLightboxProps> = ({
  item,
  onClose,
  onStartSimilar,
}) => {
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (!item) return null;
  const safeLiveUrl = sanitizeUrl(item.liveUrl);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full max-w-4xl rounded-xl overflow-hidden my-auto relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close case study"
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/95 text-[#111113] flex items-center justify-center hover:bg-white border border-[#E4E4E0] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="aspect-[16/9] bg-[#ECECE7] w-full overflow-hidden">
          <SafeImage
            src={item.imageUrl}
            alt={item.title}
            fallbackTitle={item.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A5A62] mb-2">
            <span>{item.client}</span>
            <span aria-hidden="true">·</span>
            <span>{item.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{item.year}</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4E4E0] pb-6 mb-6">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#111113]">
              {item.title}
            </h2>
            <p className="font-mono text-sm font-medium text-[#1D4ED8] whitespace-nowrap">
              {item.metric}
            </p>
          </div>

          <p className="text-base text-[#111113]/85 leading-relaxed mb-6">{item.summary}</p>

          {(item.challenge || item.outcome) && (
            <div className="grid sm:grid-cols-2 gap-6 mb-8">
              {item.challenge && (
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#111113] mb-2">
                    The Challenge
                  </h3>
                  <p className="text-sm text-[#5A5A62] leading-relaxed">{item.challenge}</p>
                </div>
              )}
              {item.outcome && (
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#111113] mb-2">
                    The Outcome
                  </h3>
                  <p className="text-sm text-[#5A5A62] leading-relaxed">{item.outcome}</p>
                </div>
              )}
            </div>
          )}

          {item.deliverables && item.deliverables.length > 0 && (
            <div className="mb-8">
              <h3 className="font-display text-sm font-semibold text-[#111113] mb-2">
                Deliverables
              </h3>
              <p className="text-sm text-[#5A5A62]">
                {item.deliverables.join(' · ')}
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E4E4E0]">
            {safeLiveUrl ? (
              <a
                href={safeLiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A5A62] hover:text-[#111113] transition-colors"
              >
                Visit Case Reference
                <ArrowUpRight className="w-4 h-4" />
              </a>
            ) : (
              <span className="text-xs text-[#5A5A62]">PixelGrow Case Archive</span>
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartSimilar(item.category);
              }}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              Request Similar Project
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
