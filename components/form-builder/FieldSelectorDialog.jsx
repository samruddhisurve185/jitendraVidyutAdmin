'use client';
import React, { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox as UICheckbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Text, List as LucideList, CheckSquare, ChevronDown, Dot, Layers, GitBranch, CalendarDays, Clock, ToggleLeft, Upload, Check, X } from 'lucide-react';
import { DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useGetFormBuilderFields } from '@/data/form-builder-api';
import { DynamicIcon } from '@/components/ui/dynamic-icon';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';

// Field type mapping from API names to internal types
const getFieldTypeMapping = (apiName) => {
  const mapping = {
    'Short Answer': 'input',
    'Long Answer': 'textarea',
    'Checkboxes': 'checkbox',
    'Dropdown': 'dropdown',
    'Radio': 'radio',
    'Multi-Select': 'multiselect',
    'Number': 'number',
    'File upload': 'fileupload',
    'Date': 'datepicker',
    'Time Picker': 'timepicker',
    'Master Radio': 'masterRadio',
    'Master Checkbox': 'masterCheckbox',
    'Conditional Logic': 'conditional'
  };
  return mapping[apiName] || 'input';
};

// Example preview for each field type
const FieldPreview = ({ type }) => {
  switch (type) {
    case 'input':
      return (
        <div className="space-y-2">
          <Label>Short answer</Label>
          <Input placeholder="Example short answer" disabled />
        </div>
      );
    case 'number':
      return (
        <div className="space-y-2">
          <Label>Number</Label>
          <Input type="number" placeholder="Enter a number" disabled />
        </div>
      );
    case 'textarea':
      return (
        <div className="space-y-2">
          <Label>Long answer</Label>
          <Textarea placeholder="Example long answer" disabled />
        </div>
      );
    case 'checkbox':
      return (
        <div className="space-y-2">
          <Label>Checkbox</Label>
          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2"><UICheckbox disabled /> Option 1</label>
            <label className="flex items-center gap-2"><UICheckbox disabled /> Option 2</label>
          </div>
        </div>
      );
    case 'dropdown':
      return (
        <div className="space-y-2">
          <Label>Dropdown</Label>
          <div className="relative">
            <Button
              variant="outline"
              className={cn(
                'w-full justify-start text-left font-normal cursor-not-allowed opacity-50',
                'text-muted-foreground',
              )}
              disabled
            >
              <ChevronDown className="mr-2 h-4 w-4" />
              <span>Select an option</span>
            </Button>
            {/* Static dropdown options preview */}
            <div className="relative mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-20 overflow-hidden">
              <div className="p-1">
                <div className="px-2 py-1 text-sm hover:bg-gray-100 cursor-pointer rounded">Option 1</div>
                <div className="px-2 py-1 text-sm hover:bg-gray-100 cursor-pointer rounded">Option 2</div>
              </div>
            </div>
          </div>
        </div>
      );
    case 'radio':
      return (
        <div className="space-y-2">
          <Label>Radio</Label>
          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2"><input type="radio" disabled /> Option 1</label>
            <label className="flex items-center gap-2"><input type="radio" disabled /> Option 2</label>
          </div>
        </div>
      );
    case 'multiselect':
      return (
        <div className="space-y-2">
          <Label>Multi-Select Dropdown</Label>
          <div className="relative">
            <Button
              variant="outline"
              className={cn(
                'w-full justify-start text-left font-normal cursor-not-allowed opacity-50 min-h-[36px] h-auto py-2',
                'text-muted-foreground',
              )}
              disabled
            >
              <Layers className="mr-2 h-4 w-4" />
              <div className="flex-1 text-left overflow-hidden">
                <div className="flex flex-wrap gap-1 items-center min-h-[20px]">
                  <span className="inline-flex items-center gap-1 text-sm">
                    Option 1
                    <span className="ml-1 hover:bg-gray-200 rounded-full p-0.5 transition-colors">
                      <X className="h-3 w-3 text-gray-500 hover:text-gray-700" />
                    </span>
                  </span>
                  <span className="text-gray-400">,</span>
                  <span className="inline-flex items-center gap-1 text-sm">
                    Option 2
                    <span className="ml-1 hover:bg-gray-200 rounded-full p-0.5 transition-colors">
                      <X className="h-3 w-3 text-gray-500 hover:text-gray-700" />
                    </span>
                  </span>
                </div>
              </div>
            </Button>
            {/* Static multi-select options preview */}
            <div className="relative mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-20 overflow-hidden">
              <div className="p-1">
                <div className="px-2 py-1 text-sm hover:bg-gray-100 cursor-pointer rounded flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  Option 1
                </div>
                <div className="px-2 py-1 text-sm hover:bg-gray-100 cursor-pointer rounded flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  Option 2
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    case 'masterRadio':
      return (
        <div className="space-y-2">
          <div className="text-sm text-muted-foreground text-center mb-2">Select a master for this question</div>
          <Label>Master Radio</Label>
          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2"><input type="radio" disabled /> Nanny</label>
            <label className="flex items-center gap-2"><input type="radio" disabled /> Maid</label>
            <label className="flex items-center gap-2"><input type="radio" disabled /> Caregiver</label>
          </div>
        </div>
      );
    case 'masterCheckbox':
      return (
        <div className="space-y-2">
          <div className="text-sm text-muted-foreground text-center mb-2">Select a master for this question</div>
          <Label>Master Checkbox</Label>
          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2"><UICheckbox disabled /> Nanny</label>
            <label className="flex items-center gap-2"><UICheckbox disabled /> Maid</label>
            <label className="flex items-center gap-2"><UICheckbox disabled /> Caregiver</label>
          </div>
        </div>
      );
    case 'datepicker':
      return (
        <div className="space-y-2">
          <div className="font-semibold">Date Picker</div>
          <Button
            variant="outline"
            className={cn(
              'w-full justify-start text-left font-normal cursor-not-allowed opacity-50',
              'text-muted-foreground',
            )}
            disabled
          >
            <CalendarDays className="mr-2 h-4 w-4" />
            <span>Pick a date</span>
          </Button>
        </div>
      );
    case 'timepicker':
      return (
        <div className="space-y-2">
          <div className="font-semibold">Time Picker</div>
          <Button
            variant="outline"
            className={cn(
              'w-full justify-start text-left font-normal cursor-not-allowed opacity-50',
              'text-muted-foreground',
            )}
            disabled
          >
            <Clock className="mr-2 h-4 w-4" />
            <span>Pick a time</span>
          </Button>
        </div>
      );
    case 'switch':
      return (
        <div className="space-y-2">
          <div className="font-semibold">Switch</div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Off</span>
            <div className="w-10 h-6 bg-gray-200 rounded-full relative cursor-not-allowed opacity-50">
              <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 left-0.5 shadow-sm"></div>
            </div>
            <span className="text-sm text-muted-foreground">On</span>
          </div>
        </div>
      );
    case 'fileupload':
      return (
        <div className="space-y-2">
          <div className="font-semibold">File Upload</div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-32 h-32 flex items-center justify-center bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 cursor-not-allowed opacity-50">
              <Upload className="w-8 h-8 text-gray-400" />
            </div>
            <span className="text-sm text-muted-foreground">Upload files or images</span>
          </div>
        </div>
      );
    case 'conditional':
      return (
        <div className="space-y-2 flex flex-col items-center justify-center text-center">
          <GitBranch className="w-8 h-8 text-muted-foreground mx-auto" />
          <div className="font-semibold">Conditional Logic</div>
          <div className="text-xs text-muted-foreground">Show or hide blocks based on answers to previous questions.</div>
        </div>
      );
    default:
      return null;
  }
};

// Small master selection popover component
const MasterSelectorPopover = ({ onMasterSelect, masters, isLoading, children }) => {
  const [selectedMaster, setSelectedMaster] = useState('');

  const handleMasterSelect = (masterValue) => {
    setSelectedMaster(masterValue);
    onMasterSelect(masterValue);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        {children}
      </PopoverTrigger>
      <PopoverContent className="w-48 p-0" side="top" align="start">
        <div className="p-3 border-b border-gray-100">
          <div className="text-sm font-medium text-center">Select Master</div>
        </div>
        {isLoading ? (
          <div className="p-3 text-center">
            <div className="text-sm text-muted-foreground">Loading...</div>
          </div>
        ) : (
          <div className="p-1">
            {masters?.map((master, index) => {
              // Check if master has data (disable if empty)
              const hasData = master.value === 'basti' ? false : true; // basti is empty in API
              return (
                <div key={master.value}>
                  <button
                    onClick={() => hasData && handleMasterSelect(master.value)}
                    disabled={!hasData}
                    className={cn(
                      'w-full p-2 text-left rounded text-sm transition-colors',
                      hasData 
                        ? 'hover:bg-gray-50 hover:text-primary cursor-pointer' 
                        : 'opacity-50 cursor-not-allowed bg-gray-50',
                      selectedMaster === master.value && 'bg-primary/10 border border-primary'
                    )}
                  >
                    <div className="font-medium">{master.label}</div>
                    {!hasData && (
                      <div className="text-xs text-muted-foreground">No data</div>
                    )}
                  </button>
                  {index < masters.length - 1 && (
                    <div className="border-b border-gray-100 mx-2"></div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};

// Responsive modal for field selection
const FieldSelectorDialog = ({ open, onOpenChange, onAddField }) => {
  const [selected, setSelected] = useState('input');
  // Mobile detection using window.innerWidth
  const [isMobile, setIsMobile] = useState(false);

  // API integration
  const { data, isLoading, error } = useGetFormBuilderFields();
  const fieldTypes = data?.data || [];
  const masters = data?.masters || [];

  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Handle master selection
  const handleMasterSelect = (masterValue, fieldType) => {
    console.log('Master selected:', masterValue, 'for field:', fieldType);
    
    // Get master data based on selection
    let masterData = [];
    if (masterValue === 'workProfile') {
      masterData = data?.workProfiles || [];
    } else if (masterValue === 'user') {
      masterData = data?.formattedUsers || [];
    }
    
    // Create field with master data
    const field = {
      id: Date.now().toString(),
      type: fieldType,
      label: '',
      masterType: masterValue,
      options: masterData.map(item => ({
        _id: item._id,
        label: masterValue === 'user' ? item.fullName : item.name,
        hide: false
      })),
      required: false,
      hide: false,
    };
    
    onAddField(field);
    setSelected('input');
  };

  // Insert field (with default label/placeholder)
  const handleInsert = (fieldType) => {
    const type = getFieldTypeMapping(fieldType.name);
    let field;
    if (type === 'conditional') {
      field = {
        id: Date.now().toString(),
        type: 'conditional',
        label: 'Conditional Logic',
        conditionals: [],
      };
    } else if (type === 'datepicker') {
      field = {
        id: Date.now().toString(),
        type: 'datepicker',
        label: '',
        required: false,
        hide: false,
        // No placeholder, regex, or options
      };
    } else if (type === 'timepicker') {
      field = {
        id: Date.now().toString(),
        type: 'timepicker',
        label: '',
        required: false,
        hide: false,
        // No placeholder, regex, or options
      };
    } else if (type === 'switch') {
      field = {
        id: Date.now().toString(),
        type: 'switch',
        label: '',
        required: false,
        hide: false,
        // No placeholder, regex, or options
      };
    } else if (type === 'fileupload') {
      field = {
        id: Date.now().toString(),
        type: 'fileupload',
        label: '',
        required: false,
        hide: false,
        // No placeholder, regex, or options
      };
    } else {
      field = {
        id: Date.now().toString(),
        type,
        label: '',
        placeholder: '',
        options: type === 'checkbox' || type === 'dropdown' || type === 'radio' || type === 'multiselect'
          ? [{ label: '', hide: false }]
          : [],
        required: false,
        hide: false,
      };
    }
    onAddField(field);
    setSelected('input');
  };

  // On mobile, insert immediately (except for master fields which need popover)
  const handleSelect = (fieldType) => {
    const type = getFieldTypeMapping(fieldType.name);
    if (isMobile) {
      // For master fields, don't insert immediately - let popover handle it
      if (type === 'masterRadio' || type === 'masterCheckbox') {
        setSelected(type);
        return;
      }
      handleInsert(fieldType);
    } else {
      setSelected(type);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 w-full max-h-[600px] overflow-y-auto">
      <DialogTitle></DialogTitle>
        <div className="flex flex-col md:flex-row h-full">
          {/* Left: Field type list */}
          <div className="md:w-1/3 w-full bg-muted p-4 border-r">
            <div className="font-semibold mb-2">Question Types</div>
            {isLoading ? (
              <div className="text-center py-4 text-muted-foreground">Loading field types...</div>
            ) : error ? (
              <div className="text-center py-4 text-red-500">Error loading field types. Please try again later.</div>
            ) : (
            <ul className="space-y-2">
                {fieldTypes.map((fieldType) => {
                  const type = getFieldTypeMapping(fieldType.name);
                  
                  // For master fields, wrap with popover
                  if (type === 'masterRadio' || type === 'masterCheckbox') {
                    return (
                      <MasterSelectorPopover
                        key={fieldType._id}
                        onMasterSelect={(masterValue) => handleMasterSelect(masterValue, type)}
                        masters={masters}
                        isLoading={isLoading}
                      >
                        <li
                          className={`group flex items-center gap-2 px-2 py-1 rounded cursor-pointer transition-colors ${selected === type
                              ? 'bg-white text-primary'
                              : 'text-gray-600 hover:bg-gray-50 hover:text-primary'
                            }`}
                          onClick={() => handleSelect(fieldType)}
                        >
                          <DynamicIcon
                            iconName={fieldType.icon}
                            size={20}
                            className={selected === type ? 'text-primary' : 'text-gray-400 group-hover:text-primary'}
                          />
                          <span className="text-sm">{fieldType.name}</span>
                        </li>
                      </MasterSelectorPopover>
                    );
                  }
                  
                  // Regular fields
                  return (
                    <li
                      key={fieldType._id}
                      className={`group flex items-center gap-2 px-2 py-1 rounded cursor-pointer transition-colors ${selected === type
                          ? 'bg-white text-primary'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-primary'
                        }`}
                      onClick={() => handleSelect(fieldType)}
                    >
                      <DynamicIcon
                        iconName={fieldType.icon}
                        size={20}
                        className={selected === type ? 'text-primary' : 'text-gray-400 group-hover:text-primary'}
                      />
                      <span className="text-sm">{fieldType.name}</span>
                </li>
                  );
                })}
            </ul>
            )}
          </div>
          {/* Right: Preview and Insert (desktop only) */}
          {!isMobile && (
            <div className="md:w-2/3 w-full p-6 flex flex-col gap-6 items-center justify-center">
              <FieldPreview type={selected} />
              {/* Show insert button only for non-master fields */}
              {(selected !== 'masterRadio' && selected !== 'masterCheckbox') && (
                <Button
                  className="mt-4"
                  onClick={() => {
                    const selectedFieldType = fieldTypes.find(ft => getFieldTypeMapping(ft.name) === selected);
                    if (selectedFieldType) {
                      handleInsert(selectedFieldType);
                    }
                  }}
                >
                  Insert
                </Button>
              )}
            </div>
          )}
          
          {/* Mobile: Show preview for master fields */}
          {isMobile && (selected === 'masterRadio' || selected === 'masterCheckbox') && (
            <div className="md:w-2/3 w-full p-6 flex flex-col gap-6 items-center justify-center">
              <FieldPreview type={selected} />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FieldSelectorDialog; 