'use client';

import * as React from 'react';
import { Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const TimePickerComponent = React.forwardRef(({ 
  className, 
  value, 
  onChange, 
  placeholder = "Pick a time",
  disabled = false,
  ...props 
}, ref) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [hours, setHours] = React.useState('');
  const [minutes, setMinutes] = React.useState('');
  const [period, setPeriod] = React.useState('AM');

  // Parse initial value
  React.useEffect(() => {
    if (value) {
      const timeMatch = value.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
      if (timeMatch) {
        setHours(timeMatch[1]);
        setMinutes(timeMatch[2]);
        setPeriod(timeMatch[3].toUpperCase());
      }
    } else {
      setHours('');
      setMinutes('');
      setPeriod('AM');
    }
  }, [value]);

  // Update parent when time changes
  const updateTime = React.useCallback((newHours, newMinutes, newPeriod) => {
    if (newHours && newMinutes) {
      const timeString = `${newHours}:${newMinutes} ${newPeriod}`;
      onChange(timeString);
    } else {
      onChange('');
    }
  }, [onChange]);

  // Handle hour change
  const handleHourChange = (e) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val === "" || parseInt(val) <= 12) setHours(val);
  };
  
  const handleHourBlur = () => {
    if (hours.length === 1) {
      const padded = "0" + hours;
      setHours(padded);
      updateTime(padded, minutes, period);
    } else {
      updateTime(hours, minutes, period);
    }
  };

  const handleMinuteChange = (e) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val === "" || parseInt(val) <= 59) setMinutes(val);
  };
  
  const handleMinuteBlur = () => {
    if (minutes.length === 1) {
      const padded = "0" + minutes;
      setMinutes(padded);
      updateTime(hours, padded, period);
    } else {
      updateTime(hours, minutes, period);
    }
  };

  // Prevent non-numeric keyboard input
  const handleKeyDown = (e) => {
    // Allow: backspace, delete, tab, escape, enter, arrows
    if ([8, 9, 27, 13, 46, 37, 38, 39, 40].includes(e.keyCode)) {
      return;
    }
    // Allow: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
    if ((e.ctrlKey || e.metaKey) && [65, 67, 86, 88].includes(e.keyCode)) {
      return;
    }
    // Prevent if not a number
    if ((e.keyCode < 48 || e.keyCode > 57) && (e.keyCode < 96 || e.keyCode > 105)) {
      e.preventDefault();
    }
  };

  // Handle period change
  const handlePeriodChange = (newPeriod) => {
    setPeriod(newPeriod);
    updateTime(hours, minutes, newPeriod);
  };

  // Format display value
  const displayValue = React.useMemo(() => {
    if (!hours && !minutes) return '';
    const h = hours || '--';
    const m = minutes || '--';
    return `${h}:${m} ${period}`;
  }, [hours, minutes, period]);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <button
          ref={ref}
          className={cn(
            buttonVariants({ variant: 'outline' }),
            'w-full justify-start text-left font-normal',
            !value && 'text-muted-foreground',
            disabled && 'opacity-50 cursor-not-allowed',
            className
          )}
          disabled={disabled}
          {...props}
        >
          <Clock className="mr-2 h-4 w-4" />
          {displayValue || <span>{placeholder}</span>}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-4" align="start">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            {/* Hour Input */}
            <input
              type="text"
              inputMode="numeric"
              value={hours}
              onChange={handleHourChange}
              onBlur={handleHourBlur}
              onKeyDown={handleKeyDown}
              placeholder="--"
              className="w-12 px-2 py-2 text-center border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              disabled={disabled}
              maxLength={2}
            />
            
            {/* Colon */}
            <span className="text-lg font-medium">:</span>
            
            {/* Minute Input */}
            <input
              type="text"
              inputMode="numeric"
              value={minutes}
              onChange={handleMinuteChange}
              onBlur={handleMinuteBlur}
              onKeyDown={handleKeyDown}
              placeholder="--"
              className="w-12 px-2 py-2 text-center border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              disabled={disabled}
              maxLength={2}
            />
            
            {/* AM/PM Select */}
            <Select value={period} onValueChange={handlePeriodChange}>
              <SelectTrigger className="w-18">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="AM">AM</SelectItem>
                <SelectItem value="PM">PM</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
});

TimePickerComponent.displayName = 'TimePicker';

export { TimePickerComponent as TimePicker };