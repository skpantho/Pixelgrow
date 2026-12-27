import React, { useEffect, useRef, useState } from 'react';
import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import {
  Send,
  Paperclip,
  FileText,
  Download,
  Loader2,
  X,
  MessageSquare,
} from 'lucide-react';
import { db } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { addProjectMessage, uploadProjectFile } from '../../lib/firestoreService';
import { ChatMessage, Project } from '../../types';
import {
  formatChatTime,
  formatFileSize,
  sanitizeUrl,
  validateUploadFile,
} from '../../lib/validation';
import { SafeImage } from '../SafeImage';

interface PortalChatProps {
  projects: Project[];
  selectedProjectId: string | null;
  onSelectProject: (id: string) => void;
}

export const PortalChat: React.FC<PortalChatProps> = ({
  projects,
  selectedProjectId,
  onSelectProject,
}) => {
  const { user, profile, isAdmin } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [draftText, setDraftText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const activeProject =
    projects.find((p) => p.id === selectedProjectId) || projects[0] || null;

  useEffect(() => {
    if (!selectedProjectId && projects[0]) {
      onSelectProject(projects[0].id);
    }
  }, [projects, selectedProjectId, onSelectProject]);

  useEffect(() => {
    if (!user || !activeProject || !db) {
      setMessages([]);
      return;
    }

    setLoadingMsgs(true);
    setChatError(null);

    const q = query(
      collection(db, 'projects', activeProject.id, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(150)
    );

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ChatMessage, 'id'>),
        }));
        setMessages(list);
        setLoadingMsgs(false);
        requestAnimationFrame(() => {
          bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
        });
      },
      (err) => {
        setLoadingMsgs(false);
        const msg = err.message || '';
        if (msg.includes('permission-denied') || msg.includes('Missing or insufficient permissions')) {
          setChatError('Chat access requires published Firestore security rules for your project.');
        } else {
          setChatError('Unable to load real-time messages right now.');
        }
      }
    );

    return unsubscribe;
  }, [user, activeProject?.id]);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validationErr = validateUploadFile(file);
    if (validationErr) {
      setChatError(validationErr);
      e.target.value = '';
      return;
    }
    setChatError(null);
    setSelectedFile(file);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !activeProject) return;
    const trimmed = draftText.trim();
    if (!trimmed && !selectedFile) return;

    setSending(true);
    setChatError(null);

    try {
      let attachment:
        | { name: string; url: string; type: string; size: number }
        | undefined;

      if (selectedFile) {
        setUploadPct(5);
        try {
          attachment = await uploadProjectFile(activeProject.id, selectedFile, setUploadPct);
        } catch (uploadErr) {
          const msg = uploadErr instanceof Error ? uploadErr.message : String(uploadErr);
          if (msg.includes('storage/unauthorized') || msg.includes('permission')) {
            setChatError(
              'File upload blocked. Publish the included storage.rules in Firebase Console → Storage → Rules.'
            );
          } else {
            setChatError('File upload failed. Check that Firebase Storage is enabled for this project.');
          }
          setUploadPct(null);
          setSending(false);
          return;
        }
      }

      await addProjectMessage({
        projectId: activeProject.id,
        senderId: user.uid,
        senderName: profile?.displayName || user.displayName || user.email?.split('@')[0] || 'User',
        senderRole: isAdmin ? 'admin' : 'client',
        text: trimmed || (attachment ? `Shared file: ${attachment.name}` : ''),
        attachment,
      });

      setDraftText('');
      setSelectedFile(null);
      setUploadPct(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch {
      setChatError('Message could not be delivered. Please try again.');
    } finally {
      setSending(false);
      setUploadPct(null);
    }
  };

  const sharedFiles = messages.filter((m) => m.attachmentUrl && sanitizeUrl(m.attachmentUrl));

  if (projects.length === 0) {
    return (
      <div className="bg-white border border-[#E4E4E0] rounded-xl p-12 text-center">
        <MessageSquare className="w-8 h-8 text-[#5A5A62] mx-auto mb-3 opacity-60" strokeWidth={1.5} />
        <h3 className="font-display text-lg font-semibold text-[#111113] mb-1">
          No active project channels yet
        </h3>
        <p className="text-sm text-[#5A5A62] max-w-md mx-auto">
          Once a project brief is submitted, its dedicated real-time chatroom and shared file vault appear here automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 h-[calc(100vh-148px)] min-h-[540px]">
      {/* Channel Selector */}
      <aside className="xl:col-span-3 bg-white border border-[#E4E4E0] rounded-xl flex flex-col overflow-hidden">
        <div className="px-4 py-3.5 border-b border-[#E4E4E0]">
          <h3 className="font-display text-sm font-semibold text-[#111113]">Project Channels</h3>
          <p className="text-xs text-[#5A5A62] mt-0.5 tabular-nums">{projects.length} total</p>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-[#F1F1EE]">
          {projects.map((p) => {
            const active = activeProject?.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectProject(p.id)}
                className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                  active ? 'bg-[#EFF6FF]' : 'hover:bg-[#F8F8F6]'
                }`}
              >
                <p
                  className={`text-sm font-medium truncate ${
                    active ? 'text-[#1D4ED8]' : 'text-[#111113]'
                  }`}
                >
                  {p.title}
                </p>
                <p className="text-xs text-[#5A5A62] mt-0.5 truncate">
                  {p.clientCompany || p.clientName} · {p.status}
                </p>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Live Thread */}
      <section className="xl:col-span-6 bg-white border border-[#E4E4E0] rounded-xl flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E4E4E0] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-display text-base font-semibold text-[#111113] truncate">
              {activeProject?.title}
            </h3>
            <p className="text-xs text-[#5A5A62] truncate">
              {activeProject?.service} · Real-time messaging with file sharing
            </p>
          </div>
          <span className="text-xs font-mono text-[#5A5A62] whitespace-nowrap shrink-0">
            {activeProject?.status}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#FAFAF8]">
          {loadingMsgs ? (
            <div className="flex items-center justify-center h-full text-sm text-[#5A5A62]">
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
              Loading conversation...
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-6">
              <p className="text-sm font-medium text-[#111113]">Start the conversation</p>
              <p className="text-xs text-[#5A5A62] mt-1">
                Share notes, copy feedback, PDF briefs, or design assets directly with your team.
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = msg.senderId === user?.uid;
              const safeAttachmentUrl = sanitizeUrl(msg.attachmentUrl);
              const isImg = msg.attachmentType?.startsWith('image/');

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-2 text-[11px] text-[#5A5A62] mb-1 px-1">
                    <span className="font-medium text-[#111113]/80">{msg.senderName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{msg.senderRole === 'admin' ? 'Agency Team' : 'Client'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{formatChatTime(msg.createdAt)}</span>
                  </div>

                  <div
                    className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                      isMine
                        ? 'bg-[#1D4ED8] text-white'
                        : 'bg-white border border-[#E4E4E0] text-[#111113]'
                    }`}
                  >
                    {msg.text && <p className="whitespace-pre-wrap break-words">{msg.text}</p>}

                    {safeAttachmentUrl && (
                      <div className={msg.text ? 'mt-3 pt-2.5 border-t border-current/15' : ''}>
                        {isImg ? (
                          <a
                            href={safeAttachmentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block rounded-lg overflow-hidden max-w-[260px] mb-1.5"
                          >
                            <SafeImage
                              src={safeAttachmentUrl}
                              alt={msg.attachmentName || 'Shared image'}
                              className="w-full max-h-[200px] object-cover"
                            />
                          </a>
                        ) : null}
                        <a
                          href={safeAttachmentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-2 text-xs font-medium underline underline-offset-2 ${
                            isMine ? 'text-white' : 'text-[#1D4ED8]'
                          }`}
                        >
                          <FileText className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate max-w-[200px]">
                            {msg.attachmentName || 'Download attachment'}
                          </span>
                          {msg.attachmentSize ? (
                            <span className="opacity-75 font-mono">
                              ({formatFileSize(msg.attachmentSize)})
                            </span>
                          ) : null}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSend} className="p-4 border-t border-[#E4E4E0] bg-white space-y-2.5">
          {chatError && (
            <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2">
              {chatError}
            </p>
          )}

          {selectedFile && (
            <div className="flex items-center justify-between gap-3 px-3 py-2 bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                <span className="font-medium text-[#111113] truncate">{selectedFile.name}</span>
                <span className="text-[#5A5A62] font-mono shrink-0">
                  {formatFileSize(selectedFile.size)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                aria-label="Remove attachment"
                className="text-[#5A5A62] hover:text-[#111113] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {uploadPct !== null && (
            <div className="w-full bg-[#ECECE7] rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-[#1D4ED8] h-full transition-all duration-150"
                style={{ width: `${uploadPct}%` }}
              />
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleFilePick}
              accept="image/*,.pdf,.zip,.txt,.csv,.docx,.pptx,.eps,.ai"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={sending}
              title="Attach file (up to 15 MB)"
              aria-label="Attach file"
              className="p-2.5 text-[#5A5A62] hover:text-[#111113] hover:bg-[#F1F1EE] border border-[#E4E4E0] rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <Paperclip className="w-4 h-4" />
            </button>
            <input
              type="text"
              maxLength={2000}
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              placeholder="Write a message or drop a design update..."
              className="flex-1 px-3.5 py-2.5 text-sm border border-[#E4E4E0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            />
            <button
              type="submit"
              disabled={sending || (!draftText.trim() && !selectedFile)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
        </form>
      </section>

      {/* Shared Files Vault */}
      <aside className="xl:col-span-3 bg-white border border-[#E4E4E0] rounded-xl flex flex-col overflow-hidden">
        <div className="px-4 py-3.5 border-b border-[#E4E4E0]">
          <h3 className="font-display text-sm font-semibold text-[#111113]">Shared Files</h3>
          <p className="text-xs text-[#5A5A62] mt-0.5 tabular-nums">
            {sharedFiles.length} {sharedFiles.length === 1 ? 'file' : 'files'}
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {sharedFiles.length === 0 ? (
            <p className="text-xs text-[#5A5A62] p-3 leading-relaxed">
              Attachments uploaded in this chat thread (briefs, PDFs, proofs, images) will stay organized here for easy download.
            </p>
          ) : (
            sharedFiles.map((file) => {
              const safeUrl = sanitizeUrl(file.attachmentUrl);
              return (
                <a
                  key={file.id}
                  href={safeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start justify-between gap-2 p-2.5 rounded-lg border border-[#E4E4E0] hover:bg-[#F8F8F6] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#111113] truncate">
                      {file.attachmentName || 'Attachment'}
                    </p>
                    <p className="text-[11px] text-[#5A5A62] mt-0.5">
                      {file.senderName}
                      {file.attachmentSize ? ` · ${formatFileSize(file.attachmentSize)}` : ''}
                    </p>
                  </div>
                  <Download className="w-3.5 h-3.5 text-[#5A5A62] shrink-0 mt-0.5" />
                </a>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
};
