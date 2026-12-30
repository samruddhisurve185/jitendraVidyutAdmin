'use client';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { ConfirmDismissDialog } from '@/components/common/confirm-dismiss-dialog';
import { Trash, CheckSquare, ChevronDown, Plus, CircleCheck, Layers, CalendarDays, Clock, ToggleLeft, Upload, GripVertical } from 'lucide-react';
import FieldSelectorDialog from '@/components/form-builder/FieldSelectorDialog';
import FormPreview from '@/components/form-builder/FormPreview';
import MultiSelect from '@/components/ui/MultiSelect';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import ConditionalBuilder from '@/components/form-builder/ConditionalBuilder';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { TimePicker } from '@/components/ui/time-picker';
import { Switch } from '@/components/ui/switch';
import { ImgFile } from '@/components/ui/img-file';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Helper: get icon for field type
const getOptionIcon = (type) => {
  if (type === 'checkbox') return <CheckSquare className="w-4 h-4 text-muted-foreground" />;
  if (type === 'dropdown') return <ChevronDown className="w-4 h-4 text-muted-foreground" />;
  if (type === 'radio') return <CircleCheck className="w-4 h-4 text-muted-foreground" />;
  if (type === 'multiselect') return <Layers className="w-4 h-4 text-muted-foreground" />;
  if (type === 'masterRadio') return <CircleCheck className="w-4 h-4 text-muted-foreground" />;
  if (type === 'masterCheckbox') return <CheckSquare className="w-4 h-4 text-muted-foreground" />;
  return null;
};

// SortableField component for drag and drop functionality
const SortableField = ({
  field,
  idx,
  fields,
  handleFieldChange,
  handleOptionChange,
  handleOptionHideChange,
  handleRemoveOption,
  handleAddOption,
  handleOpenDeleteConfirm,
  setDialogOpen,
  mode,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-start gap-2 group py-2 relative"
    >
      {/* Delete, Add (+), and Drag handle buttons side by side */}
      <div className="flex items-center mr-2 mt-2 gap-1">
        {/* Delete button visibility rules:
            - Create mode: show for all fields (current behavior)
            - Edit mode: show ONLY when field.deletable === true (from API) or for newly added fields (no _id) */}
        {(
          mode !== 'edit' || (mode === 'edit' && (field.deletable === true || !field._id))
        ) && (
          <button
            type="button"
            className="text-gray-400 hover:text-red-500 transition-colors"
            onClick={() => handleOpenDeleteConfirm(idx)}
            aria-label="Remove field"
          >
            <Trash size={18} />
          </button>
        )}
        <button
          type="button"
          className="text-gray-400 hover:text-green-500 transition-colors"
          onClick={() => setDialogOpen(true)}
          aria-label="Add field"
        >
          <Plus size={18} />
        </button>
        <button
          type="button"
          className="text-gray-400 hover:text-blue-500 transition-colors cursor-grab active:cursor-grabbing"
          {...attributes}
          {...listeners}
          aria-label="Drag to reorder"
        >
          <GripVertical size={18} />
        </button>
      </div>
      <div className="flex-1">
        {/* Field editor logic: render ConditionalBuilder for conditional fields */}
        {field.type === 'conditional' ? (
          <ConditionalBuilder
            questions={fields.filter(f => f.type !== 'conditional')}
            value={field.conditionals}
            onChange={conds => handleFieldChange(idx, 'conditionals', conds)}
          />
        ) : (
          <>
            {/* --- Question Input --- */}
            <input
              value={field.label || ''}
              onChange={e => handleFieldChange(idx, 'label', e.target.value)}
              placeholder="Type a question"
              className="w-full font-semibold text-lg bg-transparent outline-none focus:ring-0 focus:outline-none border-none p-0 m-0"
              style={{ boxShadow: 'none' }}
            />

            {/* --- Settings Row (Required, Hide, Deletable) --- */}
            <div className="flex items-center justify-end gap-6 mt-2">
              {/* Required Setting */}
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={field.required}
                  onCheckedChange={checked => handleFieldChange(idx, 'required', checked)}
                  id={`required-${field.id}`}
                />
                <label htmlFor={`required-${field.id}`} className="text-sm font-medium select-none cursor-pointer">
                  Required
                </label>
              </div>

              {/* Hide Setting */}
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={field.hide}
                  onCheckedChange={checked => handleFieldChange(idx, 'hide', checked)}
                  id={`hide-${field.id}`}
                />
                <label htmlFor={`hide-${field.id}`} className="text-sm font-medium select-none cursor-pointer">
                  Hide
                </label>
              </div>

              {/* Deletable Setting (hidden for existing API fields in edit mode; shown for new fields) */}
              {(mode !== 'edit' || (mode === 'edit' && !field._id)) && (
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={field.deletable}
                    onCheckedChange={checked => handleFieldChange(idx, 'deletable', checked)}
                    id={`deletable-${field.id}`}
                  />
                  <label htmlFor={`deletable-${field.id}`} className="text-sm font-medium select-none cursor-pointer">
                    Deletable
                  </label>
                </div>
              )}
            </div>

            {/* Placeholder input */}
            {(field.type === 'input' || field.type === 'textarea' || field.type === 'number') && (
              <Input
                value={field.placeholder || ''}
                onChange={e => handleFieldChange(idx, 'placeholder', e.target.value)}
                placeholder="Type a placeholder"
                className="mt-2"
              />
            )}

            {/* Regex Pattern input for input/textarea/number fields */}
            {(field.type === 'input' || field.type === 'textarea' || field.type === 'number') && (
              <div className="mt-2">
                <Input
                  value={field.regex || ''}
                  onChange={e => handleFieldChange(idx, 'regex', e.target.value)}
                  placeholder="Regex Pattern (optional)"
                />
              </div>
            )}

            {/* --- Column Name Input (for all fields except conditional) --- */}
            {field.type !== 'conditional' && (
              <Input
                value={field.columnName || ''}
                onChange={e => handleFieldChange(idx, 'columnName', e.target.value)}
                placeholder="Enter Column Name"
                className="mt-2"
              />
            )}

            {/* Datepicker input */}
            {field.type === 'datepicker' && (
              <div className="mt-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !field.value && 'text-muted-foreground',
                      )}
                    >
                      <CalendarDays className="mr-2 h-4 w-4" />
                      {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={date => handleFieldChange(idx, 'value', date)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            )}

            {/* Timepicker input */}
            {field.type === 'timepicker' && (
              <div className="mt-2">
                <TimePicker
                  value={field.value || ''}
                  onChange={time => handleFieldChange(idx, 'value', time)}
                  placeholder="Pick a time"
                />
              </div>
            )}

            {/* Switch input */}
            {field.type === 'switch' && (
              <div className="mt-2">
                <Switch
                  checked={field.value || false}
                  onCheckedChange={checked => handleFieldChange(idx, 'value', checked)}
                />
              </div>
            )}

            {/* File Upload input */}
            {field.type === 'fileupload' && (
              <div className="mt-2">
                <ImgFile
                  value={field.value || null}
                  onChange={file => handleFieldChange(idx, 'value', file)}
                  placeholder="Upload File"
                />
              </div>
            )}

            {/* Dynamic options for checkbox/dropdown/radio/multiselect with Add Option button */}
            {(field.type === 'checkbox' || field.type === 'dropdown' || field.type === 'radio' || field.type === 'multiselect') && (
              <div className="flex flex-col gap-2 mt-2">
                {field.options && field.options.map((opt, optIdx) => (
                  <div key={optIdx} className="flex items-center gap-2">
                    {getOptionIcon(field.type)}
                    <Input
                      value={opt.label}
                      onChange={e => handleOptionChange(idx, optIdx, e.target.value)}
                      placeholder="Enter option"
                      className="flex-1"
                    />
                    <Checkbox
                      checked={opt.hide}
                      onCheckedChange={checked => handleOptionHideChange(idx, optIdx, checked)}
                      id={`option-hide-${field.id}-${optIdx}`}
                    />
                    <label htmlFor={`option-hide-${field.id}-${optIdx}`} className="text-xs font-medium select-none cursor-pointer">Hide</label>
                    {/* Show delete for all options if more than one */}
                    {field.options.length > 1 && (
                      <button
                        type="button"
                        className="text-gray-400 hover:text-red-500 transition-colors"
                        onClick={() => handleRemoveOption(idx, optIdx)}
                        aria-label="Remove option"
                      >
                        <Trash size={16} />
                      </button>
                    )}
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-1 flex items-center gap-1 w-fit"
                  onClick={() => handleAddOption(idx)}
                >
                  <Plus className="w-4 h-4" /> Add option
                </Button>
              </div>
            )}

            {/* Master field options - read-only display from API data */}
            {(field.type === 'masterRadio' || field.type === 'masterCheckbox') && (
              <div className="flex flex-col gap-2 mt-2">
                <div className="text-sm text-muted-foreground mb-2">
                  Options from: <span className="font-medium">{field.masterType === 'workProfile' ? 'Work Profile' : field.masterType === 'user' ? 'User' : field.masterType}</span>
                </div>
                {field.options && field.options.map((opt, optIdx) => (
                  <div key={optIdx} className="flex items-center gap-2">
                    {getOptionIcon(field.type)}
                    <Input
                      value={opt.label}
                      disabled
                      placeholder="Option from master data"
                      className="flex-1 bg-gray-50 cursor-not-allowed"
                    />
                    <Checkbox
                      checked={opt.hide}
                      onCheckedChange={checked => handleOptionHideChange(idx, optIdx, checked)}
                      id={`option-hide-${field.id}-${optIdx}`}
                    />
                    <label htmlFor={`option-hide-${field.id}-${optIdx}`} className="text-xs font-medium select-none cursor-pointer">Hide</label>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

const FormBuilderPage = ({ 
  mode, 
  onSubmit: onSubmitProp, 
  workProfileId, 
  editData = null // Form data for edit mode (null for create mode)
}) => {
  // Form state management
  const [fields, setFields] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [showTitleInput, setShowTitleInput] = useState(false);

  // Delete confirmation states
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [fieldToDelete, setFieldToDelete] = useState(null);

  const { handleSubmit, setValue } = useForm({
    defaultValues: {
      fields: [],
    },
  });

  // Initialize form data for edit mode
  React.useEffect(() => {
    if (editData && mode === 'edit') {
      console.log('FormBuilder - Initializing edit mode with data:', editData);
      
      // Set form title
      setFormTitle(editData.title || '');
      setShowTitleInput(true);
      
      // Transform backend fields to frontend format
      const transformedFields = editData.fields?.map((backendField, index) => {
        const frontendField = {
          id: `temp-field-${index + 1}`, // Generate temp ID for frontend
          label: backendField.label || '',
          type: backendField.type || 'input',
          required: backendField.required || false,
          hide: backendField.hide || false,
          deletable: backendField.deletable || false,
          columnName: backendField.columnName || '',
          placeholder: backendField.placeholder || '',
          regex: backendField.regex || '',
          sequence: backendField.sequence || index + 1,
          _id: backendField._id, // Keep original ID for update operations
        };

        // Transform options if they exist
        if (backendField.options && backendField.options.length > 0) {
          frontendField.options = backendField.options.map((opt, optIndex) => ({
            label: opt.value || opt.label || '', // Backend uses 'value', frontend uses 'label'
            hide: opt.hide || false,
            _id: opt._id, // Keep original option ID
          }));
        }

        return frontendField;
      }) || [];

      // Transform logic data for conditional fields
      if (editData.logic && editData.logic.length > 0) {
        // Add conditional fields based on logic
        const conditionalFields = transformLogicToConditionalFields(editData.logic, transformedFields);
        transformedFields.push(...conditionalFields);
      }

      console.log('FormBuilder - Transformed fields for edit:', transformedFields);
      
      // Set fields state
      setFields(transformedFields);
      setValue('fields', transformedFields);
    }
  }, [editData, mode, setValue]);

  /**
   * Transform backend logic array to frontend conditional fields
   * This recreates the conditional blocks that were used to generate the logic
   */
  const transformLogicToConditionalFields = (logicArray, existingFields) => {
    const conditionalFields = [];
    // Create ONE conditional field per logic block to restore per-field toolbars (delete/add/drag)
    (logicArray || []).forEach((logicBlock, index) => {
      const fieldId = `conditional-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 4)}`;
      conditionalFields.push({
        id: fieldId,
        label: 'Conditional Logic',
        type: 'conditional',
        required: false,
        hide: false,
        deleted: false,
        // Each field holds a single conditional block array so UI matches create mode
        conditionals: transformLogicToConditionals([logicBlock], existingFields)
      });
    });
    return conditionalFields;
  };

  /**
   * Transform backend logic array to frontend conditional structure
   * Maps field IDs and option IDs back to frontend format
   */
  const transformLogicToConditionals = (logicArray, fields) => {
    return logicArray.map(logicBlock => ({
      when: (logicBlock.conditions || []).map((condition, index) => {
        const operator = condition.operator;
        const multiOps = ['contains', 'is_every_of', 'is_not_any_of'];
        const needsValue = operator !== 'is_empty' && operator !== 'is_not_empty';
        const mappedValues = needsValue
          ? mapBackendValuesToFrontend(condition.values || [], condition.fieldId, fields)
          : [];

        return {
          questionId: findFieldTempId(condition.fieldId, fields),
          operator,
          value: needsValue
            ? (multiOps.includes(operator) ? mappedValues : (mappedValues[0] || ''))
            : '',
          logicalOperator: index > 0 ? logicBlock.conditionType?.toUpperCase() : undefined
        };
      }),
      then: [{
        action: logicBlock.action?.type || 'show',
        targets: mapBackendTargetsToFrontendTargets(logicBlock.action?.targets || [], fields)
      }]
    }));
  };

  /**
   * Map backend action.targets (fieldId or optionId) to frontend targets expected by ConditionalBuilder
   * - fieldId -> temp-field-{n}
   * - optionId -> `${temp-field-{n}}::${optionLabel}`
   */
  const mapBackendTargetsToFrontendTargets = (backendTargets, fields) => {
    const results = [];
    (backendTargets || []).forEach(targetId => {
      // Try field match first
      const field = fields.find(f => f._id === targetId);
      if (field && field.id) {
        results.push(field.id);
        return;
      }
      // Try option match
      for (const f of fields) {
        if (!Array.isArray(f.options)) continue;
        const opt = f.options.find(o => o && o._id === targetId);
        if (opt && f.id && (opt.label || opt.value)) {
          results.push(`${f.id}::${opt.label || opt.value}`);
          return;
        }
      }
    });
    return results;
  };

  /**
   * Find the frontend temp ID for a backend field ID
   */
  const findFieldTempId = (backendId, fields) => {
    const field = fields.find(f => f._id === backendId);
    return field?.id || backendId;
  };

  /**
   * Map backend option IDs to frontend option values
   */
  const mapBackendValuesToFrontend = (backendValues, fieldId, fields) => {
    const field = fields.find(f => f._id === fieldId);
    if (!field || !field.options) return backendValues;

    return backendValues.map(backendValue => {
      const option = field.options.find(opt => opt._id === backendValue);
      return option ? option.label : backendValue;
    });
  };

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Helper function to capitalize first letter
  const capitalizeFirstLetter = (str) => {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  const handleAddField = (field) => {
    // For checkbox/dropdown, start with one option
    if ((field.type === 'checkbox' || field.type === 'dropdown') && (!field.options || field.options.length === 0)) {
      field.options = [{ label: '', hide: false }];
    }
    
    // Generate temp ID based on sequence of NON-CONDITIONAL fields only
    // Conditional blocks must NOT affect sequence numbering
    const nonConditionalCount = fields.filter(f => f.type !== 'conditional').length;
    if (field.type === 'conditional') {
      // Give a stable unique id to conditional blocks that doesn't collide with temp-field-* ids
      field.id = `conditional-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    } else {
      const newSequence = nonConditionalCount + 1;
      field.id = `temp-field-${newSequence}`;
      field.sequence = newSequence;
    }
    
    // Initialize columnName for non-conditional fields
    if (field.type !== 'conditional') {
      field.columnName = '';
    }
    
    setFields((prev) => {
      const newFields = [...prev, field];
      setValue('fields', newFields);
      return newFields;
    });
    setDialogOpen(false);
  };

  // Handle drag end for reordering fields with real-time sequence update
  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (active.id !== over.id) {
      setFields((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);

        const newFields = arrayMove(items, oldIndex, newIndex);
        
        // Update sequence numbers ONLY for non-conditional fields
        let seq = 0;
        const updatedFields = newFields.map((field) => {
          if (field.type === 'conditional') {
            return field; // keep id as is for conditional blocks
          }
          seq += 1;
          return {
            ...field,
            id: `temp-field-${seq}`,
            sequence: seq,
          };
        });
        
        setValue('fields', updatedFields);
        return updatedFields;
      });
    }
  };

  // Handle opening the delete confirmation
  const handleOpenDeleteConfirm = (index) => {
    setFieldToDelete(index);
    setDeleteConfirmOpen(true);
  };

  // Handle confirming field deletion
  const handleConfirmDelete = () => {
    if (fieldToDelete !== null) {
      setFields((prev) => {
        const newFields = prev.filter((_, i) => i !== fieldToDelete);
        
        // Update sequence numbers ONLY for non-conditional fields
        let seq = 0;
        const updatedFields = newFields.map((field) => {
          if (field.type === 'conditional') {
            return field;
          }
          seq += 1;
          return {
            ...field,
            id: `temp-field-${seq}`,
            sequence: seq,
          };
        });
        
        setValue('fields', updatedFields);
        return updatedFields;
      });
      setDeleteConfirmOpen(false);
      setFieldToDelete(null);
    }
  };

  // Update handleFieldChange to auto-capitalize
  const handleFieldChange = (index, key, value) => {
    setFields((prev) => {
      const newFields = [...prev];
      if (key === 'label' || key === 'placeholder') {
        newFields[index] = { ...newFields[index], [key]: capitalizeFirstLetter(value) };
      } else {
        newFields[index] = { ...newFields[index], [key]: value };
      }
      setValue('fields', newFields);
      return newFields;
    });
  };

  // Helper: get sequence index among NON-CONDITIONAL fields for a given fieldId
  const getNonConditionalSequenceByFieldId = (fieldId, fieldsList) => {
    const nonCond = (fieldsList || fields).filter(f => f.type !== 'conditional');
    const idx = nonCond.findIndex(f => f.id === fieldId);
    return idx >= 0 ? idx + 1 : undefined;
  };

  // Handle option change for checkbox/dropdown with temp option IDs (based on NON-CONDITIONAL sequence)
  const handleOptionChange = (fieldIdx, optIdx, newLabel) => {
    setFields((prev) => {
      const newFields = [...prev];
      const options = [...(newFields[fieldIdx].options || [])];
      options[optIdx] = { 
        ...options[optIdx], 
        label: capitalizeFirstLetter(newLabel),
        // Use non-conditional sequence for temp option id
        id: `temp-option-${getNonConditionalSequenceByFieldId(newFields[fieldIdx].id, newFields)}-${optIdx}`
      };
      newFields[fieldIdx] = { ...newFields[fieldIdx], options };
      setValue('fields', newFields);
      return newFields;
    });
  };

  // Handle option hide toggle
  const handleOptionHideChange = (fieldIdx, optIdx, newHideState) => {
    setFields((prev) => {
      const newFields = [...prev];
      const options = [...(newFields[fieldIdx].options || [])];
      options[optIdx] = { 
        ...options[optIdx], 
        hide: newHideState,
        id: `temp-option-${getNonConditionalSequenceByFieldId(newFields[fieldIdx].id, newFields)}-${optIdx}`
      };
      newFields[fieldIdx] = { ...newFields[fieldIdx], options };
      setValue('fields', newFields);
      return newFields;
    });
  };

  // Remove an option row
  const handleRemoveOption = (fieldIdx, optIdx) => {
    setFields((prev) => {
      const newFields = [...prev];
      let options = [...(newFields[fieldIdx].options || [])];
      options = options.filter((_, i) => i !== optIdx);
      // Always keep at least one option
      if (options.length === 0) options = [{ label: '', hide: false }];
      
      // Update option IDs after removal
      options = options.map((opt, idx) => ({
        ...opt,
        id: `temp-option-${getNonConditionalSequenceByFieldId(newFields[fieldIdx].id, newFields)}-${idx}`
      }));
      
      newFields[fieldIdx] = { ...newFields[fieldIdx], options };
      setValue('fields', newFields);
      return newFields;
    });
  };

  // Add a new option row
  const handleAddOption = (fieldIdx) => {
    setFields((prev) => {
      const newFields = [...prev];
      let options = [...(newFields[fieldIdx].options || [])];
      const newOptionIndex = options.length;
      options.push({ 
        label: '', 
        hide: false,
        id: `temp-option-${getNonConditionalSequenceByFieldId(newFields[fieldIdx].id, newFields)}-${newOptionIndex}`
      });
      newFields[fieldIdx] = { ...newFields[fieldIdx], options };
      setValue('fields', newFields);
      return newFields;
    });
  };

  const onSubmit = (data) => {
    // Build the fields array for backend submission (exclude conditional fields)
    const nonConditionalFields = fields.filter(field => field.type !== 'conditional');
    const fieldsForBackend = nonConditionalFields
      .map((field, index) => {
      const fieldData = {
        label: field.label,
        type: field.type,
        required: field.required,
        sequence: index + 1
      };

      // Add columnName if it exists
      if (field.columnName) {
        fieldData.columnName = field.columnName;
      }

      // Add hide property if it exists
      if (field.hide !== undefined) {
        fieldData.hide = field.hide;
      }

      // Add deletable property (always include with default false)
      fieldData.deletable = field.deletable || false;

      // Add options for fields that need them
      if (field.options && field.options.length > 0) {
        fieldData.options = field.options.map((opt, optIdx) => ({
          value: opt.label,
          hide: opt.hide || false
        }));
      }

      // Add placeholder for input/textarea/number fields
      if ((field.type === 'input' || field.type === 'textarea' || field.type === 'number') && field.placeholder) {
        fieldData.placeholder = field.placeholder;
      }

      // Add regex for fields that have it
      if (field.regex) {
        fieldData.regex = field.regex;
      }

      return fieldData;
    });

    // Build the logic array for backend submission
    const logicForBackend = [];
    
    fields.forEach((field, fieldIndex) => {
      if (field.type === 'conditional' && field.conditionals && Array.isArray(field.conditionals)) {
        field.conditionals.forEach(conditional => {
          // Check if conditional has the required structure
          if (!conditional.when || !Array.isArray(conditional.when) || !conditional.then || !Array.isArray(conditional.then)) {
            return; // Skip malformed conditionals
          }

          // Determine conditionType
          let conditionType = 'when';
          if (conditional.when.length > 1) {
            // Use the first logicalOperator in the block
            const firstOp = conditional.when[1]?.logicalOperator;
            if (firstOp === 'AND') conditionType = 'and';
            else if (firstOp === 'OR') conditionType = 'or';
          }

          const logicBlock = {
            conditions: [],
            conditionType,
            action: {
              type: conditional.then[0]?.action === 'show' ? 'show' : 'hide',
              targets: []
            }
          };

          // Process 'when' conditions
          conditional.when.forEach(whenClause => {
            if (!whenClause || !whenClause.questionId) return; // Skip invalid clauses
            
            const sourceField = fields.find(f => f.id === whenClause.questionId);
            if (sourceField) {
              // Use NON-CONDITIONAL sequence for temp ids
              const sourceFieldIndex = nonConditionalFields.findIndex(f => f.id === whenClause.questionId);
              const condition = {
                fieldId: `temp-field-${sourceFieldIndex + 1}`,
                operator: whenClause.operator || 'is',
                values: []
              };

              // Process values (options)
              if (whenClause.value) {
                if (Array.isArray(whenClause.value)) {
                  whenClause.value.forEach(value => {
                    const optionIndex = sourceField.options?.findIndex(opt => opt.label === value);
                    if (optionIndex !== -1) {
                      condition.values.push(`temp-option-${sourceFieldIndex + 1}-${optionIndex}`);
                    }
                  });
                } else {
                  const optionIndex = sourceField.options?.findIndex(opt => opt.label === whenClause.value);
                  if (optionIndex !== -1) {
                    condition.values.push(`temp-option-${sourceFieldIndex + 1}-${optionIndex}`);
                  }
                }
              }

              logicBlock.conditions.push(condition);
            }
          });

          // Process 'then' targets (only the first then action is allowed)
          if (conditional.then[0] && Array.isArray(conditional.then[0].targets)) {
            conditional.then[0].targets.forEach(targetId => {
              // Support both question and option targets
              if (typeof targetId === 'string' && targetId.includes('::')) {
                // Option-level target: format = `${questionTempId}::${optionLabel}`
                const [questionTempId, optionLabel] = targetId.split('::');
                const targetField = fields.find(f => f.id === questionTempId);
                if (targetField) {
                  const nfIdx = nonConditionalFields.findIndex(f => f.id === questionTempId);
                  const optIndex = targetField.options?.findIndex(opt => opt.label === optionLabel);
                  if (nfIdx !== -1 && optIndex !== -1) {
                    logicBlock.action.targets.push(`temp-option-${nfIdx + 1}-${optIndex}`);
                  }
                }
              } else {
                // Question-level target
                const targetField = fields.find(f => f.id === targetId);
                if (targetField) {
                  const targetFieldIndex = nonConditionalFields.findIndex(f => f.id === targetId);
                  logicBlock.action.targets.push(`temp-field-${targetFieldIndex + 1}`);
                }
              }
            });
          }

          logicForBackend.push(logicBlock);
        });
      }
    });

    // Prepare the final data structure for backend
    const formDataForBackend = {
      title: formTitle,
      fields: fieldsForBackend,
      logic: logicForBackend,
      ...(workProfileId && { workProfileId }), // Include workProfileId if provided
      ...(mode === 'edit' && editData?._id && { id: editData._id }) // Include form ID for edit mode
    };

    // eslint-disable-next-line no-console
    console.log(`FormBuilder - ${mode} mode submission:`, formDataForBackend);
    
    // If onSubmitProp is provided, use it instead of internal logic
    if (onSubmitProp) {
      onSubmitProp(formDataForBackend);
    } else {
      console.error('FormBuilder - No onSubmit handler provided');
    }
  };

  return (
    <div className="container mx-auto p-4 pt-0">
      <Tabs defaultValue="builder" className="w-full">
        <TabsList className="sticky top-20 w-max z-10">
          <TabsTrigger value="builder">Builder</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>
        <TabsContent value="builder" className="pt-[60px]">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="flex flex-col gap-6 max-w-2xl mx-auto">
              {/* Form Title Input */}
              {showTitleInput && (
                <div className="flex flex-col gap-4">
                      <input
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="Enter form title"
                    className="w-full font-semibold text-2xl bg-transparent outline-none focus:ring-0 focus:outline-none border-none p-0 m-0"
                        style={{ boxShadow: 'none' }}
                      />
                  <div className="flex justify-center">
                        <Button
                      onClick={() => setDialogOpen(true)} 
                          type="button"
                        >
                      Add Questions
                        </Button>
                  </div>
                </div>
              )}

              {/* Add Field Button or Start Building Form */}
              {/* List of fields with editable label/placeholder/required */}
              {fields.length === 0 && !showTitleInput && (
                <>
                  <div className="text-gray-500 text-center">No fields added yet.</div>
                  <div className="flex justify-center mt-4">
                    <Button onClick={() => setShowTitleInput(true)} type="button">Start Building Form</Button>
                  </div>
                </>
              )}
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext items={fields.map(field => field.id)} strategy={verticalListSortingStrategy}>
                  {fields.map((field, idx) => (
                    <SortableField
                      key={field.id}
                      field={field}
                      idx={idx}
                      fields={fields}
                      handleFieldChange={handleFieldChange}
                      handleOptionChange={handleOptionChange}
                      handleOptionHideChange={handleOptionHideChange}
                      handleRemoveOption={handleRemoveOption}
                      handleAddOption={handleAddOption}
                      handleOpenDeleteConfirm={handleOpenDeleteConfirm}
                      setDialogOpen={setDialogOpen}
                      mode={mode}
                    />
                  ))}
                </SortableContext>
              </DndContext>
              {/* Submit button */}
              <Button type="submit" className="w-40 mx-auto mt-6">
                {mode === 'edit' ? 'Update Form' : 'Save Form Fields'}
              </Button>
            </div>
          </form>
          <FieldSelectorDialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            onAddField={handleAddField}
          />
        </TabsContent>
        <TabsContent value="preview" className="pt-[60px]">
          {/* Live Form Preview */}
          <FormPreview fields={fields} enableSubmit formTitle={formTitle} />
        </TabsContent>
      </Tabs>

      {/* Delete Confirmation Dialog */}
      <ConfirmDismissDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setDeleteConfirmOpen(false);
          setFieldToDelete(null);
        }}
        title="Delete Question?"
        description="Are you sure you want to delete this question?"
        confirmText="Yes, Delete!"
      />
    </div>
  );
};

export default FormBuilderPage; 