import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { db, handleFirestoreError, OperationType, storage } from './firebase';
import {
  Invoice,
  InvoiceLineItem,
  PortfolioItem,
  Project,
  ProjectService,
  ProjectStatus,
  UserRole,
} from '../types';
import { DEFAULT_MILESTONES, DEFAULT_PORTFOLIO_ITEMS } from './seedData';
import { budgetLabelToNumber, clampText, LIMITS, sanitizeUrl } from './validation';

export async function fetchPublishedPortfolio(): Promise<{
  items: PortfolioItem[];
  source: 'firestore' | 'default';
}> {
  const defaultItems: PortfolioItem[] = DEFAULT_PORTFOLIO_ITEMS.map((item, idx) => ({
    ...item,
    id: `preset-${idx + 1}`,
    authorId: 'agency',
  }));
  if (!db) {
    return { source: 'default', items: defaultItems };
  }
  try {
    const q = query(
      collection(db, 'portfolio'),
      where('published', '==', true),
      limit(24)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return {
        source: 'default',
        items: defaultItems,
      };
    }
    const items = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<PortfolioItem, 'id'>),
    }));
    items.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    return { items, source: 'firestore' };
  } catch {
    return {
      source: 'default',
      items: DEFAULT_PORTFOLIO_ITEMS.map((item, idx) => ({
        ...item,
        id: `preset-${idx + 1}`,
        authorId: 'agency',
      })),
    };
  }
}

export async function fetchAllPortfolioForAdmin(): Promise<PortfolioItem[]> {
  try {
    const q = query(collection(db, 'portfolio'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<PortfolioItem, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'portfolio');
  }
}

export async function seedDefaultPortfolio(adminUid: string): Promise<void> {
  try {
    const batch = writeBatch(db);
    DEFAULT_PORTFOLIO_ITEMS.forEach((item, index) => {
      const refDoc = doc(db, 'portfolio', `case_study_${index + 1}`);
      batch.set(refDoc, {
        title: clampText(item.title, LIMITS.portfolioTitle),
        client: clampText(item.client, LIMITS.portfolioClient),
        category: item.category,
        year: item.year,
        summary: clampText(item.summary, LIMITS.portfolioSummary),
        challenge: clampText(item.challenge || '', LIMITS.portfolioLongText),
        outcome: clampText(item.outcome || '', LIMITS.portfolioLongText),
        metric: clampText(item.metric, LIMITS.portfolioMetric),
        imageUrl: sanitizeUrl(item.imageUrl) || item.imageUrl,
        deliverables: (item.deliverables || []).slice(0, 8),
        liveUrl: sanitizeUrl(item.liveUrl) || '',
        featured: item.featured,
        published: item.published,
        authorId: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'portfolio');
  }
}

export async function savePortfolioItem(
  data: Omit<PortfolioItem, 'id' | 'authorId' | 'createdAt' | 'updatedAt'>,
  authorId: string,
  existingId?: string
): Promise<string> {
  const payload = {
    title: clampText(data.title, LIMITS.portfolioTitle),
    client: clampText(data.client, LIMITS.portfolioClient),
    category: data.category,
    year: clampText(data.year || String(new Date().getFullYear()), 10),
    summary: clampText(data.summary, LIMITS.portfolioSummary),
    challenge: clampText(data.challenge || '', LIMITS.portfolioLongText),
    outcome: clampText(data.outcome || '', LIMITS.portfolioLongText),
    metric: clampText(data.metric, LIMITS.portfolioMetric),
    imageUrl: sanitizeUrl(data.imageUrl) || '',
    deliverables: (data.deliverables || []).map((d) => clampText(d, 60)).filter(Boolean).slice(0, 8),
    liveUrl: sanitizeUrl(data.liveUrl) || '',
    featured: Boolean(data.featured),
    published: Boolean(data.published),
    authorId,
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(db, 'portfolio', existingId), payload);
      return existingId;
    }
    const created = await addDoc(collection(db, 'portfolio'), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return created.id;
  } catch (err) {
    handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, 'portfolio');
  }
}

export async function removePortfolioItem(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'portfolio', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `portfolio/${id}`);
  }
}

export async function createClientProject(params: {
  title: string;
  service: ProjectService;
  budgetLabel: string;
  deadline: string;
  description: string;
  referenceUrl?: string;
  clientId: string;
  clientName: string;
  clientCompany?: string;
  senderRole: UserRole;
}): Promise<string> {
  try {
    const projectRef = doc(collection(db, 'projects'));
    const projectData = {
      title: clampText(params.title, LIMITS.projectTitle),
      service: params.service,
      status: 'Submitted' as ProjectStatus,
      budget: budgetLabelToNumber(params.budgetLabel),
      budgetLabel: clampText(params.budgetLabel, 40),
      deadline: clampText(params.deadline, 32),
      description: clampText(params.description, LIMITS.projectDescription),
      referenceUrl: sanitizeUrl(params.referenceUrl) || '',
      clientId: params.clientId,
      clientName: clampText(params.clientName, LIMITS.displayName),
      clientCompany: clampText(params.clientCompany || '', LIMITS.company),
      assignedLead: 'PixelGrow Studio',
      progress: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(projectRef, projectData);

    // Seed initial message in real-time chat channel
    await addDoc(collection(db, 'projects', projectRef.id, 'messages'), {
      projectId: projectRef.id,
      senderId: params.clientId,
      senderName: clampText(params.clientName, LIMITS.displayName),
      senderRole: params.senderRole,
      text: `Project brief submitted for "${projectData.title}" (${projectData.service}, ${projectData.budgetLabel}). Target deadline: ${projectData.deadline}.`,
      createdAt: serverTimestamp(),
    });

    return projectRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'projects');
  }
}

export async function ensureProjectMilestones(projectId: string, deadline: string): Promise<void> {
  try {
    const existing = await getDocs(query(collection(db, 'projects', projectId, 'milestones'), limit(20)));
    if (!existing.empty) return;
    const batch = writeBatch(db);
    DEFAULT_MILESTONES.forEach((title, idx) => {
      const mRef = doc(db, 'projects', projectId, 'milestones', `milestone_${idx + 1}`);
      batch.set(mRef, {
        title,
        dueDate: idx === DEFAULT_MILESTONES.length - 1 ? deadline : 'TBD',
        completed: false,
        order: idx + 1,
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `projects/${projectId}/milestones`);
  }
}

export async function updateProjectByAdmin(
  projectId: string,
  updates: Partial<Pick<Project, 'status' | 'progress' | 'assignedLead' | 'deadline'>>
): Promise<void> {
  try {
    await updateDoc(doc(db, 'projects', projectId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `projects/${projectId}`);
  }
}

export async function toggleMilestoneComplete(
  projectId: string,
  milestoneId: string,
  completed: boolean,
  newProgress: number
): Promise<void> {
  try {
    await updateDoc(doc(db, 'projects', projectId, 'milestones', milestoneId), {
      completed,
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'projects', projectId), {
      progress: Math.max(0, Math.min(100, Math.round(newProgress))),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `projects/${projectId}/milestones/${milestoneId}`);
  }
}

export async function addProjectMessage(params: {
  projectId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  attachment?: {
    name: string;
    url: string;
    type: string;
    size: number;
  };
}): Promise<void> {
  try {
    const payload: Record<string, unknown> = {
      projectId: params.projectId,
      senderId: params.senderId,
      senderName: clampText(params.senderName, LIMITS.displayName),
      senderRole: params.senderRole,
      text: clampText(params.text, LIMITS.messageText),
      createdAt: serverTimestamp(),
    };

    if (params.attachment) {
      payload.attachmentName = clampText(params.attachment.name, 160);
      payload.attachmentUrl = sanitizeUrl(params.attachment.url) || '';
      payload.attachmentType = clampText(params.attachment.type || 'application/octet-stream', 100);
      payload.attachmentSize = params.attachment.size;
    }

    await addDoc(collection(db, 'projects', params.projectId, 'messages'), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `projects/${params.projectId}/messages`);
  }
}

export function uploadProjectFile(
  projectId: string,
  file: File,
  onProgress: (pct: number) => void
): Promise<{ name: string; url: string; type: string; size: number }> {
  return new Promise((resolve, reject) => {
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100);
    const storageRef = ref(storage, `projects/${projectId}/files/${Date.now()}_${cleanName}`);
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type || 'application/octet-stream',
    });

    task.on(
      'state_changed',
      (snapshot) => {
        const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        onProgress(pct);
      },
      (error) => reject(error),
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve({
            name: file.name.slice(0, 160),
            url,
            type: file.type || 'application/octet-stream',
            size: file.size,
          });
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

export function uploadPortfolioImage(
  file: File,
  onProgress: (pct: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100);
    const storageRef = ref(storage, `portfolio/${Date.now()}_${cleanName}`);
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type || 'image/jpeg',
    });
    task.on(
      'state_changed',
      (snap) => onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)),
      (err) => reject(err),
      async () => {
        try {
          resolve(await getDownloadURL(task.snapshot.ref));
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

export async function createInvoiceWithItems(params: {
  invoiceNumber: string;
  project: Project;
  issueDate: string;
  dueDate: string;
  taxRate: number;
  notes: string;
  items: InvoiceLineItem[];
  createdBy: string;
}): Promise<string> {
  try {
    const validItems = params.items.filter((i) => i.description.trim().length >= 2 && i.quantity > 0);
    const subtotal = Number(
      validItems.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0).toFixed(2)
    );
    const taxAmount = Number(((subtotal * params.taxRate) / 100).toFixed(2));
    const total = Number((subtotal + taxAmount).toFixed(2));

    const invRef = doc(collection(db, 'invoices'));
    await setDoc(invRef, {
      invoiceNumber: clampText(params.invoiceNumber, 32),
      projectId: params.project.id,
      projectTitle: clampText(params.project.title, LIMITS.projectTitle),
      clientId: params.project.clientId,
      clientName: clampText(params.project.clientName, LIMITS.displayName),
      clientCompany: clampText(params.project.clientCompany || '', LIMITS.company),
      status: 'Unpaid',
      issueDate: clampText(params.issueDate, 32),
      dueDate: clampText(params.dueDate, 32),
      subtotal,
      taxRate: params.taxRate,
      taxAmount,
      total,
      notes: clampText(params.notes, LIMITS.invoiceNotes),
      createdBy: params.createdBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const batch = writeBatch(db);
    validItems.forEach((item, index) => {
      const itemRef = doc(db, 'invoices', invRef.id, 'items', `item_${index + 1}`);
      batch.set(itemRef, {
        description: clampText(item.description, 200),
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
        amount: Number((item.quantity * item.unitPrice).toFixed(2)),
      });
    });
    await batch.commit();

    return invRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'invoices');
  }
}

export async function fetchInvoiceItems(invoiceId: string): Promise<InvoiceLineItem[]> {
  try {
    const snap = await getDocs(query(collection(db, 'invoices', invoiceId, 'items'), limit(50)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as InvoiceLineItem) }));
  } catch {
    return [];
  }
}

export async function recordInvoicePayment(params: {
  invoiceId: string;
  paymentMethod: string;
  paymentReference: string;
}): Promise<void> {
  try {
    await updateDoc(doc(db, 'invoices', params.invoiceId), {
      status: 'Paid',
      paymentMethod: clampText(params.paymentMethod, 60),
      paymentReference: clampText(params.paymentReference, 120),
      paidAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `invoices/${params.invoiceId}`);
  }
}

export async function updateInvoiceStatusByAdmin(
  invoiceId: string,
  status: Invoice['status']
): Promise<void> {
  try {
    const payload: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (status === 'Paid') {
      payload.paidAt = serverTimestamp();
      payload.paymentMethod = 'Marked Paid by Admin';
      payload.paymentReference = `MANUAL-${Date.now().toString().slice(-6)}`;
    }
    await updateDoc(doc(db, 'invoices', invoiceId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `invoices/${invoiceId}`);
  }
}

export async function fetchAllClientsForAdmin(): Promise<{ uid: string; displayName: string; company?: string }[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users'), orderBy('displayName'), limit(100)));
    return snap.docs.map((d) => {
      const data = d.data() as { displayName?: string; company?: string };
      return {
        uid: d.id,
        displayName: data.displayName || 'Client',
        company: data.company || '',
      };
    });
  } catch {
    return [];
  }
}
