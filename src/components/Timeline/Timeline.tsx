import { useMemo, useState, useRef, useEffect } from 'react';
import { SecurityEvent } from '../../types/index';
import { groupEventsByDay, getDayLabel, formatEventTime } from '../../utils/dateUtils';
import styles from './Timeline.module.css';

interface TimelineProps {
  events: SecurityEvent[];
  onSelectEvent: (event: SecurityEvent) => void;
}

export function Timeline({ events, onSelectEvent }: TimelineProps) {
  const [focusedEventId, setFocusedEventId] = useState<string | null>(null);
  const [announcement, setAnnouncement]     = useState('');

  // DOM ref map — keyed by event ID — used for programmatic focus()
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const groupedEvents = useMemo(() => {
    const grouped = groupEventsByDay(events);
    return Object.entries(grouped).sort(([a], [b]) => b.localeCompare(a)); // newest first
  }, [events]);

  // Flat list for Left / Right navigation that crosses day boundaries
  const flatEvents = useMemo(
    () => groupedEvents.flatMap(([, dayEvents]) => dayEvents),
    [groupedEvents]
  );

  // When the focused ID changes via keyboard, actually move browser focus
  // to that element so the user lands on it.
  useEffect(() => {
    if (focusedEventId) {
      itemRefs.current[focusedEventId]?.focus();
    }
  }, [focusedEventId]);

  // Roving tabIndex helper — exactly one item has tabIndex 0 at any time.
  // When nothing has been explicitly focused yet, make the very first item
  // the natural Tab target so keyboard users can enter the list.
  const getTabIndex = (eventId: string): 0 | -1 => {
    if (focusedEventId === null) {
      return flatEvents[0]?.id === eventId ? 0 : -1;
    }
    return focusedEventId === eventId ? 0 : -1;
  };

  // Move focus + announce; deferred with rAF so the tabIndex re-render
  // completes before focus() is called (avoids focus on a tabIndex=-1 node).
  const moveFocus = (id: string, message: string) => {
    setFocusedEventId(id);
    setAnnouncement(message);
  };

  const getEventIcon = (type: string): string => {
    const icons: Record<string, string> = {
      motion_alert:  '🔴',
      door_access:   '🟡',
      plate_read:    '🔵',
      alarm_trigger: '🟠',
    };
    return icons[type] || '⚪';
  };

  const getSeverityColor = (severity: string): string => {
    const colors: Record<string, string> = {
      low:      '#4caf50',
      medium:   '#ffc107',
      high:     '#ff9800',
      critical: '#f44336',
    };
    return colors[severity] || '#999';
  };

  const handleEventKeyDown = (
    e: React.KeyboardEvent,
    eventId: string,
    dayIndex: number,
    eventIndex: number
  ) => {
    const dayEvents = groupedEvents[dayIndex][1];
    const flatIndex = flatEvents.findIndex((ev) => ev.id === eventId);

    switch (e.key) {
      case 'Enter':
      case ' ': {
        e.preventDefault();
        const target = flatEvents.find((ev) => ev.id === eventId);
        if (target) onSelectEvent(target);
        break;
      }

      // Up / Down — navigate within the current day group,
      // then spill into adjacent days at the boundaries.
      case 'ArrowDown': {
        e.preventDefault();
        if (eventIndex < dayEvents.length - 1) {
          const next = dayEvents[eventIndex + 1];
          moveFocus(next.id, `${next.type} at ${next.location}`);
        } else if (dayIndex < groupedEvents.length - 1) {
          const next = groupedEvents[dayIndex + 1][1][0];
          moveFocus(next.id, `Day group: ${getDayLabel(groupedEvents[dayIndex + 1][0])}. ${next.type} at ${next.location}`);
        }
        break;
      }

      case 'ArrowUp': {
        e.preventDefault();
        if (eventIndex > 0) {
          const prev = dayEvents[eventIndex - 1];
          moveFocus(prev.id, `${prev.type} at ${prev.location}`);
        } else if (dayIndex > 0) {
          const prevDay = groupedEvents[dayIndex - 1][1];
          const prev    = prevDay[prevDay.length - 1];
          moveFocus(prev.id, `Day group: ${getDayLabel(groupedEvents[dayIndex - 1][0])}. ${prev.type} at ${prev.location}`);
        }
        break;
      }

      // Left / Right — move one step through the flat chronological list
      // regardless of day grouping boundaries.
      case 'ArrowRight': {
        e.preventDefault();
        if (flatIndex < flatEvents.length - 1) {
          const next = flatEvents[flatIndex + 1];
          moveFocus(next.id, `${next.type} at ${next.location}`);
        }
        break;
      }

      case 'ArrowLeft': {
        e.preventDefault();
        if (flatIndex > 0) {
          const prev = flatEvents[flatIndex - 1];
          moveFocus(prev.id, `${prev.type} at ${prev.location}`);
        }
        break;
      }
    }
  };

  return (
    <div className={styles.timeline}>
      {/* Visually hidden live region for screen-reader announcements */}
      <div
        className={styles.announcer}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {announcement}
      </div>

      {groupedEvents.length === 0 ? (
        <div className={styles.empty}>
          <p>No events to display</p>
        </div>
      ) : (
        groupedEvents.map(([dateKey, dayEvents], dayIndex) => (
          <div key={dateKey} className={styles.dayGroup}>
            <div className={styles.dayLabel}>{getDayLabel(dateKey)}</div>
            <div className={styles.events} role="list">
              {dayEvents.map((event, eventIndex) => (
                <div
                  key={event.id}
                  ref={(el) => { itemRefs.current[event.id] = el; }}
                  className={`${styles.eventItem} ${focusedEventId === event.id ? styles.focused : ''}`}
                  onClick={() => {
                    setFocusedEventId(event.id);
                    onSelectEvent(event);
                  }}
                  onKeyDown={(e) => handleEventKeyDown(e, event.id, dayIndex, eventIndex)}
                  role="listitem"
                  tabIndex={getTabIndex(event.id)}
                  aria-label={`${event.type.replace(/_/g, ' ')} at ${event.location} — ${event.description}. Severity: ${event.severity}. Status: ${event.status}.`}
                  onFocus={() => {
                    // Keep state in sync when the user Tabs in manually
                    if (focusedEventId !== event.id) {
                      setFocusedEventId(event.id);
                    }
                  }}
                >
                  <div
                    className={styles.dot}
                    style={{ backgroundColor: getSeverityColor(event.severity) }}
                  />
                  <div className={styles.content}>
                    <div className={styles.header}>
                      <span className={styles.icon}>{getEventIcon(event.type)}</span>
                      <span className={styles.type}>
                        {event.type.replace(/_/g, ' ').toUpperCase()}
                      </span>
                      <span className={styles.time}>
                        {formatEventTime(event.timestamp)}
                      </span>
                    </div>
                    <div className={styles.location}>{event.location}</div>
                    <div className={styles.description}>{event.description}</div>
                    <div className={styles.meta}>
                      <span className={`${styles.severity} ${styles[`severity-${event.severity}`]}`}>
                        {event.severity.toUpperCase()}
                      </span>
                      <span className={`${styles.status} ${styles[`status-${event.status}`]}`}>
                        {event.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
