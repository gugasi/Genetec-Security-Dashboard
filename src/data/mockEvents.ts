import { SecurityEvent, SecurityEventType, SeverityLevel } from '../types/index';

const locations = [
  'Building A — Floor 3',
  'Building A — Floor 5',
  'Parking Garage B — Level 2',
  'Parking Garage B — Level -1',
  'Server Room — Data Center',
  'Lobby — Main Entrance',
  'Conference Room 201',
  'Executive Suite',
  'Warehouse Section C',
  'Loading Dock',
  'Perimeter Fence — North',
  'Perimeter Fence — South',
  'Emergency Exit 1',
  'Emergency Exit 2',
  'Stairwell B'
];

const descriptions = {
  motion_alert: [
    'Motion detected in restricted area',
    'Unexpected movement detected after hours',
    'Motion detected in surveillance zone',
    'Potential intrusion detected'
  ],
  door_access: [
    'Valid badge scan — Entry',
    'Valid badge scan — Exit',
    'Invalid badge attempt',
    'Unauthorized access attempt',
    'Multi-person entry detected'
  ],
  plate_read: [
    'License plate recognized — Known vehicle',
    'License plate read — Database check pending',
    'Flagged plate detected',
    'Vehicle entry logged'
  ],
  alarm_trigger: [
    'Perimeter breach detected',
    'Alarm triggered — Intrusion detection',
    'Fire alarm activation',
    'Emergency alert triggered'
  ]
};

const eventTypeSeverity: Record<SecurityEventType, SeverityLevel[]> = {
  motion_alert: ['low', 'medium', 'high'],
  door_access: ['low', 'medium'],
  plate_read: ['low', 'medium'],
  alarm_trigger: ['high', 'critical']
};

function getRandomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function generateEventId(): string {
  return `EVT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function generateMockEvents(count: number = 120): SecurityEvent[] {
  const events: SecurityEvent[] = [];
  const now = new Date();
  
  for (let i = 0; i < count; i++) {
    // Spread events across the last 14 days
    const daysAgo = Math.floor(Math.random() * 14);
    const hoursAgo = Math.floor(Math.random() * 24);
    const minutesAgo = Math.floor(Math.random() * 60);
    
    const timestamp = new Date(now);
    timestamp.setDate(timestamp.getDate() - daysAgo);
    timestamp.setHours(timestamp.getHours() - hoursAgo);
    timestamp.setMinutes(timestamp.getMinutes() - minutesAgo);
    
    const eventType = getRandomItem<SecurityEventType>(['motion_alert', 'door_access', 'plate_read', 'alarm_trigger']);
    const severity = getRandomItem(eventTypeSeverity[eventType]);
    const description = getRandomItem(descriptions[eventType]);
    
    let details: SecurityEvent['details'] = {};
    
    switch (eventType) {
      case 'motion_alert':
        details = {
          cameraId: `CAM-${Math.floor(Math.random() * 50) + 1}`,
          zone: getRandomItem(['Zone A', 'Zone B', 'Zone C', 'Zone D'])
        };
        break;
      case 'door_access':
        details = {
          accessType: Math.random() > 0.5 ? 'entry' : 'exit',
          badgeId: `BADGE-${Math.floor(Math.random() * 10000)}`,
          userId: `USR-${Math.floor(Math.random() * 500)}`
        };
        break;
      case 'plate_read':
        const plates = ['ABC1234', 'XYZ9876', 'DEF5678', 'GHI4321', 'JKL0987'];
        details = {
          licensePlate: getRandomItem(plates),
          plateNumber: getRandomItem(plates),
          cameraId: `ALPR-${Math.floor(Math.random() * 10) + 1}`
        };
        break;
      case 'alarm_trigger':
        details = {
          zone: getRandomItem(['Perimeter', 'Interior', 'Critical']),
          cameraId: `CAM-${Math.floor(Math.random() * 50) + 1}`
        };
        break;
    }
    
    const event: SecurityEvent = {
      id: generateEventId(),
      title: description,
      type: eventType,
      timestamp,
      location: getRandomItem(locations),
      severity,
      description,
      details,
      status: Math.random() > 0.3 ? 'resolved' : (Math.random() > 0.5 ? 'acknowledged' : 'active')
    };
    
    events.push(event);
  }
  
  // Sort by timestamp, newest first
  return events.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
}

export const mockEvents = generateMockEvents();
