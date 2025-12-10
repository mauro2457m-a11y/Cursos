export interface Chapter {
  id: number;
  title: string;
  description: string;
  content: string | null;
  isLoading: boolean;
}

export interface Course {
  topic: string;
  title: string;
  targetAudience: string;
  coverImageBase64: string | null;
  chapters: Chapter[];
}

export enum AppState {
  INPUT = 'INPUT',
  GENERATING_OUTLINE = 'GENERATING_OUTLINE',
  GENERATING_CONTENT = 'GENERATING_CONTENT',
  FINISHED = 'FINISHED'
}

export interface GenerationStatus {
  currentTask: string;
  progress: number; // 0 to 100
}