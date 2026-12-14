'use client';

import { forwardRef, useImperativeHandle, useRef } from 'react';

const OtpInput = forwardRef(({ value, setValue }, ref) => {
  const inputs = useRef([]);

  useImperativeHandle(ref, () => ({
    focusFirst: () => {
      inputs.current[0]?.focus();
    },
  }));

  const handleChange = (e, index) => {
    const val = e.target.value.replace(/\D/g, '');

    const newOtp = [...value];

    if (!val) {
      newOtp[index] = '';
      setValue(newOtp);
      return;
    }

    newOtp[index] = val[0];
    setValue(newOtp);

    if (index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    const newOtp = [...value];

    if (e.key === 'Backspace') {
      e.preventDefault();

      if (newOtp[index]) {
        newOtp[index] = '';
        setValue(newOtp);
      } else if (index > 0) {
        inputs.current[index - 1]?.focus();
        newOtp[index - 1] = '';
        setValue(newOtp);
      }
    }

    if (e.key === 'ArrowLeft' && index > 0) {
      inputs.current[index - 1]?.focus();
    }

    if (e.key === 'ArrowRight' && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const paste = e.clipboardData.getData('text').replace(/\D/g, '');

    if (!paste) return;

    const newOtp = [...value];

    for (let i = 0; i < 6; i++) {
      newOtp[i] = paste[i] || '';
    }

    setValue(newOtp);

    const nextIndex = paste.length >= 6 ? 5 : paste.length;
    inputs.current[nextIndex]?.focus();

    e.preventDefault();
  };

  return (
    <div className="flex gap-3 justify-center" onPaste={handlePaste}>
      {value.map((digit, index) => (
        <input
          key={index}
          ref={(el) => (inputs.current[index] = el)}
          value={digit}
          maxLength={1}
          inputMode="numeric"
          onChange={(e) => handleChange(e, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          className="w-12 h-12 text-center rounded-xl bg-white/10 text-white text-lg outline-none focus:ring-2 focus:ring-white"
        />
      ))}
    </div>
  );
});

OtpInput.displayName = 'OtpInput';

export default OtpInput;
