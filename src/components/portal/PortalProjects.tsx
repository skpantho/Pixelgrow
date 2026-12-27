import React, { useEffect, useState } from 'react';
import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import {
  Search,
  MessageSquare,
  CheckCircle2,
  Circle,
  ExternalLink,
  X,
  Plus,
} from 'lucide-react';
import { db } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import {
  ensureProjectMilestones,
  toggleMilestoneComplete,
  updateProjectByAdmin,
} from '../../lib/firestoreService';
import { Project, ProjectMilestone, ProjectStatus } from '../../types';
import { formatTimestamp, sanitizeUrl } from '../../lib/validation';
import { ProjectIntakeForm } from '../ProjectIntakeForm';

interface PortalProjectsProps {
  projects: Project[];
  loading: boolean;
  selectedProjectId: string | null;
  onSelectProject: (id: string | null) => void;
  onOpenChat: (projectId: string) => void;
  onRequireAuth: () => void;
}

const STATUS_FILTERS: ('All' | ProjectStatus)[] = [
  'All',
  'Submitted',
  'In Progress',
  'In Review',
  'Completed',
];

function statusTextColor(status: ProjectStatus): string {
  switch (status) {
    case 'Completed':
      return 'text-[#15803D]';
    case 'In Review':
      return 'text-[#1D4ED8]';
    case 'In Progress':
      return 'text-[#B45309]';
    default:
      return 'text-[#5A5A62]';
  }
}

export const PortalProjects: React.FC<PortalProjectsProps> = ({
  projects,
  loading,
  selectedProjectId,
  onSelectProject,
  onOpenChat,
  onRequireAuth,
}) => {
  const { isAdmin } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');
  const [showNewModal, setShowNewModal] = useState(false);
  const [milestones, setMilestones] = useState<ProjectMilestone[]>([]);
  const [savingAdmin, setSavingAdmin] = useState(false);

  const activeProject = projects.find((p) => p.id === selectedProjectId) || null;

  useEffect(() => {
    if (!activeProject || !db) {
      setMilestones([]);
      return;
    }

    if (isAdmin) {
      ensureProjectMilestones(activeProject.id, activeProject.deadline).catch(() => {
        // Best effort milestone seeding
      });
    }

    const q = query(
      collection(db, 'projects', activeProject.id, 'milestones'),
      orderBy('order', 'asc'),
      limit(20)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        setMilestones(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ProjectMilestone, 'id'>),
          }))
        );
      },
      () => {
        setMilestones([]);
      }
    );

    return unsub;
  }, [activeProject?.id, isAdmin]);

  const filtered = projects.filter((p) => {
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      p.title.toLowerCase().includes(term) ||
      p.service.toLowerCase().includes(term) ||
      p.clientName.toLowerCase().includes(term) ||
      (p.clientCompany || '').toLowerCase().includes(term);
    return matchesStatus && matchesSearch;
  });

  const handleToggleMilestone = async (m: ProjectMilestone) => {
    if (!isAdmin || !activeProject) return;
    const nextCompleted = !m.completed;
    const completedCount = milestones.reduce(
      (sum, item) => sum + (item.id === m.id ? (nextCompleted ? 1 : 0) : item.completed ? 1 : 0),
      0
    );
    const pct = milestones.length > 0 ? Math.round((completedCount / milestones.length) * 100) : 0;
    await toggleMilestoneComplete(activeProject.id, m.id, nextCompleted, pct);
  };

  const handleStatusChange = async (newStatus: ProjectStatus) => {
    if (!isAdmin || !activeProject) return;
    setSavingAdmin(true);
    try {
      const updates: Partial<Pick<Project, 'status' | 'progress'>> = { status: newStatus };
      if (newStatus === 'Completed') updates.progress = 100;
      await updateProjectByAdmin(activeProject.id, updates);
    } finally {
      setSavingAdmin(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#5A5A62] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="pl-9 pr-4 py-2 text-sm bg-white border border-[#E4E4E0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] w-60"
            />
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-[#ECECE7] rounded-lg overflow-x-auto">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === s
                    ? 'bg-white text-[#111113] shadow-xs'
                    : 'text-[#5A5A62] hover:text-[#111113]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowNewModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
        >
          <Plus className="w-4 h-4" />
          New Project
        </button>
      </div>

      {/* Table + Side Detail Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div
          className={`${
            activeProject ? 'xl:col-span-7' : 'xl:col-span-12'
          } bg-white border border-[#E4E4E0] rounded-xl overflow-hidden`}
        >
          {loading ? (
            <div className="p-8 space-y-3 animate-pulse">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-10 bg-[#F1F1EE] rounded" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm font-medium text-[#111113] mb-1">No matching projects</p>
              <p className="text-xs text-[#5A5A62] mb-5">
                {projects.length === 0
                  ? 'Submit your first project brief to start tracking deliverables and collaborating.'
                  : 'Try clearing your search or status filter.'}
              </p>
              {projects.length === 0 && (
                <button
                  type="button"
                  onClick={() => setShowNewModal(true)}
                  className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
                >
                  Submit First Project
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E4E4E0] text-left text-xs font-medium text-[#5A5A62] bg-[#FAFAF8]">
                    <th className="py-3 px-4">Project</th>
                    {isAdmin && <th className="py-3 px-4">Client</th>}
                    <th className="py-3 px-4">Service</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Progress</th>
                    <th className="py-3 px-4 text-right">Deadline</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F1EE]">
                  {filtered.map((p) => {
                    const selected = activeProject?.id === p.id;
                    return (
                      <tr
                        key={p.id}
                        onClick={() => onSelectProject(p.id)}
                        className={`cursor-pointer transition-colors ${
                          selected ? 'bg-[#EFF6FF]/70' : 'hover:bg-[#F8F8F6]'
                        }`}
                      >
                        <td className="py-3 px-4 font-medium text-[#111113] max-w-[260px] truncate">
                          {p.title}
                        </td>
                        {isAdmin && (
                          <td className="py-3 px-4 text-[#5A5A62] whitespace-nowrap">
                            {p.clientCompany || p.clientName}
                          </td>
                        )}
                        <td className="py-3 px-4 text-[#5A5A62] whitespace-nowrap">{p.service}</td>
                        <td className={`py-3 px-4 font-medium whitespace-nowrap ${statusTextColor(p.status)}`}>
                          {p.status}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#111113]">
                          {p.progress}%
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#5A5A62] whitespace-nowrap">
                          {p.deadline}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Selected Project Inspector */}
        {activeProject && (
          <aside className="xl:col-span-5 bg-white border border-[#E4E4E0] rounded-xl p-6 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#E4E4E0] pb-4">
              <div className="min-w-0">
                <p className="text-xs text-[#5A5A62] mb-1">
                  {activeProject.service} · {activeProject.budgetLabel}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#111113]">
                  {activeProject.title}
                </h3>
                <p className="text-xs text-[#5A5A62] mt-1">
                  Client: {activeProject.clientName}
                  {activeProject.clientCompany ? ` · ${activeProject.clientCompany}` : ''} · Submitted{' '}
                  {formatTimestamp(activeProject.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectProject(null)}
                aria-label="Close project details"
                className="p-1.5 text-[#5A5A62] hover:text-[#111113] rounded-lg hover:bg-[#F1F1EE] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isAdmin && (
              <div className="grid sm:grid-cols-2 gap-3 pb-4 border-b border-[#E4E4E0]">
                <div>
                  <label className="block text-xs font-medium text-[#5A5A62] mb-1">
                    Project Status
                  </label>
                  <select
                    disabled={savingAdmin}
                    value={activeProject.status}
                    onChange={(e) => handleStatusChange(e.target.value as ProjectStatus)}
                    className="w-full px-3 py-2 text-sm border border-[#E4E4E0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                  >
                    <option value="Submitted">Submitted</option>
                    <option value="In Progress">In Progress</option>
                    <option value="In Review">In Review</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5A5A62] mb-1">
                    Progress ({activeProject.progress}%)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={activeProject.progress}
                    onChange={(e) =>
                      updateProjectByAdmin(activeProject.id, {
                        progress: Number(e.target.value),
                      })
                    }
                    className="w-full mt-2 accent-[#1D4ED8] cursor-pointer"
                  />
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-[#111113]">Overall Completion</span>
                <span className="font-mono text-[#5A5A62] tabular-nums">
                  {activeProject.progress}%
                </span>
              </div>
              <div className="w-full h-2 bg-[#ECECE7] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#1D4ED8] transition-all duration-200"
                  style={{ width: `${activeProject.progress}%` }}
                />
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-[#111113] mb-2">Project Brief</h4>
              <p className="text-sm text-[#5A5A62] leading-relaxed whitespace-pre-wrap">
                {activeProject.description}
              </p>
              {sanitizeUrl(activeProject.referenceUrl) && (
                <a
                  href={sanitizeUrl(activeProject.referenceUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] hover:underline mt-3"
                >
                  Open Reference Brief
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <div>
              <h4 className="text-xs font-semibold text-[#111113] mb-2.5">Milestones</h4>
              {milestones.length === 0 ? (
                <p className="text-xs text-[#5A5A62]">
                  Milestones will appear once your project enters production.
                </p>
              ) : (
                <ul className="space-y-2">
                  {milestones.map((m) => (
                    <li key={m.id}>
                      <button
                        type="button"
                        disabled={!isAdmin}
                        onClick={() => handleToggleMilestone(m)}
                        className={`w-full flex items-center justify-between gap-3 py-2 px-2.5 rounded-lg text-left transition-colors ${
                          isAdmin ? 'hover:bg-[#F8F8F6] cursor-pointer' : 'cursor-default'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {m.completed ? (
                            <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-[#C8C8C2] shrink-0" />
                          )}
                          <span
                            className={`text-sm truncate ${
                              m.completed ? 'text-[#5A5A62] line-through' : 'text-[#111113]'
                            }`}
                          >
                            {m.title}
                          </span>
                        </div>
                        <span className="text-xs font-mono text-[#5A5A62] shrink-0">
                          {m.dueDate}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenChat(activeProject.id)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                Open Project Chat &amp; Files
              </button>
            </div>
          </aside>
        )}
      </div>

      {/* New Project Modal */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowNewModal(false);
          }}
        >
          <div className="bg-white border border-[#E4E4E0] rounded-xl w-full max-w-2xl p-6 sm:p-8 relative my-auto">
            <button
              type="button"
              onClick={() => setShowNewModal(false)}
              aria-label="Close new project modal"
              className="absolute top-4 right-4 p-2 text-[#5A5A62] hover:text-[#111113] rounded-lg hover:bg-[#F1F1EE] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-display text-2xl font-semibold text-[#111113] mb-1">
              Submit a new project
            </h3>
            <p className="text-sm text-[#5A5A62] mb-6">
              We’ll set up your milestone tracker and real-time messaging thread immediately.
            </p>
            <ProjectIntakeForm
              compact
              onRequireAuth={onRequireAuth}
              onSubmitted={(id) => {
                setShowNewModal(false);
                onSelectProject(id);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
