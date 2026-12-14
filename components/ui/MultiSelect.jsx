'use client';

import React, { useState } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './button';
import { Popover, PopoverContent, PopoverTrigger } from './popover';
import { Command, CommandInput, CommandList, CommandItem, CommandEmpty } from './command';
import { ScrollArea } from './scroll-area';

/**
 * MultiSelect Dropdown Component
 * @param {Array} options - Array of { value, label }
 * @param {Array} value - Array of selected values
 * @param {Function} onChange - Callback with new value array
 * @param {String} placeholder - Placeholder text
 * @param {Boolean} disabled - Disabled state
 * @param {Function} itemRenderer - Optional custom renderer for each item in the list
 */
const MultiSelect = ({ options = [], value = [], onChange, placeholder = 'Select options', disabled = false, itemRenderer }) => {
  const [open, setOpen] = useState(false);

  const handleSelect = (optionValue) => {
    if (value.includes(optionValue)) {
      onChange(value.filter((v) => v !== optionValue));
    } else {
      onChange([...value, optionValue]);
    }
  };

  const handleRemoveOption = (optionValue) => {
    onChange(value.filter((v) => v !== optionValue));
  };

  const selectedOptions = options.filter(opt => value.includes(opt.value));

  const renderSelectedOptions = () => {
    if (selectedOptions.length === 0) {
      return <span className="text-muted-foreground">{placeholder}</span>;
    }

    return (
      <div className="flex flex-wrap gap-1 items-center min-h-[20px]">
        {selectedOptions.map((option, index) => (
          <React.Fragment key={option.value}>
            <span className="inline-flex items-center gap-1 text-sm">
              {option.label}
              <span
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveOption(option.value);
                }}
                className="ml-1 hover:bg-gray-200 rounded-full p-0.5 transition-colors"
                aria-label={`Remove ${option.label}`}
              >
                <X className="h-3 w-3 text-gray-500 hover:text-gray-700" />
              </span>
            </span>
            {index < selectedOptions.length - 1 && (
              <span className="text-gray-400">,</span>
            )}
          </React.Fragment>
        ))}
      </div>
    );
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          disabled={disabled}
          className={cn('w-full justify-between min-h-[36px] h-auto py-2', !value.length && 'text-muted-foreground')}
        >
          <div className="flex-1 text-left overflow-hidden">
            {renderSelectedOptions()}
          </div>
          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="p-0 w-[var(--radix-popover-trigger-width)] min-w-[220px]"
        style={{ maxHeight: 'var(--radix-popover-content-available-height)' }}
      >
        <Command>
          <CommandInput placeholder="Search..." />
          <CommandEmpty>No options found.</CommandEmpty>
          <ScrollArea className="flex-grow">
            <CommandList>
              {options.map((opt) => {
                const isSelected = value.includes(opt.value);
                return (
                  <CommandItem
                    key={opt.value}
                    onSelect={() => handleSelect(opt.value)}
                    className="cursor-pointer"
                  >
                    <Check className={cn('mr-2 h-4 w-4 text-primary flex-shrink-0', isSelected ? 'opacity-100' : 'opacity-0')} />
                    {itemRenderer ? itemRenderer(opt) : opt.label}
                  </CommandItem>
                );
              })}
            </CommandList>
          </ScrollArea>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default MultiSelect; 