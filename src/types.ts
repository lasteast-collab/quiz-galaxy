// ───────────────────────── Core domain types ─────────────────────────

export type ID = string;
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Subject {
  id: ID;
  name: string;
  description: string;
  icon: string; // emoji
  cover?: string; // image URL or data URL
  color: string; // hex
  archived?: boolean;
  order: number;
  createdAt: number;
}

export interface VocabItem { term: string; definition: string }
export interface Material { id: ID; name: string; text: string; addedAt: number }

export interface Topic {
  id: ID;
  subjectId: ID;
  title: string;
  chapter?: string;
  order: number;
  explanation: string;
  notes: string;
  examples: string[];
  vocabulary: VocabItem[];
  images: string[];
  materials: Material[]; // text extracted from uploaded files – used as AI context
}

export type QuestionType =
  | 'mcq' | 'truefalse' | 'fill' | 'matching' | 'dragdrop' | 'sentence_order'
  | 'word_order' | 'short' | 'image' | 'reading' | 'math' | 'open';

export interface Question {
  id: ID;
  subjectId: ID;
  topicId: ID;
  type: QuestionType;
  prompt: string;
  difficulty: Difficulty;
  explanation?: string;
  hint?: string;
  image?: string; // image-based questions
  passage?: string; // reading comprehension
  options?: string[]; // mcq / image / reading
  correctIndex?: number; // mcq / image / reading
  correctBool?: boolean; // truefalse
  text?: string; // fill: "The sky is [[blue]]."
  pairs?: { left: string; right: string }[]; // matching
  buckets?: { name: string; items: string[] }[]; // dragdrop
  sequence?: string[]; // sentence_order / word_order (correct order)
  accepted?: string[]; // short answers
  numeric?: number; tolerance?: number; unit?: string; // math
  rubric?: string; // open
  source?: 'manual' | 'ai' | 'demo' | 'import';
  createdAt: number;
}

export interface ExerciseSet {
  id: ID;
  title: string;
  subjectId: ID;
  topicId?: ID;
  questionIds: ID[];
  kind: 'exercise' | 'test';
  timePerQuestion?: number; // seconds, 0 = none
  totalTime?: number; // minutes, tests
  dueDate?: string; // ISO date, tests → countdown
  assignedTo: ID[]; // student ids
  showHints: boolean;
  difficulty?: Difficulty;
  createdAt: number;
}

export type GameTemplate =
  | 'quiz_battle' | 'memory_match' | 'escape_room' | 'knowledge_race' | 'lucky_wheel'
  | 'brain_jeopardy' | 'word_master' | 'survival' | 'boss_battle' | 'mystery_challenge';

export interface GameSettings {
  difficulty: Difficulty | 'mixed';
  numQuestions: number;
  timePerQuestion: number; // seconds, 0 = none
  duration: number; // minutes, 0 = none
  pointsCorrect: number;
  pointsWrong: number; // subtracted
  speedBonus: boolean;
  maxMistakes: number; // survival
  theme: 'nebula' | 'neon' | 'aurora' | 'sunset';
  sound: boolean;
  mode: 'single' | 'duo' | 'both';
}

export interface Game {
  id: ID;
  name: string;
  template: GameTemplate;
  subjectId: ID;
  topicIds: ID[];
  questionIds: ID[];
  settings: GameSettings;
  assignedTo: ID[];
  competitive: boolean;
  published: boolean;
  isTemplate?: boolean;
  createdAt: number;
}

export interface Student {
  id: ID;
  name: string;
  avatar: string; // emoji, or "img:<name>" for an illustrated avatar in public/avatars
  color: string;
  pin: string; // local demo mode only
  bio?: string;
  xp: number;
  badges: { id: string; at: number }[];
  streak: number;
  lastActiveDay?: string; // yyyy-mm-dd
  mission?: { day: string; done: number; goal: number; claimed: boolean };
  missionsDone?: number;
}

export interface AnswerLog { questionId: ID; topicId: ID; correct: boolean | null }

export interface Activity {
  id: ID;
  studentId: ID;
  kind: 'exercise' | 'test' | 'game' | 'battle' | 'xp_adjust';
  refId?: ID; // set or game id
  title: string;
  subjectId?: ID;
  score: number; // points
  correct: number;
  total: number;
  seconds: number;
  xp: number;
  answers: AnswerLog[];
  opponentId?: ID;
  won?: boolean;
  improved?: boolean;
  openAnswers?: { questionId: ID; text: string }[];
  at: number;
}

export interface AppSettings {
  teacherName: string;
  teacherPin: string; // local demo only
  competitionTemplates: GameTemplate[];
  aiEnabled: boolean;
  aiRequireSources: boolean;
  contentVersion?: number; // starter-content version, for safe upgrades
}

export interface Db {
  subjects: Subject[];
  topics: Topic[];
  questions: Question[];
  sets: ExerciseSet[];
  games: Game[];
  students: Student[];
  activity: Activity[];
  settings: AppSettings;
}

export type Session =
  | { role: 'teacher' }
  | { role: 'student'; studentId: ID };
