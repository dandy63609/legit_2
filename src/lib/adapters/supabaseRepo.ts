import type { User } from "@supabase/supabase-js";
import { INITIAL_OPPORTUNITIES } from "@/data/opportunities";
import type { DashboardTodoItem } from "@/lib/localExtras";
import type {
  AdminDashboardStats,
  AdminTimePoint,
  LegitRepository,
  RegisterStudentInput,
  UpsertOpportunityInput,
} from "@/lib/repo";
import { getSupabaseClient } from "@/lib/supabaseClient";
import type {
  ChoiceLetter,
  DimensionCode,
  DimensionScoreEntry,
  OpportunityCategory,
  OpportunityListing,
  QuizDraft,
  QuizResult,
  RepoResult,
  StudentUser,
  TrackId,
  TreeId,
  TreeRankEntry,
  UserRole,
} from "@/types/legit";

interface ProfileRow {
  id: string;
  name: string;
  email: string;
  university: string;
  semester: string;
  role: UserRole;
  created_at: string;
}

interface QuizResultRow {
  user_id: string;
  raw_answers: string;
  scoring_version: string;
  primary_tree_id: TreeId;
  parent_cluster_id: TrackId;
  dimension_scores: DimensionScoreEntry[];
  ranking: TreeRankEntry[];
  completed_at: string;
}

interface QuizDraftRow {
  user_id: string;
  answers: Record<string, ChoiceLetter>;
  position: number;
  updated_at: string;
}

interface TodoRow {
  id: string;
  user_id: string;
  title: string;
  subtitle: string;
  due_label: string;
  completed: boolean;
  created_at: string;
}

interface OpportunityRow {
  id: string;
  title_id: string;
  title_en: string;
  summary_id: string;
  summary_en: string;
  organizer: string;
  category: OpportunityCategory;
  parent_clusters: TrackId[];
  deadline: string;
  source_type: "instagram" | "website";
  source_handle: string;
  registration_url: string;
  is_archived: boolean;
  created_at: string;
}

interface AdminStatsRpcPayload {
  total_students?: number;
  completed_assessments?: number;
  active_drafts?: number;
  active_opportunities?: number;
  archived_opportunities?: number;
  daily_signups?: AdminTimePoint[];
  monthly_signups?: AdminTimePoint[];
}

function mapProfile(row: ProfileRow): StudentUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    university: row.university,
    semester: row.semester,
    role: row.role,
    createdAt: row.created_at,
  };
}

function mapQuizResult(row: QuizResultRow): QuizResult {
  const sortedDims = [...row.dimension_scores].sort(
    (a, b) => b.score - a.score
  );
  const topDimensions: readonly [DimensionCode, DimensionCode, DimensionCode] = [
    sortedDims[0]?.code ?? "ANL",
    sortedDims[1]?.code ?? "IMP",
    sortedDims[2]?.code ?? "SOS",
  ];
  return {
    userId: row.user_id,
    rawAnswers: row.raw_answers.trim(),
    scoringVersion: row.scoring_version,
    primaryTreeId: row.primary_tree_id,
    parentClusterId: row.parent_cluster_id,
    dimensionScores: row.dimension_scores,
    topDimensions,
    ranking: row.ranking,
    completedAt: row.completed_at,
  };
}

function mapOpportunity(row: OpportunityRow): OpportunityListing {
  return {
    id: row.id,
    title: { id: row.title_id, en: row.title_en },
    summary: { id: row.summary_id, en: row.summary_en },
    organizer: row.organizer,
    category: row.category,
    tracks: row.parent_clusters,
    deadline: row.deadline,
    sourceType: row.source_type,
    sourceHandle: row.source_handle,
    registrationUrl: row.registration_url,
    isArchived: row.is_archived,
    createdAt: row.created_at,
  };
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function createSupabaseRepo(): LegitRepository {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error("Supabase environment variables are missing.");
  }

  async function fetchProfile(userId: string): Promise<StudentUser | null> {
    const { data, error } = await client!
      .from("profiles")
      .select("id, name, email, university, semester, role, created_at")
      .eq("id", userId)
      .maybeSingle<ProfileRow>();
    if (error || !data) return null;
    return mapProfile(data);
  }

  async function ensureProfileForAuthUser(authUser: User): Promise<StudentUser | null> {
    const existing = await fetchProfile(authUser.id);
    if (existing) return existing;

    const meta = (authUser.user_metadata ?? {}) as Record<string, unknown>;
    const resolvedName =
      (typeof meta.name === "string" && meta.name.trim()) ||
      (typeof meta.full_name === "string" && meta.full_name.trim()) ||
      (authUser.email ? authUser.email.split("@")[0] : "Mahasiswa Hukum");

    const { data: row, error } = await client!
      .from("profiles")
      .upsert({
        id: authUser.id,
        name: resolvedName,
        email: (authUser.email ?? "").toLowerCase(),
        university:
          typeof meta.university === "string" ? meta.university.trim() : "",
        semester:
          typeof meta.semester === "string" && meta.semester.trim()
            ? meta.semester.trim()
            : "1",
        role: "student" as const,
      })
      .select("id, name, email, university, semester, role, created_at")
      .single<ProfileRow>();

    if (error || !row) return null;
    return mapProfile(row);
  }

  return {
    mode: "supabase",

    async getSessionUser(): Promise<StudentUser | null> {
      const {
        data: { session },
      } = await client.auth.getSession();
      if (!session?.user) return null;
      return ensureProfileForAuthUser(session.user);
    },

    async registerStudent(
      input: RegisterStudentInput
    ): Promise<RepoResult<StudentUser>> {
      const email = input.email.trim().toLowerCase();
      if (!input.name.trim() || !email || !input.semester.trim()) {
        return { ok: false, code: "missing_fields" };
      }
      if (input.password.length < 6) {
        return { ok: false, code: "weak_password" };
      }

      const { data: authData, error: authErr } = await client.auth.signUp({
        email,
        password: input.password,
        options: {
          data: {
            name: input.name.trim(),
            university: input.university.trim(),
            semester: input.semester.trim(),
          },
        },
      });

      if (authErr || !authData.user) {
        const msg = authErr?.message?.toLowerCase() ?? "";
        if (msg.includes("already") || msg.includes("registered")) {
          return { ok: false, code: "email_taken" };
        }
        return { ok: false, code: "network_error", message: authErr?.message };
      }

      // If email confirmation is enabled in Supabase Auth settings, session is null until verified
      if (!authData.session) {
        return {
          ok: false,
          code: "network_error",
          message:
            "Akun berhasil dibuat! Cek inbox email kamu untuk verifikasi sebelum masuk.",
        };
      }

      const profile = await ensureProfileForAuthUser(authData.user);
      if (!profile) {
        return {
          ok: false,
          code: "network_error",
          message: "Akun dibuat tetapi gagal memuat profil. Silakan coba masuk kembali.",
        };
      }

      return { ok: true, data: profile };
    },

    async login(
      email: string,
      password: string
    ): Promise<RepoResult<StudentUser>> {
      const { data, error } = await client.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (error || !data.user) {
        return { ok: false, code: "invalid_credentials" };
      }
      const profile = await ensureProfileForAuthUser(data.user);
      if (!profile) {
        return { ok: false, code: "invalid_credentials" };
      }
      return { ok: true, data: profile };
    },

    async logout(): Promise<void> {
      await client.auth.signOut();
    },

    async getLatestResult(userId: string): Promise<QuizResult | null> {
      const { data, error } = await client
        .from("quiz_results")
        .select(
          "user_id, raw_answers, scoring_version, primary_tree_id, parent_cluster_id, dimension_scores, ranking, completed_at"
        )
        .eq("user_id", userId)
        .maybeSingle<QuizResultRow>();
      if (error || !data) return null;
      return mapQuizResult(data);
    },

    async saveLatestResult(result: QuizResult): Promise<RepoResult<QuizResult>> {
      const { error } = await client.from("quiz_results").upsert({
        user_id: result.userId,
        raw_answers: result.rawAnswers,
        scoring_version: result.scoringVersion,
        primary_tree_id: result.primaryTreeId,
        parent_cluster_id: result.parentClusterId,
        dimension_scores: result.dimensionScores,
        ranking: result.ranking,
        completed_at: result.completedAt,
      });
      if (error) {
        return { ok: false, code: "network_error", message: error.message };
      }
      return { ok: true, data: result };
    },

    async getQuizDraft(userId: string): Promise<QuizDraft | null> {
      const { data, error } = await client
        .from("quiz_drafts")
        .select("user_id, answers, position, updated_at")
        .eq("user_id", userId)
        .maybeSingle<QuizDraftRow>();
      if (error || !data) return null;

      const numericAnswers: Record<number, ChoiceLetter> = {};
      for (const [k, v] of Object.entries(data.answers ?? {})) {
        const idx = Number(k);
        if (
          Number.isInteger(idx) &&
          (v === "A" || v === "B" || v === "C" || v === "D")
        ) {
          numericAnswers[idx] = v;
        }
      }
      return {
        answers: numericAnswers,
        position: data.position,
        updatedAt: data.updated_at,
      };
    },

    async saveQuizDraft(userId: string, draft: QuizDraft): Promise<void> {
      await client.from("quiz_drafts").upsert({
        user_id: userId,
        answers: draft.answers,
        position: Math.min(Math.max(draft.position, 0), 44),
        updated_at: draft.updatedAt,
      });
    },

    async clearQuizDraft(userId: string): Promise<void> {
      await client.from("quiz_drafts").delete().eq("user_id", userId);
    },

    async listTodos(userId: string): Promise<DashboardTodoItem[]> {
      const { data, error } = await client
        .from("user_todos")
        .select("id, user_id, title, subtitle, due_label, completed, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .returns<TodoRow[]>();
      if (error || !data) return [];
      return data.map((row) => ({
        id: row.id,
        title: row.title,
        subtitle: row.subtitle,
        dueLabel: row.due_label,
        completed: row.completed,
      }));
    },

    async upsertTodo(userId: string, todo: DashboardTodoItem): Promise<void> {
      const validId = UUID_RE.test(todo.id) ? todo.id : undefined;
      await client.from("user_todos").upsert({
        ...(validId ? { id: validId } : {}),
        user_id: userId,
        title: todo.title,
        subtitle: todo.subtitle,
        due_label: todo.dueLabel,
        completed: todo.completed,
      });
    },

    async deleteTodo(userId: string, todoId: string): Promise<void> {
      if (!UUID_RE.test(todoId)) return;
      await client
        .from("user_todos")
        .delete()
        .eq("id", todoId)
        .eq("user_id", userId);
    },

    async listOpportunities(
      includeArchived = false
    ): Promise<OpportunityListing[]> {
      let query = client
        .from("opportunities")
        .select(
          "id, title_id, title_en, summary_id, summary_en, organizer, category, parent_clusters, deadline, source_type, source_handle, registration_url, is_archived, created_at"
        )
        .order("deadline", { ascending: true });
      if (!includeArchived) {
        query = query.eq("is_archived", false);
      }
      const { data, error } = await query.returns<OpportunityRow[]>();
      if (error || !data) {
        return INITIAL_OPPORTUNITIES;
      }
      return data.map(mapOpportunity);
    },

    async upsertOpportunity(
      input: UpsertOpportunityInput,
      actor: StudentUser
    ): Promise<RepoResult<OpportunityListing>> {
      if (actor.role !== "admin") {
        return { ok: false, code: "unauthorized" };
      }
      const rowPayload = {
        ...(input.id && UUID_RE.test(input.id) ? { id: input.id } : {}),
        title_id: input.title.id,
        title_en: input.title.en,
        summary_id: input.summary.id,
        summary_en: input.summary.en,
        organizer: input.organizer,
        category: input.category,
        parent_clusters: input.tracks,
        deadline: input.deadline,
        source_type: input.sourceType,
        source_handle: input.sourceHandle,
        registration_url: input.registrationUrl,
        is_archived: input.isArchived,
        created_by: actor.id,
      };
      const { data, error } = await client
        .from("opportunities")
        .upsert(rowPayload)
        .select(
          "id, title_id, title_en, summary_id, summary_en, organizer, category, parent_clusters, deadline, source_type, source_handle, registration_url, is_archived, created_at"
        )
        .single<OpportunityRow>();
      if (error || !data) {
        return { ok: false, code: "network_error", message: error?.message };
      }
      return { ok: true, data: mapOpportunity(data) };
    },

    async toggleArchiveOpportunity(
      id: string,
      actor: StudentUser
    ): Promise<RepoResult<OpportunityListing>> {
      if (actor.role !== "admin") {
        return { ok: false, code: "unauthorized" };
      }
      const { data: current, error: fetchErr } = await client
        .from("opportunities")
        .select("is_archived")
        .eq("id", id)
        .single<{ is_archived: boolean }>();
      if (fetchErr || !current) {
        return { ok: false, code: "network_error" };
      }
      const { data, error } = await client
        .from("opportunities")
        .update({ is_archived: !current.is_archived })
        .eq("id", id)
        .select(
          "id, title_id, title_en, summary_id, summary_en, organizer, category, parent_clusters, deadline, source_type, source_handle, registration_url, is_archived, created_at"
        )
        .single<OpportunityRow>();
      if (error || !data) {
        return { ok: false, code: "network_error", message: error?.message };
      }
      return { ok: true, data: mapOpportunity(data) };
    },

    async getAdminStats(): Promise<AdminDashboardStats | null> {
      const { data, error } = await client.rpc("get_admin_dashboard_stats");
      if (error || !data) return null;
      const payload = data as AdminStatsRpcPayload;
      return {
        totalStudents: payload.total_students ?? 0,
        completedAssessments: payload.completed_assessments ?? 0,
        activeDrafts: payload.active_drafts ?? 0,
        activeOpportunities: payload.active_opportunities ?? 0,
        archivedOpportunities: payload.archived_opportunities ?? 0,
        dailySignups: payload.daily_signups ?? [],
        monthlySignups: payload.monthly_signups ?? [],
      };
    },
  };
}
