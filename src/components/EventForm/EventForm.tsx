import { useState, useRef } from 'react';
import { SecurityEvent, SecurityEventType, SeverityLevel } from '../../types/index';
import styles from './EventForm.module.css';

interface EventFormProps {
  onSubmit: (event: Omit<SecurityEvent, 'id'>) => void;
  onCancel?: () => void;
  initialEvent?: SecurityEvent;
}

export function EventForm({ onSubmit, onCancel, initialEvent }: EventFormProps) {
  // Refs for PDF Requirement: "Focuses first invalid field on submit"
  const titleRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const locationRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  const [formData, setFormData] = useState({
    title: initialEvent?.title || '',
    date: initialEvent ? new Date(initialEvent.timestamp).toISOString().slice(0, 16) : new Date().toISOString().slice(0, 16),
    type: (initialEvent?.type || 'motion_alert') as SecurityEventType,
    location: initialEvent?.location || '',
    severity: (initialEvent?.severity || 'medium') as SeverityLevel,
    description: initialEvent?.description || '',
    status: (initialEvent?.status || 'active') as 'active' | 'resolved' | 'acknowledged',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    // PDF Validation Requirements
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.date) newErrors.date = 'Valid date is required';
    if (!formData.location.trim()) newErrors.location = 'Location is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    
    setErrors(newErrors);

    // Focus the first invalid field in order of appearance
    if (newErrors.title) {
      titleRef.current?.focus();
    } else if (newErrors.date) {
      dateRef.current?.focus();
    } else if (newErrors.location) {
      locationRef.current?.focus();
    } else if (newErrors.description) {
      descriptionRef.current?.focus();
    }

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const newEvent: Omit<SecurityEvent, 'id'> = {
      title: formData.title,
      type: formData.type,
      location: formData.location,
      severity: formData.severity,
      description: formData.description,
      status: formData.status,
      timestamp: new Date(formData.date), // Parse the datetime-local string back to a Date object
      details: {}
    };

    setSubmitted(true);
    setTimeout(() => {
      onSubmit(newEvent);
      setSubmitted(false);
    }, 1200);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field as the user types
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.group}>
        <label htmlFor="title" className={styles.label}>
          Title *
        </label>
        <input
          ref={titleRef}
          id="title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          className={`${styles.input} ${errors.title ? styles.error : ''}`}
          placeholder="e.g., Unauthorized Entry Detected"
        />
        {errors.title && <span className={styles.errorMessage}>{errors.title}</span>}
      </div>

      <div className={styles.group}>
        <label htmlFor="date" className={styles.label}>
          Date & Time *
        </label>
        <input
          ref={dateRef}
          id="date"
          type="datetime-local"
          name="date"
          value={formData.date}
          onChange={handleChange}
          className={`${styles.input} ${errors.date ? styles.error : ''}`}
        />
        {errors.date && <span className={styles.errorMessage}>{errors.date}</span>}
      </div>

      <div className={styles.group}>
        <label htmlFor="type" className={styles.label}>
          Event Type
        </label>
        <select
          id="type"
          name="type"
          value={formData.type}
          onChange={handleChange}
          className={styles.select}
        >
          <option value="motion_alert">🔴 Motion Alert</option>
          <option value="door_access">🟡 Door Access</option>
          <option value="plate_read">🔵 Plate Read</option>
          <option value="alarm_trigger">🟠 Alarm Trigger</option>
        </select>
      </div>

      <div className={styles.group}>
        <label htmlFor="severity" className={styles.label}>
          Severity
        </label>
        <select
          id="severity"
          name="severity"
          value={formData.severity}
          onChange={handleChange}
          className={styles.select}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
      </div>

      <div className={styles.group}>
        <label htmlFor="location" className={styles.label}>
          Location *
        </label>
        <input
          ref={locationRef}
          id="location"
          type="text"
          name="location"
          value={formData.location}
          onChange={handleChange}
          className={`${styles.input} ${errors.location ? styles.error : ''}`}
          placeholder="e.g., Building A — Floor 3"
        />
        {errors.location && <span className={styles.errorMessage}>{errors.location}</span>}
      </div>

      <div className={styles.group}>
        <label htmlFor="description" className={styles.label}>
          Description *
        </label>
        <textarea
          ref={descriptionRef}
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          className={`${styles.textarea} ${errors.description ? styles.error : ''}`}
          placeholder="Enter event details..."
          rows={4}
        />
        {errors.description && <span className={styles.errorMessage}>{errors.description}</span>}
      </div>

      <div className={styles.group}>
        <label htmlFor="status" className={styles.label}>
          Status
        </label>
        <select
          id="status"
          name="status"
          value={formData.status}
          onChange={handleChange}
          className={styles.select}
        >
          <option value="active">Active</option>
          <option value="acknowledged">Acknowledged</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {submitted && (
        <div className={styles.successMessage} role="status" aria-live="polite">
          ✓ Event logged successfully
        </div>
      )}

      <div className={styles.buttonGroup}>
        {onCancel && (
          <button type="button" className={styles.cancelButton} onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className={styles.submitButton} disabled={submitted}>
          {submitted ? 'Submitting...' : 'Submit Event'}
        </button>
      </div>
    </form>
  );
}