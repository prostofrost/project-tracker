import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { Task, Stage, TeamMember, TaskStatus, TaskPriority } from '../types';
import { STATUS_LABELS, PRIORITY_LABELS } from '../types';

interface TaskModalProps {
  task?: Task | null;
  stages: Stage[];
  teamMembers: TeamMember[];
  tasks: Task[];
  onSave: (task: Partial<Task>) => Promise<void>;
  onClose: () => void;
}

export const TaskModal = ({ task, stages, teamMembers, tasks, onSave, onClose }: TaskModalProps) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'not_started' as TaskStatus,
    priority: 'medium' as TaskPriority,
    assigneeId: '',
    stageId: '',
    dependsOnId: '',
    startDate: '',
    endDate: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        description: task.description || '',
        status: task.status,
        priority: task.priority,
        assigneeId: task.assigneeId || '',
        stageId: task.stageId || '',
        dependsOnId: task.dependsOnId || '',
        startDate: task.startDate || '',
        endDate: task.endDate || '',
      });
    }
  }, [task]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    setLoading(true);
    try {
      await onSave({
        ...formData,
        assigneeId: formData.assigneeId || undefined,
        stageId: formData.stageId || undefined,
        dependsOnId: formData.dependsOnId || undefined,
        startDate: formData.startDate || undefined,
        endDate: formData.endDate || undefined,
        description: formData.description || undefined,
      });
      onClose();
    } catch {
      // Error handled by parent
    } finally {
      setLoading(false);
    }
  };

  const availableDependencies = tasks.filter(t => t.id !== task?.id);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{task ? 'Редактировать задачу' : 'Новая задача'}</h2>
          <button className="btn btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label htmlFor="title">Название *</label>
              <input
                id="title"
                type="text"
                value={formData.title}
                onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Введите название задачи..."
                autoFocus
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Описание</label>
              <textarea
                id="description"
                value={formData.description}
                onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Опишите задачу подробнее..."
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="status">Статус</label>
                <select
                  id="status"
                  value={formData.status}
                  onChange={e => setFormData(prev => ({ ...prev, status: e.target.value as TaskStatus }))}
                >
                  {Object.entries(STATUS_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="priority">Приоритет</label>
                <select
                  id="priority"
                  value={formData.priority}
                  onChange={e => setFormData(prev => ({ ...prev, priority: e.target.value as TaskPriority }))}
                >
                  {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="assignee">Исполнитель</label>
                <select
                  id="assignee"
                  value={formData.assigneeId}
                  onChange={e => setFormData(prev => ({ ...prev, assigneeId: e.target.value }))}
                >
                  <option value="">Не назначен</option>
                  {teamMembers.map(member => (
                    <option key={member.id} value={member.id}>{member.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="stage">Этап</label>
                <select
                  id="stage"
                  value={formData.stageId}
                  onChange={e => setFormData(prev => ({ ...prev, stageId: e.target.value }))}
                >
                  <option value="">Без этапа</option>
                  {stages.map(stage => (
                    <option key={stage.id} value={stage.id}>{stage.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="startDate">Дата начала</label>
                <input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={e => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label htmlFor="endDate">Дата окончания</label>
                <input
                  id="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={e => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="dependsOn">Зависит от задачи</label>
              <select
                id="dependsOn"
                value={formData.dependsOnId}
                onChange={e => setFormData(prev => ({ ...prev, dependsOnId: e.target.value }))}
              >
                <option value="">Нет зависимости</option>
                {availableDependencies.map(t => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading || !formData.title.trim()}>
              {loading ? 'Сохранение...' : task ? 'Сохранить' : 'Создать'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
