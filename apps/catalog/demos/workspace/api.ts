/**
 * Mock API. An in-memory store behind async functions that resolve after a
 * setTimeout delay. The "Simulate" mode (module state, set from Settings or the
 * command palette) lets a reviewer force slow, flaky and offline behavior.
 */
import { useSyncExternalStore } from 'react';
import {
  ME, seedActivity, seedEvents, seedFiles, seedMembers, seedNotifications, seedProjects, seedSettings, seedTasks,
  type ActivityItem, type EventItem, type FileNode, type Member, type NotificationItem, type Priority, type Project,
  type ProjectStatus, type Role, type Settings, type Task,
} from './data';

/* ------------------------------------------------------------- simulation */

export type SimMode = 'normal' | 'slow' | 'flaky' | 'offline';
let simMode: SimMode = 'normal';
const simListeners = new Set<() => void>();

export function setSim(mode: SimMode) {
  simMode = mode;
  simListeners.forEach((l) => l());
}
export const getSim = () => simMode;
export function useSim(): SimMode {
  return useSyncExternalStore(
    (cb) => {
      simListeners.add(cb);
      return () => simListeners.delete(cb);
    },
    () => simMode,
    () => 'normal',
  );
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const jitter = (min: number, max: number) => min + Math.random() * (max - min);

/** Run `fn` against the store after a delay; reject according to the simulation mode. */
function call<T>(fn: () => T, delay: [number, number] = [400, 1500]): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const mode = simMode;
    const wait = mode === 'slow' ? jitter(3000, 3600) : jitter(...delay);
    setTimeout(() => {
      if (mode === 'offline') return reject(new ApiError('You appear to be offline. Check your connection and try again.', 0));
      if (mode === 'flaky' && Math.random() < 0.3) return reject(new ApiError('The server returned 503 Service Unavailable.', 503));
      try {
        resolve(fn());
      } catch (e) {
        reject(e);
      }
    }, mode === 'offline' ? Math.min(wait, 700) : wait);
  });
}

/* ------------------------------------------------------------------ store */

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
let projects: Project[] = clone(seedProjects);
let tasks: Task[] = clone(seedTasks);
let members: Member[] = clone(seedMembers);
let events: EventItem[] = clone(seedEvents);
let settings: Settings = clone(seedSettings);
const files = new Map<string, FileNode[]>();
let nextId = 100;
const uid = (p: string) => `${p}${nextId++}`;

/* --------------------------------------------------------------- projects */

export const listProjects = () => call(() => clone(projects));

export const getProject = (id: string) =>
  call(() => {
    const p = projects.find((x) => x.id === id);
    if (!p) throw new ApiError('Project not found.', 404);
    return clone(p);
  });

export const updateProjects = (ids: string[], patch: Partial<Pick<Project, 'status'>>) =>
  call(() => {
    projects = projects.map((p) => (ids.includes(p.id) ? { ...p, ...patch } : p));
    return ids.length;
  });

let removed: Project[] = [];
export const deleteProjects = (ids: string[]) =>
  call(() => {
    removed = projects.filter((p) => ids.includes(p.id));
    projects = projects.filter((p) => !ids.includes(p.id));
    return ids.length;
  });
export const restoreProjects = () =>
  call(() => {
    projects = [...projects, ...removed].sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
    removed = [];
  }, [300, 600]);

export const duplicateProject = (id: string) =>
  call(() => {
    const p = projects.find((x) => x.id === id);
    if (!p) throw new ApiError('Project not found.', 404);
    const copy: Project = { ...clone(p), id: uid('p'), name: `${p.name} (copy)`, code: p.code, status: 'Planning', progress: 0, spent: 0 };
    projects = [...projects, copy];
    return copy;
  });

export const createProject = (name: string, ownerId: string) =>
  call(() => {
    const p: Project = {
      id: uid('p'), code: name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'NEW', name, summary: 'New project. Add a summary and milestones to get started.',
      status: 'Planning', ownerId, memberIds: [ownerId], progress: 0, budget: 50000, spent: 0, start: '2026-12-14', due: '2027-03-31', tags: ['Web'],
    };
    projects = [...projects, p];
    return clone(p);
  });

/* ------------------------------------------------------------------ tasks */

export const listTasks = (projectId: string) => call(() => clone(tasks.filter((t) => t.projectId === projectId)));

export const updateTask = (id: string, patch: Partial<Omit<Task, 'id'>>) =>
  call(
    () => {
      const t = tasks.find((x) => x.id === id);
      if (!t) throw new ApiError('Task not found.', 404);
      Object.assign(t, patch);
      return clone(t);
    },
    [400, 900],
  );

export const createTask = (input: { projectId: string; title: string; assigneeId: string; priority: Priority; due: string }) =>
  call(() => {
    const t: Task = { id: uid(`${input.projectId}-t`), status: 'todo', ...input };
    tasks = [...tasks, t];
    return clone(t);
  });

/* ---------------------------------------------------------------- members */

export const listMembers = (projectId?: string) =>
  call(() => {
    const p = projectId ? projects.find((x) => x.id === projectId) : undefined;
    return clone(p ? members.filter((m) => p.memberIds.includes(m.id)) : members);
  });

export const inviteMembers = (projectId: string, emails: string[], role: Role) =>
  call(() => {
    const added: Member[] = emails.map((email) => {
      const existing = members.find((m) => m.email === email);
      if (existing) return existing;
      const name = email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      const m: Member = { id: uid('u'), name, email, title: 'Invited', role, status: 'offline' };
      members = [...members, m];
      return m;
    });
    const p = projects.find((x) => x.id === projectId);
    if (p) p.memberIds = Array.from(new Set([...p.memberIds, ...added.map((m) => m.id)]));
    return clone(added);
  });

export const updateMemberRole = (id: string, role: Role) =>
  call(
    () => {
      const m = members.find((x) => x.id === id);
      if (!m) throw new ApiError('Member not found.', 404);
      m.role = role;
      return clone(m);
    },
    [400, 800],
  );

export const removeMember = (projectId: string, id: string) =>
  call(() => {
    const p = projects.find((x) => x.id === projectId);
    if (p) p.memberIds = p.memberIds.filter((m) => m !== id);
  });

/* -------------------------------------------------------- metrics / feeds */

export interface Metrics {
  openTasks: { value: number; trend: number };
  activeProjects: { value: number; trend: number };
  velocity: { value: number; trend: number };
  onTime: { value: number; trend: number };
  storage: { used: number; total: number };
  seats: { used: number; total: number };
  api: { used: number; total: number };
  onCall: Member[];
}

export const getMetrics = () =>
  call<Metrics>(() => ({
    openTasks: { value: tasks.filter((t) => t.status !== 'done').length + 94, trend: 12 },
    activeProjects: { value: projects.filter((p) => p.status === 'Active').length, trend: 0 },
    velocity: { value: 42, trend: -4 },
    onTime: { value: 91, trend: 3 },
    storage: { used: 72.4, total: 100 },
    seats: { used: members.length + 9, total: 20 },
    api: { used: 6.1, total: 10 },
    onCall: clone(members.filter((m) => ['u4', 'u6', 'u1'].includes(m.id))),
  }));

export const listActivity = () => call<ActivityItem[]>(() => clone(seedActivity));
export const listNotifications = () => call<NotificationItem[]>(() => clone(seedNotifications), [300, 700]);

export interface SearchHit {
  id: string;
  kind: 'project' | 'task' | 'member';
  title: string;
  subtitle: string;
  projectId?: string;
}
export const searchEverything = (q: string) =>
  call<SearchHit[]>(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return [
      ...projects.filter((p) => `${p.name} ${p.code}`.toLowerCase().includes(s)).map((p) => ({ id: p.id, kind: 'project' as const, title: p.name, subtitle: `${p.code} · ${p.status}`, projectId: p.id })),
      ...tasks.filter((t) => t.title.toLowerCase().includes(s)).map((t) => ({ id: t.id, kind: 'task' as const, title: t.title, subtitle: projects.find((p) => p.id === t.projectId)?.name ?? '', projectId: t.projectId })),
      ...members.filter((m) => `${m.name} ${m.title}`.toLowerCase().includes(s)).map((m) => ({ id: m.id, kind: 'member' as const, title: m.name, subtitle: m.title })),
    ].slice(0, 12);
  }, [400, 800]);

/* ----------------------------------------------------------------- events */

export const listEvents = () => call(() => clone([...events].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))));
export const createEvent = (e: Omit<EventItem, 'id'>) =>
  call(() => {
    const ev = { ...e, id: uid('e') };
    events = [...events, ev];
    return clone(ev);
  });
export const deleteEvent = (id: string) =>
  call(() => {
    events = events.filter((e) => e.id !== id);
  }, [300, 600]);

/* ------------------------------------------------------------------ files */

export const listFiles = (projectId: string) =>
  call(() => {
    const p = projects.find((x) => x.id === projectId);
    if (!files.has(projectId)) files.set(projectId, p && p.progress === 0 ? [] : seedFiles(projectId));
    return clone(files.get(projectId)!);
  });

/** Simulated upload: reports progress every ~150ms over 2-3 seconds. */
export function uploadFile(projectId: string, name: string, onProgress: (pct: number) => void): Promise<FileNode> {
  return new Promise((resolve, reject) => {
    const mode = simMode;
    if (mode === 'offline') return setTimeout(() => reject(new ApiError('Upload failed: no connection.', 0)), 500);
    const total = (mode === 'slow' ? 6000 : 2400) + Math.random() * 600;
    const failAt = mode === 'flaky' && Math.random() < 0.3 ? 40 + Math.random() * 40 : null;
    const t0 = Date.now();
    const id = setInterval(() => {
      const pct = Math.min(100, ((Date.now() - t0) / total) * 100);
      if (failAt !== null && pct >= failAt) {
        clearInterval(id);
        return reject(new ApiError(`Upload interrupted at ${Math.round(pct)}%. The connection was reset.`, 502));
      }
      onProgress(pct);
      if (pct >= 100) {
        clearInterval(id);
        const node: FileNode = { id: uid(`${projectId}-f`), name, size: `${(1.2 + Math.random() * 8).toFixed(1)} MB` };
        const list = files.get(projectId) ?? [];
        files.set(projectId, [...list, node]);
        resolve(node);
      }
    }, 150);
  });
}

/* --------------------------------------------------------------- settings */

export const getSettings = () => call(() => clone(settings), [300, 800]);
export const saveSettings = (s: Settings) =>
  call(() => {
    settings = clone(s);
    return clone(settings);
  });

export const verifyOtp = (code: string) =>
  call(() => {
    if (code === '000000') throw new ApiError('That code is not valid or has expired.', 400);
    settings = { ...settings, twoFactor: true };
    return true;
  }, [700, 1200]);

export { ME };
export type { ProjectStatus };
