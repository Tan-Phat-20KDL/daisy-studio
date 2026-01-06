import { Router, Request, Response } from 'express';
import { db } from '../storage.js';
import { Task } from '../../shared/types.js';

const router = Router();
const COLLECTION = 'tasks';

// GET ALL
router.get('/', async (req: Request, res: Response) => {
  try {
    // DB mới đảm bảo luôn trả về mảng, không cần check null nữa
    const tasks = await db.getAll<Task>(COLLECTION);
    
    // Logic sắp xếp: Chưa hoàn thành lên trước, Deadline gần lên trước
    const sortedTasks = [...tasks].sort((a, b) => {
      if (a.isCompleted === b.isCompleted) {
        return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      }
      return a.isCompleted ? 1 : -1;
    });

    res.json({ success: true, data: sortedTasks });
  } catch (error: any) {
    console.error("Task Get Error:", error);
    res.status(500).json({ success: false, message: "Lỗi lấy danh sách công việc" });
  }
});

// CREATE
router.post('/', async (req: Request, res: Response) => {
  try {
    const { title, deadline, priority } = req.body;
    
    if (!title || typeof title !== 'string') {
      return res.status(400).json({ success: false, message: "Tiêu đề không hợp lệ" });
    }

    const newTask: Task = {
      id: Date.now(),
      title: title.trim(),
      deadline: deadline || new Date(Date.now() + 86400000).toISOString(),
      isCompleted: false,
      priority: priority || 'normal'
    };

    // Sử dụng hàm create của DB
    await db.create(COLLECTION, newTask);
    
    res.status(201).json({ success: true, data: newTask });
  } catch (error: any) {
    console.error("Task Create Error:", error);
    res.status(500).json({ success: false, message: "Lỗi tạo công việc" });
  }
});

// TOGGLE STATUS
router.put('/:id/toggle', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: "ID không hợp lệ" });

    const task = await db.findById<Task>(COLLECTION, id);
    
    if (!task) {
      return res.status(404).json({ success: false, message: "Không tìm thấy công việc" });
    }

    // Cập nhật trạng thái
    const updated = await db.update<Task>(COLLECTION, id, { 
      isCompleted: !task.isCompleted 
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: "Lỗi cập nhật trạng thái" });
  }
});

// DELETE
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: "ID không hợp lệ" });

    const success = await db.delete(COLLECTION, id);
    
    if (success) {
      res.json({ success: true, message: "Đã xóa thành công" });
    } else {
      res.status(404).json({ success: false, message: "Không tìm thấy để xóa" });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: "Lỗi xóa công việc" });
  }
});

export const taskRouter = router;