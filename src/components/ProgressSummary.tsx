import { useMemo } from 'react';
import { CheckCircle, Clock, AlertCircle, Circle } from 'lucide-react';
import type { Task, Stage } from '../types';
import { STATUS_LABELS, STATUS_COLORS } from '../types';

interface ProgressSummaryProps {
  tasks: Task[];
  stages: Stage[];
}

export const ProgressSummary = ({ tasks, stages }: ProgressSummaryProps) => {
  const statusCounts = useMemo(() => {
    const counts = {
      not_started: 0,
      in_progress: 0,
      review: 0,
      done: 0,
    };
    tasks.forEach(task => {
      counts[task.status]++;
    });
    return counts;
  }, [tasks]);

  const totalTasks = tasks.length;
  const completedTasks = statusCounts.done;
  const overallProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const stageProgress = useMemo(() => {
    const sortedStages = [...stages].sort((a, b) => a.order - b.order);
    
    return sortedStages.map(stage => {
      const stageTasks = tasks.filter(t => t.stageId === stage.id);
      const done = stageTasks.filter(t => t.status === 'done').length;
      const total = stageTasks.length;
      const percent = total > 0 ? Math.round((done / total) * 100) : 0;
      
      return {
        stage,
        total,
        done,
        percent,
      };
    });
  }, [tasks, stages]);

  const noStageTasks = useMemo(() => {
    const tasksWithoutStage = tasks.filter(t => !t.stageId);
    const done = tasksWithoutStage.filter(t => t.status === 'done').length;
    return {
      total: tasksWithoutStage.length,
      done,
      percent: tasksWithoutStage.length > 0 ? Math.round((done / tasksWithoutStage.length) * 100) : 0,
    };
  }, [tasks]);

  const statusIcons = {
    not_started: <Circle size={20} />,
    in_progress: <Clock size={20} />,
    review: <AlertCircle size={20} />,
    done: <CheckCircle size={20} />,
  };

  return (
    <div>
      <div className="progress-cards">
        <div className="progress-card">
          <h4>Общий прогресс</h4>
          <div className="value">{overallProgress}%</div>
          <div className="label">{completedTasks} из {totalTasks} задач выполнено</div>
          <div className="progress-bar">
            <div className="progress-bar-fill" style={{ width: `${overallProgress}%` }} />
          </div>
        </div>
        
        {Object.entries(statusCounts).map(([status, count]) => (
          <div key={status} className="progress-card">
            <h4 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: STATUS_COLORS[status as keyof typeof STATUS_COLORS] }}>
                {statusIcons[status as keyof typeof statusIcons]}
              </span>
              {STATUS_LABELS[status as keyof typeof STATUS_LABELS]}
            </h4>
            <div className="value" style={{ color: STATUS_COLORS[status as keyof typeof STATUS_COLORS] }}>
              {count}
            </div>
            <div className="label">
              {totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0}% от всех задач
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Прогресс по этапам</h2>
        </div>
        <div style={{ padding: 20 }}>
          {stageProgress.length === 0 && noStageTasks.total === 0 ? (
            <div className="empty-state">
              <p>Нет данных для отображения</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {stageProgress.map(({ stage, total, done, percent }) => (
                <div key={stage.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontWeight: 500 }}>{stage.name}</span>
                    <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                      {done} / {total} ({percent}%)
                    </span>
                  </div>
                  <div className="progress-bar" style={{ height: 12 }}>
                    <div
                      className="progress-bar-fill"
                      style={{
                        width: `${percent}%`,
                        backgroundColor: percent === 100 ? 'var(--success)' : 'var(--accent)',
                      }}
                    />
                  </div>
                </div>
              ))}
              
              {noStageTasks.total > 0 && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontWeight: 500, fontStyle: 'italic' }}>Без этапа</span>
                    <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                      {noStageTasks.done} / {noStageTasks.total} ({noStageTasks.percent}%)
                    </span>
                  </div>
                  <div className="progress-bar" style={{ height: 12 }}>
                    <div
                      className="progress-bar-fill"
                      style={{
                        width: `${noStageTasks.percent}%`,
                        backgroundColor: noStageTasks.percent === 100 ? 'var(--success)' : 'var(--text-muted)',
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
