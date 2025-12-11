export enum ScreenState {
  HOME = 'HOME',
  LOBBY = 'LOBBY',
  GAME = 'GAME',
  RESULTS = 'RESULTS',
  LEADERBOARD = 'LEADERBOARD',
}

export enum GameMode {
  CLASSIC = 'CLASSIC',
  SPEED = 'SPEED',
  SURVIVAL = 'SURVIVAL',
  THEMED = 'THEMED',
}

export interface Player {
  id: string;
  name: string;
  score: number;
  avatar: string;
  isHost?: boolean;
}

export enum QuestionType {
  TEXT = 'TEXT',
  IMAGE_CLUE = 'IMAGE_CLUE',
  IMAGE_OPTIONS = 'IMAGE_OPTIONS',
  MAP = 'MAP',
}

export interface Question {
  id: string;
  type: QuestionType;
  text: string;
  options: string[];
  optionImages?: string[];
  correctAnswerIndex: number;
  visualHeaderUrl?: string;
  visualPrompt: string;
  explanation?: string;
}

export interface ThemeAssets {
  lobbyBackground?: string;
  hostAvatar?: string;
  cardTexture?: string;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  score: number;
  avatar: string;
}

export interface GenerateQuestionRequest {
  topic: string;
  roundNumber: number;
}

export interface GenerateQuestionResponse {
  question: Question;
}
