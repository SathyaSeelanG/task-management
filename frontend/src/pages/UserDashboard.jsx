import { useEffect, useState } from 'react';
import { LogOut, Pencil } from 'lucide-react';
import { api } from '../api';

export default function UserDashboard({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', status: 'todo' });
  const [saving, setSaving] = useState(false);

  const loadTasks = async () => {
    try {
      const data = await api.getTasks();
      setTasks(data.tasks);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    api
      .getTasks()
      .then((data) => {
        if (active) setTasks(data.tasks);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openEdit = (task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description || '',
      status: task.status,
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.updateTask(editingTask.id, form);
      setEditingTask(null);
      await loadTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          <span className="brand">Task Management</span>
          <span className="role-pill role-user">USER</span>
        </div>
        <div className="topbar-right">
          <span className="user-meta">{user.name} ({user.email})</span>
          <button type="button" className="btn btn-ghost" onClick={onLogout}>
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </header>

      <main className="main-container">
        <div className="page-head">
          <div>
            <h1>My Assigned Tasks</h1>
            <p>View and update tasks assigned to your account.</p>
          </div>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <div className="panel table-wrap">
          {loading ? (
            <div className="empty-state">Loading your tasks...</div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">No tasks are currently assigned to you.</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Due Date</th>
                  <th>Edit</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t.id}>
                    <td className="mono">#{t.id}</td>
                    <td>
                      <div className="cell-title">{t.title}</div>
                      {t.description && <div className="cell-sub">{t.description}</div>}
                    </td>
                    <td><span className={`badge priority-${t.priority}`}>{t.priority}</span></td>
                    <td><span className={`badge status-${t.status}`}>{t.status.replace('_', ' ')}</span></td>
                    <td className="mono">{t.due_date || '—'}</td>
                    <td>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(t)}>
                        <Pencil size={14} />
                        <span>Edit</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>

      {editingTask && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h2>Edit Assigned Task #{editingTask.id}</h2>
            <form onSubmit={handleSave} className="stack-form">
              <label className="field">
                <span>Title</span>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </label>
              <label className="field">
                <span>Description / Notes</span>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Status</span>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </label>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setEditingTask(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
