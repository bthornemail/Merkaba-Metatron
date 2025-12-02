/**
 * IndexedDB Storage for Logos State
 * 
 * Stores user state, polyhedra data, and conversation history
 * Uses polynomial identity structure for state verification (replaces Merkle trees)
 */

export interface UserState {
  userId: string;
  currentPolyhedron: string;
  fanoPoint: string;
  timestamp: number;
  polynomialRoot?: string;  // Polynomial identity commitment root
}

export interface ConversationEntry {
  id: string;
  input: string;
  response: string;
  timestamp: number;
}

export class LogosStateDB {
  private dbName = 'logos-metaverse';
  private version = 1;
  private db: IDBDatabase | null = null;

  async open(): Promise<IDBDatabase> {
    if (this.db) {
      return this.db;
    }

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Store for user state
        if (!db.objectStoreNames.contains('userState')) {
          const userStateStore = db.createObjectStore('userState', { keyPath: 'userId' });
          userStateStore.createIndex('polynomialRoot', 'polynomialRoot', { unique: false });
        }

        // Store for polyhedra
        if (!db.objectStoreNames.contains('polyhedra')) {
          db.createObjectStore('polyhedra', { keyPath: 'name' });
        }

        // Store for conversation history
        if (!db.objectStoreNames.contains('conversations')) {
          const conversationStore = db.createObjectStore('conversations', { keyPath: 'id', autoIncrement: true });
          conversationStore.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };

      request.onsuccess = (event) => {
        this.db = (event.target as IDBOpenDBRequest).result;
        resolve(this.db);
      };

      request.onerror = () => {
        reject(new Error('Failed to open IndexedDB'));
      };
    });
  }

  async saveUserState(userId: string, state: Partial<UserState>): Promise<void> {
    const db = await this.open();
    const tx = db.transaction(['userState'], 'readwrite');
    const store = tx.objectStore('userState');
    
    const userState: UserState = {
      userId,
      currentPolyhedron: state.currentPolyhedron || 'point',
      fanoPoint: state.fanoPoint || 'e1',
      timestamp: Date.now(),
      polynomialRoot: state.polynomialRoot,
      ...state
    };

    await store.put(userState);
  }

  /**
   * Save polynomial identity commitment
   */
  async savePolynomialCommitment(userId: string, polynomialRoot: string): Promise<void> {
    const db = await this.open();
    const tx = db.transaction(['userState'], 'readwrite');
    const store = tx.objectStore('userState');
    
    // Get existing state or create new
    const existing = await this.getUserState(userId);
    const userState: UserState = {
      userId,
      currentPolyhedron: existing?.currentPolyhedron || 'point',
      fanoPoint: existing?.fanoPoint || 'e1',
      timestamp: Date.now(),
      polynomialRoot
    };

    await store.put(userState);
  }

  /**
   * Get polynomial identity commitment
   */
  async getPolynomialCommitment(userId: string): Promise<string | null> {
    const userState = await this.getUserState(userId);
    return userState?.polynomialRoot || null;
  }

  /**
   * Query user states by polynomial root
   */
  async getUserStatesByPolynomialRoot(polynomialRoot: string): Promise<UserState[]> {
    const db = await this.open();
    const tx = db.transaction(['userState'], 'readonly');
    const store = tx.objectStore('userState');
    const index = store.index('polynomialRoot');
    
    return new Promise((resolve, reject) => {
      const request = index.getAll(polynomialRoot);
      request.onsuccess = () => {
        resolve(request.result || []);
      };
      request.onerror = () => {
        reject(new Error('Failed to query by polynomial root'));
      };
    });
  }

  async getUserState(userId: string): Promise<UserState | null> {
    const db = await this.open();
    const tx = db.transaction(['userState'], 'readonly');
    const store = tx.objectStore('userState');
    
    return new Promise((resolve, reject) => {
      const request = store.get(userId);
      request.onsuccess = () => {
        resolve(request.result || null);
      };
      request.onerror = () => {
        reject(new Error('Failed to get user state'));
      };
    });
  }

  async saveConversation(input: string, response: string): Promise<void> {
    const db = await this.open();
    const tx = db.transaction(['conversations'], 'readwrite');
    const store = tx.objectStore('conversations');
    
    const entry: ConversationEntry = {
      id: `${Date.now()}-${Math.random()}`,
      input,
      response,
      timestamp: Date.now()
    };

    await store.add(entry);
  }

  async getConversationHistory(limit: number = 50): Promise<ConversationEntry[]> {
    const db = await this.open();
    const tx = db.transaction(['conversations'], 'readonly');
    const store = tx.objectStore('conversations');
    const index = store.index('timestamp');
    
    return new Promise((resolve, reject) => {
      const request = index.openCursor(null, 'prev');
      const entries: ConversationEntry[] = [];
      
      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result;
        if (cursor && entries.length < limit) {
          entries.push(cursor.value);
          cursor.continue();
        } else {
          resolve(entries);
        }
      };
      
      request.onerror = () => {
        reject(new Error('Failed to get conversation history'));
      };
    });
  }
}


