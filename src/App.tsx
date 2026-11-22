import { useState, useCallback } from 'react';
import { Kanban, List, BarChart3, Settings as SettingsIcon, RefreshCw } from 'lucide-react';
import { useProjectData } from './hooks/useProjectData';
import { Login } from './components/Login';
import { TaskTable } from './components/TaskTable';
import { TaskModal } from './components/TaskModal';
import { GanttChart } from './components/GanttChart';
import { ProgressSummary } from './components/ProgressSummary';
import { Settings } from './components/Settings';
import type { Task } from './types';
import './index.css';

type Tab = 'tasks' | 'gantt' | 'progress' | 'settings';

function App() {
  const {
    data,
    loading,
    error,
    authRequired,
    authenticate,
    logout,
    refresh,
    setIsEditing,
    addTask,
    editTask,
    removeTask,
    addStage,
    editStage,
    removeStage,
    addMember,
    editMember,
    removeMember,
    resetData,
    clearData,
  } = useProjectData();

  const [activeTab, setActiveTab] = useState<Tab>('tasks');
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const handleEditingChange = useCallback((isEditing: boolean) => {
    setIsEditing(isEditing);
  }, [setIsEditing]);

  if (authRequired) {
    return <Login onLogin={authenticate} />;
  }

  if (loading && !data) {
    return (
      <div className="loading">
        <div>Загрузка...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="loading">
        <div style={{ textAlign: 'center' }}>
          <p style={{ marginBottom: 16 }}>Ошибка: {error}</p>
          <button className="btn btn-primary" onClick={refresh}>
            Попробовать снова
          </button>
        </div>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refresh();
    } finally {
      setRefreshing(false);
    }
  };

  const handleAddTask = () => {
    setEditingTask(null);
    setTaskModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const handleSaveTask = async (taskData: Partial<Task>) => {
    if (editingTask) {
      await editTask(editingTask.id, taskData);
    } else {
      await addTask(taskData);
    }
  };

  const tabs = [
    { id: 'tasks' as const, label: 'Задачи', icon: <List size={18} /> },
    { id: 'gantt' as const, label: 'Диаграмма Ганта', icon: <Kanban size={18} /> },
    { id: 'progress' as const, label: 'Прогресс', icon: <BarChart3 size={18} /> },
    { id: 'settings' as const, label: 'Настройки', icon: <SettingsIcon size={18} /> },
  ];

  return (
    <div className="app">
      <header className="header">
        <h1>
          <Kanban size={24} />
          Трекер проекта
        </h1>
        <div className="header-actions">
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Обновлено: {new Date(data.lastUpdated).toLocaleTimeString('ru-RU')}
          </span>
          <button
            className="btn btn-sm"
            onClick={handleRefresh}
            disabled={refreshing}
            title="Обновить данные"
          >
            <RefreshCw size={16} className={refreshing ? 'spin' : ''} />
          </button>
        </div>
      </header>

      <nav className="tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.icon}
            <span style={{ marginLeft: 6 }}>{tab.label}</span>
          </button>
        ))}
      </nav>

      <main className="main">
        {activeTab === 'tasks' && (
          <TaskTable
            tasks={data.tasks}
            stages={data.stages}
            teamMembers={data.teamMembers}
            onAddTask={handleAddTask}
            onEditTask={handleEditTask}
            onUpdateTask={editTask}
            onDeleteTask={removeTask}
            onEditingChange={handleEditingChange}
          />
        )}

        {activeTab === 'gantt' && (
          <GanttChart
            tasks={data.tasks}
            stages={data.stages}
            onUpdateTask={editTask}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressSummary
            tasks={data.tasks}
            stages={data.stages}
          />
        )}

        {activeTab === 'settings' && (
          <Settings
            stages={data.stages}
            teamMembers={data.teamMembers}
            onAddStage={addStage}
            onEditStage={editStage}
            onDeleteStage={removeStage}
            onAddMember={addMember}
            onEditMember={editMember}
            onDeleteMember={removeMember}
            onResetData={resetData}
            onClearData={clearData}
            onLogout={logout}
            onEditingChange={handleEditingChange}
          />
        )}
      </main>

      {taskModalOpen && (
        <TaskModal
          task={editingTask}
          stages={data.stages}
          teamMembers={data.teamMembers}
          tasks={data.tasks}
          onSave={handleSaveTask}
          onClose={() => setTaskModalOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
