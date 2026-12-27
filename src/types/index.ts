export type UserRole = 'client' | 'admin';

export type PortfolioCategory =
  | 'Brand Identity'
  | 'Digital Marketing'
  | 'Graphic Design'
  | 'Web Design';

export type ProjectService =
  | 'Brand Identity'
  | 'Digital Marketing'
  | 'Graphic Design'
  | 'Web Design'
  | 'Full Retainer';

export type ProjectStatus = 'Submitted' | 'In Progress' | 'In Review' | 'Completed';

export type InvoiceStatus = 'Unpaid' | 'Paid' | 'Overdue';

export interface UserProfile {
  uid: string;
  displayName: string;
  company?: string;
  role: UserRole;
  photoURL?: string;
  email?: string;
  phone?: string;
  billingAddress?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PortfolioItem {
  id: string;
  title: string;
  client: string;
  category: PortfolioCategory;
  year: string;
  summary: string;
  challenge?: string;
  outcome?: string;
  metric: string;
  imageUrl: string;
  deliverables?: string[];
  liveUrl?: string;
  featured: boolean;
  published: boolean;
  authorId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Project {
  id: string;
  title: string;
  service: ProjectService;
  status: ProjectStatus;
  budget: number;
  budgetLabel: string;
  deadline: string;
  description: string;
  referenceUrl?: string;
  clientId: string;
  clientName: string;
  clientCompany?: string;
  assignedLead: string;
  progress: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
  order: number;
  updatedAt?: unknown;
}

export interface ChatMessage {
  id: string;
  projectId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  attachmentName?: string;
  attachmentUrl?: string;
  attachmentType?: string;
  attachmentSize?: number;
  createdAt?: unknown;
}

export interface InvoiceLineItem {
  id?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  projectId: string;
  projectTitle: string;
  clientId: string;
  clientName: string;
  clientCompany?: string;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  notes?: string;
  paymentMethod?: string;
  paymentReference?: string;
  paidAt?: unknown;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}
