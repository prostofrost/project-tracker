import { useMemo, useState, useRef, useCallback } from 'react';
import { addDays, differenceInDays, format, startOfDay, isWeekend, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import type { Task, Stage } from '../types';
import { STATUS_COLORS } from '../types';

interface GanttChartProps {
  tasks: Task[];
  stages: Stage[];
  onUpdateTask: (id: string, updates: Partial<Task>) => Promise<Task>;
}

const DAY_WIDTH = 40;
const DAYS_BEFORE = 7;
const DAYS_AFTER = 30;

interface DragState {
  taskId: string;
  type: 'move' | 'resize-start' | 'resize-end';
  startX: number;
  originalStart: string;
  originalEnd: string;
  currentStart: string;
  currentEnd: string;
}

export const GanttChart = ({ tasks, stages, onUpdateTask }: GanttChartProps) => {
  const today = startOfDay(new Date());
  const startDate = addDays(today, -DAYS_BEFORE);
  const endDate = addDays(today, DAYS_AFTER);
  const totalDays = differenceInDays(endDate, startDate) + 1;
  
  const [dragging, setDragging] = useState<DragState | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const saveInProgressRef = useRef(false);

  const days = useMemo(() => {
    const result = [];
    for (let i = 0; i < totalDays; i++) {
      const date = addDays(startDate, i);
      result.push({
        date,
        isToday: differenceInDays(date, today) === 0,
        isWeekend: isWeekend(date),
      });
    }
    return result;
  }, [startDate, totalDays, today]);

  const sortedStages = useMemo(() => {
    return [...stages].sort((a, b) => a.order - b.order);
  }, [stages]);

  const tasksWithDates = useMemo(() => {
    return tasks.filter(t => t.startDate && t.endDate);
  }, [tasks]);

  const groupedTasks = useMemo(() => {
    const groups: Record<string, Task[]> = {};
    
    sortedStages.forEach(stage => {
      groups[stage.id] = tasksWithDates.filter(t => t.stageId === stage.id);
    });
    
    const noStage = tasksWithDates.filter(t => !t.stageId);
    if (noStage.length > 0) {
      groups['no-stage'] = noStage;
    }
    
    return groups;
  }, [tasksWithDates, sortedStages]);

  const getBarPosition = useCallback((task: Task) => {
    if (!task.startDate || !task.endDate) return null;
    
    let taskStartStr = task.startDate;
    let taskEndStr = task.endDate;
    
    if (dragging && dragging.taskId === task.id) {
      taskStartStr = dragging.currentStart;
      taskEndStr = dragging.currentEnd;
    }
    
    const taskStart = parseISO(taskStartStr);
    const taskEnd = parseISO(taskEndStr);
    
    const startOffset = differenceInDays(taskStart, startDate);
    const duration = differenceInDays(taskEnd, taskStart) + 1;
    
    return {
      left: startOffset * DAY_WIDTH,
      width: Math.max(duration * DAY_WIDTH - 4, 20),
      startDate: taskStartStr,
      endDate: taskEndStr,
    };
  }, [startDate, dragging]);

  const todayOffset = differenceInDays(today, startDate) * DAY_WIDTH + DAY_WIDTH / 2;

  const handleMouseDown = useCallback((e: React.MouseEvent, taskId: string, type: 'move' | 'resize-start' | 'resize-end') => {
    e.preventDefault();
    const task = tasks.find(t => t.id === taskId);
    if (!task?.startDate || !task?.endDate) return;
    
    setDragging({
      taskId,
      type,
      startX: e.clientX,
      originalStart: task.startDate,
      originalEnd: task.endDate,
      currentStart: task.startDate,
      currentEnd: task.endDate,
    });
  }, [tasks]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!dragging) return;
    
    const deltaX = e.clientX - dragging.startX;
    const deltaDays = Math.round(deltaX / DAY_WIDTH);
    
    const originalStart = parseISO(dragging.originalStart);
    const originalEnd = parseISO(dragging.originalEnd);
    
    let newStart = originalStart;
    let newEnd = originalEnd;
    
    if (dragging.type === 'move') {
      newStart = addDays(originalStart, deltaDays);
      newEnd = addDays(originalEnd, deltaDays);
    } else if (dragging.type === 'resize-start') {
      newStart = addDays(originalStart, deltaDays);
      if (newStart >= newEnd) return;
    } else if (dragging.type === 'resize-end') {
      newEnd = addDays(originalEnd, deltaDays);
      if (newEnd <= newStart) return;
    }
    
    const newStartStr = format(newStart, 'yyyy-MM-dd');
    const newEndStr = format(newEnd, 'yyyy-MM-dd');
    
    if (newStartStr !== dragging.currentStart || newEndStr !== dragging.currentEnd) {
      setDragging(prev => prev ? {
        ...prev,
        currentStart: newStartStr,
        currentEnd: newEndStr,
      } : null);
    }
  }, [dragging]);

  const handleMouseUp = useCallback(async () => {
    if (!dragging) return;
    
    const hasChanged = dragging.currentStart !== dragging.originalStart || 
                       dragging.currentEnd !== dragging.originalEnd;
    
    if (hasChanged && !saveInProgressRef.current) {
      saveInProgressRef.current = true;
      try {
        await onUpdateTask(dragging.taskId, {
          startDate: dragging.currentStart,
          endDate: dragging.currentEnd,
        });
      } finally {
        saveInProgressRef.current = false;
      }
    }
    
    setDragging(null);
  }, [dragging, onUpdateTask]);

  const getStageName = (stageId: string) => {
    if (stageId === 'no-stage') return 'Без этапа';
    const stage = stages.find(s => s.id === stageId);
    return stage?.name || 'Без этапа';
  };

  if (tasksWithDates.length === 0) {
    return (
      <div className="card">
        <div className="card-header">
          <h2>Диаграмма Ганта</h2>
        </div>
        <div className="empty-state">
          <p>Нет задач с датами для отображения на диаграмме.</p>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: 8 }}>
            Укажите даты начала и окончания у задач в таблице.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <h2>Диаграмма Ганта</h2>
        <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          Перетаскивайте бары для изменения дат
        </span>
      </div>
      <div 
        className="gantt-container" 
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div className="gantt" style={{ width: 220 + totalDays * DAY_WIDTH }}>
          <div className="gantt-header">
            <div className="gantt-header-tasks">Задача</div>
            <div className="gantt-header-timeline">
              {days.map((day, i) => (
                <div
                  key={i}
                  className={`gantt-day ${day.isToday ? 'today' : ''} ${day.isWeekend ? 'weekend' : ''}`}
                >
                  <div>{format(day.date, 'd', { locale: ru })}</div>
                  <div style={{ fontSize: 9 }}>{format(day.date, 'EEE', { locale: ru })}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="gantt-body">
            {Object.entries(groupedTasks).map(([stageId, stageTasks]) => {
              if (stageTasks.length === 0) return null;
              
              return (
                <div key={stageId} className="gantt-stage">
                  <div className="gantt-stage-header">
                    <div className="gantt-stage-name" title={getStageName(stageId)}>{getStageName(stageId)}</div>
                    <div className="gantt-stage-timeline">
                      <div className="gantt-grid">
                        {days.map((day, i) => (
                          <div
                            key={i}
                            className={`gantt-grid-cell ${day.isToday ? 'today' : ''} ${day.isWeekend ? 'weekend' : ''}`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  {stageTasks.map(task => {
                    const position = getBarPosition(task);
                    if (!position) return null;
                    
                    const isDraggingThis = dragging?.taskId === task.id;
                    
                    return (
                      <div key={task.id} className="gantt-task">
                        <div className="gantt-task-name" title={task.title}>
                          {task.title}
                        </div>
                        <div className="gantt-task-timeline">
                          <div className="gantt-grid">
                            {days.map((day, i) => (
                              <div
                                key={i}
                                className={`gantt-grid-cell ${day.isToday ? 'today' : ''} ${day.isWeekend ? 'weekend' : ''}`}
                              />
                            ))}
                          </div>
                          <div
                            className="gantt-bar"
                            style={{
                              left: position.left,
                              width: position.width,
                              backgroundColor: STATUS_COLORS[task.status],
                              opacity: isDraggingThis ? 0.8 : 1,
                            }}
                            onMouseDown={e => handleMouseDown(e, task.id, 'move')}
                            title={`${task.title}\n${position.startDate} — ${position.endDate}`}
                          >
                            <div
                              style={{
                                position: 'absolute',
                                left: 0,
                                top: 0,
                                bottom: 0,
                                width: 8,
                                cursor: 'ew-resize',
                              }}
                              onMouseDown={e => {
                                e.stopPropagation();
                                handleMouseDown(e, task.id, 'resize-start');
                              }}
                            />
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {position.width > 60 ? task.title : ''}
                            </span>
                            <div
                              style={{
                                position: 'absolute',
                                right: 0,
                                top: 0,
                                bottom: 0,
                                width: 8,
                                cursor: 'ew-resize',
                              }}
                              onMouseDown={e => {
                                e.stopPropagation();
                                handleMouseDown(e, task.id, 'resize-end');
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
            
            <div
              className="gantt-today-line"
              style={{ left: 220 + todayOffset }}
              title="Сегодня"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
