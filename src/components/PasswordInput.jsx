import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export function PasswordInput({
  id,
  name,
  value,
  onChange,
  placeholder,
  required = false,
  autoComplete,
  isUr = false,
  className = '',
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={showPassword ? 'text' : 'password'}
        required={required}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full pe-11 ${className}`}
      />
      <button
        type="button"
        onClick={() => setShowPassword((prev) => !prev)}
        aria-label={
          showPassword
            ? isUr
              ? 'پاس ورڈ چھپائیں'
              : 'Hide password'
            : isUr
              ? 'پاس ورڈ دیکھیں'
              : 'Show password'
        }
        title={
          showPassword
            ? isUr
              ? 'پاس ورڈ چھپائیں'
              : 'Hide password'
            : isUr
              ? 'پاس ورڈ دیکھیں'
              : 'Show password'
        }
        className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-neutral-500 hover:text-[#0E6B53] dark:text-neutral-400 dark:hover:text-[#5FD1B0] transition-colors cursor-pointer"
      >
        {showPassword ? (
          <EyeOff className="w-4 h-4" aria-hidden="true" />
        ) : (
          <Eye className="w-4 h-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
