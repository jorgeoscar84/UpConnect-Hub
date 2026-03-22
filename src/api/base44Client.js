// Mock Adapter for localized execution without Base44 proprietary infrastructure

// Helper to simulate network latency
const delay = (ms = 100) => new Promise(resolve => setTimeout(resolve, ms));

const ADMIN_EMAIL = 'Jorgeoscar84@gmail.com';
const ADMIN_PASSWORD = '12345678*@';

const DEFAULT_ADMIN_USER = {
  id: 'admin-mock-123',
  email: ADMIN_EMAIL,
  role: 'admin',
  full_name: 'Jorge Oscar',
  first_name: 'Jorge',
  last_name: 'Oscar'
};

// Auto-create a default session so the app loads without login
if (!localStorage.getItem('mock_user_session')) {
  localStorage.setItem('mock_user_session', JSON.stringify(DEFAULT_ADMIN_USER));
}

// Simple entity mocker using LocalStorage
class MockEntity {
  constructor(name) {
    this.name = name;
  }

  get data() {
    const raw = localStorage.getItem(`mock_db_${this.name}`);
    if (!raw) return [];
    try { return JSON.parse(raw); } catch { return []; }
  }

  set data(items) {
    localStorage.setItem(`mock_db_${this.name}`, JSON.stringify(items));
  }

  async filter(searchParams = {}, sort = null, limit = 50) {
    await delay();
    let current = this.data;
    
    // Basic filter
    for (const [key, val] of Object.entries(searchParams)) {
      current = current.filter(item => item[key] === val);
    }
    
    // Reverse sort if string starts with '-'
    if (sort) {
      const isDesc = sort.startsWith('-');
      const field = isDesc ? sort.substring(1) : sort;
      current.sort((a, b) => {
        if (a[field] < b[field]) return isDesc ? 1 : -1;
        if (a[field] > b[field]) return isDesc ? -1 : 1;
        return 0;
      });
    }

    return current.slice(0, limit);
  }

  // list(sort, limit) — like filter but without search params
  async list(sort = null, limit = 50) {
    return this.filter({}, sort, limit);
  }

  async create(payload) {
    await delay();
    const items = this.data;
    const newItem = { id: crypto.randomUUID(), created_date: new Date().toISOString(), ...payload };
    items.push(newItem);
    this.data = items;
    return newItem;
  }

  async update(id, payload) {
    await delay();
    const items = this.data;
    const index = items.findIndex(item => item.id === id);
    if (index === -1) throw new Error('Not found');
    
    items[index] = { ...items[index], ...payload, updated_date: new Date().toISOString() };
    this.data = items;
    return items[index];
  }

  async delete(id) {
    await delay();
    const items = this.data;
    this.data = items.filter(item => item.id !== id);
    return true;
  }
}

// Proxied entities mapper to allow dynamic entities (base44.entities.Resource, base44.entities.Custom, etc)
const entitiesProxy = new Proxy({}, {
  get: function(target, prop) {
    if (!target[prop]) {
      target[prop] = new MockEntity(prop);
    }
    return target[prop];
  }
});

// The simulated SDK client
export const base44 = {
  auth: {
    // login method (used by login form)
    async login(email, password) {
      await delay(300);
      if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        localStorage.setItem('mock_user_session', JSON.stringify(DEFAULT_ADMIN_USER));
        return DEFAULT_ADMIN_USER;
      }
      throw new Error('Credenciales inválidas. Use Jorgeoscar84@gmail.com y 12345678*@');
    },

    // me() — called by AuthContext.checkUserAuth to get the current user
    async me() {
      await delay(100);
      const session = localStorage.getItem('mock_user_session');
      if (session) {
        try {
          return JSON.parse(session);
        } catch {
          throw { status: 401, message: 'Invalid session' };
        }
      }
      throw { status: 401, message: 'Not authenticated' };
    },

    // getCurrentUser — alias for me()
    async getCurrentUser() {
      return this.me();
    },

    // logout — clears the session
    async logout() {
      await delay(100);
      localStorage.removeItem('mock_user_session');
      // Don't reload in local mode, just clear the session
      console.log('[Mock] Session cleared. Reload the page to log in again.');
    },

    // redirectToLogin — no-op in local mode (called by AuthContext.navigateToLogin)
    redirectToLogin(returnUrl) {
      console.log('[Mock] redirectToLogin called. In local mode, refreshing page...');
      window.location.reload();
    }
  },
  entities: {
    ...entitiesProxy,
    TrainingEvent: entitiesProxy.TrainingEvent,
    Announcement: entitiesProxy.Announcement,
    Video: entitiesProxy.Video,
    Resource: entitiesProxy.Resource
  },
  integrations: {
    Core: {
      async UploadFile({ file }) {
        await delay(800); // Simulate upload time
        
        // Use a Promise to convert file to Base64 to persist in localStorage correctly
        const toBase64 = (file) => new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = () => resolve(reader.result);
          reader.onerror = error => reject(error);
        });

        // Limit size for base64 to avoid localStorage quota (e.g., skip large PDFs)
        if (file.size > 2 * 1024 * 1024) {   
          // If > 2MB, fallback to blob URL, warning that it won't persist
          console.warn('File too large for mock base64 storage, using temporary blob URL.');
          return { file_url: URL.createObjectURL(file) };
        }
        
        const base64Url = await toBase64(file);
        return { file_url: base64Url };
      }
    }
  }
};