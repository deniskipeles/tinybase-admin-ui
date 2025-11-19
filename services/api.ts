
import { MOCK_COLLECTIONS, MOCK_RECORDS, MOCK_LOGS } from '../constants';
import { Collection, Record, SystemLog } from '../types';

// Helpers
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
  auth: {
    login: async (email: string, password: string) => {
      await delay(800);
      if (email === 'admin@tinybase.io' && password === 'password') {
        return { 
          token: 'fake_jwt_token_123', 
          user: { id: 'admin_1', email, lastActive: new Date().toISOString() } 
        };
      }
      throw new Error('Invalid credentials');
    },
    logout: async () => {
      await delay(300);
      return true;
    }
  },

  collections: {
    list: async (): Promise<Collection[]> => {
      await delay(400);
      return [...MOCK_COLLECTIONS];
    },
    get: async (id: string): Promise<Collection | undefined> => {
      await delay(200);
      return MOCK_COLLECTIONS.find(c => c.id === id || c.name === id);
    },
    create: async (data: Partial<Collection>): Promise<Collection> => {
      await delay(600);
      const newCol = {
        ...data,
        id: `col_${Math.random().toString(36).substr(2, 9)}`,
        created: new Date().toISOString(),
        updated: new Date().toISOString()
      } as Collection;
      MOCK_COLLECTIONS.push(newCol);
      return newCol;
    },
    delete: async (id: string): Promise<void> => {
      await delay(500);
      const idx = MOCK_COLLECTIONS.findIndex(c => c.id === id);
      if (idx > -1) MOCK_COLLECTIONS.splice(idx, 1);
    }
  },

  records: {
    list: async (collectionId: string, page = 1, perPage = 20): Promise<{ items: Record[], totalItems: number }> => {
      await delay(300);
      const col = MOCK_COLLECTIONS.find(c => c.id === collectionId || c.name === collectionId);
      if (!col) throw new Error("Collection not found");
      
      const items = MOCK_RECORDS.filter(r => r.collectionName === col.name || r.collectionId === col.id);
      return {
        items: items.slice((page - 1) * perPage, page * perPage),
        totalItems: items.length
      };
    },
    create: async (collectionId: string, data: any): Promise<Record> => {
      await delay(500);
      const col = MOCK_COLLECTIONS.find(c => c.id === collectionId);
      const newRecord: Record = {
        id: `rec_${Math.random().toString(36).substr(2, 9)}`,
        collectionId: collectionId,
        collectionName: col?.name || 'unknown',
        created: new Date().toISOString(),
        updated: new Date().toISOString(),
        ...data
      };
      MOCK_RECORDS.push(newRecord);
      return newRecord;
    },
    update: async (collectionId: string, id: string, data: any): Promise<Record> => {
      await delay(400);
      const idx = MOCK_RECORDS.findIndex(r => r.id === id);
      if (idx === -1) throw new Error("Record not found");
      
      const updated = {
        ...MOCK_RECORDS[idx],
        ...data,
        updated: new Date().toISOString()
      };
      MOCK_RECORDS[idx] = updated;
      return updated;
    },
    delete: async (id: string): Promise<void> => {
      await delay(400);
      const idx = MOCK_RECORDS.findIndex(r => r.id === id);
      if (idx > -1) MOCK_RECORDS.splice(idx, 1);
    }
  },

  logs: {
    list: async (): Promise<SystemLog[]> => {
      await delay(200);
      return [...MOCK_LOGS].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }
  }
};
