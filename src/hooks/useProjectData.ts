import { useState, useEffect, useCallback, useRef } from 'react';
import type { ProjectData, Task, Stage, TeamMember } from '../types';
import * as api from '../utils/api';

const POLL_INTERVAL = 5000;

export const useProjectData = () => {
  const [data, setData] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authRequired, setAuthRequired] = useState(false);
  const lastUpdatedRef = useRef<string>('');
  const isEditingRef = useRef(false);
  const pendingRequestsRef = useRef<Set<string>>(new Set());

  const setIsEditing = useCallback((editing: boolean) => {
    isEditingRef.current = editing;
  }, []);

  const fetchData = useCallback(async (silent = false) => {
    if (silent && isEditingRef.current) {
      return;
    }
    
    try {
      if (!silent) setLoading(true);
      const projectData = await api.fetchProjectData();
      if (projectData.lastUpdated !== lastUpdatedRef.current) {
        if (!isEditingRef.current) {
          setData(projectData);
          lastUpdatedRef.current = projectData.lastUpdated;
        }
      }
      setError(null);
      setAuthRequired(false);
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_REQUIRED') {
        setAuthRequired(true);
      } else {
        setError(err instanceof Error ? err.message : 'Неизвестная ошибка');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const storedPassword = api.getStoredPassword();
    if (storedPassword) {
      api.setTeamPassword(storedPassword);
    }
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (authRequired) return;
    const interval = setInterval(() => fetchData(true), POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchData, authRequired]);

  const authenticate = useCallback(async (password: string) => {
    api.setTeamPassword(password);
    await fetchData();
  }, [fetchData]);

  const logout = useCallback(() => {
    api.clearPassword();
    setAuthRequired(true);
    setData(null);
  }, []);

  const addTask = useCallback(async (task: Partial<Task>) => {
    try {
      const newTask = await api.createTask(task);
      setData(prev => prev ? {
        ...prev,
        tasks: [...prev.tasks, newTask],
        lastUpdated: new Date().toISOString(),
      } : null);
      return newTask;
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_REQUIRED') {
        setAuthRequired(true);
      }
      throw err;
    }
  }, []);

  const editTask = useCallback(async (id: string, updates: Partial<Task>) => {
    const requestKey = `task-${id}`;
    if (pendingRequestsRef.current.has(requestKey)) {
      return data?.tasks.find(t => t.id === id) as Task;
    }
    
    pendingRequestsRef.current.add(requestKey);
    try {
      const updatedTask = await api.updateTask(id, updates);
      setData(prev => prev ? {
        ...prev,
        tasks: prev.tasks.map(t => t.id === id ? updatedTask : t),
        lastUpdated: new Date().toISOString(),
      } : null);
      lastUpdatedRef.current = new Date().toISOString();
      return updatedTask;
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_REQUIRED') {
        setAuthRequired(true);
      }
      throw err;
    } finally {
      pendingRequestsRef.current.delete(requestKey);
    }
  }, [data]);

  const removeTask = useCallback(async (id: string) => {
    try {
      await api.deleteTask(id);
      setData(prev => prev ? {
        ...prev,
        tasks: prev.tasks.filter(t => t.id !== id),
        lastUpdated: new Date().toISOString(),
      } : null);
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_REQUIRED') {
        setAuthRequired(true);
      }
      throw err;
    }
  }, []);

  const addStage = useCallback(async (stage: Partial<Stage>) => {
    try {
      const newStage = await api.createStage(stage);
      setData(prev => prev ? {
        ...prev,
        stages: [...prev.stages, newStage].sort((a, b) => a.order - b.order),
        lastUpdated: new Date().toISOString(),
      } : null);
      return newStage;
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_REQUIRED') {
        setAuthRequired(true);
      }
      throw err;
    }
  }, []);

  const editStage = useCallback(async (id: string, updates: Partial<Stage>) => {
    const requestKey = `stage-${id}`;
    if (pendingRequestsRef.current.has(requestKey)) {
      return data?.stages.find(s => s.id === id) as Stage;
    }
    
    pendingRequestsRef.current.add(requestKey);
    try {
      const updatedStage = await api.updateStage(id, updates);
      setData(prev => prev ? {
        ...prev,
        stages: prev.stages.map(s => s.id === id ? updatedStage : s).sort((a, b) => a.order - b.order),
        lastUpdated: new Date().toISOString(),
      } : null);
      lastUpdatedRef.current = new Date().toISOString();
      return updatedStage;
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_REQUIRED') {
        setAuthRequired(true);
      }
      throw err;
    } finally {
      pendingRequestsRef.current.delete(requestKey);
    }
  }, [data]);

  const removeStage = useCallback(async (id: string) => {
    try {
      await api.deleteStage(id);
      setData(prev => prev ? {
        ...prev,
        stages: prev.stages.filter(s => s.id !== id),
        lastUpdated: new Date().toISOString(),
      } : null);
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_REQUIRED') {
        setAuthRequired(true);
      }
      throw err;
    }
  }, []);

  const addMember = useCallback(async (member: Partial<TeamMember>) => {
    try {
      const newMember = await api.createMember(member);
      setData(prev => prev ? {
        ...prev,
        teamMembers: [...prev.teamMembers, newMember],
        lastUpdated: new Date().toISOString(),
      } : null);
      return newMember;
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_REQUIRED') {
        setAuthRequired(true);
      }
      throw err;
    }
  }, []);

  const editMember = useCallback(async (id: string, updates: Partial<TeamMember>) => {
    const requestKey = `member-${id}`;
    if (pendingRequestsRef.current.has(requestKey)) {
      return data?.teamMembers.find(m => m.id === id) as TeamMember;
    }
    
    pendingRequestsRef.current.add(requestKey);
    try {
      const updatedMember = await api.updateMember(id, updates);
      setData(prev => prev ? {
        ...prev,
        teamMembers: prev.teamMembers.map(m => m.id === id ? updatedMember : m),
        lastUpdated: new Date().toISOString(),
      } : null);
      lastUpdatedRef.current = new Date().toISOString();
      return updatedMember;
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_REQUIRED') {
        setAuthRequired(true);
      }
      throw err;
    } finally {
      pendingRequestsRef.current.delete(requestKey);
    }
  }, [data]);

  const removeMember = useCallback(async (id: string) => {
    try {
      await api.deleteMember(id);
      setData(prev => prev ? {
        ...prev,
        teamMembers: prev.teamMembers.filter(m => m.id !== id),
        lastUpdated: new Date().toISOString(),
      } : null);
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_REQUIRED') {
        setAuthRequired(true);
      }
      throw err;
    }
  }, []);

  const resetData = useCallback(async () => {
    try {
      setLoading(true);
      const newData = await api.resetToSeedData();
      setData(newData);
      lastUpdatedRef.current = newData.lastUpdated;
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_REQUIRED') {
        setAuthRequired(true);
      }
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearData = useCallback(async () => {
    try {
      setLoading(true);
      const newData = await api.clearAllData();
      setData(newData);
      lastUpdatedRef.current = newData.lastUpdated;
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_REQUIRED') {
        setAuthRequired(true);
      }
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    data,
    loading,
    error,
    authRequired,
    authenticate,
    logout,
    refresh: () => fetchData(false),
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
  };
};
