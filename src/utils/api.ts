import type { ProjectData, Task, Stage, TeamMember } from '../types';

const API_BASE = '/api';

let teamPassword: string | null = null;

export const setTeamPassword = (password: string) => {
  teamPassword = password;
  localStorage.setItem('team_password', password);
};

export const getStoredPassword = (): string | null => {
  return localStorage.getItem('team_password');
};

export const clearPassword = () => {
  teamPassword = null;
  localStorage.removeItem('team_password');
};

const getHeaders = (): HeadersInit => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (teamPassword) {
    headers['X-Team-Password'] = teamPassword;
  }
  return headers;
};

export const fetchProjectData = async (): Promise<ProjectData> => {
  const res = await fetch(API_BASE, { headers: getHeaders() });
  if (res.status === 401) {
    throw new Error('AUTH_REQUIRED');
  }
  if (!res.ok) throw new Error('Ошибка загрузки данных');
  return res.json();
};

export const createTask = async (task: Partial<Task>): Promise<Task> => {
  const res = await fetch(`${API_BASE}/tasks`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(task),
  });
  if (res.status === 401) throw new Error('AUTH_REQUIRED');
  if (!res.ok) throw new Error('Ошибка создания задачи');
  return res.json();
};

export const updateTask = async (id: string, task: Partial<Task>): Promise<Task> => {
  const res = await fetch(`${API_BASE}/tasks/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(task),
  });
  if (res.status === 401) throw new Error('AUTH_REQUIRED');
  if (!res.ok) throw new Error('Ошибка обновления задачи');
  return res.json();
};

export const deleteTask = async (id: string): Promise<void> => {
  const res = await fetch(`${API_BASE}/tasks/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  if (res.status === 401) throw new Error('AUTH_REQUIRED');
  if (!res.ok) throw new Error('Ошибка удаления задачи');
};

export const createStage = async (stage: Partial<Stage>): Promise<Stage> => {
  const res = await fetch(`${API_BASE}/stages`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(stage),
  });
  if (res.status === 401) throw new Error('AUTH_REQUIRED');
  if (!res.ok) throw new Error('Ошибка создания этапа');
  return res.json();
};

export const updateStage = async (id: string, stage: Partial<Stage>): Promise<Stage> => {
  const res = await fetch(`${API_BASE}/stages/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(stage),
  });
  if (res.status === 401) throw new Error('AUTH_REQUIRED');
  if (!res.ok) throw new Error('Ошибка обновления этапа');
  return res.json();
};

export const deleteStage = async (id: string): Promise<void> => {
  const res = await fetch(`${API_BASE}/stages/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  if (res.status === 401) throw new Error('AUTH_REQUIRED');
  if (!res.ok) throw new Error('Ошибка удаления этапа');
};

export const createMember = async (member: Partial<TeamMember>): Promise<TeamMember> => {
  const res = await fetch(`${API_BASE}/members`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(member),
  });
  if (res.status === 401) throw new Error('AUTH_REQUIRED');
  if (!res.ok) throw new Error('Ошибка добавления участника');
  return res.json();
};

export const updateMember = async (id: string, member: Partial<TeamMember>): Promise<TeamMember> => {
  const res = await fetch(`${API_BASE}/members/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(member),
  });
  if (res.status === 401) throw new Error('AUTH_REQUIRED');
  if (!res.ok) throw new Error('Ошибка обновления участника');
  return res.json();
};

export const deleteMember = async (id: string): Promise<void> => {
  const res = await fetch(`${API_BASE}/members/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  if (res.status === 401) throw new Error('AUTH_REQUIRED');
  if (!res.ok) throw new Error('Ошибка удаления участника');
};

export const resetToSeedData = async (): Promise<ProjectData> => {
  const res = await fetch(`${API_BASE}/reset`, {
    method: 'POST',
    headers: getHeaders(),
  });
  if (res.status === 401) throw new Error('AUTH_REQUIRED');
  if (!res.ok) throw new Error('Ошибка сброса данных');
  return res.json();
};

export const clearAllData = async (): Promise<ProjectData> => {
  const res = await fetch(`${API_BASE}/clear`, {
    method: 'POST',
    headers: getHeaders(),
  });
  if (res.status === 401) throw new Error('AUTH_REQUIRED');
  if (!res.ok) throw new Error('Ошибка очистки данных');
  return res.json();
};
