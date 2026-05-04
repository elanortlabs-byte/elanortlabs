export interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export enum AppState {
  INTRO = 'INTRO',
  TRANSITION = 'TRANSITION',
  MAIN = 'MAIN'
}