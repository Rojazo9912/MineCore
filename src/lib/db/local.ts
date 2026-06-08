import Dexie, { type EntityTable } from 'dexie';

// Tipos para el almacenamiento local offline
export interface LocalFrontReport {
  localId: string;
  frontId: string;
  shiftId: string;
  date: string;
  advanceMeters: number;
  totalHoles: number;
  chargedHoles: number;
  blastCount: number;
  observations: string;
  signatureData: string;
  status: 'draft' | 'saved' | 'syncing' | 'synced' | 'error';
  syncAttempts: number;
  createdAt: string;
  updatedAt: string;
}

export interface LocalExplosiveRecord {
  localId: string;
  reportLocalId?: string;
  shiftId: string;
  frontId: string;
  productName: string;
  unit: string;
  lotNumber: string;
  quantityRequested: number;
  quantityUsed: number;
  quantityReturned: number;
  status: 'draft' | 'saved' | 'syncing' | 'synced' | 'error';
  syncAttempts: number;
  createdAt: string;
}

export interface LocalChecklist {
  localId: string;
  templateId: string;
  equipmentId: string;
  shiftId: string;
  operatorId: string;
  date: string;
  signatureData: string;
  items: LocalChecklistItem[];
  status: 'draft' | 'saved' | 'syncing' | 'synced' | 'error';
  syncAttempts: number;
  createdAt: string;
}

export interface LocalChecklistItem {
  itemKey: string;
  label: string;
  isCritical: boolean;
  status: 'ok' | 'fail' | 'na';
  photoLocalKey?: string;
  notes: string;
}

export interface LocalDowntime {
  localId: string;
  equipmentId: string;
  shiftId: string;
  frontId?: string;
  reasonCode: string;
  reasonLabel: string;
  description: string;
  startTime: string;
  endTime?: string;
  status: 'draft' | 'saved' | 'syncing' | 'synced' | 'error';
  syncAttempts: number;
  createdAt: string;
}

export interface SyncQueueItem {
  id?: number;
  tableName: string;
  action: 'insert' | 'update' | 'delete';
  localId: string;
  payload: object;
  attempts: number;
  lastError?: string;
  createdAt: string;
}

export interface LocalPhoto {
  localKey: string;
  blob: Blob;
  mimeType: string;
  createdAt: string;
}

class AntigravityDB extends Dexie {
  frontReports!: EntityTable<LocalFrontReport, 'localId'>;
  explosiveRecords!: EntityTable<LocalExplosiveRecord, 'localId'>;
  checklists!: EntityTable<LocalChecklist, 'localId'>;
  downtimes!: EntityTable<LocalDowntime, 'localId'>;
  syncQueue!: EntityTable<SyncQueueItem, 'id'>;
  photos!: EntityTable<LocalPhoto, 'localKey'>;

  constructor() {
    super('antigravity-offline');
    this.version(1).stores({
      frontReports: 'localId, shiftId, frontId, date, status',
      explosiveRecords: 'localId, shiftId, frontId, status',
      checklists: 'localId, shiftId, equipmentId, status',
      downtimes: 'localId, shiftId, equipmentId, status',
      syncQueue: '++id, tableName, localId, createdAt',
      photos: 'localKey, createdAt',
    });
  }
}

export const localDB = new AntigravityDB();

// Helpers para generación de IDs y cola
export function generateLocalId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export async function getPendingSyncCount(): Promise<number> {
  return await localDB.syncQueue.count();
}

export async function addToSyncQueue(
  tableName: string,
  action: 'insert' | 'update' | 'delete',
  localId: string,
  payload: object
): Promise<void> {
  await localDB.syncQueue.add({
    tableName,
    action,
    localId,
    payload,
    attempts: 0,
    createdAt: new Date().toISOString(),
  });
}
