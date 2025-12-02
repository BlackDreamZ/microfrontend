import React, { useEffect, useRef, useState } from "react";
import "./RoleMultiSelect.css";

export interface RoleOption {
  value: string;
  label: string;
}

interface RoleMultiSelectProps {
  label?: string;
  options: RoleOption[];
  value: string[];
  onChange: (nextValues: string[]) => void;
  disabled?: boolean;
  placeholder?: string;
}

export const RoleMultiSelect: React.FC<RoleMultiSelectProps> = ({
                                                                  label,
                                                                  options,
                                                                  value,
                                                                  onChange,
                                                                  disabled = false,
                                                                  placeholder = "Выберите роли",
                                                                }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // закрытие по клику снаружи
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleValue = (roleValue: string) => {
    if (disabled) return;
    if (value.includes(roleValue)) {
      onChange(value.filter((item) => item !== roleValue));
    } else {
      onChange([...value, roleValue]);
    }
  };

  const selectedOptions = options.filter((option) =>
    value.includes(option.value)
  );

  return (
    <div className={`role-multiselect ${disabled ? "is-disabled" : ""}`} ref={containerRef}>
      {label && <label className="role-multiselect__label">{label}</label>}

      <div
        className="role-multiselect__control"
        onClick={() => {
          if (!disabled) setIsOpen((prev) => !prev);
        }}
      >
        {selectedOptions.length > 0 ? (
          <div className="role-multiselect__chips">
            {selectedOptions.map((option) => (
              <span key={option.value} className="role-multiselect__chip">
                {option.label}
              </span>
            ))}
          </div>
        ) : (
           <span className="role-multiselect__placeholder">{placeholder}</span>
         )}
        <span className="role-multiselect__arrow" aria-hidden>
          {isOpen ? "▲" : "▼"}
        </span>
      </div>

      {isOpen && (
        <div className="role-multiselect__dropdown">
          {options.map((option) => {
            const isSelected = value.includes(option.value);
            return (
              <button
                key={option.value}
                type="button"
                className={`role-multiselect__option ${
                  isSelected ? "is-selected" : ""
                }`}
                onClick={() => toggleValue(option.value)}
              >
                <span className="role-multiselect__option-label">
                  {option.label}
                </span>
                {isSelected && (
                  <span className="role-multiselect__check">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                      <path d="M5.5 10.5L2 7l1-1 2.5 2.5L11 3l1 1-6.5 6.5z"/>
                    </svg>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RoleMultiSelect;