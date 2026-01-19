
export enum ReportCategory {
  MOBILE_SPEED = 'Mobiele Flitser',
  FIXED_SPEED = 'Vaste Flitser',
  POLICE_CHECK = 'Politie Controle',
  STRETCH_CHECK = 'Trajectcontrole',
  OBSTACLE = 'Obstakel'
}

export interface FlitsterReport {
  id: string;
  category: ReportCategory;
  location: {
    lat: number;
    lng: number;
  };
  timestamp: number;
  confirmedCount: number;
}

export type AppState = 'HOME' | 'REPORT_SELECT' | 'REPORT_CONFIRM' | 'SUCCESS' | 'AUTO';
