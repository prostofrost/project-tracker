import { useCallback, useState, useEffect, useRef } from 'react';

const DEBOUNCE_DELAY = 600;

interface EditableInputProps {
  value: string;
  onSave: (value: string) => Promise<unknown>;
  fallbackValue?: string;
  className?: string;
  style?: React.CSSProperties;
  type?: 'text' | 'number';
  placeholder?: string;
  title?: string;
  onEditingChange?: (isEditing: boolean) => void;
}

export const EditableInput = ({
  value,
  onSave,
  fallbackValue = 'Без названия',
  className,
  style,
  type = 'text',
  placeholder,
  title,
  onEditingChange,
}: EditableInputProps) => {
  const [localValue, setLocalValue] = useState(value);
  const [isSaving, setIsSaving] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingValueRef = useRef<string | null>(null);
  const saveInProgressRef = useRef(false);
  const lastSavedRef = useRef(value);
  const isEditingRef = useRef(false);

  useEffect(() => {
    if (!isEditingRef.current) {
      setLocalValue(value);
      lastSavedRef.current = value;
    }
  }, [value]);

  const doSave = useCallback(async (valueToSave: string) => {
    if (saveInProgressRef.current) return;
    if (valueToSave === lastSavedRef.current) return;
    
    const finalValue = valueToSave.trim() || fallbackValue;
    
    saveInProgressRef.current = true;
    setIsSaving(true);
    try {
      await onSave(finalValue);
      lastSavedRef.current = finalValue;
      if (finalValue !== valueToSave) {
        setLocalValue(finalValue);
      }
    } finally {
      saveInProgressRef.current = false;
      setIsSaving(false);
    }
  }, [onSave, fallbackValue]);

  const flushSave = useCallback(async () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (pendingValueRef.current !== null) {
      const val = pendingValueRef.current;
      pendingValueRef.current = null;
      await doSave(val);
    }
  }, [doSave]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    
    if (!isEditingRef.current) {
      isEditingRef.current = true;
      onEditingChange?.(true);
    }
    
    setLocalValue(newValue);
    pendingValueRef.current = newValue;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      flushSave();
    }, DEBOUNCE_DELAY);
  }, [flushSave, onEditingChange]);

  const handleBlur = useCallback(() => {
    isEditingRef.current = false;
    onEditingChange?.(false);
    flushSave();
  }, [flushSave, onEditingChange]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      isEditingRef.current = false;
      onEditingChange?.(false);
      flushSave();
      (e.target as HTMLInputElement).blur();
    }
  }, [flushSave, onEditingChange]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (pendingValueRef.current !== null && pendingValueRef.current !== lastSavedRef.current) {
        const val = pendingValueRef.current;
        onSave(val.trim() || fallbackValue);
      }
    };
  }, [onSave, fallbackValue]);

  return (
    <input
      type={type}
      value={localValue}
      onChange={handleChange}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className={className}
      style={{ ...style, opacity: isSaving ? 0.7 : 1 }}
      placeholder={placeholder}
      title={title}
    />
  );
};
