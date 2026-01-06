import fs from 'fs/promises';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import path from 'path';
import { User } from '../shared/types.js';

// --- CONFIGURATION ---
const DATA_DIR = path.join(process.cwd(), 'data');
const BACKUP_DIR = path.join(process.cwd(), 'data', 'backups');

// Đảm bảo thư mục tồn tại ngay khi khởi động
if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
if (!existsSync(BACKUP_DIR)) mkdirSync(BACKUP_DIR, { recursive: true });

/**
 * MUTEX LOCK SYSTEM
 * Ngăn chặn Race Condition (Xung đột khi đọc ghi cùng lúc)
 */
class Mutex {
  private queue: Promise<void> = Promise.resolve();
  
  async run<T>(task: () => Promise<T>): Promise<T> {
    const result = this.queue.then(task);
    this.queue = result.catch(() => {}) as Promise<void>; // Catch error để không chặn queue
    return result;
  }
}

/**
 * DATABASE CORE
 * Hệ thống quản lý dữ liệu JSON mạnh mẽ, an toàn tuyệt đối.
 */
export class JsonDatabase {
  private cache: Map<string, any[]> = new Map();
  private locks: Map<string, Mutex> = new Map();

  constructor() {
    console.log(`[Storage] Initialized at: ${DATA_DIR}`);
  }

  // Lấy đường dẫn file chuẩn
  private getPath(collection: string) {
    return path.join(DATA_DIR, `${collection}.json`);
  }

  // Lấy hoặc tạo Lock cho một collection
  private getLock(collection: string): Mutex {
    if (!this.locks.has(collection)) {
      this.locks.set(collection, new Mutex());
    }
    return this.locks.get(collection)!;
  }

  /**
   * LOAD DỮ LIỆU VÀO CACHE
   * Chỉ đọc đĩa cứng nếu cache chưa có dữ liệu.
   */
  private async loadToCache(collection: string): Promise<any[]> {
    if (this.cache.has(collection)) {
      return this.cache.get(collection)!;
    }

    const filePath = this.getPath(collection);
    
    // Nếu file chưa tồn tại -> Trả về rỗng và cache lại
    if (!existsSync(filePath)) {
      this.cache.set(collection, []);
      return [];
    }

    try {
      const rawData = await fs.readFile(filePath, 'utf-8');
      
      // Xử lý file rỗng
      if (!rawData || rawData.trim() === '') {
        this.cache.set(collection, []);
        return [];
      }

      const parsed = JSON.parse(rawData);
      const data = Array.isArray(parsed) ? parsed : [];
      
      this.cache.set(collection, data);
      return data;

    } catch (error) {
      console.error(`[Storage] ⚠️ CORRUPTED FILE: ${collection}.json. Resetting to empty.`);
      
      // Backup file lỗi để kiểm tra sau
      try {
        await fs.copyFile(filePath, path.join(BACKUP_DIR, `${collection}_corrupted_${Date.now()}.json`));
      } catch (e) {}

      this.cache.set(collection, []);
      return [];
    }
  }

  /**
   * FLUSH TO DISK (Ghi xuống đĩa)
   * Sử dụng Atomic Write (Ghi file .tmp -> Rename) để tránh mất dữ liệu khi sập nguồn.
   */
  private async flush(collection: string, data: any[]): Promise<void> {
    const lock = this.getLock(collection);
    
    // Update Cache ngay lập tức để các request đọc sau đó lấy được data mới nhất
    this.cache.set(collection, data);

    // Xếp hàng ghi xuống đĩa
    await lock.run(async () => {
      const filePath = this.getPath(collection);
      const tempPath = `${filePath}.tmp`;

      try {
        // Ghi vào file tạm
        await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf-8');
        
        // Đổi tên file tạm thành file chính (Hành động nguyên tử - Atomic)
        // Đây là bước quan trọng nhất để chống lỗi file
        await fs.rename(tempPath, filePath);
        
      } catch (error) {
        console.error(`[Storage] ❌ WRITE ERROR (${collection}):`, error);
        throw new Error(`Database write failed for ${collection}`);
      }
    });
  }

  // ==========================================
  // PUBLIC API - CÁC HÀM GỌI TỪ SERVICE
  // ==========================================

  /**
   * Lấy toàn bộ danh sách
   */
  async getAll<T>(collection: string): Promise<T[]> {
    return this.loadToCache(collection);
  }

  /**
   * Tìm kiếm theo ID
   */
  async findById<T extends { id: number | string }>(collection: string, id: number | string): Promise<T | null> {
    const items = await this.loadToCache(collection);
    // Ép kiểu id về string để so sánh cho chắc chắn
    const item = items.find((i: any) => String(i.id) === String(id));
    return item || null;
  }

  /**
   * Tạo mới bản ghi
   */
  async create<T>(collection: string, item: T): Promise<T> {
    const items = await this.loadToCache(collection);
    const newItems = [item, ...items]; // Thêm vào đầu danh sách
    await this.flush(collection, newItems);
    return item;
  }

  /**
   * Cập nhật bản ghi
   */
  async update<T extends { id: number | string }>(collection: string, id: number | string, updates: Partial<T>): Promise<T | null> {
    const items = await this.loadToCache(collection);
    const index = items.findIndex((i: any) => String(i.id) === String(id));
    
    if (index === -1) return null;

    const updatedItem = { ...items[index], ...updates };
    items[index] = updatedItem;
    
    await this.flush(collection, items);
    return updatedItem;
  }

  /**
   * Xóa bản ghi
   */
  async delete(collection: string, id: number | string): Promise<boolean> {
    const items = await this.loadToCache(collection);
    const initialLength = items.length;
    
    const filteredItems = items.filter((i: any) => String(i.id) !== String(id));
    
    if (filteredItems.length === initialLength) return false;

    await this.flush(collection, filteredItems);
    return true;
  }

  /**
   * Ghi đè toàn bộ collection (Dùng cẩn thận)
   */
  async setAll<T>(collection: string, data: T[]): Promise<void> {
    if (!Array.isArray(data)) {
      console.error(`[Storage] Invalid data format for setAll in ${collection}`);
      return;
    }
    await this.flush(collection, data);
  }

  /**
   * Khởi tạo dữ liệu người dùng mặc định
   */
  async seedUsers() {
    try {
      const users = await this.getAll<User>('users');
      if (users.length === 0) {
        console.log('[Storage] Seeding default users...');
        const defaultUsers: User[] = [
          {
            id: 'admin_01',
            username: 'admin',
            password: '12345', 
            displayName: 'Daisy Duyên Nguyễn',
            role: 'admin',
            avatar: 'https://ui-avatars.com/api/?name=Daisy+Duyen&background=f43f5e&color=fff'
          },
          {
            id: 'admin_02',
            username: 'admin1',
            password: '12345',
            displayName: 'Ayumi Tấn Phát',
            role: 'admin',
            avatar: 'https://ui-avatars.com/api/?name=Ayumi+Phat&background=0ea5e9&color=fff'
          }
        ];
        await this.flush('users', defaultUsers);
      }
    } catch (e) {
      console.error("[Storage] Seed failed:", e);
    }
  }
}

// Singleton Instance
export const db = new JsonDatabase();

// Khởi chạy seed
db.seedUsers();