import React, { useEffect } from 'react';
import { X, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { PortfolioItem } from '../types';
import { SafeImage } from './SafeImage';
import { sanitizeUrl } from '../lib/validation';

interface PortfolioLightboxProps {
  item: PortfolioItem | null;
  allItems: PortfolioItem[];
  onSelect: (item: PortfolioItem) => void;
  onClose: () => void;
  onStartSimilar: (category: string) => void;
}

export const PortfolioLightbox: React.FC<PortfolioLightboxProps> = ({
  item,
  allItems,
  onSelect,
  onClose,
  onStartSimilar,
}) => {
  const currentIdx = item ? allItems.findIndex((i) => i.id === item.id) : -1;

  const goPrev = () => {
    if (allItems.length <= 1 || currentIdx < 0) return;
    const prevIdx = (currentIdx - 1 + allItems.length) % allItems.length;
    onSelect(allItems[prevIdx]);
  };

  const goNext = () => {
    if (allItems.length <= 1 || currentIdx < 0) return;
    const nextIdx = (currentIdx + 1) % allItems.length;
    onSelect(allItems[nextIdx]);
  };

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, currentIdx, allItems]);

  if (!item) return null;
  const safeLiveUrl = sanitizeUrl(item.liveUrl);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#050507]/88 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#F5F4F0] text-[#111113] w-full max-w-4xl rounded-xl overflow-hidden my-auto relative border border-white/15">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close case study"
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-[#0C0C0E]/90 text-white flex items-center justify-center hover:bg-[#0C0C0E] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="relative aspect-[16/9] bg-[#1C1C21] w-full overflow-hidden">
          <SafeImage
            src={item.imageUrl}
            alt={item.title}
            fallbackTitle={item.title}
            className="w-full h-full object-cover"
          />
          {allItems.length > 1 && (
            <div className="absolute bottom-4 right-4 flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous case study"
                className="w-9 h-9 rounded-full bg-[#0C0C0E]/85 text-white flex items-center justify-center hover:bg-[#0C0C0E] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next case study"
                className="w-9 h-9 rounded-full bg-[#0C0C0E]/85 text-white flex items-center justify-center hover:bg-[#0C0C0E] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div className="p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A5A62] mb-2">
            <span className="font-mono">
              Plate {String(currentIdx + 1).padStart(2, '0')} / {String(allItems.length).padStart(2, '0')}
            </span>
            <span aria-hidden="true">·</span>
            <span>{item.client}</span>
            <span aria-hidden="true">·</span>
            <span>{item.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{item.year}</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#D8D6CE] pb-6 mb-6">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#111113]">
              {item.title}
            </h2>
            <p className="font-mono text-sm font-semibold text-[#1D4ED8] whitespace-nowrap">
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
              <p className="text-sm text-[#5A5A62]">{item.deliverables.join(' · ')}</p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#D8D6CE]">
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
              <span className="text-xs text-[#5A5A62]">PixelGrow Case Monograph</span>
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartSimilar(item.category);
              }}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              Request Similar Project
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
