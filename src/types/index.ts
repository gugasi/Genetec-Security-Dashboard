export type SecurityEventType = 'motion_alert' | 'door_access' | 'plate_read' | 'alarm_trigger';
export type AccessType = 'entry' | 'exit';
export type SeverityLevel = 'low' | 'medium' | 'high' | 'critical';

export interface SecurityEvent {
  id: string;
  title: string;
  type: SecurityEventType;
  timestamp: Date;
  location: string;
  severity: SeverityLevel;
  description: string;
  details?: {
    cameraId?: string;
    plateNumber?: string;
    licensePlate?: string;
    accessType?: AccessType;
    badgeId?: string;
    userId?: string;
    zone?: string;
  };
  status: 'active' | 'resolved' | 'acknowledged';
}
