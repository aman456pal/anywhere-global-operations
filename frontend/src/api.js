
import { supabase } from './supabase';

// Convert database snake_case fields into frontend camelCase.
function toFrontend(row) {
  if (!row) return row;

  return Object.fromEntries(
    Object.entries(row).map(([key, value]) => [
      key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase()),
      value
    ])
  );
}

// Convert frontend camelCase fields into database snake_case.
function toDatabase(item) {
  return Object.fromEntries(
    Object.entries(item).map(([key, value]) => [
      key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`),
      value
    ])
  );
}

function handleError(error) {
  throw new Error(error?.message || 'Something went wrong.');
}

export function getToken() {
  return localStorage.getItem('anywhere_token');
}

export function setSession(token, user) {
  if (token) {
    localStorage.setItem('anywhere_token', token);
  }

  localStorage.setItem('anywhere_user', JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem('anywhere_token');
  localStorage.removeItem('anywhere_user');
  supabase.auth.signOut();
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem('anywhere_user'));
  } catch {
    return null;
  }
}

// Supabase authentication.
async function login(credentials) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: credentials.email,
    password: credentials.password
  });

  if (error) handleError(error);

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .single();

  if (profileError) {
    await supabase.auth.signOut();
    handleError(profileError);
  }

  if (!profile.active) {
    await supabase.auth.signOut();
    throw new Error('Your account is inactive. Contact the administrator.');
  }

  return {
    token: data.session.access_token,
    user: toFrontend(profile)
  };
}

// Dashboard statistics.
async function getDashboard() {
  const [taskResult, tripResult] = await Promise.all([
    supabase.from('tasks').select('*'),
    supabase.from('trips').select('*')
  ]);

  if (taskResult.error) handleError(taskResult.error);
  if (tripResult.error) handleError(tripResult.error);

  const tasks = taskResult.data.map(toFrontend);
  const trips = tripResult.data.map(toFrontend);

  const today = new Date().toISOString().slice(0, 10);
  const openTasks = tasks.filter(
    task => !['Completed', 'Cancelled'].includes(task.status)
  );

  const overdueTasks = openTasks.filter(
    task => task.dueDate && task.dueDate < today
  );

  const followUpsDue = openTasks.filter(
    task => task.followUpDate && task.followUpDate <= today
  );

  const statuses = [
    'Not Started',
    'In Progress',
    'Waiting for Supplier',
    'Waiting for Internal Team',
    'Awaiting Guest',
    'On Hold',
    'Completed',
    'Cancelled'
  ];

  return {
    openTasks: openTasks.length,
    overdueTasks: overdueTasks.length,
    waitingForSupplier: tasks.filter(
      task => task.status === 'Waiting for Supplier'
    ).length,
    urgentOpenTasks: openTasks.filter(
      task => task.priority === 'Urgent'
    ).length,
    completedTasks: tasks.filter(
      task => task.status === 'Completed'
    ).length,
    tripsInProgress: trips.filter(
      trip => trip.overallStatus === 'In Progress'
    ).length,
    tasksByStatus: statuses.map(status => ({
      status,
      count: tasks.filter(task => task.status === status).length
    })),
    unassignedOpenTasks: openTasks.filter(
      task => !task.owner
    ).length,
    openTasksWithoutDueDate: openTasks.filter(
      task => !task.dueDate
    ).length,
    followUpsDue: followUpsDue.length
  };
}

// Main API compatibility layer.
export async function api(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : null;

  if (path === '/auth/login' && method === 'POST') {
    return login(body);
  }

  if (path === '/dashboard' && method === 'GET') {
    return getDashboard();
  }

  const match = path.match(/^\/(tasks|trips|team)(?:\/(\d+))?$/);

  if (!match) {
    throw new Error(`Unsupported API endpoint: ${path}`);
  }

  const table = {
    tasks: 'tasks',
    trips: 'trips',
    team: 'team_members'
  }[match[1]];

  const id = match[2];

  if (method === 'GET') {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .order('id', { ascending: true });

    if (error) handleError(error);
    return data.map(toFrontend);
  }

  if (method === 'POST') {
    const { data, error } = await supabase
      .from(table)
      .insert(toDatabase(body))
      .select()
      .single();

    if (error) handleError(error);
    return toFrontend(data);
  }

  if (method === 'PUT' && id) {
    const { data, error } = await supabase
      .from(table)
      .update(toDatabase(body))
      .eq('id', id)
      .select()
      .single();

    if (error) handleError(error);
    return toFrontend(data);
  }

  if (method === 'DELETE' && id) {
    const { error } = await supabase
      .from(table)
      .delete()
      .eq('id', id);

    if (error) handleError(error);
    return null;
  }

  throw new Error(`Unsupported operation: ${method} ${path}`);
}
