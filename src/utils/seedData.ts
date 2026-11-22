import type { ProjectData, Task, Stage, TeamMember } from '../types';
import { v4 as uuidv4 } from 'uuid';

export const createSeedData = (): ProjectData => {
  const now = new Date().toISOString();
  const today = new Date();
  
  const teamMembers: TeamMember[] = [
    { id: uuidv4(), name: 'Алексей Иванов' },
    { id: uuidv4(), name: 'Мария Петрова' },
    { id: uuidv4(), name: 'Дмитрий Сидоров' },
    { id: uuidv4(), name: 'Елена Козлова' },
  ];

  const stages: Stage[] = [
    { id: uuidv4(), name: '📋 Планирование', order: 1 },
    { id: uuidv4(), name: '🎨 Дизайн', order: 2 },
    { id: uuidv4(), name: '💻 Разработка', order: 3 },
    { id: uuidv4(), name: '🧪 Тестирование', order: 4 },
    { id: uuidv4(), name: '🚀 Запуск', order: 5 },
  ];

  const formatDate = (daysFromNow: number): string => {
    const date = new Date(today);
    date.setDate(date.getDate() + daysFromNow);
    return date.toISOString().split('T')[0];
  };

  const tasks: Task[] = [
    {
      id: uuidv4(),
      title: '[ПРИМЕР] Определить требования проекта',
      description: 'Провести встречу с заказчиком и зафиксировать все требования',
      status: 'done',
      priority: 'high',
      assigneeId: teamMembers[0].id,
      stageId: stages[0].id,
      startDate: formatDate(-10),
      endDate: formatDate(-5),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uuidv4(),
      title: '[ПРИМЕР] Составить техническое задание',
      description: 'На основе требований подготовить детальное ТЗ',
      status: 'done',
      priority: 'high',
      assigneeId: teamMembers[0].id,
      stageId: stages[0].id,
      startDate: formatDate(-5),
      endDate: formatDate(-2),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uuidv4(),
      title: '[ПРИМЕР] Создать макеты главной страницы',
      description: 'Разработать UI/UX дизайн для главной страницы',
      status: 'done',
      priority: 'medium',
      assigneeId: teamMembers[1].id,
      stageId: stages[1].id,
      startDate: formatDate(-3),
      endDate: formatDate(0),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uuidv4(),
      title: '[ПРИМЕР] Дизайн личного кабинета',
      description: 'Макеты страниц профиля и настроек',
      status: 'in_progress',
      priority: 'medium',
      assigneeId: teamMembers[1].id,
      stageId: stages[1].id,
      startDate: formatDate(-1),
      endDate: formatDate(3),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uuidv4(),
      title: '[ПРИМЕР] Настроить базовую архитектуру',
      description: 'Создать структуру проекта, настроить инструменты сборки',
      status: 'in_progress',
      priority: 'high',
      assigneeId: teamMembers[2].id,
      stageId: stages[2].id,
      startDate: formatDate(-2),
      endDate: formatDate(2),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uuidv4(),
      title: '[ПРИМЕР] Разработать API авторизации',
      description: 'Реализовать регистрацию, вход, восстановление пароля',
      status: 'not_started',
      priority: 'critical',
      assigneeId: teamMembers[2].id,
      stageId: stages[2].id,
      startDate: formatDate(2),
      endDate: formatDate(7),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uuidv4(),
      title: '[ПРИМЕР] Интеграция с платёжной системой',
      description: 'Подключить приём платежей через Stripe/YooKassa',
      status: 'not_started',
      priority: 'high',
      assigneeId: teamMembers[2].id,
      stageId: stages[2].id,
      startDate: formatDate(5),
      endDate: formatDate(12),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uuidv4(),
      title: '[ПРИМЕР] Написать unit-тесты',
      description: 'Покрыть критические модули тестами',
      status: 'not_started',
      priority: 'medium',
      assigneeId: teamMembers[3].id,
      stageId: stages[3].id,
      startDate: formatDate(8),
      endDate: formatDate(14),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uuidv4(),
      title: '[ПРИМЕР] Провести нагрузочное тестирование',
      description: 'Проверить работу под нагрузкой 1000+ пользователей',
      status: 'not_started',
      priority: 'low',
      assigneeId: teamMembers[3].id,
      stageId: stages[3].id,
      startDate: formatDate(12),
      endDate: formatDate(16),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uuidv4(),
      title: '[ПРИМЕР] Подготовить production-окружение',
      description: 'Настроить серверы, CI/CD, мониторинг',
      status: 'not_started',
      priority: 'high',
      assigneeId: teamMembers[2].id,
      stageId: stages[4].id,
      startDate: formatDate(14),
      endDate: formatDate(18),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uuidv4(),
      title: '[ПРИМЕР] Запуск MVP',
      description: 'Развернуть первую версию для бета-тестеров',
      status: 'not_started',
      priority: 'critical',
      assigneeId: teamMembers[0].id,
      stageId: stages[4].id,
      startDate: formatDate(18),
      endDate: formatDate(20),
      createdAt: now,
      updatedAt: now,
    },
  ];

  return {
    tasks,
    stages,
    teamMembers,
    lastUpdated: now,
  };
};
