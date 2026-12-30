'use client';

import { useState } from 'react';
import { Check, ChevronDown, PlusCircle, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function MultiSelectCombobox({
  options = [],
  value = [],
  onChange,
  getLabel = (item) => item?.title || item?.name || '',
  placeholder = 'Select items',
  searchPlaceholder = 'Search...',
  emptyText = 'No items found.',
  loading = false,
  loadingText = 'Loading...',
  disabled = false,
  canAddNew = false,
  onAddNew,
}) {
  const [open, setOpen] = useState(false);
  const selectedIds = Array.isArray(value) ? value.map(String) : [];

  const toggleItem = (id) => {
    const idStr = String(id);
    const next = selectedIds.includes(idStr)
      ? selectedIds.filter((item) => item !== idStr)
      : [...selectedIds, idStr];
    onChange(next);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          disabled={disabled || loading}
          title={selectedIds
            .map((id) => {
              const matched = options.find((opt) => String(opt._id) === id);
              return matched ? getLabel(matched) : '';
            })
            .filter(Boolean)
            .join(', ')}
          className={cn(
            'w-full justify-between font-normal h-9 overflow-hidden',
            selectedIds.length === 0 && 'text-muted-foreground',
          )}
        >
          {loading ? (
            <span className="truncate flex-1 text-left">{loadingText}</span>
          ) : selectedIds.length > 0 ? (
            <div className="flex flex-nowrap items-center gap-1.5 text-left min-w-0 flex-1 overflow-hidden">
              {selectedIds.slice(0, 2).map((id) => {
                const matched = options.find((opt) => String(opt._id) === id);
                const label = matched ? getLabel(matched) : 'Selected';
                return (
                  <Badge
                    key={id}
                    variant="outline"
                    className="inline-flex items-center gap-1 pr-1 font-normal min-w-0 shrink"
                  >
                    <span className="truncate max-w-[120px]">{label}</span>
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleItem(id);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleItem(id);
                        }
                      }}
                      className="rounded-full p-0.5 hover:bg-muted cursor-pointer shrink-0"
                      aria-label={`Remove ${label}`}
                    >
                      <X className="h-3 w-3" />
                    </span>
                  </Badge>
                );
              })}
              {selectedIds.length > 2 && (
                <Badge
                  variant="outline"
                  className="px-1.5 font-normal shrink-0"
                >
                  ...
                </Badge>
              )}
            </div>
          ) : (
            <span className="truncate flex-1 text-left">{placeholder}</span>
          )}
          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[320px] p-0" align="start" side="bottom" sideOffset={4}>
        <Command>
          <CommandInput placeholder={searchPlaceholder} className="h-9" />
          <CommandList>
            <ScrollArea>
              <CommandEmpty className="py-6 text-center text-sm">
                {emptyText}
              </CommandEmpty>
              <CommandGroup>
                {canAddNew && onAddNew && (
                  <CommandItem
                    onSelect={() => {
                      onAddNew();
                      setOpen(false);
                    }}
                    className="text-primary cursor-pointer"
                  >
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add New
                  </CommandItem>
                )}
                {options.map((opt) => {
                  const label = getLabel(opt);
                  const isSelected = selectedIds.includes(String(opt._id));
                  return (
                    <CommandItem
                      value={label}
                      key={opt._id}
                      onSelect={() => toggleItem(opt._id)}
                    >
                      <Check
                        className={cn(
                          'mr-2 h-4 w-4 text-primary shrink-0',
                          isSelected ? 'opacity-100' : 'opacity-0',
                        )}
                      />
                      <span className="truncate">{label}</span>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </ScrollArea>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
