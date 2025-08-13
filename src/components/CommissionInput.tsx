import { useState, useEffect } from 'react';
import '../styles/CommissionInput.scss';

interface CommissionInputProps {
  value: number;
  onChange: (value: number) => void;
  onValidityChange?: (isValid: boolean) => void;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number;
  className?: string;
  disabled?: boolean;
}

export const CommissionInput: React.FC<CommissionInputProps> = ({
  value,
  onChange,
  onValidityChange,
  placeholder = "0.00",
  min = 0,
  max = 100,
  step = 0.01,
  className = "",
  disabled = false
}) => {
  const [inputValue, setInputValue] = useState<string>(value.toString());
  const [error, setError] = useState<string>("");
  const [isTouched, setIsTouched] = useState<boolean>(false);

  // Sync with external value changes
  useEffect(() => {
    setInputValue(value.toString());
    // Check initial validity
    const validationError = validateValue(value.toString());
    setError(validationError);
    onValidityChange?.(validationError === "");
  }, [value, onValidityChange]);

  const validateValue = (val: string): string => {
    if (!val.trim()) {
      return "Commission is required";
    }

    const numValue = parseFloat(val);

    if (isNaN(numValue)) {
      return "Please enter a valid number";
    }

    if (numValue < min) {
      return `Commission cannot be less than ${min}%`;
    }

    if (numValue > max) {
      return `Commission cannot be more than ${max}%`;
    }

    return "";
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    setIsTouched(true);

    const validationError = validateValue(newValue);
    setError(validationError);

    // Notify parent about validity
    onValidityChange?.(validationError === "");

    // Only call onChange if value is valid
    if (!validationError) {
      const numValue = parseFloat(newValue);
      onChange(numValue);
    }
  };

  const handleBlur = () => {
    setIsTouched(true);
    
    // If input is empty, reset to 0
    if (!inputValue.trim()) {
      setInputValue("0");
      setError("");
      onValidityChange?.(true);
      onChange(0);
      return;
    }

    const numValue = parseFloat(inputValue);
    
    // If valid number, format it
    if (!isNaN(numValue) && numValue >= min && numValue <= max) {
      const formatted = Math.round(numValue * 100) / 100; // Round to 2 decimal places
      setInputValue(formatted.toString());
      onValidityChange?.(true);
      onChange(formatted);
    } else {
      onValidityChange?.(false);
    }
  };

  const hasError = error && isTouched;
  const isValid = !error && isTouched && inputValue.trim() !== '';

  return (
    <div className={`commission-input ${className} ${hasError ? 'commission-input--error' : ''} ${isValid ? 'commission-input--success' : ''}`}>
      <div className="commission-input__wrapper">
        <input
          type="number"
          value={inputValue}
          onChange={handleInputChange}
          onBlur={handleBlur}
          placeholder={placeholder}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          className="commission-input__field"
          aria-invalid={hasError ? true : false}
          aria-describedby={hasError ? "commission-error" : undefined}
        />
        <span className="commission-input__symbol">%</span>
      </div>

      {hasError && (
        <p className="commission-input__error" id="commission-error">
          {error}
        </p>
      )}
    </div>
  );
};
