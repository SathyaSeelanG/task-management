import { useEffect, useState } from 'react';
import { LogOut, Plus, Pencil, Trash2, UserPlus, CheckSquare, Users } from 'lucide-react';
import { api } from '../api';
import PasswordInput from '../components/PasswordInput';

const EMPTY_TASK = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  due_date: '',
  assigned_to: '',
};

const EMPTY_USER = {
  name: '',
  email: '',
  password: '',
  role: 'user',
};

export default function AdminDashboard({ user, onLogout }) {
  const [tab, setTab] = useState('tasks');
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [taskForm, setTaskForm] = useState(EMPTY_TASK);

  const [userModalOpen, setUserModalOpen] = useState(false);
  const [userForm, setUserForm] = useState(EMPTY_USER);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      const [tasksRes, usersRes] = await Promise.all([api.getTasks(), api.getUsers()]);
      setTasks(tasksRes.tasks);
      setUsers(usersRes.users);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([api.getTasks(), api.getUsers()])
      .then(([tasksRes, usersRes]) => {
        if (!active) return;
        setTasks(tasksRes.tasks);
        setUsers(usersRes.users);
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

  const openCreateTask = () => {
    setEditingTaskId(null);
    setTaskForm(EMPTY_TASK);
    setTaskModalOpen(true);
  };

  const openEditTask = (task) => {
    setEditingTaskId(task.id);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority,
      due_date: task.due_date || '',
      assigned_to: task.assigned_to ? String(task.assigned_to) : '',
    });
    setTaskModalOpen(true);
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...taskForm,
        due_date: taskForm.due_date || null,
        assigned_to: taskForm.assigned_to ? Number(taskForm.assigned_to) : null,
      };
      if (editingTaskId) {
        await api.updateTask(editingTaskId, payload);
      } else {
        await api.createTask(payload);
      }
      setTaskModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.createUser(userForm);
      setUserForm(EMPTY_USER);
      setUserModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const todoCount = tasks.filter((t) => t.status === 'todo').length;
  const progressCount = tasks.filter((t) => t.status === 'in_progress').length;
  const doneCount = tasks.filter((t) => t.status === 'done').length;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          <span className="brand">Task Management</span>
          <span className="role-pill role-admin">ADMIN</span>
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
            <h1>Admin Dashboard</h1>
            <p>Manage users, assign tasks, and oversee progress.</p>
          </div>
          <div className="head-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setUserModalOpen(true)}>
              <UserPlus size={16} />
              <span>Create User</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={openCreateTask}>
              <Plus size={16} />
              <span>New Task</span>
            </button>
          </div>
        </div>

        <section className="kpi-grid">
          <div className="kpi-card"><span>Total Tasks</span><strong>{tasks.length}</strong></div>
          <div className="kpi-card"><span>To Do</span><strong>{todoCount}</strong></div>
          <div className="kpi-card"><span>In Progress</span><strong>{progressCount}</strong></div>
          <div className="kpi-card"><span>Done</span><strong>{doneCount}</strong></div>
          <div className="kpi-card"><span>Users</span><strong>{users.length}</strong></div>
        </section>

        <div className="view-tabs">
          <button
            type="button"
            className={`view-tab ${tab === 'tasks' ? 'active' : ''}`}
            onClick={() => setTab('tasks')}
          >
            <CheckSquare size={16} />
            <span>Tasks ({tasks.length})</span>
          </button>
          <button
            type="button"
            className={`view-tab ${tab === 'users' ? 'active' : ''}`}
            onClick={() => setTab('users')}
          >
            <Users size={16} />
            <span>Users ({users.length})</span>
          </button>
        </div>

        {error && <div className="alert-error">{error}</div>}

        {loading ? (
          <div className="panel empty-state">Loading dashboard...</div>
        ) : tab === 'tasks' ? (
          <div className="panel table-wrap">
            {tasks.length === 0 ? (
              <div className="empty-state">No tasks yet. Click "New Task" to create one.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Title</th>
                    <th>Assignee</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Due Date</th>
                    <th>Actions</th>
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
                      <td>{t.assigned_to_name || <span className="muted">Unassigned</span>}</td>
                      <td><span className={`badge priority-${t.priority}`}>{t.priority}</span></td>
                      <td><span className={`badge status-${t.status}`}>{t.status.replace('_', ' ')}</span></td>
                      <td className="mono">{t.due_date || '—'}</td>
                      <td>
                        <div className="row-actions">
                          <button type="button" className="icon-btn" onClick={() => openEditTask(t)} title="Edit task">
                            <Pencil size={15} />
                          </button>
                          <button type="button" className="icon-btn danger" onClick={() => handleDeleteTask(t.id)} title="Delete task">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ) : (
          <div className="panel table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="mono">#{u.id}</td>
                    <td className="cell-title">{u.name}</td>
                    <td>{u.email}</td>
                    <td><span className={`role-pill role-${u.role}`}>{u.role.toUpperCase()}</span></td>
                    <td className="mono">{new Date(u.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {taskModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h2>{editingTaskId ? 'Edit Task' : 'Create Task'}</h2>
            <form onSubmit={handleSaveTask} className="stack-form">
              <label className="field">
                <span>Title</span>
                <input
                  type="text"
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  required
                />
              </label>
              <label className="field">
                <span>Description</span>
                <textarea
                  rows={3}
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                />
              </label>
              <div className="form-row">
                <label className="field">
                  <span>Status</span>
                  <select
                    value={taskForm.status}
                    onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}
                  >
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </label>
                <label className="field">
                  <span>Priority</span>
                  <select
                    value={taskForm.priority}
                    onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </label>
              </div>
              <div className="form-row">
                <label className="field">
                  <span>Assign User</span>
                  <select
                    value={taskForm.assigned_to}
                    onChange={(e) => setTaskForm({ ...taskForm, assigned_to: e.target.value })}
                  >
                    <option value="">Unassigned</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Due Date</span>
                  <input
                    type="date"
                    value={taskForm.due_date}
                    onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })}
                  />
                </label>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setTaskModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingTaskId ? 'Update Task' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {userModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h2>Create User</h2>
            <form onSubmit={handleCreateUser} className="stack-form">
              <label className="field">
                <span>Full Name</span>
                <input
                  type="text"
                  value={userForm.name}
                  onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                  required
                />
              </label>
              <label className="field">
                <span>Email</span>
                <input
                  type="email"
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  required
                />
              </label>
              <div className="form-row">
                <label className="field">
                  <span>Password</span>
                  <PasswordInput
                    minLength={6}
                    value={userForm.password}
                    onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                    placeholder="Min 6 characters"
                    required
                  />
                </label>
                <label className="field">
                  <span>Role</span>
                  <select
                    value={userForm.role}
                    onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </label>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setUserModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
