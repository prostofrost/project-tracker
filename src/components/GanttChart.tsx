import { useMemo, useState, useRef, useCallback, useEffect } from 'react';
import { addDays, differenceInDays, format, startOfDay, getDay } from 'date-fns';
import { ru } from 'date-fns/locale';
import type { Task, Stage, TeamMember } from '../types';
import { STATUS_COLORS } from '../types';
import { getMemberColor, getInitials } from '../utils/memberColors';

interface GanttChartProps {
  tasks: Task[];
  stages: Stage[];
  teamMembers: TeamMember[];
  onUpdateTask: (id: string, updates: Partial<Task>) => Promise<Task>;
}

const DAY_WIDTH = 36;
const MIN_NAME_COL_WIDTH = 160;
const MAX_NAME_COL_WIDTH = 600;
const DEFAULT_NAME_COL_WIDTH = 220;
const STORAGE_KEY = 'gantt-name-col-width';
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

function isWeekendDay(date: Date): boolean {
  const day = getDay(date);
  return day === 0 || day === 6;
}

function loadNameColWidth(): number {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const width = parseInt(saved, 10);
      if (width >= MIN_NAME_COL_WIDTH && width <= MAX_NAME_COL_WIDTH) {
        return width;
      }
    }
  } catch {}
  return DEFAULT_NAME_COL_WIDTH;
}

function saveNameColWidth(width: number) {
  try {
    localStorage.setItem(STORAGE_KEY, String(width));
  } catch {}
}

export const GanttChart = ({ tasks, stages, teamMembers, onUpdateTask }: GanttChartProps) => {
  const now = new Date();
  const today = startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
  const startDate = addDays(today, -DAYS_BEFORE);
  const endDate = addDays(today, DAYS_AFTER);
  const totalDays = differenceInDays(endDate, startDate) + 1;
  
  const [dragging, setDragging] = useState<DragState | null>(null);
  const [nameColWidth, setNameColWidth] = useState(loadNameColWidth);
  const [resizingCol, setResizingCol] = useState(false);
  const resizeStartXRef = useRef(0);
  const resizeStartWidthRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const saveInProgressRef = useRef(false);

  const days = useMemo(() => {
    const result = [];
    for (let i = 0; i < totalDays; i++) {
      const date = addDays(startDate, i);
      const dayNum = date.getDate();
      const monthNum = date.getMonth();
      const yearNum = date.getFullYear();
      const localDate = new Date(yearNum, monthNum, dayNum);
      result.push({
        date: localDate,
        isToday: localDate.getTime() === today.getTime(),
        isWeekend: isWeekendDay(localDate),
        dayOfWeek: getDay(localDate),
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
    
    const [sy, sm, sd] = taskStartStr.split('-').map(Number);
    const [ey, em, ed] = taskEndStr.split('-').map(Number);
    const taskStart = new Date(sy, sm - 1, sd);
    const taskEnd = new Date(ey, em - 1, ed);
    
    const startOffset = differenceInDays(taskStart, startDate);
    const duration = differenceInDays(taskEnd, taskStart) + 1;
    
    return {
      left: startOffset * DAY_WIDTH,
      width: Math.max(duration * DAY_WIDTH - 4, 20),
      startDate: taskStartStr,
      endDate: taskEndStr,
    };
  }, [startDate, dragging]);

  const todayIndex = days.findIndex(d => d.isToday);
  const todayOffset = todayIndex >= 0 ? todayIndex * DAY_WIDTH + DAY_WIDTH / 2 : 0;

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
    if (resizingCol) {
      const deltaX = e.clientX - resizeStartXRef.current;
      const newWidth = Math.min(MAX_NAME_COL_WIDTH, Math.max(MIN_NAME_COL_WIDTH, resizeStartWidthRef.current + deltaX));
      setNameColWidth(newWidth);
      return;
    }
    
    if (!dragging) return;
    
    const deltaX = e.clientX - dragging.startX;
    const deltaDays = Math.round(deltaX / DAY_WIDTH);
    
    const [osy, osm, osd] = dragging.originalStart.split('-').map(Number);
    const [oey, oem, oed] = dragging.originalEnd.split('-').map(Number);
    const originalStart = new Date(osy, osm - 1, osd);
    const originalEnd = new Date(oey, oem - 1, oed);
    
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
  }, [dragging, resizingCol]);

  const handleMouseUp = useCallback(async () => {
    if (resizingCol) {
      saveNameColWidth(nameColWidth);
      setResizingCol(false);
      return;
    }
    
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
  }, [dragging, onUpdateTask, resizingCol, nameColWidth]);

  const handleColResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    resizeStartXRef.current = e.clientX;
    resizeStartWidthRef.current = nameColWidth;
    setResizingCol(true);
  }, [nameColWidth]);

  useEffect(() => {
    if (!resizingCol) return;
    
    const handleGlobalMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - resizeStartXRef.current;
      const newWidth = Math.min(MAX_NAME_COL_WIDTH, Math.max(MIN_NAME_COL_WIDTH, resizeStartWidthRef.current + deltaX));
      setNameColWidth(newWidth);
    };
    
    const handleGlobalMouseUp = () => {
      saveNameColWidth(nameColWidth);
      setResizingCol(false);
    };
    
    document.addEventListener('mousemove', handleGlobalMouseMove);
    document.addEventListener('mouseup', handleGlobalMouseUp);
    
    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [resizingCol, nameColWidth]);

  const getStageName = (stageId: string) => {
    if (stageId === 'no-stage') return 'Без этапа';
    const stage = stages.find(s => s.id === stageId);
    return stage?.name || 'Без этапа';
  };

  const getAssignee = (assigneeId?: string) => {
    if (!assigneeId) return null;
    return teamMembers.find(m => m.id === assigneeId) || null;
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

  const timelineWidth = totalDays * DAY_WIDTH;

  return (
    <div className="card">
      <div className="card-header">
        <h2>Диаграмма Ганта</h2>
        <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          Перетаскивайте бары для изменения дат
        </span>
      </div>
      <div 
        className={`gantt-wrapper ${resizingCol ? 'resizing' : ''}`}
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div className="gantt-scroll-area">
          <div className="gantt-content" style={{ width: nameColWidth + timelineWidth }}>
            {/* Header */}
            <div className="gantt-row gantt-header-row">
              <div className="gantt-name-cell gantt-header-name" style={{ width: nameColWidth, minWidth: nameColWidth, maxWidth: nameColWidth }}>
                Задача
                <div className="gantt-col-resizer" onMouseDown={handleColResizeStart} />
              </div>
              <div className="gantt-timeline-cell" style={{ width: timelineWidth }}>
                <div className="gantt-day-headers">
                  {days.map((day, i) => (
                    <div
                      key={i}
                      className={`gantt-day-header ${day.isToday ? 'today' : ''} ${day.isWeekend ? 'weekend' : ''}`}
                      style={{ width: DAY_WIDTH }}
                    >
                      <div className="gantt-day-num">{format(day.date, 'd')}</div>
                      <div className="gantt-day-name">{format(day.date, 'EEE', { locale: ru })}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="gantt-body">
              {Object.entries(groupedTasks).map(([stageId, stageTasks]) => {
                if (stageTasks.length === 0) return null;
                
                return (
                  <div key={stageId} className="gantt-stage-block">
                    {/* Stage header row */}
                    <div className="gantt-row gantt-stage-row">
                      <div className="gantt-name-cell gantt-stage-name-cell" style={{ width: nameColWidth, minWidth: nameColWidth, maxWidth: nameColWidth }} title={getStageName(stageId)}>
                        {getStageName(stageId)}
                        <div className="gantt-col-resizer" onMouseDown={handleColResizeStart} />
                      </div>
                      <div className="gantt-timeline-cell" style={{ width: timelineWidth }}>
                        <div className="gantt-grid-bg">
                          {days.map((day, i) => (
                            <div
                              key={i}
                              className={`gantt-grid-col ${day.isToday ? 'today' : ''} ${day.isWeekend ? 'weekend' : ''}`}
                              style={{ width: DAY_WIDTH }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    {/* Task rows */}
                    {stageTasks.map(task => {
                      const position = getBarPosition(task);
                      if (!position) return null;
                      
                      const isDraggingThis = dragging?.taskId === task.id;
                      const assignee = getAssignee(task.assigneeId);
                      const assigneeName = assignee?.name || 'Не назначен';
                      const assigneeInitials = assignee ? getInitials(assignee.name) : '—';
                      const memberColor = getMemberColor(task.assigneeId);
                      const tooltipText = `${task.title}\nИсполнитель: ${assigneeName}\n${position.startDate} — ${position.endDate}`;
                      
                      return (
                        <div key={task.id} className="gantt-row gantt-task-row">
                          <div 
                            className="gantt-name-cell gantt-task-name-cell" 
                            style={{ width: nameColWidth, minWidth: nameColWidth, maxWidth: nameColWidth }}
                            title={`${task.title}\nИсполнитель: ${assigneeName}`}
                          >
                            <div className="gantt-task-info">
                              <span className="gantt-task-name-text">{task.title}</span>
                              <span 
                                className="gantt-assignee-badge"
                                style={{ backgroundColor: memberColor.bg, color: memberColor.text }}
                                title={assigneeName}
                              >
                                {assigneeInitials}
                              </span>
                            </div>
                            <div className="gantt-col-resizer" onMouseDown={handleColResizeStart} />
                          </div>
                          <div className="gantt-timeline-cell" style={{ width: timelineWidth }}>
                            <div className="gantt-grid-bg">
                              {days.map((day, i) => (
                                <div
                                  key={i}
                                  className={`gantt-grid-col ${day.isToday ? 'today' : ''} ${day.isWeekend ? 'weekend' : ''}`}
                                  style={{ width: DAY_WIDTH }}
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
                              title={tooltipText}
                            >
                              <div className="gantt-bar-resize gantt-bar-resize-left"
                                onMouseDown={e => { e.stopPropagation(); handleMouseDown(e, task.id, 'resize-start'); }}
                              />
                              <span className="gantt-bar-label">
                                {position.width > 80 ? task.title : ''}
                              </span>
                              <span 
                                className="gantt-bar-assignee"
                                style={{ backgroundColor: memberColor.bg, color: memberColor.text }}
                              >
                                {assigneeInitials}
                              </span>
                              <div className="gantt-bar-resize gantt-bar-resize-right"
                                onMouseDown={e => { e.stopPropagation(); handleMouseDown(e, task.id, 'resize-end'); }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
              
              {/* Today line */}
              {todayIndex >= 0 && (
                <div
                  className="gantt-today-line"
                  style={{ left: nameColWidth + todayOffset }}
                  title="Сегодня"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
