const express = require('express');
const { pool } = require('../db');
const { authenticate, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

const TASK_QUERY = `
  SELECT t.id, t.title, t.description, t.status, t.priority,
         TO_CHAR(t.due_date, 'YYYY-MM-DD') AS due_date,
         t.assigned_to, u.name AS assigned_to_name, u.email AS assigned_to_email,
         t.created_at, t.updated_at
  FROM tasks t
  LEFT JOIN users u ON u.id = t.assigned_to
`;

router.use(authenticate);

// Admin sees all tasks; User sees only assigned tasks
router.get('/', async (req, res, next) => {
  try {
    if (req.user.role === 'admin') {
      const { rows } = await pool.query(`${TASK_QUERY} ORDER BY t.id DESC`);
      return res.json({ tasks: rows });
    }
    const { rows } = await pool.query(
      `${TASK_QUERY} WHERE t.assigned_to = $1 ORDER BY t.id DESC`,
      [req.user.id]
    );
    return res.json({ tasks: rows });
  } catch (err) {
    return next(err);
  }
});

// Admin: Create task
router.post('/', authorizeRoles('admin'), async (req, res, next) => {
  try {
    const { title, description = '', status = 'todo', priority = 'medium', due_date, assigned_to } = req.body || {};
    if (!title || !String(title).trim()) {
      return res.status(400).json({ error: 'Task title is required' });
    }

    const assigneeId = assigned_to ? Number(assigned_to) : null;
    const { rows } = await pool.query(
      `INSERT INTO tasks (title, description, status, priority, due_date, assigned_to)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [String(title).trim(), String(description).trim(), status, priority, due_date || null, assigneeId]
    );

    const created = await pool.query(`${TASK_QUERY} WHERE t.id = $1`, [rows[0].id]);
    return res.status(201).json({ task: created.rows[0] });
  } catch (err) {
    return next(err);
  }
});

// Admin & User: Edit task (Admin edits any field; User edits only their assigned task)
router.put('/:id', async (req, res, next) => {
  try {
    const taskId = Number(req.params.id);
    const existingRes = await pool.query('SELECT * FROM tasks WHERE id = $1', [taskId]);
    if (existingRes.rowCount === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const task = existingRes.rows[0];
    const isAdmin = req.user.role === 'admin';

    if (!isAdmin && task.assigned_to !== req.user.id) {
      return res.status(403).json({ error: 'Access denied: you can only edit tasks assigned to you' });
    }

    const { title, description, status, priority, due_date, assigned_to } = req.body || {};
    const nextTitle = title !== undefined ? String(title).trim() : task.title;
    if (!nextTitle) {
      return res.status(400).json({ error: 'Task title cannot be empty' });
    }

    await pool.query(
      `UPDATE tasks
       SET title = $1,
           description = $2,
           status = $3,
           priority = $4,
           due_date = $5,
           assigned_to = $6,
           updated_at = NOW()
       WHERE id = $7`,
      [
        nextTitle,
        description !== undefined ? String(description).trim() : task.description,
        status || task.status,
        isAdmin && priority ? priority : task.priority,
        isAdmin && due_date !== undefined ? (due_date || null) : task.due_date,
        isAdmin && assigned_to !== undefined ? (assigned_to ? Number(assigned_to) : null) : task.assigned_to,
        taskId,
      ]
    );

    const updated = await pool.query(`${TASK_QUERY} WHERE t.id = $1`, [taskId]);
    return res.json({ task: updated.rows[0] });
  } catch (err) {
    return next(err);
  }
});

// Admin: Delete task
router.delete('/:id', authorizeRoles('admin'), async (req, res, next) => {
  try {
    const taskId = Number(req.params.id);
    const { rowCount } = await pool.query('DELETE FROM tasks WHERE id = $1', [taskId]);
    if (rowCount === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }
    return res.json({ message: 'Task deleted', id: taskId });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;

