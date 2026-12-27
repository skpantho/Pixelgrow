export const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]+$/;

export const LIMITS = {
  displayName: 100,
  company: 120,
  email: 160,
  phone: 40,
  billingAddress: 240,
  portfolioTitle: 100,
  portfolioClient: 80,
  portfolioSummary: 320,
  portfolioLongText: 1200,
  portfolioMetric: 80,
  projectTitle: 120,
  projectDescription: 2000,
  milestoneTitle: 120,
  messageText: 2000,
  invoiceNotes: 500,
  maxFileBytes: 15 * 1024 * 1024,
  url: 400,
} as const;

export function sanitizeUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function clampText(raw: string, max: number): string {
  return raw.trim().slice(0, max);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatTimestamp(value: unknown): string {
  if (!value) return 'Just now';
  try {
    if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
      const date = (value as { toDate: () => Date }).toDate();
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
    if (typeof value === 'string' || typeof value === 'number') {
      const d = new Date(value);
      if (!Number.isNaN(d.getTime())) {
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      }
    }
  } catch {
    return 'Recently';
  }
  return 'Recently';
}

export function formatChatTime(value: unknown): string {
  if (!value) return 'Sending...';
  try {
    if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
      const date = (value as { toDate: () => Date }).toDate();
      return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    }
    if (typeof value === 'string' || typeof value === 'number') {
      const d = new Date(value);
      if (!Number.isNaN(d.getTime())) {
        return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      }
    }
  } catch {
    return '';
  }
  return '';
}

export function budgetLabelToNumber(label: string): number {
  switch (label) {
    case '$2,500 – $5,000':
      return 3750;
    case '$5,000 – $12,000':
      return 8500;
    case '$12,000 – $25,000':
      return 18500;
    case '$25,000+':
      return 30000;
    default:
      return 5000;
  }
}

export const ALLOWED_UPLOAD_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'application/pdf',
  'application/zip',
  'application/x-zip-compressed',
  'text/plain',
  'text/csv',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/postscript',
]);

export function validateUploadFile(file: File): string | null {
  if (file.size > LIMITS.maxFileBytes) {
    return 'File exceeds the 15 MB limit.';
  }
  if (file.type && !ALLOWED_UPLOAD_TYPES.has(file.type)) {
    return 'Supported files: images, PDF, ZIP, DOCX, PPTX, CSV, TXT, and AI/EPS.';
  }
  return null;
}

export function generateInvoiceNumber(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `INV-${year}-${suffix}`;
}
