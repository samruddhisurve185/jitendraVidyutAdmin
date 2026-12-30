'use client';

import React, { useState } from 'react';
import { useGetEmployeeForm, useAddEmployeeResponse } from '@/data/employes';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import MultiSelect from '@/components/ui/MultiSelect';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { CalendarDays } from 'lucide-react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { TimePicker } from '@/components/ui/time-picker';
import { Switch } from '@/components/ui/switch';
import { ImgFile } from '@/components/ui/img-file';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

// Helper: Determine if a field should be hidden based on advanced logic (copied from DynamicFormRenderer)
function isFieldHidden(field, fields, formState, logicArray) {
  // Helper to evaluate a single condition from the API logic structure
  const isConditionMet = (condition) => {
    const sourceField = fields.find(f => f._id === condition.fieldId);
    if (!sourceField) {
      return false;
    }
    
    const fieldState = formState[sourceField._id];
    if (!fieldState?.touched) {
      return false;
    }
    
    const answer = fieldState.value;
    const operator = condition.operator;
    const conditionValues = condition.values || [];
    
    // Map MongoDB IDs to actual option values for comparison
    const mappedConditionValues = conditionValues.map(valueId => {
      // Find the option with this MongoDB ID
      const option = sourceField.options?.find(opt => opt._id === valueId);
      return option ? (option.label || option.value) : valueId;
    });
    
    let met = false;
    
    switch (operator) {
      case 'is':
        if (sourceField.type === 'radio' || sourceField.type === 'dropdown') {
          // For single select, compare with option value
          met = mappedConditionValues.includes(answer);
        } else if (sourceField.type === 'checkbox' || sourceField.type === 'multiselect') {
          // For multi select, check if any selected value matches
          met = Array.isArray(answer) && answer.some(ans => mappedConditionValues.includes(ans));
        } else {
          // For other fields, direct comparison
          met = mappedConditionValues.includes(answer);
        }
        break;
      case 'is_not':
        if (sourceField.type === 'radio' || sourceField.type === 'dropdown') {
          met = !mappedConditionValues.includes(answer);
        } else if (sourceField.type === 'checkbox' || sourceField.type === 'multiselect') {
          met = Array.isArray(answer) && !answer.some(ans => mappedConditionValues.includes(ans));
        } else {
          met = !mappedConditionValues.includes(answer);
        }
        break;
      case 'is_empty':
        met = !answer || (Array.isArray(answer) && answer.length === 0);
        break;
      case 'is_not_empty':
        met = !!answer && (!Array.isArray(answer) || answer.length > 0);
        break;
      case 'contains':
        met = Array.isArray(answer) && 
          mappedConditionValues.some(v => answer.includes(v));
        break;
      case 'is_every_of':
        met = Array.isArray(answer) && 
          mappedConditionValues.every(v => answer.includes(v));
        break;
      case 'is_not_any_of':
        met = Array.isArray(answer) && 
          !mappedConditionValues.some(v => answer.includes(v));
        break;
      default:
        break;
    }
    
    return met;
  };

  // Helper to evaluate a whole logic block
  const areConditionsMet = (logicBlock) => {
    if (!logicBlock.conditions || logicBlock.conditions.length === 0) return false;
    
    if (logicBlock.conditionType === 'when') {
      return isConditionMet(logicBlock.conditions[0]);
    } else if (logicBlock.conditionType === 'and') {
      return logicBlock.conditions.every(condition => isConditionMet(condition));
    } else if (logicBlock.conditionType === 'or') {
      return logicBlock.conditions.some(condition => isConditionMet(condition));
    }
    return false;
  };

  // Check all logic blocks
  for (const logicBlock of logicArray || []) {
    const conditionsMet = areConditionsMet(logicBlock);
    
    if (conditionsMet) {
      if (logicBlock.action.type === 'hide' && logicBlock.action.targets?.includes(field._id)) {
        return true;
      }
      if (logicBlock.action.type === 'show' && logicBlock.action.targets?.includes(field._id)) {
        // Don't return here, continue checking other logic blocks
      }
    }
  }

  // Check if field is hidden by default
  if (field.hide) {
    let shouldShow = false;
    for (const logicBlock of logicArray || []) {
      const conditionsMet = areConditionsMet(logicBlock);
      if (conditionsMet) {
        if (logicBlock.action.type === 'show' && logicBlock.action.targets?.includes(field._id)) {
          shouldShow = true;
          break;
        }
      }
    }
    return !shouldShow;
  }
  
  return false;
}

// Helper: Determine if an option should be hidden (copied from DynamicFormRenderer)
function isOptionHidden(field, option, fields, formState, logicArray) {
  // For now, just check if the option is hidden by default
  // The API logic structure doesn't seem to support option-level hiding
  return option.hide || false;
}

const RenderComp = ({ mode = 'add' }) => {
  const router = useRouter();
  
  // Fetch the employee registration form
  const { data: formData, isLoading, error } = useGetEmployeeForm();
  const addEmployeeResponse = useAddEmployeeResponse();
  
  // Extract the actual form data from the API response structure
  const actualForm = formData?.houseHelperForm?.[0] || formData;
  const formId = actualForm?._id;
  
  // Form state for user inputs
  const [formState, setFormState] = useState(() =>
    (actualForm?.fields || []).reduce((acc, field) => {
      acc[field._id || field.id] = { 
        value: field.type === 'checkbox' || field.type === 'multiselect' ? [] : '', 
        error: '', 
        touched: false 
      };
      return acc;
    }, {})
  );

  // Validation logic
  const validateField = (field, value) => {
    if (field.required && (!value || (Array.isArray(value) && value.length === 0))) {
      return 'This field is required';
    }
    if (field.regex) {
      try {
        const regex = new RegExp(field.regex);
        if (value && !regex.test(value)) {
          return 'Invalid format';
        }
      } catch (e) {
        // Invalid regex, ignore validation
      }
    }
    return '';
  };

  // Generic handler to update state and mark as touched
  const handleFieldInteraction = (field, value, error) => {
    setFormState(prev => ({
      ...prev,
      [field._id || field.id]: { ...prev[field._id || field.id], value, error, touched: true },
    }));
  };

  // Handle input change
  const handleChange = (field, e) => {
    const value = e.target.value;
    const error = validateField(field, value);
    handleFieldInteraction(field, value, error);
  };

  // Handle dropdown change
  const handleDropdownChange = (field, value) => {
    const error = field.required && !value ? 'This field is required' : '';
    handleFieldInteraction(field, value, error);
  };

  // Handle checkbox change (multi-select)
  const handleCheckboxChange = (field, checked, option) => {
    const currentValues = formState[field._id || field.id]?.value || [];
    const newValues = checked
      ? [...currentValues, option]
      : currentValues.filter((v) => v !== option);
    const error = field.required && newValues.length === 0 ? 'This field is required' : '';
    handleFieldInteraction(field, newValues, error);
  };

  // Handle radio change
  const handleRadioChange = (field, value) => {
    const error = field.required && !value ? 'This field is required' : '';
    handleFieldInteraction(field, value, error);
  };

  // Handle multiselect change
  const handleMultiSelectChange = (field, value) => {
    const error = field.required && (!value || value.length === 0) ? 'This field is required' : '';
    handleFieldInteraction(field, value, error);
  };

  // Handle date, time, switch, fileupload
  const handleDateChange = (field, date) => {
    const error = field.required && !date ? 'This field is required' : '';
    handleFieldInteraction(field, date, error);
  };

  const handleTimeChange = (field, time) => {
    const error = field.required && !time ? 'This field is required' : '';
    handleFieldInteraction(field, time, error);
  };

  const handleSwitchChange = (field, checked) => {
    const error = field.required && !checked ? 'This field is required' : '';
    handleFieldInteraction(field, checked, error);
  };

  const handleFileChange = (field, file) => {
    const error = field.required && !file ? 'This field is required' : '';
    handleFieldInteraction(field, file, error);
  };

  // Submit handler
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate all visible fields
    let hasError = false;
    const newState = { ...formState };
    
    (actualForm?.fields || []).forEach(field => {
      if (field.type === 'conditional') return; // Skip conditional fields
      if (isFieldHidden(field, actualForm?.fields || [], formState, actualForm?.logic)) return; // Skip hidden fields
      
      const value = formState[field._id || field.id]?.value;
      const error = validateField(field, value);
      if (error) hasError = true;
      newState[field._id || field.id] = { ...formState[field._id || field.id], error, touched: true };
    });
    
    setFormState(newState);
    
    if (hasError) {
      return;
    }

    // Prepare responses array
    const responses = [];
    (actualForm?.fields || []).forEach(field => {
      if (field.type === 'conditional') return; // Skip conditional fields
      if (isFieldHidden(field, actualForm?.fields || [], formState, actualForm?.logic)) return; // Skip hidden fields
      
      const value = formState[field._id || field.id]?.value;
      if (value !== undefined && value !== '') {
        let formattedValue = value;
        
        // Format values according to field type
        if (field.type === 'switch') {
          formattedValue = value ? 'Yes' : 'No';
        } else if (field.type === 'datepicker' && value) {
          formattedValue = format(value, 'yyyy-MM-dd');
        } else if (field.type === 'timepicker' && value) {
          formattedValue = value; // Keep as is, adjust format if needed
        } else if (field.type === 'checkbox' || field.type === 'multiselect') {
          formattedValue = Array.isArray(value) ? value : [];
        }
        
        responses.push({
          fieldId: field._id,
          value: formattedValue
        });
      }
    });

    // Submit the response
    const submitData = {
      formId: formId,
      responses: responses
    };

    addEmployeeResponse.mutate(submitData, {
      onSuccess: () => {
        // Navigate back to the main page after successful submission
        router.push('/employee-registration');
      }
    });
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center">
        <div className="max-w-2xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mx-auto mb-8"></div>
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <div className="max-w-2xl mx-auto">
          <div className="text-red-500">
            <h2 className="text-xl font-semibold mb-2">Error Loading Form</h2>
            <p>Failed to load the employee registration form. Please try again.</p>
            <Button 
              onClick={() => window.location.reload()} 
              className="mt-4"
            >
              Retry
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!actualForm || !actualForm.fields) {
    return (
      <div className="p-8 text-center">
        <div className="max-w-2xl mx-auto">
          <div className="text-gray-500">
            <h2 className="text-xl font-semibold mb-2">No Form Available</h2>
            <p>The employee registration form has not been configured yet.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <Button 
            variant="outline" 
            onClick={() => router.back()}
            className="mb-4"
          >
            ← Back
          </Button>
          <h1 className="text-3xl font-bold">{actualForm.title || 'Employee Registration'}</h1>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
          {actualForm.fields.map((field) => (
            // Do not render conditional blocks in the form, as they are for logic only
            field.type === 'conditional' ? null : (
              // Only render if not hidden by the logic
              isFieldHidden(field, actualForm.fields, formState, actualForm.logic) ? null : (
                <div key={field._id || field.id} className="space-y-2">
                  <Label className="block font-medium">
                    {field.label}
                    {field.required && <span className="ml-1 text-red-500">*</span>}
                  </Label>
                  
                  {/* Render field by type */}
                  {field.type === 'input' && (
                    <Input
                      placeholder={field.placeholder}
                      required={field.required}
                      value={formState[field._id || field.id]?.value || ''}
                      onChange={(e) => handleChange(field, e)}
                    />
                  )}
                  
                  {field.type === 'number' && (
                    <Input
                      type="number"
                      placeholder={field.placeholder}
                      required={field.required}
                      value={formState[field._id || field.id]?.value || ''}
                      onChange={(e) => handleChange(field, e)}
                    />
                  )}
                  
                  {field.type === 'textarea' && (
                    <Textarea
                      placeholder={field.placeholder}
                      required={field.required}
                      value={formState[field._id || field.id]?.value || ''}
                      onChange={(e) => handleChange(field, e)}
                    />
                  )}
                  
                  {field.type === 'checkbox' && (
                    <div className="flex flex-col gap-2">
                      {field.options?.map((opt, idx) => (
                        isOptionHidden(field, opt, actualForm.fields, formState, actualForm.logic) ? null : (
                          <label key={idx} className="flex items-center gap-2">
                            <Checkbox
                              checked={formState[field._id || field.id]?.value?.includes(opt.label || opt.value)}
                              onCheckedChange={(checked) => handleCheckboxChange(field, checked, opt.label || opt.value)}
                            />
                            <span>{opt.label || opt.value}</span>
                          </label>
                        )
                      ))}
                    </div>
                  )}
                  
                  {field.type === 'dropdown' && (
                    <Select
                      value={formState[field._id || field.id]?.value || ''}
                      onValueChange={(value) => handleDropdownChange(field, value)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select value" />
                      </SelectTrigger>
                      <SelectContent>
                        {field.options?.map((opt, idx) => (
                          !isOptionHidden(field, opt, actualForm.fields, formState, actualForm.logic) && (
                            <SelectItem key={`${opt.label || opt.value}-${idx}`} value={opt.label || opt.value}>
                              {opt.label || opt.value}
                            </SelectItem>
                          )
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  
                  {field.type === 'radio' && (
                    <RadioGroup
                      value={formState[field._id || field.id]?.value || ''}
                      onValueChange={(val) => handleRadioChange(field, val)}
                      className="flex flex-col gap-2"
                    >
                      {field.options?.map((opt, idx) => (
                        isOptionHidden(field, opt, actualForm.fields, formState, actualForm.logic) ? null : (
                          <label key={idx} className="flex items-center gap-2">
                            <RadioGroupItem value={opt.label || opt.value} />
                            <span>{opt.label || opt.value}</span>
                          </label>
                        )
                      ))}
                    </RadioGroup>
                  )}
                  
                  {field.type === 'multiselect' && (
                    <MultiSelect
                      options={field.options?.filter(opt => !isOptionHidden(field, opt, actualForm.fields, formState, actualForm.logic)).map(opt => ({ value: opt.label || opt.value, label: opt.label || opt.value })) || []}
                      value={formState[field._id || field.id]?.value || []}
                      onChange={(val) => handleMultiSelectChange(field, val)}
                      placeholder={field.placeholder || 'Select options'}
                    />
                  )}
                  
                  {field.type === 'datepicker' && (
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            'w-full justify-start text-left font-normal',
                            !formState[field._id || field.id]?.value && 'text-muted-foreground',
                          )}
                        >
                          <CalendarDays className="mr-2 h-4 w-4" />
                          {formState[field._id || field.id]?.value ? format(formState[field._id || field.id]?.value, 'PPP') : <span>Pick a date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={formState[field._id || field.id]?.value}
                          onSelect={date => handleDateChange(field, date)}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  )}
                  
                  {field.type === 'timepicker' && (
                    <TimePicker
                      value={formState[field._id || field.id]?.value || ''}
                      onChange={time => handleTimeChange(field, time)}
                      placeholder="Pick a time"
                    />
                  )}
                  
                  {field.type === 'switch' && (
                    <Switch
                      checked={formState[field._id || field.id]?.value || false}
                      onCheckedChange={checked => handleSwitchChange(field, checked)}
                      id={`switch-${field._id || field.id}`}
                    />
                  )}
                  
                  {field.type === 'fileupload' && (
                    <ImgFile
                      value={formState[field._id || field.id]?.value || null}
                      onChange={file => handleFileChange(field, file)}
                      placeholder="Upload File"
                    />
                  )}
                  
                  {field.type === 'masterRadio' && (
                    <RadioGroup
                      value={formState[field._id || field.id]?.value || ''}
                      onValueChange={(val) => handleRadioChange(field, val)}
                      className="flex flex-col gap-2"
                    >
                      {field.options?.map((opt, idx) => (
                        isOptionHidden(field, opt, actualForm.fields, formState, actualForm.logic) ? null : (
                          <label key={idx} className="flex items-center gap-2">
                            <RadioGroupItem value={opt.label || opt.value} />
                            <span>{opt.label || opt.value}</span>
                          </label>
                        )
                      ))}
                    </RadioGroup>
                  )}
                  
                  {field.type === 'masterCheckbox' && (
                    <div className="flex flex-col gap-2">
                      {field.options?.map((opt, idx) => (
                        isOptionHidden(field, opt, actualForm.fields, formState, actualForm.logic) ? null : (
                          <label key={idx} className="flex items-center gap-2">
                            <Checkbox
                              checked={formState[field._id || field.id]?.value?.includes(opt.label || opt.value)}
                              onCheckedChange={(checked) => handleCheckboxChange(field, checked, opt.label || opt.value)}
                            />
                            <span>{opt.label || opt.value}</span>
                          </label>
                        )
                      ))}
                    </div>
                  )}
                  
                  {/* Error display */}
                  {formState[field._id || field.id]?.error && (
                    <div className="text-xs text-red-500 mt-1">{formState[field._id || field.id].error}</div>
                  )}
                </div>
              )
            )
          ))}
          
          {/* Submit button */}
          <div className="pt-6">
            <Button 
              type="submit" 
              className="w-full" 
              disabled={addEmployeeResponse.isPending}
            >
              {addEmployeeResponse.isPending ? 'Submitting...' : 'Submit Registration'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RenderComp;
