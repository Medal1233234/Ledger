import { useState } from 'react';

const formatDate = (isoDate) => {
  if (!isoDate) return null;
  const date = new Date(isoDate);
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
};

const isOverdue = (isoDate, isCompleted) => {
  if (!isoDate || isCompleted) return false;
  const due = new Date(isoDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due < today;
};

// Renders a single task with edit / toggle-complete / delete actions.
// Each action reports a pending state up to the parent so per-task
// loading indicators don't block the rest of the list.
const TaskCard = ({ task, onEdit, onToggleComplete, onDelete, pendingAction }) => {
  const [justStamped, setJustStamped] = useState(false);
  const overdue = isOverdue(task.dueDate, task.isCompleted);
  const isTogglePending = pendingAction === 'toggle';
  const isDeletePending = pendingAction === 'delete';

  const handleToggle = () => {
    setJustStamped(true);
    setTimeout(() => setJustStamped(false), 350);
    onToggleComplete(task);
  };

  return (
    <article className={`task-card ${task.isCompleted ? 'is-done' : ''} ${overdue ? 'is-overdue' : ''}`}>
      <div className="task-card-top">
        <h3 className="task-title">{task.title}</h3>
        <span className={`status-pill ${task.isCompleted ? 'is-done' : ''}`}>
          {task.isCompleted ? 'Complete' : 'Incomplete'}
        </span>
      </div>

      {task.description && <p className="task-desc">{task.description}</p>}

      <div className="task-meta">
        {task.dueDate && (
          <span className={`task-due ${overdue ? 'is-overdue' : ''}`}>
            Due {formatDate(task.dueDate)}
            {overdue ? ' · overdue' : ''}
          </span>
        )}
      </div>

      <div className="task-actions">
        <button
          type="button"
          className={`btn btn-stamp btn-sm ${task.isCompleted ? 'is-done' : ''}`}
          onClick={handleToggle}
          disabled={isTogglePending}
        >
          <span className={`stamp ${justStamped ? 'animate' : ''}`} aria-hidden="true">
            {task.isCompleted ? '✓' : '○'}
          </span>
          {isTogglePending ? 'Saving…' : task.isCompleted ? 'Mark incomplete' : 'Mark complete'}
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onEdit(task)}>
          Edit
        </button>
        <button
          type="button"
          className="btn btn-danger btn-sm"
          onClick={() => onDelete(task)}
          disabled={isDeletePending}
        >
          {isDeletePending ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </article>
  );
};

export default TaskCard;
