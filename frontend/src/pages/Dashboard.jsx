import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  getTasksRequest,
  createTaskRequest,
  updateTaskRequest,
  patchTaskRequest,
  deleteTaskRequest,
} from '../services/api';
import TaskForm from '../components/TaskForm';
import TaskCard from '../components/TaskCard';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const { showSuccess, showError } = useToast();

  const [tasks, setTasks] = useState([]);
  const [isLoadingTasks, setIsLoadingTasks] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  // Tracks which task currently has a pending toggle/delete request, so
  // only that card shows a spinner instead of freezing the whole list.
  const [pendingTaskAction, setPendingTaskAction] = useState({});

  const fetchTasks = async () => {
    setIsLoadingTasks(true);
    setLoadError('');
    try {
      const data = await getTasksRequest();
      setTasks(data.tasks);
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setIsLoadingTasks(false);
    }
  };

  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (payload) => {
    setIsCreating(true);
    try {
      const data = await createTaskRequest(payload);
      setTasks((prev) => [data.task, ...prev]);
      showSuccess('Task created');
    } catch (error) {
      showError(error.message);
    } finally {
      setIsCreating(false);
    }
  };

  const handleEditSubmit = async (payload) => {
    if (!editingTask) return;
    setIsSavingEdit(true);
    try {
      const data = await updateTaskRequest(editingTask._id, payload);
      setTasks((prev) => prev.map((t) => (t._id === data.task._id ? data.task : t)));
      showSuccess('Task updated');
      setEditingTask(null);
    } catch (error) {
      showError(error.message);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleToggleComplete = async (task) => {
    setPendingTaskAction((prev) => ({ ...prev, [task._id]: 'toggle' }));
    try {
      const data = await patchTaskRequest(task._id, { isCompleted: !task.isCompleted });
      setTasks((prev) => prev.map((t) => (t._id === data.task._id ? data.task : t)));
    } catch (error) {
      showError(error.message);
    } finally {
      setPendingTaskAction((prev) => {
        const next = { ...prev };
        delete next[task._id];
        return next;
      });
    }
  };

  const handleDelete = async (task) => {
    setPendingTaskAction((prev) => ({ ...prev, [task._id]: 'delete' }));
    try {
      await deleteTaskRequest(task._id);
      // Only remove from local state after the server confirms deletion.
      setTasks((prev) => prev.filter((t) => t._id !== task._id));
      showSuccess('Task deleted');
    } catch (error) {
      showError(error.message);
    } finally {
      setPendingTaskAction((prev) => {
        const next = { ...prev };
        delete next[task._id];
        return next;
      });
    }
  };

  const completedCount = tasks.filter((t) => t.isCompleted).length;

  return (
    <>
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark">Ledger</span>
        </div>
        <div className="header-user">
          <span>{user?.email}</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard">
        <div className="dashboard-toolbar">
          <div>
            <h1>Hi {user?.name?.split(' ')[0] || 'there'}, here's your list</h1>
            {!isLoadingTasks && (
              <p className="dashboard-count">
                {completedCount} of {tasks.length} task{tasks.length === 1 ? '' : 's'} complete
              </p>
            )}
          </div>
        </div>

        {editingTask ? (
          <TaskForm
            initialTask={editingTask}
            onSubmit={handleEditSubmit}
            onCancel={() => setEditingTask(null)}
            isSubmitting={isSavingEdit}
          />
        ) : (
          <TaskForm onSubmit={handleCreate} isSubmitting={isCreating} />
        )}

        {isLoadingTasks && (
          <div className="task-list" aria-busy="true" aria-label="Loading tasks">
            <div className="skeleton skeleton-card" />
            <div className="skeleton skeleton-card" />
            <div className="skeleton skeleton-card" />
          </div>
        )}

        {!isLoadingTasks && loadError && (
          <div className="empty-state">
            <h3>Couldn't load your tasks</h3>
            <p>{loadError}</p>
            <button type="button" className="btn btn-ghost btn-sm" style={{ marginTop: '1rem' }} onClick={fetchTasks}>
              Try again
            </button>
          </div>
        )}

        {!isLoadingTasks && !loadError && tasks.length === 0 && (
          <div className="empty-state">
            <h3>Your ledger is empty</h3>
            <p>Add your first task above to get started.</p>
          </div>
        )}

        {!isLoadingTasks && !loadError && tasks.length > 0 && (
          <div className="task-list">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onEdit={setEditingTask}
                onToggleComplete={handleToggleComplete}
                onDelete={handleDelete}
                pendingAction={pendingTaskAction[task._id]}
              />
            ))}
          </div>
        )}
      </main>
    </>
  );
};

export default Dashboard;
