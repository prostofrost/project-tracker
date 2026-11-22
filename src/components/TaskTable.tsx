import { useState, useMemo, useCallback, useRef } from 'react';
import { Plus, Trash2, Edit2, ChevronDown, ChevronRight, FileText } from 'lucide-react';
import type { Task, Stage, TeamMember, TaskStatus, TaskPriority } from '../types';
import { STATUS_LABELS, PRIORITY_LABELS, STATUS_COLORS, PRIORITY_COLORS } from '../types';
import { EditableInput } from './EditableInput';

interface TaskTableProps {
  tasks: Task[];
  stages: Stage[];
  teamMembers: TeamMember[];
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onUpdateTask: (id: string, updates: Partial<Task>) => Promise<Task>;
  onDeleteTask: (id: string) => Promise<void>;
  onEditingChange?: (isEditing: boolean) => void;
}

export const TaskTable = ({
  tasks,
  stages,
  teamMembers,
  onAddTask,
  onEditTask,
  onUpdateTask,
  onDeleteTask,
  onEditingChange,
}: TaskTableProps) => {
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | ''>('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [groupByStage, setGroupByStage] = useState(true);
  const [collapsedStages, setCollapsedStages] = useState<Set<string>>(new Set());
  const editingCountRef = useRef(0);

  const handleFieldEditingChange = useCallback((_fieldId: string, isEditing: boolean) => {
    editingCountRef.current = isEditing 
      ? editingCountRef.current + 1 
      : Math.max(0, editingCountRef.current - 1);
    onEditingChange?.(editingCountRef.current > 0);
  }, [onEditingChange]);

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      if (statusFilter && task.status !== statusFilter) return false;
      if (priorityFilter && task.priority !== priorityFilter) return false;
      if (assigneeFilter && task.assigneeId !== assigneeFilter) return false;
      return true;
    });
  }, [tasks, statusFilter, priorityFilter, assigneeFilter]);

  const groupedTasks = useMemo(() => {
    if (!groupByStage) return { '': filteredTasks };
    
    const groups: Record<string, Task[]> = {};
    const sortedStages = [...stages].sort((a, b) => a.order - b.order);
    
    sortedStages.forEach(stage => {
      groups[stage.id] = filteredTasks.filter(t => t.stageId === stage.id);
    });
    
    const noStage = filteredTasks.filter(t => !t.stageId);
    if (noStage.length > 0) {
      groups['no-stage'] = noStage;
    }
    
    return groups;
  }, [filteredTasks, stages, groupByStage]);

  const toggleStage = (stageId: string) => {
    setCollapsedStages(prev => {
      const next = new Set(prev);
      if (next.has(stageId)) {
        next.delete(stageId);
      } else {
        next.add(stageId);
      }
      return next;
    });
  };

  const getStageName = (id?: string) => {
    if (!id) return 'Без этапа';
    const stage = stages.find(s => s.id === id);
    return stage?.name || 'Без этапа';
  };

  const renderTaskRow = (task: Task) => (
    <tr key={task.id}>
      <td>
        <div className="task-title">
          <EditableInput
            value={task.title}
            onSave={async (title) => { await onUpdateTask(task.id, { title }); }}
            fallbackValue="Без названия"
            onEditingChange={(isEditing) => handleFieldEditingChange(`task-title-${task.id}`, isEditing)}
          />
          <button className="btn btn-icon btn-sm" onClick={() => onEditTask(task)} title="Редактировать">
            <Edit2 size={14} />
          </button>
        </div>
      </td>
      <td>
        <select
          className="inline-select"
          value={task.status}
          onChange={e => onUpdateTask(task.id, { status: e.target.value as TaskStatus })}
          style={{ 
            backgroundColor: STATUS_COLORS[task.status], 
            color: 'white',
            borderRadius: '20px',
            padding: '4px 10px',
          }}
        >
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </td>
      <td>
        <select
          className="inline-select"
          value={task.priority}
          onChange={e => onUpdateTask(task.id, { priority: e.target.value as TaskPriority })}
          style={{ 
            borderColor: PRIORITY_COLORS[task.priority],
            color: PRIORITY_COLORS[task.priority],
            borderWidth: '1px',
            borderStyle: 'solid',
            borderRadius: '20px',
            padding: '4px 10px',
          }}
        >
          {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </td>
      <td>
        <select
          className="inline-select"
          value={task.assigneeId || ''}
          onChange={e => onUpdateTask(task.id, { assigneeId: e.target.value || undefined })}
        >
          <option value="">Не назначен</option>
          {teamMembers.map(member => (
            <option key={member.id} value={member.id}>{member.name}</option>
          ))}
        </select>
      </td>
      <td>
        <input
          type="date"
          className="inline-input"
          value={task.startDate || ''}
          onChange={e => onUpdateTask(task.id, { startDate: e.target.value || undefined })}
        />
      </td>
      <td>
        <input
          type="date"
          className="inline-input"
          value={task.endDate || ''}
          onChange={e => onUpdateTask(task.id, { endDate: e.target.value || undefined })}
        />
      </td>
      <td>
        <button
          className="btn btn-icon btn-sm btn-danger"
          onClick={() => {
            if (confirm('Удалить задачу?')) {
              onDeleteTask(task.id);
            }
          }}
          title="Удалить"
        >
          <Trash2 size={14} />
        </button>
      </td>
    </tr>
  );

  return (
    <div className="card">
      <div className="card-header">
        <h2>Задачи ({filteredTasks.length})</h2>
        <div className="filters">
          <div className="filter-group">
            <label>Статус:</label>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as TaskStatus | '')}>
              <option value="">Все</option>
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label>Приоритет:</label>
            <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value as TaskPriority | '')}>
              <option value="">Все</option>
              {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label>Исполнитель:</label>
            <select value={assigneeFilter} onChange={e => setAssigneeFilter(e.target.value)}>
              <option value="">Все</option>
              {teamMembers.map(member => (
                <option key={member.id} value={member.id}>{member.name}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label>
              <input
                type="checkbox"
                checked={groupByStage}
                onChange={e => setGroupByStage(e.target.checked)}
                style={{ marginRight: 6 }}
              />
              По этапам
            </label>
          </div>
          <button className="btn btn-primary btn-sm" onClick={onAddTask}>
            <Plus size={16} /> Задача
          </button>
        </div>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="empty-state">
          <FileText size={48} />
          <p>Нет задач, соответствующих фильтрам</p>
          <button className="btn btn-primary" onClick={onAddTask}>
            <Plus size={16} /> Создать задачу
          </button>
        </div>
      ) : groupByStage ? (
        <div>
          {Object.entries(groupedTasks).map(([stageId, stageTasks]) => {
            if (stageTasks.length === 0) return null;
            const isCollapsed = collapsedStages.has(stageId);
            const stageName = stageId === 'no-stage' ? 'Без этапа' : getStageName(stageId);
            
            return (
              <div key={stageId} className="stage-group">
                <div
                  className="stage-header"
                  onClick={() => toggleStage(stageId)}
                  style={{ cursor: 'pointer' }}
                >
                  {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                  <h3>{stageName}</h3>
                  <span className="stage-badge">{stageTasks.length} задач</span>
                </div>
                {!isCollapsed && (
                  <div className="table-container">
                    <table className="task-table">
                      <thead>
                        <tr>
                          <th style={{ minWidth: 250 }}>Название</th>
                          <th>Статус</th>
                          <th>Приоритет</th>
                          <th>Исполнитель</th>
                          <th>Начало</th>
                          <th>Конец</th>
                          <th style={{ width: 50 }}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {stageTasks.map(renderTaskRow)}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="table-container">
          <table className="task-table">
            <thead>
              <tr>
                <th style={{ minWidth: 250 }}>Название</th>
                <th>Статус</th>
                <th>Приоритет</th>
                <th>Исполнитель</th>
                <th>Начало</th>
                <th>Конец</th>
                <th style={{ width: 50 }}></th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map(renderTaskRow)}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
