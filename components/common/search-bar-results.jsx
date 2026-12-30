'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Info, Loader2, Search, X } from 'lucide-react';
import useDebounce from '@/hooks/use-debounce';
import { Command, CommandEmpty, CommandGroup, CommandItem, CommandList } from '@/components/ui/command';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';


const SearchBarResults = ({
  fetchFunction,
  renderItem,
  onSelectResult,
  placeholder = 'Search...',
  minChars = 3,
  debounceTime = 500,
  emptyMessage = 'No results found.',
  noQueryMessage = `Type at least ${minChars} characters to search.`,
  errorMessage = 'Failed to fetch results. Please try again with a different location',
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, debounceTime);
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef(null); // Added ref for input focus control

  useEffect(() => {
    const fetchResults = async () => {
      setError(null);

      if (debouncedSearchTerm.length < minChars) {
        setResults([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const data = await fetchFunction(debouncedSearchTerm);
        setResults(data);
        // console.log({ data });
      } catch (err) {
        console.error('Search API error:', err);
        setError(errorMessage);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    };

    if (debouncedSearchTerm) {
      fetchResults();
    } else {
      setIsLoading(false);
      setError(null);
      setResults([]);
    }
  }, [debouncedSearchTerm, fetchFunction, minChars, errorMessage]);

  const handleInputChange = (e) => {
    const newSearchTerm = e.target.value;
    setSearchTerm(newSearchTerm);
    if (newSearchTerm && !isOpen) {
      setIsOpen(true);
    }
  };

  const closePopover = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleItemSelect = (item) => {
    // console.log({ item });
    
    onSelectResult(item);
    const displayValue = item.label || item.name || item.title || '';
    setSearchTerm(displayValue);
    closePopover();
  };

  const clearSearch = () => {
    setSearchTerm('');
    setResults([]);
    setError(null);
    setIsLoading(false);
    inputRef.current?.focus();
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <div className="relative flex items-center w-full">
          <Search className="size-4 text-muted-foreground absolute left-3" />
          <Input
            ref={inputRef}
            type="text"
            placeholder={placeholder}
            value={searchTerm}
            onChange={handleInputChange}
            onFocus={() => setIsOpen(true)}
            className="w-full pl-10 pr-8 rounded-md shadow-sm focus-visible:outline-none focus-visible:ring-2"
          />
          {searchTerm && (
            <X
              className="absolute right-3 size-4 text-muted-foreground cursor-pointer hover:text-foreground"
              onClick={clearSearch}
            />
          )}
        </div>
      </PopoverTrigger>

      <PopoverContent
        className="w-[var(--radix-popover-trigger-width)] p-0 mt-2"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <Command shouldFilter={false}>
          {isLoading && (
            <div className="p-4 py-6 text-center text-sm">
              <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-muted-foreground" />
              Searching...
            </div>
          )}
          {error && !isLoading && (
            <div className="p-4 text-sm text-black-600 flex items-start gap-2">
              <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <p>{error}</p>
            </div>
          )}
          {!isLoading && !error && isOpen && (
            <>
              {debouncedSearchTerm.length < minChars && (
                <CommandEmpty className="p-4 text-sm text-muted-foreground flex items-center gap-2">
                  <Info className="h-4 w-4" />
                  {noQueryMessage}
                </CommandEmpty>
              )}

              {debouncedSearchTerm.length >= minChars &&
                results.length === 0 && (
                  <CommandEmpty className="p-4 text-sm text-muted-foreground flex items-center gap-2">
                    <Info className="h-4 w-4" />
                    {emptyMessage}
                  </CommandEmpty>
                )}

              {results.length > 0 && (
                <CommandList>
                  <ScrollArea className="max-h-60 overflow-y-auto">
                    <CommandGroup>
                      {results.map((item, index) => {
                        // console.log({ item });

                        return (
                          <CommandItem
                            key={item.id || index}
                            value={
                              item.label ||
                              item.name ||
                              item.title ||
                              `item-${index}`
                            }
                            onSelect={() => handleItemSelect(item)}
                            className="cursor-pointer"
                          >
                            {renderItem(item, closePopover)}
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  </ScrollArea>
                </CommandList>
              )}
            </>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default SearchBarResults;