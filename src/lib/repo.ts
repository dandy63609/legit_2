import { createLocalRepo } from "@/lib/adapters/localRepo";
import { createSupabaseRepo } from "@/lib/adapters/supabaseRepo";
import type { DashboardTodoItem } from "@/lib/localExtras";
import type {
  OpportunityListing,
  QuizDraft,
  QuizResult,
  RepoResult,
  StudentUser,
} from "@/types/legit";

export interface RegisterStudentInput {
  name: string;
  email: string;
  university: string;
  semester: string;
  password: string;
}

export type UpsertOpportunityInput = Omit<
  OpportunityListing,
  "id" | "createdAt"
> & { id?: string };

export interface AdminTimePoint {
  label: string;
  value: number;
}

export interface AdminDashboardStats {
  totalStudents: number;
  completedAssessments: number;
  activeDrafts: number;
  activeOpportunities: number;
  archivedOpportunities: number;
  dailySignups: AdminTimePoint[];
  monthlySignups: AdminTimePoint[];
}

export interface LegitRepository {
  readonly mode: "supabase" | "local";
  getSessionUser(): Promise<StudentUser | null>;
  registerStudent(input: RegisterStudentInput): Promise<RepoResult<StudentUser>>;
  login(email: string, password: string): Promise<RepoResult<StudentUser>>;
  logout(): Promise<void>;
  getLatestResult(userId: string): Promise<QuizResult | null>;
  saveLatestResult(result: QuizResult): Promise<RepoResult<QuizResult>>;
  listOpportunities(includeArchived?: boolean): Promise<OpportunityListing[]>;
  upsertOpportunity(
    input: UpsertOpportunityInput,
    actor: StudentUser
  ): Promise<RepoResult<OpportunityListing>>;
  toggleArchiveOpportunity(
    id: string,
    actor: StudentUser
  ): Promise<RepoResult<OpportunityListing>>;
  // Optional cloud sync extensions (implemented by Supabase adapter)
  getQuizDraft?(userId: string): Promise<QuizDraft | null>;
  saveQuizDraft?(userId: string, draft: QuizDraft): Promise<void>;
  clearQuizDraft?(userId: string): Promise<void>;
  listTodos?(userId: string): Promise<DashboardTodoItem[]>;
  upsertTodo?(userId: string, todo: DashboardTodoItem): Promise<void>;
  deleteTodo?(userId: string, todoId: string): Promise<void>;
  getAdminStats?(): Promise<AdminDashboardStats | null>;
}

export function isCloudBackendConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

let cachedRepo: LegitRepository | null = null;

export function getLegitRepo(): LegitRepository {
  if (!cachedRepo) {
    cachedRepo = isCloudBackendConfigured()
      ? createSupabaseRepo()
      : createLocalRepo();
  }
  return cachedRepo;
}
