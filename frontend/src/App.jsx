
import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

import {
  LayoutDashboard, ListTodo, Plane, Users, ChartNoAxesCombined,
  Plus, Search, LogOut, Menu, X, AlertTriangle, Clock3,
  CheckCircle2, ArrowUpRight, RefreshCw, Download
} from 'lucide-react';

import {
  api, getToken, getUser, setSession, clearSession
} from './api';

const STATUSES = [
  'Not Started',
  'In Progress',
  'Waiting for Supplier',
  'Waiting for Internal Team',
  'Awaiting Guest',
  'On Hold',
  'Completed',
  'Cancelled'
];

const TEAM_FALLBACK = ['Karl', 'Simran', 'Bhanu', 'Rayu', 'Abhinav'];

const blankTask = {
  title: '',
  description: '',
  category: 'Operations',
  priority: 'Medium',
  status: 'Not Started',
  owner: '',
  dueDate: '',
  followUpDate: '',
  guestTripRef: '',
  notes: ''
};

const blankTrip = {
  guestName: '',
  tripReference: '',
  startDate: '',
  endDate: '',
  coordinator: '',
  flightStatus: 'Pending',
  hotelStatus: 'Pending',
  transferStatus: 'Pending',
  activitiesStatus: 'Pending',
  paymentStatus: 'Pending',
  overallStatus: 'Planning',
  nextFollowUpDate: '',
  notes: ''
};

function date(v) {
  return v
    ? new Date(v + 'T00:00:00').toLocaleDateString(undefined, {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })
    : '—';
}

function Badge({ children }) {
  let cls =
    children === 'Urgent'
      ? 'urgent'
      : ['Completed', 'Confirmed', 'Ready'].includes(children)
      ? 'good'
      : [
          'Waiting for Supplier',
          'Waiting for Internal Team',
          'Awaiting Guest',
          'Pending',
          'On Hold'
        ].includes(children)
      ? 'waiting'
      : '';

  return <span className={'badge ' + cls}>{children || '—'}</span>;
}

function App() {
  const [user, setUser] = useState(getUser());
  const [view, setView] = useState('dashboard');
  const [tasks, setTasks] = useState([]);
  const [trips, setTrips] = useState([]);
  const [team, setTeam] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [query, setQuery] = useState('');

const [login, setLogin] = useState({
  email: '',
  password: ''
});

  const load = async () => {
    setBusy(true);
    setError('');

    try {
      const [t, tr, tm, d] = await Promise.all([
        api('/tasks'),
        api('/trips'),
        api('/team'),
        api('/dashboard')
      ]);

      setTasks(t);
      setTrips(tr);
      setTeam(tm);
      setDashboard(d);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  useEffect(() => {
    const f = () => setUser(null);

    window.addEventListener('auth-expired', f);

    return () => window.removeEventListener('auth-expired', f);
  }, []);

  const logout = () => {
    clearSession();
    setUser(null);
  };

  async function signIn(e) {
    e.preventDefault();
    setError('');

    try {
      const r = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify(login)
      });

      setSession(r.token, r.user);
      setUser(r.user);
    } catch (e) {
      setError(e.message);
    }
  }

  async function saveItem(kind, item, id) {
    try {
      const path = kind === 'task' ? '/tasks' : '/trips';

      await api(id ? `${path}/${id}` : path, {
        method: id ? 'PUT' : 'POST',
        body: JSON.stringify(item)
      });

      setModal(null);
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function deleteItem(kind, id) {
    if (!confirm('Delete this record?')) return;

    try {
      await api(`/${kind === 'task' ? 'tasks' : 'trips'}/${id}`, {
        method: 'DELETE'
      });

      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  const nav = [
    ['dashboard', 'Dashboard', LayoutDashboard],
    ['tasks', 'Tasks', ListTodo],
    ['trips', 'Trips', Plane],
    ['team', 'Team', Users],
    ['reports', 'Reports', ChartNoAxesCombined]
  ];

  if (!user) {
    return (
      <div className="login-wrap">
        <div className="login-card">
          <div className="login-logo">
            A<span>NYWHERE</span>
          </div>

          <div className="eyebrow">GLOBAL OPERATIONS</div>

          <h1>Welcome back</h1>

          <p>
            Sign in to manage tasks, trips and your operations team.
          </p>

          {error && <div className="error">{error}</div>}

          <form onSubmit={signIn}>
            <label>Email address</label>

            <input
              type="email"
              required
              value={login.email}
              onChange={e =>
                setLogin({ ...login, email: e.target.value })
              }
            />

            <label>Password</label>

            <input
              type="password"
              required
              value={login.password}
              onChange={e =>
                setLogin({ ...login, password: e.target.value })
              }
            />

            <button className="btn primary full">
              Sign in
            </button>
          </form>

          <div className="login-hint">
            Sign in using your registered Supabase account.
          </div>
        </div>
      </div>
    );
  }

  const title = {
    dashboard: 'Operations overview',
    tasks: 'Task management',
    trips: 'Trip management',
    team: 'Team management',
    reports: 'Reports & analytics'
  }[view];

  const open = t =>
    !['Completed', 'Cancelled'].includes(t.status);

  const overdue = t =>
    open(t) &&
    t.dueDate &&
    t.dueDate < new Date().toISOString().slice(0, 10);

  const filteredTasks = tasks.filter(t =>
    [t.title, t.owner, t.status, t.category]
      .join(' ')
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  const attention = tasks
    .filter(t => open(t) && (t.priority === 'Urgent' || overdue(t)))
    .slice(0, 6);

  const taskModal = t =>
    setModal({
      kind: 'task',
      item: t ? { ...t } : { ...blankTask },
      id: t?.id
    });

  const tripModal = t =>
    setModal({
      kind: 'trip',
      item: t ? { ...t } : { ...blankTrip },
      id: t?.id
    });

  const update = (k, v) =>
    setModal(m => ({
      ...m,
      item: { ...m.item, [k]: v }
    }));

  const field = (label, key, type = 'text', opts = null) => (
    <label className="form-field">
      {label}

      {opts ? (
        <select
          value={modal.item[key] ?? ''}
          onChange={e => update(key, e.target.value)}
        >
          {opts.map(o => (
            <option key={o} value={o}>
              {o || 'Unassigned'}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          value={modal.item[key] ?? ''}
          onChange={e => update(key, e.target.value)}
        />
      )}
    </label>
  );

  const saveModal = () =>
    saveItem(modal.kind, modal.item, modal.id);

  const downloadCSV = () => {
    const rows = [
      ['ID', 'Title', 'Priority', 'Status', 'Owner', 'Due Date'],
      ...tasks.map(t => [
        t.id,
        t.title,
        t.priority,
        t.status,
        t.owner,
        t.dueDate
      ])
    ];

    const csv = rows
      .map(r =>
        r.map(v => '"' + String(v ?? '').replaceAll('"', '""') + '"').join(',')
      )
      .join('\n');

    const a = document.createElement('a');

    a.href = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv' })
    );

    a.download = 'anywhere-tasks.csv';
    a.click();

    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="shell">

      <aside className={'sidebar ' + (mobileNav ? 'show' : '')}>
        <div className="brand">
          <div className="brand-mark">A</div>

          <div>
            ANYWHERE
            <small>GLOBAL OPERATIONS</small>
          </div>

          <button
            className="close-nav"
            onClick={() => setMobileNav(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="nav-caption">WORKSPACE</div>

   {nav.map(([key, label, Icon], index) => (
  <motion.button
    key={key}
    className={'nav-item ' + (view === key ? 'active' : '')}
    onClick={() => {
      setView(key);
      setMobileNav(false);
      setQuery('');
    }}
    initial={{ opacity: 0, x: -15 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{
      delay: index * 0.07,
      duration: 0.3
    }}
    whileHover={{ x: 5, scale: 1.02 }}
    whileTap={{ scale: 0.96 }}
  >
    <Icon size={18} />
    {label}
  </motion.button>
))}

        <div className="sidebar-bottom">
          <div className="profile-mini">
            <div className="avatar">{user.name?.[0] || 'A'}</div>

            <div>
              <b>{user.name}</b>
              <small>{user.role}</small>
            </div>
          </div>

          <button className="nav-item logout" onClick={logout}>
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>

      {mobileNav && (
        <div
          className="scrim"
          onClick={() => setMobileNav(false)}
        />
      )}

      <main className="main">

        <header className="topbar">
          <button
            className="hamb"
            onClick={() => setMobileNav(true)}
          >
            <Menu />
          </button>

          <div>
            <span className="crumb">Operations</span>
            <span className="slash">/</span>
            <b>{title}</b>
          </div>

          <div className="top-actions">
            <span className="today">
              {new Date().toLocaleDateString(undefined, {
                weekday: 'short',
                day: 'numeric',
                month: 'short'
              })}
            </span>

            <button
              className="icon-btn"
              title="Refresh"
              onClick={load}
            >
              <RefreshCw size={17} />
            </button>

            <div className="avatar">{user.name?.[0] || 'A'}</div>
          </div>
        </header>

        <AnimatePresence mode="wait" initial={false}>
  <motion.section
    key={view}
    className="content"
    initial={{ opacity: 0, y: 20, filter: 'blur(5px)' }}
    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
    exit={{ opacity: 0, y: -12, filter: 'blur(3px)' }}
    transition={{ duration: 0.4, ease: 'easeInOut' }}
  >

          <div className="page-head">
  <div>
    <div className="eyebrow">LIVE MANAGEMENT VIEW</div>
    <h1>{title}</h1>
    <p>
      Coordinate tasks, trips, team ownership and operational risks.
    </p>
  </div>

  {view === 'tasks' ? (
    <button className="btn primary" onClick={() => taskModal()}>
      <Plus size={17} />
      New task
    </button>
  ) : view === 'trips' ? (
    <button className="btn primary" onClick={() => tripModal()}>
      <Plus size={17} />
      New trip
    </button>
  ) : null}
</div>
          {/* PREMIUM PHOTOGRAPHIC HERO */}
          {view === 'dashboard' && (
            <section className="visual-hero">
              <div className="hero-photo">
                <img
                  src="https://images.unsplash.com/photo-1683558350965-5b60a98e4943?auto=format&fit=crop&w=1800&q=85"
                  alt="Airplane flying above clouds"
                />

                <div className="hero-overlay">
                  <span className="hero-tag">
                    GLOBAL OPERATIONS CENTRE
                  </span>

                  <h2>
                    Every journey.<br />
                    One command centre.
                  </h2>

                  <p>
                    Manage travel, people and operations across the globe.
                  </p>

                  <button
                    className="hero-action"
                    onClick={() => setView('trips')}
                  >
                    Explore trips <ArrowUpRight size={16} />
                  </button>
                </div>

                <div className="hero-status">
                  <span className="hero-status-dot"></span>
                  Operations workspace
                </div>
              </div>

              <div className="destination-photos">
                <div className="destination-card">
                  <img
                    src="https://images.unsplash.com/photo-1701421016474-09b19faa9f77?auto=format&fit=crop&w=900&q=85"
                    alt="Luxury destination"
                  />
                  <div className="destination-overlay">
                    <span>DESTINATION INSPIRATION</span>
                    <b>Luxury stays</b>
                  </div>
                </div>

                <div className="destination-card">
                  <img
                    src="https://images.unsplash.com/photo-1683558350965-5b60a98e4943?auto=format&fit=crop&w=900&q=85"
                    alt="Global air travel"
                  />
                  <div className="destination-overlay">
                    <span>TRAVEL EXPERIENCE</span>
                    <b>Global journeys</b>
                  </div>
                </div>
              </div>
            </section>
          )}

          {error && (
            <div className="error banner">
              {error}
              <button onClick={() => setError('')}>Dismiss</button>
            </div>
          )}

          {busy && (
            <div className="loading">
              Refreshing operational data…
            </div>
          )}

          {view === 'dashboard' && (
            <>
              <div className="metric-grid">
                {[
                  ['OPEN TASKS', dashboard?.openTasks ?? 0, 'Tasks requiring action', ListTodo],
                  ['OVERDUE TASKS', dashboard?.overdueTasks ?? 0, 'Past their due date', AlertTriangle],
                  ['WAITING FOR SUPPLIER', dashboard?.waitingForSupplier ?? 0, 'Supplier dependencies', Clock3],
                  ['URGENT OPEN TASKS', dashboard?.urgentOpenTasks ?? 0, 'Needs attention', AlertTriangle],
                  ['COMPLETED TASKS', dashboard?.completedTasks ?? 0, 'Marked complete', CheckCircle2],
                  ['TRIPS IN PROGRESS', dashboard?.tripsInProgress ?? 0, 'Currently active', Plane]
                ].map(([label, num, note, Icon], index) => (
  <motion.div
    className="metric-card"
    key={label}
    initial={{ opacity: 0, y: 25 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay: index * 0.1 }}
    whileHover={{ y: -5 }}
  >
                    <div className="metric-top">
                      <span>{label}</span>
                      <Icon size={17} />
                    </div>

                    <strong>{num}</strong>
                    <small>{note}</small>
                  </motion.div>
                ))}
              </div>

             
<div className="dashboard-grid">

  {/* TASK STATUS PANEL */}
  <motion.section
    className="panel premium-status-panel"
    initial={{ opacity: 0, y: 25 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
  >
    <div className="panel-title">
      <div>
        <span className="panel-eyebrow">WORKLOAD OVERVIEW</span>
        <h2>Tasks by status</h2>
      </div>

      <button
        className="text-btn premium-view-btn"
        onClick={() => setView('tasks')}
      >
        View tasks <ArrowUpRight size={15} />
      </button>
    </div>

    {STATUSES.map((s, index) => {
      const statusData = dashboard?.tasksByStatus;

      let n = Array.isArray(statusData)
        ? (statusData.find(item => item.status === s)?.count || 0)
        : (statusData?.[s] || 0);

      let total = tasks.length;

      const percentage = total
        ? Math.min(n / total * 100, 100)
        : 0;

      return (
        <motion.div
          className="premium-bar-row"
          key={s}
          initial={{ opacity: 0, x: -15 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.08, duration: 0.35 }}
        >
          <div className="premium-bar-heading">
            <span>{s}</span>
            <b>{n}</b>
          </div>

          <div className="premium-bar-bg">
            <motion.div
              className="premium-bar-fill"
              data-status={String(s).toLowerCase().replace(/\s+/g, '-')}
              initial={{ width: 0 }}
              animate={{ width: percentage + '%' }}
              transition={{
                duration: 1,
                delay: index * 0.1,
                ease: 'easeOut'
              }}
            />
          </div>
        </motion.div>
      );
    })}
  </motion.section>

  {/* MANAGEMENT CHECKS PANEL */}
  <motion.section
    className="panel premium-management-panel"
    initial={{ opacity: 0, y: 25 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay: 0.15 }}
  >
    <div className="panel-title">
      <div>
        <span className="panel-eyebrow">OPERATIONAL HEALTH</span>
        <h2>Management checks</h2>
      </div>

      <span className="premium-live">
        <span />
        LIVE
      </span>
    </div>

    {[
      ['Unassigned open tasks', dashboard?.unassignedOpenTasks, 'users'],
      ['Open tasks without due date', dashboard?.openTasksWithoutDueDate, 'calendar'],
      ['Follow-ups due / overdue', dashboard?.followUpsDue, 'clock']
    ].map(([l, n, type], index) => (
      <motion.div
        className="premium-check-row"
        key={l}
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 + index * 0.1 }}
      >
        <div className="premium-check-icon">
          {type === 'users' ? (
            <Users size={18} />
          ) : type === 'calendar' ? (
            <Clock3 size={18} />
          ) : (
            <AlertTriangle size={18} />
          )}
        </div>

        <span>{l}</span>

        <b>{n ?? 0}</b>
      </motion.div>
    ))}

    <div className="premium-manager-note">
      <div className="premium-note-icon">
        <CheckCircle2 size={19} />
      </div>

      <div>
        <b>Daily manager review</b>
        <p>
          Review urgent and overdue tasks, confirm owners and
          deadlines, check supplier follow-ups, workload and
          active trip bookings.
        </p>
      </div>
    </div>
  </motion.section>

</div>

              <section className="panel table-panel">
                <div className="panel-title">
                  <h2>Priority attention</h2>

                  <button
                    className="text-btn"
                    onClick={() => setView('tasks')}
                  >
                    All tasks <ArrowUpRight size={14} />
                  </button>
                </div>

                <TaskTable
                  tasks={attention}
                  date={date}
                  overdue={overdue}
                  edit={taskModal}
                  del={id => deleteItem('task', id)}
                />
              </section>
            </>
          )}

          {view === 'tasks' && (
            <section className="panel table-panel">
              <div className="toolbar">
                <div className="searchbox">
                  <Search size={16} />

                  <input
                    placeholder="Search tasks, owners or status…"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                  />
                </div>

                <span className="result-count">
                  {filteredTasks.length} tasks
                </span>
              </div>

              <TaskTable
                tasks={filteredTasks}
                date={date}
                overdue={overdue}
                edit={taskModal}
                del={id => deleteItem('task', id)}
              />
            </section>
          )}

          {view === 'trips' && (
            <section className="panel table-panel">
              <div className="toolbar">
                <div className="searchbox">
                  <Search size={16} />

                  <input
                    placeholder="Search guest or trip reference…"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                  />
                </div>

                <span className="result-count">
                  {trips.filter(t =>
                    (t.guestName + ' ' + t.tripReference)
                      .toLowerCase()
                      .includes(query.toLowerCase())
                  ).length} trips
                </span>
              </div>

              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Guest / reference</th>
                      <th>Travel dates</th>
                      <th>Coordinator</th>
                      <th>Flight</th>
                      <th>Hotel</th>
                      <th>Transfer</th>
                      <th>Payment</th>
                      <th>Overall</th>
                      <th></th>
                    </tr>
                  </thead>

                  <tbody>
                    {trips.filter(t =>
                      (t.guestName + ' ' + t.tripReference)
                        .toLowerCase()
                        .includes(query.toLowerCase())
                    ).map(t => (
                      <tr key={t.id}>
                        <td>
                          <b>{t.guestName}</b>
                          <small>
                            {t.tripReference || 'No reference'} · #{t.id}
                          </small>
                        </td>

                        <td>
                          {date(t.startDate)} – {date(t.endDate)}
                        </td>

                        <td>{t.coordinator || 'Unassigned'}</td>
                        <td><Badge>{t.flightStatus}</Badge></td>
                        <td><Badge>{t.hotelStatus}</Badge></td>
                        <td><Badge>{t.transferStatus}</Badge></td>
                        <td><Badge>{t.paymentStatus}</Badge></td>
                        <td><Badge>{t.overallStatus}</Badge></td>

                        <td>
                          <button
                            className="mini-btn"
                            onClick={() => tripModal(t)}
                          >
                            Edit
                          </button>

                          <button
                            className="mini-btn danger"
                            onClick={() => deleteItem('trip', t.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {!trips.length && (
                  <div className="empty">
                    No trips yet. Create the first trip.
                  </div>
                )}
              </div>
            </section>
          )}

          {view === 'team' && (
            <>
              <div className="team-grid">
                {team.map(m => {
                  let owned = tasks.filter(
                    t =>
                      t.owner === m.name &&
                      !['Completed', 'Cancelled'].includes(t.status)
                  ).length;

                  let completed = tasks.filter(
                    t =>
                      t.owner === m.name &&
                      t.status === 'Completed'
                  ).length;

                  return (
                    <div className="team-card" key={m.id}>
                      <div className="team-person">
                        <div className="avatar large">
                          {m.name[0]}
                        </div>

                        <div>
                          <b>{m.name}</b>
                          <small>{m.role || 'TEAM MEMBER'}</small>
                        </div>
                      </div>

                      <div className="team-stats">
                        <div>
                          <b>{owned}</b>
                          <small>Open tasks</small>
                        </div>

                        <div>
                          <b>{completed}</b>
                          <small>Completed</small>
                        </div>
                      </div>

                      <div className="team-email">
                        {m.email || 'Email not configured'}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="panel">
                <h2>Ownership model</h2>

                <p className="muted">
                  One tracker coordinator oversees the workflow; every
                  task should have one accountable assignee. Add and edit
                  team member details in the backend API for this MVP.
                </p>
              </div>
            </>
          )}

          {view === 'reports' && (
            <>
              <div className="metric-grid">
                <div className="metric-card">
                  <div className="metric-top">TASK COMPLETION</div>
                  <strong>
                    {tasks.length
                      ? Math.round(
                          tasks.filter(t => t.status === 'Completed').length /
                          tasks.length * 100
                        )
                      : 0}%
                  </strong>
                  <small>Completed tasks</small>
                </div>

                <div className="metric-card">
                  <div className="metric-top">OPEN TASKS</div>
                  <strong>{tasks.filter(open).length}</strong>
                  <small>Across the team</small>
                </div>

                <div className="metric-card">
                  <div className="metric-top">OVERDUE</div>
                  <strong>{tasks.filter(overdue).length}</strong>
                  <small>Need attention</small>
                </div>

                <div className="metric-card">
                  <div className="metric-top">TOTAL TRIPS</div>
                  <strong>{trips.length}</strong>
                  <small>All recorded trips</small>
                </div>
              </div>

              <section className="panel">
                <div className="panel-title">
                  <h2>Task status breakdown</h2>

                  <button
                    className="btn secondary"
                    onClick={downloadCSV}
                  >
                    <Download size={16} />
                    Export tasks CSV
                  </button>
                </div>

                {STATUSES.map(s => {
                  let n = tasks.filter(t => t.status === s).length;

                  return (
                    <div className="bar-row" key={s}>
                      <span>{s}</span>

                      <div className="bar-bg">
                        <div
                          className="bar-fill"
                          style={{
                            width:
                              (tasks.length ? n / tasks.length * 100 : 0) + '%'
                          }}
                        />
                      </div>

                      <b>{n}</b>
                    </div>
                  );
                })}
              </section>
            </>
          )}

          </motion.section>
</AnimatePresence>



        <footer>
          Anywhere Global Operations Control Centre
          <span> · Secure workspace</span>
        </footer>

      </main>

      {modal && (
        <div
          className="modal-backdrop"
          onMouseDown={e => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <div className="modal">

            <div className="modal-head">
              <div>
                <div className="eyebrow">
                  {modal.kind === 'task'
                    ? 'WORK MANAGEMENT'
                    : 'TRAVEL OPERATIONS'}
                </div>

                <h2>
                  {modal.id ? 'Edit' : 'Create'} {modal.kind}
                </h2>
              </div>

              <button
                className="icon-btn"
                onClick={() => setModal(null)}
              >
                <X />
              </button>
            </div>

            <div className="form-grid">
              {modal.kind === 'task' ? (
                <>
                  {field('Task title *', 'title')}
                  {field('Category', 'category')}
                  {field('Priority', 'priority', 'text', [
                    'Low', 'Medium', 'High', 'Urgent'
                  ])}
                  {field('Status', 'status', 'text', STATUSES)}
                  {field('Owner', 'owner', 'text', [
                    '',
                    ...team.map(m => m.name)
                  ])}
                  {field('Due date', 'dueDate', 'date')}
                  {field('Next follow-up', 'followUpDate', 'date')}
                  {field('Guest / trip reference', 'guestTripRef')}
                  {field('Description', 'description')}
                  {field('Notes', 'notes')}
                </>
              ) : (
                <>
                  {field('Guest name *', 'guestName')}
                  {field('Trip reference', 'tripReference')}
                  {field('Start date', 'startDate', 'date')}
                  {field('End date', 'endDate', 'date')}
                  {field('Coordinator', 'coordinator', 'text', [
                    '',
                    ...team.map(m => m.name)
                  ])}
                  {field('Overall status', 'overallStatus', 'text', [
                    'Planning',
                    'Ready',
                    'In Progress',
                    'Completed',
                    'On Hold',
                    'Cancelled'
                  ])}
                  {field('Flight status', 'flightStatus', 'text', [
                    'Not Confirmed',
                    'Pending',
                    'Confirmed',
                    'Not Required'
                  ])}
                  {field('Hotel status', 'hotelStatus', 'text', [
                    'Not Confirmed',
                    'Pending',
                    'Confirmed',
                    'Not Required'
                  ])}
                  {field('Transfer status', 'transferStatus', 'text', [
                    'Not Confirmed',
                    'Pending',
                    'Confirmed',
                    'Not Required'
                  ])}
                  {field('Activities status', 'activitiesStatus', 'text', [
                    'Not Confirmed',
                    'Pending',
                    'Confirmed',
                    'Not Required'
                  ])}
                  {field('Payment status', 'paymentStatus', 'text', [
                    'Not Confirmed',
                    'Pending',
                    'Confirmed',
                    'Not Required'
                  ])}
                  {field('Next follow-up', 'nextFollowUpDate', 'date')}
                  {field('Notes', 'notes')}
                </>
              )}
            </div>

            <div className="modal-actions">
              <button
                className="btn secondary"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>

              <button
                className="btn primary"
                onClick={saveModal}
              >
                Save {modal.kind}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

function TaskTable({ tasks, date, overdue, edit, del }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Task</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Owner</th>
            <th>Due date</th>
            <th>Next follow-up</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {tasks.map(t => (
            <tr key={t.id}>
              <td>
                <b>{t.title}</b>
                <small>{t.category || 'Operations'} · #{t.id}</small>
              </td>

              <td>
                <Badge>{t.priority}</Badge>
                {overdue(t) && <Badge>Overdue</Badge>}
              </td>

              <td><Badge>{t.status}</Badge></td>
              <td>{t.owner || 'Unassigned'}</td>
              <td>{date(t.dueDate)}</td>
              <td>{date(t.followUpDate)}</td>

              <td>
                <button
                  className="mini-btn"
                  onClick={() => edit(t)}
                >
                  Edit
                </button>

                <button
                  className="mini-btn danger"
                  onClick={() => del(t.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {!tasks.length && (
        <div className="empty">No tasks found.</div>
      )}
    </div>
  );
}

export default App;
