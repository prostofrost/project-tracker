import { Handler, HandlerEvent, HandlerContext } from '@netlify/functions';
import { getStore } from '@netlify/blobs';
import { v4 as uuidv4 } from 'uuid';

interface TeamMember {
  id: string;
  name: string;
}

interface Stage {
  id: string;
  name: string;
  order: number;
}

interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'not_started' | 'in_progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assigneeId?: string;
  stageId?: string;
  dependsOnId?: string;
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
}

interface ProjectData {
  tasks: Task[];
  stages: Stage[];
  teamMembers: TeamMember[];
  lastUpdated: string;
}

const STORE_NAME = 'project-tracker';
const DATA_KEY = 'project-data';

const createSeedData = (): ProjectData => {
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
      description: 'Подключить приём платежей',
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
      title: '[ПРИМЕР] Нагрузочное тестирование',
      description: 'Проверить работу под нагрузкой',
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
      title: '[ПРИМЕР] Подготовить production',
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
      description: 'Развернуть первую версию',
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

  return { tasks, stages, teamMembers, lastUpdated: now };
};

const checkAuth = (event: HandlerEvent): boolean => {
  const teamPassword = process.env.TEAM_PASSWORD;
  if (!teamPassword) return true;
  
  const authHeader = event.headers['x-team-password'] || event.headers['X-Team-Password'];
  return authHeader === teamPassword;
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, X-Team-Password',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Content-Type': 'application/json',
};

const handler: Handler = async (event: HandlerEvent, _context: HandlerContext) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: corsHeaders, body: '' };
  }

  if (!checkAuth(event)) {
    return {
      statusCode: 401,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Неверный пароль команды' }),
    };
  }

  const store = getStore(STORE_NAME);
  const path = event.path.replace('/.netlify/functions/api', '').replace('/api', '');
  const method = event.httpMethod;

  try {
    if (path === '' || path === '/') {
      if (method === 'GET') {
        let data = await store.get(DATA_KEY, { type: 'json' }) as ProjectData | null;
        if (!data) {
          data = createSeedData();
          await store.setJSON(DATA_KEY, data);
        }
        return { statusCode: 200, headers: corsHeaders, body: JSON.stringify(data) };
      }
    }

    if (path === '/tasks' || path === '/tasks/') {
      if (method === 'POST') {
        const body = JSON.parse(event.body || '{}');
        let data = await store.get(DATA_KEY, { type: 'json' }) as ProjectData | null;
        if (!data) data = createSeedData();
        
        const now = new Date().toISOString();
        const newTask: Task = {
          id: uuidv4(),
          title: body.title || 'Новая задача',
          description: body.description,
          status: body.status || 'not_started',
          priority: body.priority || 'medium',
          assigneeId: body.assigneeId,
          stageId: body.stageId,
          dependsOnId: body.dependsOnId,
          startDate: body.startDate,
          endDate: body.endDate,
          createdAt: now,
          updatedAt: now,
        };
        
        data.tasks.push(newTask);
        data.lastUpdated = now;
        await store.setJSON(DATA_KEY, data);
        
        return { statusCode: 201, headers: corsHeaders, body: JSON.stringify(newTask) };
      }
    }

    const taskMatch = path.match(/^\/tasks\/([^/]+)$/);
    if (taskMatch) {
      const taskId = taskMatch[1];
      let data = await store.get(DATA_KEY, { type: 'json' }) as ProjectData | null;
      if (!data) data = createSeedData();

      if (method === 'PUT') {
        const body = JSON.parse(event.body || '{}');
        const taskIndex = data.tasks.findIndex(t => t.id === taskId);
        if (taskIndex === -1) {
          return { statusCode: 404, headers: corsHeaders, body: JSON.stringify({ error: 'Задача не найдена' }) };
        }
        
        const now = new Date().toISOString();
        data.tasks[taskIndex] = {
          ...data.tasks[taskIndex],
          ...body,
          id: taskId,
          updatedAt: now,
        };
        data.lastUpdated = now;
        await store.setJSON(DATA_KEY, data);
        
        return { statusCode: 200, headers: corsHeaders, body: JSON.stringify(data.tasks[taskIndex]) };
      }

      if (method === 'DELETE') {
        const taskIndex = data.tasks.findIndex(t => t.id === taskId);
        if (taskIndex === -1) {
          return { statusCode: 404, headers: corsHeaders, body: JSON.stringify({ error: 'Задача не найдена' }) };
        }
        
        data.tasks.splice(taskIndex, 1);
        data.lastUpdated = new Date().toISOString();
        await store.setJSON(DATA_KEY, data);
        
        return { statusCode: 200, headers: corsHeaders, body: JSON.stringify({ success: true }) };
      }
    }

    if (path === '/stages' || path === '/stages/') {
      if (method === 'POST') {
        const body = JSON.parse(event.body || '{}');
        let data = await store.get(DATA_KEY, { type: 'json' }) as ProjectData | null;
        if (!data) data = createSeedData();
        
        const maxOrder = Math.max(0, ...data.stages.map(s => s.order));
        const newStage: Stage = {
          id: uuidv4(),
          name: body.name || 'Новый этап',
          order: body.order ?? maxOrder + 1,
        };
        
        data.stages.push(newStage);
        data.lastUpdated = new Date().toISOString();
        await store.setJSON(DATA_KEY, data);
        
        return { statusCode: 201, headers: corsHeaders, body: JSON.stringify(newStage) };
      }
    }

    const stageMatch = path.match(/^\/stages\/([^/]+)$/);
    if (stageMatch) {
      const stageId = stageMatch[1];
      let data = await store.get(DATA_KEY, { type: 'json' }) as ProjectData | null;
      if (!data) data = createSeedData();

      if (method === 'PUT') {
        const body = JSON.parse(event.body || '{}');
        const stageIndex = data.stages.findIndex(s => s.id === stageId);
        if (stageIndex === -1) {
          return { statusCode: 404, headers: corsHeaders, body: JSON.stringify({ error: 'Этап не найден' }) };
        }
        
        data.stages[stageIndex] = { ...data.stages[stageIndex], ...body, id: stageId };
        data.lastUpdated = new Date().toISOString();
        await store.setJSON(DATA_KEY, data);
        
        return { statusCode: 200, headers: corsHeaders, body: JSON.stringify(data.stages[stageIndex]) };
      }

      if (method === 'DELETE') {
        const stageIndex = data.stages.findIndex(s => s.id === stageId);
        if (stageIndex === -1) {
          return { statusCode: 404, headers: corsHeaders, body: JSON.stringify({ error: 'Этап не найден' }) };
        }
        
        data.stages.splice(stageIndex, 1);
        data.lastUpdated = new Date().toISOString();
        await store.setJSON(DATA_KEY, data);
        
        return { statusCode: 200, headers: corsHeaders, body: JSON.stringify({ success: true }) };
      }
    }

    if (path === '/members' || path === '/members/') {
      if (method === 'POST') {
        const body = JSON.parse(event.body || '{}');
        let data = await store.get(DATA_KEY, { type: 'json' }) as ProjectData | null;
        if (!data) data = createSeedData();
        
        const newMember: TeamMember = {
          id: uuidv4(),
          name: body.name || 'Новый участник',
        };
        
        data.teamMembers.push(newMember);
        data.lastUpdated = new Date().toISOString();
        await store.setJSON(DATA_KEY, data);
        
        return { statusCode: 201, headers: corsHeaders, body: JSON.stringify(newMember) };
      }
    }

    const memberMatch = path.match(/^\/members\/([^/]+)$/);
    if (memberMatch) {
      const memberId = memberMatch[1];
      let data = await store.get(DATA_KEY, { type: 'json' }) as ProjectData | null;
      if (!data) data = createSeedData();

      if (method === 'PUT') {
        const body = JSON.parse(event.body || '{}');
        const memberIndex = data.teamMembers.findIndex(m => m.id === memberId);
        if (memberIndex === -1) {
          return { statusCode: 404, headers: corsHeaders, body: JSON.stringify({ error: 'Участник не найден' }) };
        }
        
        data.teamMembers[memberIndex] = { ...data.teamMembers[memberIndex], ...body, id: memberId };
        data.lastUpdated = new Date().toISOString();
        await store.setJSON(DATA_KEY, data);
        
        return { statusCode: 200, headers: corsHeaders, body: JSON.stringify(data.teamMembers[memberIndex]) };
      }

      if (method === 'DELETE') {
        const memberIndex = data.teamMembers.findIndex(m => m.id === memberId);
        if (memberIndex === -1) {
          return { statusCode: 404, headers: corsHeaders, body: JSON.stringify({ error: 'Участник не найден' }) };
        }
        
        data.teamMembers.splice(memberIndex, 1);
        data.lastUpdated = new Date().toISOString();
        await store.setJSON(DATA_KEY, data);
        
        return { statusCode: 200, headers: corsHeaders, body: JSON.stringify({ success: true }) };
      }
    }

    if (path === '/reset' && method === 'POST') {
      const data = createSeedData();
      await store.setJSON(DATA_KEY, data);
      return { statusCode: 200, headers: corsHeaders, body: JSON.stringify(data) };
    }

    if (path === '/clear' && method === 'POST') {
      const data: ProjectData = {
        tasks: [],
        stages: [],
        teamMembers: [],
        lastUpdated: new Date().toISOString(),
      };
      await store.setJSON(DATA_KEY, data);
      return { statusCode: 200, headers: corsHeaders, body: JSON.stringify(data) };
    }

    return { statusCode: 404, headers: corsHeaders, body: JSON.stringify({ error: 'Маршрут не найден' }) };
  } catch (error) {
    console.error('API Error:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Внутренняя ошибка сервера', details: String(error) }),
    };
  }
};

export { handler };
