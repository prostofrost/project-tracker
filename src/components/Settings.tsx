import { useState } from 'react';
import { Plus, Trash2, Users, Layers, RotateCcw, Trash, LogOut, Check, X, Edit2 } from 'lucide-react';
import type { Stage, TeamMember } from '../types';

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
}

interface EditingStage {
  id: string;
  name: string;
  order: number;
}

interface EditingMember {
  id: string;
  name: string;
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
}: SettingsProps) => {
  const [newStageName, setNewStageName] = useState('');
  const [newMemberName, setNewMemberName] = useState('');
  const [loading, setLoading] = useState(false);
  const [editingStage, setEditingStage] = useState<EditingStage | null>(null);
  const [editingMember, setEditingMember] = useState<EditingMember | null>(null);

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

  const handleSaveStage = async () => {
    if (!editingStage || !editingStage.name.trim()) return;
    setLoading(true);
    try {
      await onEditStage(editingStage.id, { 
        name: editingStage.name.trim(), 
        order: editingStage.order 
      });
      setEditingStage(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveMember = async () => {
    if (!editingMember || !editingMember.name.trim()) return;
    setLoading(true);
    try {
      await onEditMember(editingMember.id, { name: editingMember.name.trim() });
      setEditingMember(null);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelStageEdit = () => {
    setEditingStage(null);
  };

  const handleCancelMemberEdit = () => {
    setEditingMember(null);
  };

  const startEditingStage = (stage: Stage) => {
    if (editingStage && editingStage.id !== stage.id) {
      if (!confirm('У вас есть несохранённые изменения. Отменить их?')) return;
    }
    setEditingStage({ id: stage.id, name: stage.name, order: stage.order });
  };

  const startEditingMember = (member: TeamMember) => {
    if (editingMember && editingMember.id !== member.id) {
      if (!confirm('У вас есть несохранённые изменения. Отменить их?')) return;
    }
    setEditingMember({ id: member.id, name: member.name });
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
              {editingStage?.id === stage.id ? (
                <>
                  <input
                    type="text"
                    value={editingStage.name}
                    onChange={e => setEditingStage({ ...editingStage, name: e.target.value })}
                    placeholder="Название этапа"
                    autoFocus
                  />
                  <input
                    type="number"
                    value={editingStage.order}
                    onChange={e => setEditingStage({ ...editingStage, order: parseInt(e.target.value) || 0 })}
                    style={{ width: 60 }}
                    title="Порядок"
                  />
                  <button
                    className="btn btn-icon btn-sm btn-primary"
                    onClick={handleSaveStage}
                    disabled={loading || !editingStage.name.trim()}
                    title="Сохранить"
                  >
                    <Check size={16} />
                  </button>
                  <button
                    className="btn btn-icon btn-sm"
                    onClick={handleCancelStageEdit}
                    title="Отмена"
                  >
                    <X size={16} />
                  </button>
                </>
              ) : (
                <>
                  <span className="settings-item-name">{stage.name}</span>
                  <span className="settings-item-order" title="Порядок">#{stage.order}</span>
                  <button
                    className="btn btn-icon btn-sm"
                    onClick={() => startEditingStage(stage)}
                    title="Редактировать"
                  >
                    <Edit2 size={16} />
                  </button>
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
                </>
              )}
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
              {editingMember?.id === member.id ? (
                <>
                  <input
                    type="text"
                    value={editingMember.name}
                    onChange={e => setEditingMember({ ...editingMember, name: e.target.value })}
                    placeholder="Имя участника"
                    autoFocus
                  />
                  <button
                    className="btn btn-icon btn-sm btn-primary"
                    onClick={handleSaveMember}
                    disabled={loading || !editingMember.name.trim()}
                    title="Сохранить"
                  >
                    <Check size={16} />
                  </button>
                  <button
                    className="btn btn-icon btn-sm"
                    onClick={handleCancelMemberEdit}
                    title="Отмена"
                  >
                    <X size={16} />
                  </button>
                </>
              ) : (
                <>
                  <span className="settings-item-name">{member.name}</span>
                  <button
                    className="btn btn-icon btn-sm"
                    onClick={() => startEditingMember(member)}
                    title="Редактировать"
                  >
                    <Edit2 size={16} />
                  </button>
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
                </>
              )}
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
