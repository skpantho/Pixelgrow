import React, { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Upload,
  Loader2,
  Download,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  fetchAllPortfolioForAdmin,
  removePortfolioItem,
  savePortfolioItem,
  seedDefaultPortfolio,
  uploadPortfolioImage,
} from '../../lib/firestoreService';
import { PORTFOLIO_IMAGE_PRESETS } from '../../lib/seedData';
import { PortfolioCategory, PortfolioItem } from '../../types';
import { SafeImage } from '../SafeImage';

const CATEGORIES: PortfolioCategory[] = [
  'Brand Identity',
  'Digital Marketing',
  'Graphic Design',
  'Web Design',
];

const EMPTY_FORM = {
  title: '',
  client: '',
  category: 'Brand Identity' as PortfolioCategory,
  year: String(new Date().getFullYear()),
  summary: '',
  challenge: '',
  outcome: '',
  metric: '',
  imageUrl: PORTFOLIO_IMAGE_PRESETS[0].url,
  deliverablesText: 'Visual Identity, Strategy, Launch Assets',
  liveUrl: '',
  featured: false,
  published: true,
};

export const PortalCMS: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const loadItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchAllPortfolioForAdmin();
      setItems(list);
    } catch {
      setError('Could not load CMS portfolio records. Ensure Firestore rules are published for your admin account.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) loadItems();
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="bg-white border border-[#E4E4E0] rounded-xl p-10 text-center">
        <p className="text-sm font-medium text-[#111113]">Agency Admin Access Only</p>
        <p className="text-xs text-[#5A5A62] mt-1">
          The portfolio CMS is restricted to agency administrators.
        </p>
      </div>
    );
  }

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowEditor(true);
  };

  const openEdit = (item: PortfolioItem) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      client: item.client,
      category: item.category,
      year: item.year,
      summary: item.summary,
      challenge: item.challenge || '',
      outcome: item.outcome || '',
      metric: item.metric,
      imageUrl: item.imageUrl,
      deliverablesText: (item.deliverables || []).join(', '),
      liveUrl: item.liveUrl || '',
      featured: item.featured,
      published: item.published,
    });
    setShowEditor(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      return;
    }
    setUploadPct(5);
    try {
      const url = await uploadPortfolioImage(file, setUploadPct);
      setForm((prev) => ({ ...prev, imageUrl: url }));
    } catch {
      setError('Image upload failed. Confirm Firebase Storage rules are published, or choose a preset image.');
    } finally {
      setUploadPct(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setError(null);
    try {
      const deliverables = form.deliverablesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 8);
      await savePortfolioItem(
        {
          title: form.title,
          client: form.client,
          category: form.category,
          year: form.year,
          summary: form.summary,
          challenge: form.challenge,
          outcome: form.outcome,
          metric: form.metric,
          imageUrl: form.imageUrl,
          deliverables,
          liveUrl: form.liveUrl,
          featured: form.featured,
          published: form.published,
        },
        user.uid,
        editingId || undefined
      );
      setShowEditor(false);
      await loadItems();
    } catch {
      setError('Could not save case study. Check that your inputs meet length limits and admin rules are active.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      await removePortfolioItem(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setError('Failed to remove case study.');
    }
  };

  const handleSeed = async () => {
    if (!user) return;
    setSeeding(true);
    setError(null);
    try {
      await seedDefaultPortfolio(user.uid);
      await loadItems();
    } catch {
      setError('Could not import default case studies into Firestore. Publish firestore.rules first.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#111113]">
            Portfolio Content Manager
          </h2>
          <p className="text-xs text-[#5A5A62] mt-0.5">
            Publish, edit, or feature case studies shown live on the PixelGrow homepage.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          {items.length === 0 && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeed}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-[#111113] bg-white border border-[#E4E4E0] hover:bg-[#F8F8F6] rounded-lg transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Import Starter Case Studies
            </button>
          )}
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add Case Study
          </button>
        </div>
      </div>

      {error && (
        <div className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white border border-[#E4E4E0] rounded-xl h-72" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white border border-[#E4E4E0] rounded-xl p-12 text-center">
          <p className="text-sm font-medium text-[#111113] mb-1">
            No CMS entries stored in Firestore yet
          </p>
          <p className="text-xs text-[#5A5A62] max-w-md mx-auto mb-5">
            The public website currently displays your curated starter showcase. Import them into Firestore or add a new case study to manage everything live.
          </p>
          <button
            type="button"
            onClick={handleSeed}
            disabled={seeding}
            className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
          >
            {seeding ? 'Importing...' : 'Import Starter Case Studies'}
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {items.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-[#E4E4E0] rounded-xl overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/10] bg-[#ECECE7] overflow-hidden">
                <SafeImage
                  src={item.imageUrl}
                  alt={item.title}
                  fallbackTitle={item.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-[#5A5A62]">
                    {item.category} · {item.year} ·{' '}
                    <span className={item.published ? 'text-[#15803D] font-medium' : 'text-[#B45309] font-medium'}>
                      {item.published ? 'Published' : 'Draft'}
                    </span>
                    {item.featured ? ' · Featured' : ''}
                  </p>
                  <h3 className="font-display text-lg font-semibold text-[#111113] mt-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#5A5A62] mt-1 line-clamp-2">{item.summary}</p>
                </div>
                <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#F1F1EE]">
                  <span className="font-mono text-xs text-[#111113] truncate max-w-[180px]">
                    {item.metric}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      aria-label={`Edit ${item.title}`}
                      className="p-2 text-[#5A5A62] hover:text-[#111113] hover:bg-[#F1F1EE] rounded-lg cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label={`Delete ${item.title}`}
                      className="p-2 text-[#5A5A62] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* CMS Editor Modal */}
      {showEditor && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowEditor(false);
          }}
        >
          <form
            onSubmit={handleSave}
            className="bg-white border border-[#E4E4E0] rounded-xl w-full max-w-2xl p-6 sm:p-8 relative my-auto space-y-4"
          >
            <button
              type="button"
              onClick={() => setShowEditor(false)}
              className="absolute top-4 right-4 p-2 text-[#5A5A62] hover:text-[#111113] rounded-lg hover:bg-[#F1F1EE] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-display text-xl font-semibold text-[#111113]">
              {editingId ? 'Edit Case Study' : 'New Case Study'}
            </h3>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#111113] mb-1">Title</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#E4E4E0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#111113] mb-1">Client Name</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={form.client}
                  onChange={(e) => setForm({ ...form, client: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#E4E4E0] rounded-lg"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#111113] mb-1">Category</label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as PortfolioCategory })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#E4E4E0] rounded-lg"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#111113] mb-1">Year</label>
                <input
                  type="text"
                  required
                  maxLength={10}
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                  className="w-full px-3 py-2 text-sm font-mono border border-[#E4E4E0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#111113] mb-1">Key Result Metric</label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={form.metric}
                  onChange={(e) => setForm({ ...form, metric: e.target.value })}
                  placeholder="+140% Inbound Leads"
                  className="w-full px-3 py-2 text-sm font-mono border border-[#E4E4E0] rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#111113] mb-1">Cover Image</label>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {PORTFOLIO_IMAGE_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setForm({ ...form, imageUrl: preset.url })}
                    className={`px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer ${
                      form.imageUrl === preset.url
                        ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                        : 'border-[#E4E4E0] text-[#5A5A62] hover:text-[#111113]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border border-[#E4E4E0] rounded-md hover:bg-[#F8F8F6] cursor-pointer"
                >
                  <Upload className="w-3 h-3" />
                  Upload Image
                </button>
              </div>
              {uploadPct !== null && (
                <div className="w-full h-1.5 bg-[#ECECE7] rounded-full overflow-hidden mb-2">
                  <div className="h-full bg-[#1D4ED8]" style={{ width: `${uploadPct}%` }} />
                </div>
              )}
              <input
                type="text"
                required
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className="w-full px-3 py-2 text-xs font-mono border border-[#E4E4E0] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#111113] mb-1">Summary</label>
              <textarea
                required
                minLength={10}
                maxLength={320}
                rows={2}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E4E4E0] rounded-lg"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#111113] mb-1">
                  Challenge <span className="text-[#5A5A62] font-normal">(optional)</span>
                </label>
                <textarea
                  maxLength={1200}
                  rows={2}
                  value={form.challenge}
                  onChange={(e) => setForm({ ...form, challenge: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#E4E4E0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#111113] mb-1">
                  Outcome <span className="text-[#5A5A62] font-normal">(optional)</span>
                </label>
                <textarea
                  maxLength={1200}
                  rows={2}
                  value={form.outcome}
                  onChange={(e) => setForm({ ...form, outcome: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#E4E4E0] rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#111113] mb-1">
                Deliverables (comma-separated)
              </label>
              <input
                type="text"
                value={form.deliverablesText}
                onChange={(e) => setForm({ ...form, deliverablesText: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E4E4E0] rounded-lg"
              />
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-1">
              <label className="inline-flex items-center gap-2 text-sm text-[#111113] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                  className="accent-[#1D4ED8] w-4 h-4"
                />
                Published on website
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-[#111113] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="accent-[#1D4ED8] w-4 h-4"
                />
                Feature in top row
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[#E4E4E0]">
              <button
                type="button"
                onClick={() => setShowEditor(false)}
                className="px-4 py-2 text-sm font-medium text-[#111113] border border-[#E4E4E0] rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg disabled:opacity-60 cursor-pointer"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {editingId ? 'Save Changes' : 'Publish Case Study'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
