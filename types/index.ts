export type Lang = "en" | "bn";
export type Role = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  /** Answer was grounded in the official admission dataset */
  sourced?: boolean;
  /** Answer touches fees/eligibility: show "confirm with Admission Office" note */
  confirm?: boolean;
  error?: boolean;
  /** AI was busy: answer was built directly from the dataset */
  fallback?: boolean;
  /** Topic keys (see TOPICS in lib/admission-data.ts) the answer was built from */
  sources?: string[];
  rating?: "up" | "down";
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: number;
}

export interface Program {
  id: string;
  name: string;
  name_bn: string;
  level: string;
  keywords: string[];
}

export interface ProgramFee {
  total_credits: number;
  tuition_per_credit: number;
  total_fee_hsc: number;
  total_fee_diploma: number | null;
  credits_program_page?: number;
  credits_conflict_note?: string;
  diploma_note?: string;
}

export interface ProgramEligibility {
  min_ssc_gpa: number | null;
  min_hsc_gpa: number | null;
  published_text: string | null;
  category?: string | null;
  note?: string;
  background?: string;
  background_conflict?: string;
  confidence?: string;
  direct_admission_note?: string;
}

type MasterFeeRow = { credits: number; total_fee_bdt: number; source: string };
/** One master's program entry from masters_programs_and_fees.programs (shape varies per program). */
export interface MasterProgram {
  id: string;
  name: string;
  fee_status?: string;
  note?: string;
  credits?: number;
  tuition_per_credit_bdt?: number;
  total_fee_bdt?: number;
  eligibility?: string[];
  eligibility_conflict?: { admission_requirement_page: string; your_knowledge_base_file_2: string; action: string };
  majors?: string[];
  job_experience_rule?: string;
  credits_and_fees_by_background?: {
    background: string;
    fresh: MasterFeeRow;
    with_experience: Record<"2_years" | "3_years" | "4_years", MasterFeeRow | null>;
  }[];
  options_by_background?: { background: string; prerequisite: number; total_credits: number; total_fee_bdt: number; tracks: Record<string, Record<string, number>> }[];
}
