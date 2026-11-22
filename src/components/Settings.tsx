import { useState, useCallback, useRef } from 'react';
import { Plus, Trash2, Users, Layers, RotateCcw, Trash, LogOut } from 'lucide-react';
import type { Stage, TeamMember } from '../types';
import { EditableInput } from './EditableInput';

interface SettingsProps {
  stages: Stage[];
  teamMembers: TeamMember[];
  onAddStage: (stage: Partial<Stage>) => Promise<Stage>;
  onEditStage: (id: string, updates: Partial<Stage>) => Promise<Stage>;
  onDeleteStage: (id: string) => Promise<void>;
  onAddMember: (member: Partial<TeamMember>) => Promise<TeamMember>;
  onEditMember: (id: string, updates: Partial<TeamMember>) => Promise<TeamMember>;
  onDeleteMember: (id: string) => Promise<void>;
  onResetData: () => Promise<void>;
  onClearData: () => Promise<void>;
  onLogout: () => void;
  onEditingChange?: (isEditing: boolean) => void;
}

export const Settings = ({
  stages,
  teamMembers,
  onAddStage,
  onEditStage,
  onDeleteStage,
  onAddMember,
  onEditMember,
  onDeleteMember,
  onResetData,
  onClearData,
  onLogout,
  onEditingChange,
}: SettingsProps) => {
  const [newStageName, setNewStageName] = useState('');
  const [newMemberName, setNewMemberName] = useState('');
  const [loading, setLoading] = useState(false);
  const editingCountRef = useRef(0);

  const handleFieldEditingChange = useCallback((_fieldId: string, isEditing: boolean) => {
    editingCountRef.current = isEditing 
      ? editingCountRef.current + 1 
      : Math.max(0, editingCountRef.current - 1);
    onEditingChange?.(editingCountRef.current > 0);
  }, [onEditingChange]);

  const sortedStages = [...stages].sort((a, b) => a.order - b.order);

  const handleAddStage = async () => {
    if (!newStageName.trim()) return;
    setLoading(true);
    try {
      await onAddStage({ name: newStageName.trim() });
      setNewStageName('');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async () => {
    if (!newMemberName.trim()) return;
    setLoading(true);
    try {
      await onAddMember({ name: newMemberName.trim() });
      setNewMemberName('');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (confirm('Сбросить все данные и загрузить примеры? Текущие данные будут потеряны.')) {
      setLoading(true);
      try {
        await onResetData();
      } finally {
        setLoading(false);
      }
    }
  };

  const handleClear = async () => {
    if (confirm('Удалить ВСЕ данные (задачи, этапы, участников)? Это действие необратимо.')) {
      setLoading(true);
      try {
        await onClearData();
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div style={{ maxWidth: 800 }}>
      <div className="settings-section">
        <h3><Layers size={20} /> Этапы проекта</h3>
        <div className="settings-list">
          {sortedStages.map(stage => (
            <div key={stage.id} className="settings-item">
              <EditableInput
                value={stage.name}
                onSave={async (name) => { await onEditStage(stage.id, { name }); }}
                fallbackValue="Без названия"
                onEditingChange={(isEditing) => handleFieldEditingChange(`stage-name-${stage.id}`, isEditing)}
              />
              <EditableInput
                type="number"
                value={String(stage.order)}
                onSave={async (order) => { await onEditStage(stage.id, { order: parseInt(order) || 0 }); }}
                fallbackValue="0"
                style={{ width: 60 }}
                title="Порядок"
                onEditingChange={(isEditing) => handleFieldEditingChange(`stage-order-${stage.id}`, isEditing)}
              />
              <button
                className="btn btn-icon btn-sm btn-danger"
                onClick={() => {
                  if (confirm(`Удалить этап "${stage.name}"?`)) {
                    onDeleteStage(stage.id);
                  }
                }}
                title="Удалить этап"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          
          <div className="settings-item">
            <input
              type="text"
              value={newStageName}
              onChange={e => setNewStageName(e.target.value)}
              placeholder="Название нового этапа..."
              onKeyDown={e => e.key === 'Enter' && handleAddStage()}
            />
            <button
              className="btn btn-primary btn-sm"
              onClick={handleAddStage}
              disabled={!newStageName.trim() || loading}
            >
              <Plus size={16} /> Добавить
            </button>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <h3><Users size={20} /> Команда</h3>
        <div className="settings-list">
          {teamMembers.map(member => (
            <div key={member.id} className="settings-item">
              <EditableInput
                value={member.name}
                onSave={async (name) => { await onEditMember(member.id, { name }); }}
                fallbackValue="Без имени"
                onEditingChange={(isEditing) => handleFieldEditingChange(`member-name-${member.id}`, isEditing)}
              />
              <button
                className="btn btn-icon btn-sm btn-danger"
                onClick={() => {
                  if (confirm(`Удалить участника "${member.name}"?`)) {
                    onDeleteMember(member.id);
                  }
                }}
                title="Удалить участника"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          
          <div className="settings-item">
            <input
              type="text"
              value={newMemberName}
              onChange={e => setNewMemberName(e.target.value)}
              placeholder="Имя нового участника..."
              onKeyDown={e => e.key === 'Enter' && handleAddMember()}
            />
            <button
              className="btn btn-primary btn-sm"
              onClick={handleAddMember}
              disabled={!newMemberName.trim() || loading}
            >
              <Plus size={16} /> Добавить
            </button>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <h3>Управление данными</h3>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button className="btn" onClick={handleReset} disabled={loading}>
            <RotateCcw size={16} /> Сбросить к примерам
          </button>
          <button className="btn btn-danger" onClick={handleClear} disabled={loading}>
            <Trash size={16} /> Очистить всё
          </button>
          <button className="btn" onClick={onLogout}>
            <LogOut size={16} /> Выйти
          </button>
        </div>
        <p style={{ marginTop: 12, fontSize: 13, color: 'var(--text-secondary)' }}>
          Пример данных помечен префиксом [ПРИМЕР] и может быть легко отфильтрован или удалён.
        </p>
      </div>
    </div>
  );
};
