
export interface Message {
  id: string | number;
  nama: string;
  pesan: string;
  timestamp: number;
}

export enum AppState {
  LANDING = 'LANDING',
  NAME_VERIFICATION = 'NAME_VERIFICATION',
  CHAT = 'CHAT'
}

export interface ApiResponse {
  status: string;
  data: [string, string][];
}
