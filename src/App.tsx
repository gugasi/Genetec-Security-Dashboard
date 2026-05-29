import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useEventsStore } from './store/useEventsStore';
import { DataGrid } from './components/DataGrid';
import { Timeline } from './components/Timeline';
import { EventForm } from './components/EventForm';
import { Modal } from './components/Modal';
import { TerminalDaemon } from './components/TerminalDaemon/TerminalDaemon';
import type { SecurityEvent } from './types/index';
import styles from './App.module.css';
 
// Cast styles to allow dynamic key access (CSS Modules with dashes need bracket notation)
const s = styles as Record<string, string>;
 
type ViewMode = 'grid' | 'timeline';
 
function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [showEventDetailsModal, setShowEventDetailsModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<SecurityEvent | null>(null);
 
  const events = useEventsStore((state) => state.events);
  const addEvent = useEventsStore((state) => state.addEvent);
  const updateEvent = useEventsStore((state) => state.updateEvent);
 
  const stats = useMemo(() => {
    const total = events.length;
    const active = events.filter((e) => e.status === 'active').length;
    const critical = events.filter((e) => e.severity === 'critical').length;
    return { total, active, critical };
  }, [events]);
 
  const handleSelectEvent = (event: SecurityEvent) => {
    setSelectedEvent(event);
    setShowEventDetailsModal(true);
  };
 
  const handleAddEvent = (newEvent: Omit<SecurityEvent, 'id'>) => {
    const event: SecurityEvent = {
      ...newEvent,
      id: `EVT-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
    };
    addEvent(event);
    setShowAddEventModal(false);
  };
 
  const handleUpdateEventStatus = (
    status: 'active' | 'acknowledged' | 'resolved'
  ) => {
    if (selectedEvent) {
      updateEvent(selectedEvent.id, { status });
      setSelectedEvent({ ...selectedEvent, status });
    }
  };
 
  return (
    <div className={styles.container}>
      {/* ── Header ── */}
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div>
            <h1 className={styles.title}>Genetec Security Operations</h1>
            <p className={styles.subtitle}>Real-time event monitoring &amp; response</p>
          </div>
          <div className={styles.headerStats}>
            <div className={styles.stat}>
              <div className={styles.statLabel}>Active Events</div>
              <div className={styles.statValue}>{stats.active}</div>
            </div>
            <div className={styles.stat}>
              <div className={styles.statLabel}>Critical</div>
              <div className={`${styles.statValue} ${styles.critical}`}>
                {stats.critical}
              </div>
            </div>
            <div className={styles.stat}>
              <div className={styles.statLabel}>Total</div>
              <div className={styles.statValue}>{stats.total}</div>
            </div>
          </div>
        </div>
      </header>
 
      {/* ── Main ── */}
      <main className={styles.main}>
        {/* Toolbar */}
        <div className={styles.toolbar}>
          <div className={styles.viewToggle}>
            <button
              className={`${styles.viewButton} ${viewMode === 'grid' ? styles.active : ''}`}
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
            >
              ▦ Grid View
            </button>
            <button
              className={`${styles.viewButton} ${viewMode === 'timeline' ? styles.active : ''}`}
              onClick={() => setViewMode('timeline')}
              aria-pressed={viewMode === 'timeline'}
            >
              ≡ Timeline
            </button>
          </div>
 
          <button
            className={styles.addButton}
            onClick={() => setShowAddEventModal(true)}
          >
            + New Event
          </button>
        </div>
 
        {/* Content — flex:1, min-height:0 is set in CSS so children can scroll */}
        <motion.div
          key={viewMode}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
          className={styles.content}
        >
          {viewMode === 'grid' ? (
            <DataGrid data={events} onSelectEvent={handleSelectEvent} />
          ) : (
            <Timeline events={events} onSelectEvent={handleSelectEvent} />
          )}
        </motion.div>
      </main>
 
      {/* ── Modals ── */}
      <Modal
        isOpen={showAddEventModal}
        title="Log New Security Event"
        size="medium"
        onClose={() => setShowAddEventModal(false)}
      >
        <EventForm
          onSubmit={handleAddEvent}
          onCancel={() => setShowAddEventModal(false)}
        />
      </Modal>
 
      <Modal
        isOpen={showEventDetailsModal}
        title={selectedEvent ? `Event: ${selectedEvent.type.replace(/_/g, ' ').toUpperCase()}` : 'Event Details'}
        size="medium"
        onClose={() => setShowEventDetailsModal(false)}
      >
        {selectedEvent && (
          <div className={styles.eventDetails}>
            {(
              [
                ['Type', selectedEvent.type.replace(/_/g, ' ').toUpperCase()],
                ['Time', selectedEvent.timestamp.toLocaleString()],
                ['Location', selectedEvent.location],
                ['Description', selectedEvent.description],
              ] as [string, string][]
            ).map(([label, value]) => (
              <div key={label} className={styles.detailRow}>
                <span className={styles.detailLabel}>{label}:</span>
                <span className={styles.detailValue}>{value}</span>
              </div>
            ))}
 
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Severity:</span>
              <span
                className={`${styles.detailValue} ${s[`severity-${selectedEvent.severity}`] ?? ''}`}
              >
                {selectedEvent.severity.toUpperCase()}
              </span>
            </div>
 
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Status:</span>
              <span
                className={`${styles.detailValue} ${s[`status-${selectedEvent.status}`] ?? ''}`}
              >
                {selectedEvent.status.toUpperCase()}
              </span>
            </div>
 
            {selectedEvent.details &&
              Object.keys(selectedEvent.details).length > 0 && (
                <div className={styles.detailSection}>
                  <h3 className={styles.detailSectionTitle}>
                    Additional Details
                  </h3>
                  {Object.entries(selectedEvent.details || {}).map(
                    ([key, value]) =>
                      value && (
                        <div key={key} className={styles.detailRow}>
                          <span className={styles.detailLabel}>
                            {key.replace(/([A-Z])/g, ' $1').toUpperCase()}:
                          </span>
                          <span className={styles.detailValue}>
                            {String(value)}
                          </span>
                        </div>
                      )
                  )}
                </div>
              )}
 
            <div className={styles.actionButtons}>
              {selectedEvent.status !== 'active' && (
                <button
                  className={styles.actionButton}
                  onClick={() => handleUpdateEventStatus('active')}
                >
                  Mark Active
                </button>
              )}
              {selectedEvent.status !== 'acknowledged' && (
                <button
                  className={styles.actionButton}
                  onClick={() => handleUpdateEventStatus('acknowledged')}
                >
                  Acknowledge
                </button>
              )}
              {selectedEvent.status !== 'resolved' && (
                <button
                  className={`${styles.actionButton} ${styles.primary}`}
                  onClick={() => handleUpdateEventStatus('resolved')}
                >
                  Mark Resolved
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
 
      {/* Easter-egg mascot — fixed bottom-right */}
      <TerminalDaemon activeEvents={stats.active} />
    </div>
  );
}
 
export default App;
