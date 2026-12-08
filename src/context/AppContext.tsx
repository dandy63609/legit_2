"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { INITIAL_OPPORTUNITIES } from "@/data/opportunities";
import {
  clearQuizDraft as clearDraftFromStorage,
  getLocalDateString,
  isStorageRestricted,
  loadLocale,
  loadQuizDraft,
  saveLocale,
  saveQuizDraft,
} from "@/lib/draftStorage";
import {
  loadDeviceProfiles,
  loadUserTodos,
  saveUserTodos,
  upsertDeviceProfile,
  type DashboardTodoItem,
  type DeviceProfileEntry,
} from "@/lib/localExtras";
import {
  getLegitRepo,
  isCloudBackendConfigured,
  type RegisterStudentInput,
  type UpsertOpportunityInput,
} from "@/lib/repo";
import { calculatePohonKarierResult } from "@/lib/scoring";
import { getSupabaseClient } from "@/lib/supabaseClient";
import type {
  ChoiceLetter,
  Locale,
  OpportunityListing,
  QuizDraft,
  QuizResult,
  RepoResult,
  StudentUser,
} from "@/types/legit";

interface AppContextValue {
  hydrated: boolean;
  storageRestricted: boolean;
  isCloudMode: boolean;
  todayDate: string | null;
  locale: Locale;
  currentUser: StudentUser | null;
  savedResult: QuizResult | null;
  pendingResultSync: boolean;
  quizDraft: QuizDraft | null;
  opportunities: OpportunityListing[];
  opportunitiesLoading: boolean;
  todos: DashboardTodoItem[];
  deviceProfiles: DeviceProfileEntry[];
  setLocale: (locale: Locale) => void;
  registerStudent: (
    payload: RegisterStudentInput
  ) => Promise<RepoResult<StudentUser>>;
  loginStudent: (
    email: string,
    password: string
  ) => Promise<RepoResult<StudentUser>>;
  loginWithGoogle: () => Promise<RepoResult<StudentUser | null>>;
  logoutStudent: () => Promise<void>;
  updateQuizDraft: (answers: Record<number, ChoiceLetter>, position: number) => void;
  resetQuizDraft: () => void;
  completeAssessment: (
    answers: Record<number, ChoiceLetter>
  ) => Promise<{ result: QuizResult; synced: boolean } | null>;
  retrySaveResult: () => Promise<boolean>;
  refreshOpportunities: (includeArchived?: boolean) => Promise<void>;
  upsertOpportunity: (
    input: UpsertOpportunityInput
  ) => Promise<RepoResult<OpportunityListing>>;
  toggleArchiveOpportunity: (
    id: string
  ) => Promise<RepoResult<OpportunityListing>>;
  toggleTodo: (id: string) => void;
  addTodo: (title: string, subtitle: string, dueLabel?: string) => void;
  removeTodo: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [todayDate, setTodayDate] = useState<string | null>(null);
  const [locale, setLocaleState] = useState<Locale>("id");
  const [currentUser, setCurrentUser] = useState<StudentUser | null>(null);
  const [savedResult, setSavedResult] = useState<QuizResult | null>(null);
  const [pendingResultSync, setPendingResultSync] = useState(false);
  const [quizDraft, setQuizDraft] = useState<QuizDraft | null>(null);
  const [opportunities, setOpportunities] = useState<OpportunityListing[]>(
    INITIAL_OPPORTUNITIES
  );
  const [opportunitiesLoading, setOpportunitiesLoading] = useState(true);
  const [restricted, setRestricted] = useState(false);
  const [todos, setTodos] = useState<DashboardTodoItem[]>([]);
  const [deviceProfiles, setDeviceProfiles] = useState<DeviceProfileEntry[]>([]);

  const isCloudMode = isCloudBackendConfigured();

  const refreshOpportunities = useCallback(async (includeArchived = false) => {
    setOpportunitiesLoading(true);
    try {
      const repo = getLegitRepo();
      const list = await repo.listOpportunities(includeArchived);
      setOpportunities(list);
    } finally {
      setOpportunitiesLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      const initialLocale = loadLocale();
      const today = getLocalDateString();
      const repo = getLegitRepo();

      const [user, opps] = await Promise.all([
        repo.getSessionUser(),
        repo.listOpportunities(false),
      ]);

      let latest: QuizResult | null = null;
      let draft: QuizDraft | null = null;
      let userTodos: DashboardTodoItem[] = [];
      let profiles = loadDeviceProfiles();

      if (user) {
        const [latestRes, cloudDraft, cloudTodos] = await Promise.all([
          repo.getLatestResult(user.id),
          repo.getQuizDraft ? repo.getQuizDraft(user.id) : Promise.resolve(null),
          repo.listTodos ? repo.listTodos(user.id) : Promise.resolve(null),
        ]);
        latest = latestRes;
        const localDraft = loadQuizDraft(user.id);
        if (cloudDraft && localDraft) {
          draft =
            cloudDraft.updatedAt >= localDraft.updatedAt ? cloudDraft : localDraft;
        } else {
          draft = cloudDraft ?? localDraft;
        }
        if (draft) {
          saveQuizDraft(user.id, draft);
        }

        const localTodos = loadUserTodos(user.id);
        userTodos =
          cloudTodos && cloudTodos.length > 0 ? cloudTodos : localTodos;
        profiles = upsertDeviceProfile(user, {
          primaryTreeId: latest?.primaryTreeId,
          matchPercentage: latest?.ranking[0]?.percentage,
        });
      }

      if (!active) return;
      setLocaleState(initialLocale);
      setTodayDate(today);
      setCurrentUser(user);
      setSavedResult(latest);
      setQuizDraft(draft);
      setOpportunities(opps);
      setOpportunitiesLoading(false);
      setTodos(userTodos);
      setDeviceProfiles(profiles);
      setRestricted(isStorageRestricted());
      setHydrated(true);
    };
    void init();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  const setLocale = useCallback((nextLocale: Locale) => {
    saveLocale(nextLocale);
    setLocaleState(nextLocale);
    setRestricted(isStorageRestricted());
  }, []);

  const hydrateUserSession = useCallback(async (user: StudentUser) => {
    const repo = getLegitRepo();
    const [latest, cloudDraft, cloudTodos] = await Promise.all([
      repo.getLatestResult(user.id),
      repo.getQuizDraft ? repo.getQuizDraft(user.id) : Promise.resolve(null),
      repo.listTodos ? repo.listTodos(user.id) : Promise.resolve(null),
    ]);
    const localDraft = loadQuizDraft(user.id);
    const draft =
      cloudDraft && localDraft
        ? cloudDraft.updatedAt >= localDraft.updatedAt
          ? cloudDraft
          : localDraft
        : (cloudDraft ?? localDraft);
    if (draft) {
      saveQuizDraft(user.id, draft);
    }
    const localTodos = loadUserTodos(user.id);
    const userTodos =
      cloudTodos && cloudTodos.length > 0 ? cloudTodos : localTodos;
    const profiles = upsertDeviceProfile(user, {
      primaryTreeId: latest?.primaryTreeId,
      matchPercentage: latest?.ranking[0]?.percentage,
    });
    setCurrentUser(user);
    setSavedResult(latest);
    setPendingResultSync(false);
    setQuizDraft(draft);
    setTodos(userTodos);
    setDeviceProfiles(profiles);
    setRestricted(isStorageRestricted());
  }, []);

  // Keep React session synced with Supabase Auth (handles Google OAuth redirects & token refreshes)
  useEffect(() => {
    if (!isCloudMode) return;
    const sb = getSupabaseClient();
    if (!sb) return;
    const {
      data: { subscription },
    } = sb.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN") {
        void getLegitRepo()
          .getSessionUser()
          .then((u) => {
            if (u) void hydrateUserSession(u);
          });
      } else if (event === "SIGNED_OUT") {
        setCurrentUser(null);
        setSavedResult(null);
        setQuizDraft(null);
        setTodos([]);
      }
    });
    return () => subscription.unsubscribe();
  }, [isCloudMode, hydrateUserSession]);

  const registerStudent = useCallback(
    async (payload: RegisterStudentInput): Promise<RepoResult<StudentUser>> => {
      const repo = getLegitRepo();
      const res = await repo.registerStudent(payload);
      if (res.ok) {
        await hydrateUserSession(res.data);
      }
      return res;
    },
    [hydrateUserSession]
  );

  const loginStudent = useCallback(
    async (email: string, password: string): Promise<RepoResult<StudentUser>> => {
      const repo = getLegitRepo();
      const res = await repo.login(email, password);
      if (res.ok) {
        await hydrateUserSession(res.data);
      }
      return res;
    },
    [hydrateUserSession]
  );

  const loginWithGoogle = useCallback(async (): Promise<
    RepoResult<StudentUser | null>
  > => {
    if (isCloudBackendConfigured()) {
      const client = getSupabaseClient();
      if (!client) {
        return { ok: false, code: "network_error", message: "Supabase client unavailable." };
      }
      const redirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/dashboard`
          : undefined;
      const { error } = await client.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo },
      });
      if (error) {
        return { ok: false, code: "network_error", message: error.message };
      }
      return { ok: true, data: null };
    }

    // Local mode demo Google sign-in
    const repo = getLegitRepo();
    const demoEmail = "alya.putri@fh.ac.id";
    const demoPass = "legit-google-demo";
    const existing = await repo.login(demoEmail, demoPass);
    if (existing.ok) {
      await hydrateUserSession(existing.data);
      return { ok: true, data: existing.data };
    }
    const created = await repo.registerStudent({
      name: "Alya Putri",
      email: demoEmail,
      university: "Fakultas Hukum UI",
      semester: "5",
      password: demoPass,
    });
    if (created.ok) {
      await hydrateUserSession(created.data);
      return { ok: true, data: created.data };
    }
    return { ok: false, code: created.code, message: created.message };
  }, [hydrateUserSession]);

  const logoutStudent = useCallback(async () => {
    const repo = getLegitRepo();
    await repo.logout();
    setCurrentUser(null);
    setSavedResult(null);
    setPendingResultSync(false);
    setQuizDraft(null);
    setTodos([]);
  }, []);

  const updateQuizDraft = useCallback(
    (answers: Record<number, ChoiceLetter>, position: number) => {
      if (!currentUser) return;
      const next: QuizDraft = {
        answers,
        position,
        updatedAt: new Date().toISOString(),
      };
      saveQuizDraft(currentUser.id, next);
      setQuizDraft(next);
      setRestricted(isStorageRestricted());
      const repo = getLegitRepo();
      if (repo.saveQuizDraft) {
        void repo.saveQuizDraft(currentUser.id, next);
      }
    },
    [currentUser]
  );

  const resetQuizDraft = useCallback(() => {
    if (!currentUser) return;
    clearDraftFromStorage(currentUser.id);
    setQuizDraft(null);
    const repo = getLegitRepo();
    if (repo.clearQuizDraft) {
      void repo.clearQuizDraft(currentUser.id);
    }
  }, [currentUser]);

  const completeAssessment = useCallback(
    async (
      answers: Record<number, ChoiceLetter>
    ): Promise<{ result: QuizResult; synced: boolean } | null> => {
      if (!currentUser) return null;
      const result = calculatePohonKarierResult(answers, currentUser.id);
      const repo = getLegitRepo();
      const saveRes = await repo.saveLatestResult(result);
      clearDraftFromStorage(currentUser.id);
      if (repo.clearQuizDraft) {
        void repo.clearQuizDraft(currentUser.id);
      }
      setQuizDraft(null);
      setSavedResult(result);
      setPendingResultSync(!saveRes.ok);
      const profiles = upsertDeviceProfile(currentUser, {
        primaryTreeId: result.primaryTreeId,
        matchPercentage: result.ranking[0]?.percentage,
      });
      setDeviceProfiles(profiles);
      return { result, synced: saveRes.ok };
    },
    [currentUser]
  );

  const retrySaveResult = useCallback(async (): Promise<boolean> => {
    if (!savedResult) return false;
    const repo = getLegitRepo();
    const res = await repo.saveLatestResult(savedResult);
    if (res.ok) {
      setPendingResultSync(false);
      return true;
    }
    return false;
  }, [savedResult]);

  const upsertOpportunity = useCallback(
    async (
      input: UpsertOpportunityInput
    ): Promise<RepoResult<OpportunityListing>> => {
      if (!currentUser) {
        return { ok: false, code: "unauthorized" };
      }
      const repo = getLegitRepo();
      const res = await repo.upsertOpportunity(input, currentUser);
      if (res.ok) {
        await refreshOpportunities(currentUser.role === "admin");
      }
      return res;
    },
    [currentUser, refreshOpportunities]
  );

  const toggleArchiveOpportunity = useCallback(
    async (id: string): Promise<RepoResult<OpportunityListing>> => {
      if (!currentUser) {
        return { ok: false, code: "unauthorized" };
      }
      const repo = getLegitRepo();
      const res = await repo.toggleArchiveOpportunity(id, currentUser);
      if (res.ok) {
        await refreshOpportunities(currentUser.role === "admin");
      }
      return res;
    },
    [currentUser, refreshOpportunities]
  );

  const toggleTodo = useCallback(
    (id: string) => {
      if (!currentUser) return;
      let updatedItem: DashboardTodoItem | null = null;
      setTodos((prev) => {
        const next = prev.map((item) => {
          if (item.id === id) {
            updatedItem = { ...item, completed: !item.completed };
            return updatedItem;
          }
          return item;
        });
        saveUserTodos(currentUser.id, next);
        return next;
      });
      const repo = getLegitRepo();
      if (updatedItem && repo.upsertTodo) {
        void repo.upsertTodo(currentUser.id, updatedItem);
      }
    },
    [currentUser]
  );

  const addTodo = useCallback(
    (title: string, subtitle: string, dueLabel = "Baru") => {
      if (!currentUser || !title.trim()) return;
      const newId =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `todo_${Date.now()}`;
      const created: DashboardTodoItem = {
        id: newId,
        title: title.trim(),
        subtitle: subtitle.trim() || "Peluang Terdaftar",
        dueLabel,
        completed: false,
      };
      setTodos((prev) => {
        const next: DashboardTodoItem[] = [created, ...prev];
        saveUserTodos(currentUser.id, next);
        return next;
      });
      const repo = getLegitRepo();
      if (repo.upsertTodo) {
        void repo.upsertTodo(currentUser.id, created);
      }
    },
    [currentUser]
  );

  const removeTodo = useCallback(
    (id: string) => {
      if (!currentUser) return;
      setTodos((prev) => {
        const next = prev.filter((item) => item.id !== id);
        saveUserTodos(currentUser.id, next);
        return next;
      });
      const repo = getLegitRepo();
      if (repo.deleteTodo) {
        void repo.deleteTodo(currentUser.id, id);
      }
    },
    [currentUser]
  );

  return (
    <AppContext.Provider
      value={{
        hydrated,
        storageRestricted: restricted,
        isCloudMode,
        todayDate,
        locale,
        currentUser,
        savedResult,
        pendingResultSync,
        quizDraft,
        opportunities,
        opportunitiesLoading,
        todos,
        deviceProfiles,
        setLocale,
        registerStudent,
        loginStudent,
        loginWithGoogle,
        logoutStudent,
        updateQuizDraft,
        resetQuizDraft,
        completeAssessment,
        retrySaveResult,
        refreshOpportunities,
        upsertOpportunity,
        toggleArchiveOpportunity,
        toggleTodo,
        addTodo,
        removeTodo,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
