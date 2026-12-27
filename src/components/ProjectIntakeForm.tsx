import React, { useState, useEffect } from 'react';
import { CheckCircle2, Loader2, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { createClientProject } from '../lib/firestoreService';
import { BUDGET_OPTIONS } from '../lib/seedData';
import { ProjectService } from '../types';
import { sanitizeUrl } from '../lib/validation';

interface ProjectIntakeFormProps {
  preselectedService?: ProjectService;
  compact?: boolean;
  onRequireAuth: () => void;
  onSubmitted?: (projectId: string) => void;
}

const SERVICES: ProjectService[] = [
  'Brand Identity',
  'Digital Marketing',
  'Graphic Design',
  'Web Design',
  'Full Retainer',
];

export const ProjectIntakeForm: React.FC<ProjectIntakeFormProps> = ({
  preselectedService,
  compact = false,
  onRequireAuth,
  onSubmitted,
}) => {
  const { user, profile } = useAuth();
  const [title, setTitle] = useState('');
  const [service, setService] = useState<ProjectService>(preselectedService || 'Brand Identity');
  const [budgetLabel, setBudgetLabel] = useState<string>(BUDGET_OPTIONS[1]);
  const [deadline, setDeadline] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split('T')[0];
  });
  const [company, setCompany] = useState(profile?.company || '');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdId, setCreatedId] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedService) setService(preselectedService);
  }, [preselectedService]);

  useEffect(() => {
    if (profile?.company && !company) setCompany(profile.company);
  }, [profile?.company]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (title.trim().length < 3) {
      setError('Please enter a project title (at least 3 characters).');
      return;
    }
    if (description.trim().length < 10) {
      setError('Please describe your project goals (at least 10 characters).');
      return;
    }
    if (referenceUrl.trim() && !sanitizeUrl(referenceUrl)) {
      setError('Reference link must start with http:// or https://.');
      return;
    }

    if (!user) {
      onRequireAuth();
      return;
    }

    setSubmitting(true);
    try {
      const id = await createClientProject({
        title: title.trim(),
        service,
        budgetLabel,
        deadline,
        description: description.trim(),
        referenceUrl: referenceUrl.trim() || undefined,
        clientId: user.uid,
        clientName: profile?.displayName || user.displayName || user.email?.split('@')[0] || 'Client',
        clientCompany: company.trim() || profile?.company || '',
        senderRole: profile?.role === 'admin' ? 'admin' : 'client',
      });
      setCreatedId(id);
      setTitle('');
      setDescription('');
      setReferenceUrl('');
      onSubmitted?.(id);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('permission-denied') || msg.includes('Missing or insufficient permissions')) {
        setError('Unable to save project brief right now. Please verify Firestore security rules are published in your Firebase Console.');
      } else {
        setError('Could not submit project brief. Please check your connection and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (createdId && !compact) {
    return (
      <div className="bg-white border border-[#E4E4E0] rounded-xl p-8 text-center">
        <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h3 className="font-display text-2xl font-semibold text-[#111113] mb-2">
          Project brief received
        </h3>
        <p className="text-sm text-[#5A5A62] max-w-md mx-auto mb-6 leading-relaxed">
          Your project is now active inside the client portal with a dedicated real-time chat channel ready for reference files and feedback.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onSubmitted?.(createdId)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
          >
            Open in Client Portal
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setCreatedId(null)}
            className="px-5 py-2.5 text-sm font-medium text-[#111113] border border-[#E4E4E0] hover:bg-[#F8F8F6] rounded-lg transition-colors cursor-pointer"
          >
            Submit Another Brief
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`${compact ? '' : 'bg-white border border-[#E4E4E0] rounded-xl p-6 sm:p-8'} space-y-5`}
    >
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#111113] mb-1.5">Project Title</label>
          <input
            type="text"
            required
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Autumn Launch Brand Refresh"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E4E4E0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#111113] mb-1.5">Company or Brand</label>
          <input
            type="text"
            maxLength={120}
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Aurora Botanical Labs"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E4E4E0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#111113] mb-1.5">Service Scope</label>
          <select
            value={service}
            onChange={(e) => setService(e.target.value as ProjectService)}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E4E4E0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
          >
            {SERVICES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#111113] mb-1.5">Estimated Budget</label>
          <select
            value={budgetLabel}
            onChange={(e) => setBudgetLabel(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E4E4E0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
          >
            {BUDGET_OPTIONS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#111113] mb-1.5">Target Deadline</label>
          <input
            type="date"
            required
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E4E4E0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] font-mono"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#111113] mb-1.5">
          Project Goals &amp; Deliverables
        </label>
        <textarea
          required
          rows={compact ? 4 : 5}
          maxLength={2000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Tell us what you are launching, target audience, deliverables needed, and any deadlines we should plan around."
          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E4E4E0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] resize-y"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-[#111113] mb-1.5">
          Reference URL <span className="text-[#5A5A62] font-normal">(Figma, Drive, or existing site — optional)</span>
        </label>
        <input
          type="url"
          maxLength={400}
          value={referenceUrl}
          onChange={(e) => setReferenceUrl(e.target.value)}
          placeholder="https://example.com/brief"
          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E4E4E0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
        />
      </div>

      {error && (
        <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3.5 py-2.5">
          {error}
        </p>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <p className="text-xs text-[#5A5A62]">
          {user
            ? `Submitting as ${profile?.displayName || user.email}. You can attach files in chat immediately after.`
            : 'Sign in or create a free client account on submit to track progress and chat directly with our team.'}
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {user ? 'Submit Project Brief' : 'Continue & Submit Brief'}
        </button>
      </div>
    </form>
  );
};
