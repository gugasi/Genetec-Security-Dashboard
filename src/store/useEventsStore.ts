import { create } from 'zustand';
import { SecurityEvent } from '../types/index';
import { mockEvents } from '../data/mockEvents';

interface EventsStore {
  events: SecurityEvent[];
  filteredEvents: SecurityEvent[];
  selectedEvent: SecurityEvent | null;
  
  // Actions
  setEvents: (events: SecurityEvent[]) => void;
  addEvent: (event: SecurityEvent) => void;
  updateEvent: (id: string, updates: Partial<SecurityEvent>) => void;
  deleteEvent: (id: string) => void;
  setSelectedEvent: (event: SecurityEvent | null) => void;
  filterEvents: (predicate: (event: SecurityEvent) => boolean) => void;
  resetFilters: () => void;
}

export const useEventsStore = create<EventsStore>((set) => ({
  events: mockEvents,
  filteredEvents: mockEvents,
  selectedEvent: null,
  
  setEvents: (events) => set({ events, filteredEvents: events }),
  
  addEvent: (event) => set((state) => {
    const updated = [event, ...state.events];
    return {
      events: updated,
      filteredEvents: updated
    };
  }),
  
  updateEvent: (id, updates) => set((state) => {
    const updated = state.events.map(e => 
      e.id === id ? { ...e, ...updates } : e
    );
    return {
      events: updated,
      filteredEvents: state.filteredEvents.map(e =>
        e.id === id ? { ...e, ...updates } : e
      )
    };
  }),
  
  deleteEvent: (id) => set((state) => {
    const updated = state.events.filter(e => e.id !== id);
    return {
      events: updated,
      filteredEvents: state.filteredEvents.filter(e => e.id !== id)
    };
  }),
  
  setSelectedEvent: (event) => set({ selectedEvent: event }),
  
  filterEvents: (predicate) => set((state) => ({
    filteredEvents: state.events.filter(predicate)
  })),
  
  resetFilters: () => set((state) => ({
    filteredEvents: state.events
  }))
}));
