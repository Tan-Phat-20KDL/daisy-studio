import { Router, Request, Response } from 'express';
import { db } from '../storage.js';
import { User } from '../../shared/types.js';

export const authRouter = Router();
const COLLECTION = 'users';

// LOGIN
authRouter.post('/login', async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;
    
    // Thay db.read -> db.getAll
    const users = await db.getAll<User>(COLLECTION);
    
    // Sửa lỗi 'u' implicitly has an 'any' type bằng cách định nghĩa (u: User)
    const user = users.find((u: User) => u.username === username && u.password === password);

    if (user) {
      // Trả về user info (trừ password)
      const { password, ...userInfo } = user;
      res.json({ success: true, data: userInfo });
    } else {
      res.status(401).json({ success: false, message: 'Sai tài khoản hoặc mật khẩu' });
    }
  } catch (error) {
    console.error("[Auth] Login Error:", error);
    res.status(500).json({ success: false, message: 'Lỗi server khi đăng nhập' });
  }
});

// GET PROFILE (Optional check)
authRouter.get('/me/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    // Dùng hàm findById có sẵn của Storage mới
    const user = await db.findById<User>(COLLECTION, id);
    
    if (user) {
      const { password, ...userInfo } = user;
      res.json({ success: true, data: userInfo });
    } else {
      res.status(404).json({ success: false, message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// CREATE USER (Dành cho Admin sau này)
authRouter.post('/register', async (req: Request, res: Response) => {
  try {
    const { username, password, displayName } = req.body;
    const users = await db.getAll<User>(COLLECTION);
    
    if (users.find((u: User) => u.username === username)) {
      return res.status(400).json({ success: false, message: "Username đã tồn tại" });
    }

    const newUser: User = {
      id: `user_${Date.now()}`,
      username,
      password,
      displayName: displayName || username,
      role: 'viewer',
      avatar: `https://ui-avatars.com/api/?name=${displayName || username}&background=random`
    };

    await db.create(COLLECTION, newUser);
    
    const { password: _, ...userInfo } = newUser;
    res.json({ success: true, data: userInfo });

  } catch (error) {
    res.status(500).json({ success: false, message: "Lỗi tạo user" });
  }
});