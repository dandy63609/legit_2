import { safeReadJson, safeWriteJson } from "@/lib/draftStorage";
import type { StudentUser, TreeId } from "@/types/legit";

export interface DashboardTodoItem {
  id: string;
  title: string;
  subtitle: string;
  dueLabel: string;
  completed: boolean;
}

export interface DeviceProfileEntry {
  id: string;
  name: string;
  email: string;
  university: string;
  semester: string;
  role: "student" | "admin";
  primaryTreeId?: TreeId;
  matchPercentage?: number;
  lastActiveAt: string;
}

const TODOS_PREFIX = "legit.v1.todos.";
const PROFILES_KEY = "legit.v1.device.profiles";

export const DEFAULT_TODOS: DashboardTodoItem[] = [
  {
    id: "todo-1",
    title: "Unggah transkrip nilai Fakultas Hukum",
    subtitle: "Persiapan Berkas · Beasiswa Riset",
    dueLabel: "Selesai",
    completed: true,
  },
  {
    id: "todo-2",
    title: "Siapkan esai motivasi 500 kata",
    subtitle: "Beasiswa & Lomba",
    dueLabel: "9 Des",
    completed: false,
  },
  {
    id: "todo-3",
    title: "Lengkapi CV riset & pengalaman organisasi FH",
    subtitle: "Portofolio Karier",
    dueLabel: "18 Des",
    completed: false,
  },
];

export function loadUserTodos(userId: string): DashboardTodoItem[] {
  const saved = safeReadJson<DashboardTodoItem[] | null>(
    `${TODOS_PREFIX}${userId}`,
    null
  );
  if (!saved) {
    safeWriteJson(`${TODOS_PREFIX}${userId}`, DEFAULT_TODOS);
    return DEFAULT_TODOS;
  }
  return saved;
}

export function saveUserTodos(userId: string, items: DashboardTodoItem[]): void {
  safeWriteJson(`${TODOS_PREFIX}${userId}`, items);
}

export function loadDeviceProfiles(): DeviceProfileEntry[] {
  const saved = safeReadJson<DeviceProfileEntry[]>(PROFILES_KEY, []);
  const studentsOnly = saved.filter((p) => p.role !== "admin");
  if (studentsOnly.length !== saved.length) {
    safeWriteJson(PROFILES_KEY, studentsOnly);
  }
  return studentsOnly;
}

export function upsertDeviceProfile(
  user: StudentUser,
  meta?: { primaryTreeId?: TreeId; matchPercentage?: number }
): DeviceProfileEntry[] {
  const existing = loadDeviceProfiles();
  // Never store or expose admin accounts in the student profile chooser (/profil)
  if (user.role === "admin") {
    return existing;
  }
  const prev = existing.find((p) => p.id === user.id);
  const entry: DeviceProfileEntry = {
    id: user.id,
    name: user.name,
    email: user.email,
    university: user.university,
    semester: user.semester,
    role: user.role,
    primaryTreeId: meta?.primaryTreeId ?? prev?.primaryTreeId,
    matchPercentage: meta?.matchPercentage ?? prev?.matchPercentage,
    lastActiveAt: new Date().toISOString(),
  };
  const next = [entry, ...existing.filter((p) => p.id !== user.id)].slice(0, 6);
  safeWriteJson(PROFILES_KEY, next);
  return next;
}
