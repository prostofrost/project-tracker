import { useState, useEffect, useRef, useCallback } from 'react';

const DEBOUNCE_DELAY = 600;

interface UseDebouncedSaveOptions<T> {
  value: T;
  onSave: (value: T) => Promise<unknown>;
  delay?: number;
}

export function useDebouncedSave<T>({ value, onSave, delay = DEBOUNCE_DELAY }: UseDebouncedSaveOptions<T>) {
  const [localValue, setLocalValue] = useState(value);
  const [isSaving, setIsSaving] = useState(false);
  const pendingSaveRef = useRef<T | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveInProgressRef = useRef(false);
  const lastSavedValueRef = useRef(value);
  const isEditingRef = useRef(false);

  useEffect(() => {
    if (!isEditingRef.current && value !== lastSavedValueRef.current) {
      setLocalValue(value);
      lastSavedValueRef.current = value;
    }
  }, [value]);

  const flushSave = useCallback(async () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (pendingSaveRef.current !== null && !saveInProgressRef.current) {
      const valueToSave = pendingSaveRef.current;
      pendingSaveRef.current = null;

      if (valueToSave !== lastSavedValueRef.current) {
        saveInProgressRef.current = true;
        setIsSaving(true);
        try {
          await onSave(valueToSave);
          lastSavedValueRef.current = valueToSave;
        } finally {
          saveInProgressRef.current = false;
          setIsSaving(false);
        }
      }
    }
  }, [onSave]);

  const scheduleSave = useCallback((newValue: T) => {
    pendingSaveRef.current = newValue;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      flushSave();
    }, delay);
  }, [delay, flushSave]);

  const handleChange = useCallback((newValue: T) => {
    isEditingRef.current = true;
    setLocalValue(newValue);
    scheduleSave(newValue);
  }, [scheduleSave]);

  const handleBlur = useCallback(() => {
    isEditingRef.current = false;
    flushSave();
  }, [flushSave]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      isEditingRef.current = false;
      flushSave();
      (e.target as HTMLElement).blur();
    }
  }, [flushSave]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (pendingSaveRef.current !== null && pendingSaveRef.current !== lastSavedValueRef.current) {
        onSave(pendingSaveRef.current);
      }
    };
  }, [onSave]);

  return {
    value: localValue,
    isSaving,
    isEditing: isEditingRef.current,
    onChange: handleChange,
    onBlur: handleBlur,
    onKeyDown: handleKeyDown,
    flush: flushSave,
  };
}

export function useEditingTracker() {
  const editingFieldsRef = useRef<Set<string>>(new Set());

  const startEditing = useCallback((fieldId: string) => {
    editingFieldsRef.current.add(fieldId);
  }, []);

  const stopEditing = useCallback((fieldId: string) => {
    editingFieldsRef.current.delete(fieldId);
  }, []);

  const isEditing = useCallback((fieldId: string) => {
    return editingFieldsRef.current.has(fieldId);
  }, []);

  const hasAnyEditing = useCallback(() => {
    return editingFieldsRef.current.size > 0;
  }, []);

  return { startEditing, stopEditing, isEditing, hasAnyEditing };
}
