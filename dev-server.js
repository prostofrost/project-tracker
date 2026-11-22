import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

const DATA_FILE = path.join(__dirname, '.dev-data.json');

const createSeedData = () => {
  const now = new Date().toISOString();
  const today = new Date();
  
  const teamMembers = [
    { id: uuidv4(), name: 'Алексей Иванов' },
    { id: uuidv4(), name: 'Мария Петрова' },
    { id: uuidv4(), name: 'Дмитрий Сидоров' },
    { id: uuidv4(), name: 'Елена Козлова' },
  ];

  const stages = [
    { id: uuidv4(), name: '📋 Планирование', order: 1 },
    { id: uuidv4(), name: '🎨 Дизайн', order: 2 },
    { id: uuidv4(), name: '💻 Разработка', order: 3 },
    { id: uuidv4(), name: '🧪 Тестирование', order: 4 },
    { id: uuidv4(), name: '🚀 Запуск', order: 5 },
  ];

  const formatDate = (daysFromNow) => {
    const date = new Date(today);
    date.setDate(date.getDate() + daysFromNow);
    return date.toISOString().split('T')[0];
  };

  const tasks = [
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

const loadData = async () => {
  try {
    const content = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(content);
  } catch {
    const data = createSeedData();
    await saveData(data);
    return data;
  }
};

const saveData = async (data) => {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
};

const checkAuth = (req) => {
  const teamPassword = process.env.TEAM_PASSWORD;
  if (!teamPassword) return true;
  const authHeader = req.headers['x-team-password'];
  return authHeader === teamPassword;
};

app.use((req, res, next) => {
  if (!checkAuth(req)) {
    return res.status(401).json({ error: 'Неверный пароль команды' });
  }
  next();
});

app.get('/api', async (req, res) => {
  const data = await loadData();
  res.json(data);
});

app.post('/api/tasks', async (req, res) => {
  const data = await loadData();
  const now = new Date().toISOString();
  const newTask = {
    id: uuidv4(),
    title: req.body.title || 'Новая задача',
    description: req.body.description,
    status: req.body.status || 'not_started',
    priority: req.body.priority || 'medium',
    assigneeId: req.body.assigneeId,
    stageId: req.body.stageId,
    dependsOnId: req.body.dependsOnId,
    startDate: req.body.startDate,
    endDate: req.body.endDate,
    createdAt: now,
    updatedAt: now,
  };
  data.tasks.push(newTask);
  data.lastUpdated = now;
  await saveData(data);
  res.status(201).json(newTask);
});

app.put('/api/tasks/:id', async (req, res) => {
  const data = await loadData();
  const taskIndex = data.tasks.findIndex(t => t.id === req.params.id);
  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Задача не найдена' });
  }
  const now = new Date().toISOString();
  data.tasks[taskIndex] = {
    ...data.tasks[taskIndex],
    ...req.body,
    id: req.params.id,
    updatedAt: now,
  };
  data.lastUpdated = now;
  await saveData(data);
  res.json(data.tasks[taskIndex]);
});

app.delete('/api/tasks/:id', async (req, res) => {
  const data = await loadData();
  const taskIndex = data.tasks.findIndex(t => t.id === req.params.id);
  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Задача не найдена' });
  }
  data.tasks.splice(taskIndex, 1);
  data.lastUpdated = new Date().toISOString();
  await saveData(data);
  res.json({ success: true });
});

app.post('/api/stages', async (req, res) => {
  const data = await loadData();
  const maxOrder = Math.max(0, ...data.stages.map(s => s.order));
  const newStage = {
    id: uuidv4(),
    name: req.body.name || 'Новый этап',
    order: req.body.order ?? maxOrder + 1,
  };
  data.stages.push(newStage);
  data.lastUpdated = new Date().toISOString();
  await saveData(data);
  res.status(201).json(newStage);
});

app.put('/api/stages/:id', async (req, res) => {
  const data = await loadData();
  const stageIndex = data.stages.findIndex(s => s.id === req.params.id);
  if (stageIndex === -1) {
    return res.status(404).json({ error: 'Этап не найден' });
  }
  data.stages[stageIndex] = { ...data.stages[stageIndex], ...req.body, id: req.params.id };
  data.lastUpdated = new Date().toISOString();
  await saveData(data);
  res.json(data.stages[stageIndex]);
});

app.delete('/api/stages/:id', async (req, res) => {
  const data = await loadData();
  const stageIndex = data.stages.findIndex(s => s.id === req.params.id);
  if (stageIndex === -1) {
    return res.status(404).json({ error: 'Этап не найден' });
  }
  data.stages.splice(stageIndex, 1);
  data.lastUpdated = new Date().toISOString();
  await saveData(data);
  res.json({ success: true });
});

app.post('/api/members', async (req, res) => {
  const data = await loadData();
  const newMember = {
    id: uuidv4(),
    name: req.body.name || 'Новый участник',
  };
  data.teamMembers.push(newMember);
  data.lastUpdated = new Date().toISOString();
  await saveData(data);
  res.status(201).json(newMember);
});

app.put('/api/members/:id', async (req, res) => {
  const data = await loadData();
  const memberIndex = data.teamMembers.findIndex(m => m.id === req.params.id);
  if (memberIndex === -1) {
    return res.status(404).json({ error: 'Участник не найден' });
  }
  data.teamMembers[memberIndex] = { ...data.teamMembers[memberIndex], ...req.body, id: req.params.id };
  data.lastUpdated = new Date().toISOString();
  await saveData(data);
  res.json(data.teamMembers[memberIndex]);
});

app.delete('/api/members/:id', async (req, res) => {
  const data = await loadData();
  const memberIndex = data.teamMembers.findIndex(m => m.id === req.params.id);
  if (memberIndex === -1) {
    return res.status(404).json({ error: 'Участник не найден' });
  }
  data.teamMembers.splice(memberIndex, 1);
  data.lastUpdated = new Date().toISOString();
  await saveData(data);
  res.json({ success: true });
});

app.post('/api/reset', async (req, res) => {
  const data = createSeedData();
  await saveData(data);
  res.json(data);
});

app.post('/api/clear', async (req, res) => {
  const data = {
    tasks: [],
    stages: [],
    teamMembers: [],
    lastUpdated: new Date().toISOString(),
  };
  await saveData(data);
  res.json(data);
});

const PORT = process.env.API_PORT || 3001;
app.listen(PORT, () => {
  console.log(`API сервер запущен на http://localhost:${PORT}`);
});
