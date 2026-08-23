import { useEffect, useState } from 'react';

const emptyForm = { title: '', description: '', dueDate: '' };

// Shared form for both creating a task and editing an existing one.
// `initialTask` is null when creating; passing a task switches the
// component into edit mode with pre-filled fields.
const TaskForm = ({ initialTask = null, onSubmit, onCancel, isSubmitting }) => {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialTask) {
      setForm({
        title: initialTask.title || '',
        description: initialTask.description || '',
        dueDate: initialTask.dueDate ? initialTask.dueDate.slice(0, 10) : '',
      });
    } else {
      setForm(emptyForm);
    }
    setErrors({});
  }, [initialTask]);

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) {
      nextErrors.title = 'Title is required';
    } else if (form.title.trim().length > 100) {
      nextErrors.title = 'Title cannot exceed 100 characters';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      title: form.title.trim(),
      description: form.description.trim(),
      dueDate: form.dueDate || null,
    });
  };

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <h2>{initialTask ? 'Edit task' : 'Add a new task'}</h2>
      <div className="task-form-grid">
        <div className="field span-2">
          <label htmlFor="task-title">Title</label>
          <input
            id="task-title"
            type="text"
            maxLength={100}
            value={form.title}
            onChange={handleChange('title')}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'task-title-error' : undefined}
            placeholder="e.g. Finish REST API assignment"
          />
          {errors.title && (
            <p id="task-title-error" className="field-error">
              {errors.title}
            </p>
          )}
        </div>

        <div className="field span-2">
          <label htmlFor="task-description">Description</label>
          <textarea
            id="task-description"
            value={form.description}
            onChange={handleChange('description')}
            placeholder="Optional details about this task"
          />
        </div>

        <div className="field">
          <label htmlFor="task-due">Due date</label>
          <input id="task-due" type="date" value={form.dueDate} onChange={handleChange('dueDate')} />
        </div>
      </div>

      <div className="task-form-actions">
        <button type="submit" className="btn btn-primary" style={{ width: 'auto' }} disabled={isSubmitting}>
          {isSubmitting && <span className="spinner" aria-hidden="true" />}
          {initialTask ? 'Save changes' : 'Add task'}
        </button>
        {initialTask && (
          <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default TaskForm;
