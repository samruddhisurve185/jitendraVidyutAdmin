'use client';

import React, { useState } from 'react';
import { useAddServiceRequestForm, useGetServiceRequestForm } from '@/data/request-management-api';
import { RiCheckboxCircleFill } from '@remixicon/react';
import { format } from 'date-fns';
import { CalendarDays, Pencil, Trash } from 'lucide-react';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { cn } from '@/lib/utils';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import { ImgFile } from '@/components/ui/img-file';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import MultiSelect from '@/components/ui/MultiSelect';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { TimePicker } from '@/components/ui/time-picker';
import { ConfirmDismissDialog } from '@/components/common/confirm-dismiss-dialog';


// Helper: Determine if a field should be hidden based on advanced logic (adapted from FormPreview)
function isFieldHidden(field, fields, formState, logicArray) {
  // Helper to evaluate a single condition from the API logic structure
  const isConditionMet = (condition) => {
    const sourceField = fields.find((f) => f._id === condition.fieldId);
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
    const mappedConditionValues = conditionValues.map((valueId) => {
      // Find the option with this MongoDB ID
      const option = sourceField.options?.find((opt) => opt._id === valueId);
      return option ? option.label || option.value : valueId;
    });

    let met = false;

    switch (operator) {
      case 'is':
        if (sourceField.type === 'radio' || sourceField.type === 'dropdown') {
          // For single select, compare with option value
          met = mappedConditionValues.includes(answer);
        } else if (
          sourceField.type === 'checkbox' ||
          sourceField.type === 'multiselect'
        ) {
          // For multi select, check if any selected value matches
          met =
            Array.isArray(answer) &&
            answer.some((ans) => mappedConditionValues.includes(ans));
        } else {
          // For other fields, direct comparison
          met = mappedConditionValues.includes(answer);
        }
        break;
      case 'is_not':
        if (sourceField.type === 'radio' || sourceField.type === 'dropdown') {
          met = !mappedConditionValues.includes(answer);
        } else if (
          sourceField.type === 'checkbox' ||
          sourceField.type === 'multiselect'
        ) {
          met =
            Array.isArray(answer) &&
            !answer.some((ans) => mappedConditionValues.includes(ans));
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
        met =
          Array.isArray(answer) &&
          mappedConditionValues.some((v) => answer.includes(v));
        break;
      case 'is_every_of':
        met =
          Array.isArray(answer) &&
          mappedConditionValues.every((v) => answer.includes(v));
        break;
      case 'is_not_any_of':
        met =
          Array.isArray(answer) &&
          !mappedConditionValues.some((v) => answer.includes(v));
        break;
      default:
        break;
    }

    return met;
  };

  // Helper to evaluate a whole logic block
  const areConditionsMet = (logicBlock) => {
    if (!logicBlock.conditions || logicBlock.conditions.length === 0)
      return false;

    if (logicBlock.conditionType === 'when') {
      return isConditionMet(logicBlock.conditions[0]);
    } else if (logicBlock.conditionType === 'and') {
      return logicBlock.conditions.every((condition) =>
        isConditionMet(condition),
      );
    } else if (logicBlock.conditionType === 'or') {
      return logicBlock.conditions.some((condition) =>
        isConditionMet(condition),
      );
    }
    return false;
  };

  // Check all logic blocks
  for (const logicBlock of logicArray || []) {
    const conditionsMet = areConditionsMet(logicBlock);

    if (conditionsMet) {
      if (
        logicBlock.action.type === 'hide' &&
        logicBlock.action.targets?.includes(field._id)
      ) {
        return true;
      }
      if (
        logicBlock.action.type === 'show' &&
        logicBlock.action.targets?.includes(field._id)
      ) {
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
        if (
          logicBlock.action.type === 'show' &&
          logicBlock.action.targets?.includes(field._id)
        ) {
          shouldShow = true;
          break;
        }
      }
    }
    return !shouldShow;
  }

  return false;
}

// Helper: Determine if an option should be hidden (supports backend logic option targets)
function isOptionHidden(field, option, fields, formState, logicArray) {
  // Evaluate advanced logic if present: backend uses action.targets with either fieldIds or optionIds
  const optionIdCandidates = [
    option._id, // backend option id
    `${field._id || field.id}::${option.label || option.value}`, // temp composed id used by builder
  ].filter(Boolean);

  // Helper to evaluate a single condition from the API logic structure
  const isConditionMet = (condition) => {
    const sourceField = fields.find((f) => f._id === condition.fieldId);
    if (!sourceField) return false;
    const state = formState[sourceField._id];
    if (!state?.touched) return false;
    const answer = state.value;
    const operator = condition.operator;
    const conditionValues = (condition.values || []).map((valueId) => {
      const opt = sourceField.options?.find((o) => o._id === valueId);
      return opt ? opt.label || opt.value : valueId;
    });

    let met = false;
    switch (operator) {
      case 'is':
        if (
          sourceField.type === 'checkbox' ||
          sourceField.type === 'multiselect'
        ) {
          met =
            Array.isArray(answer) &&
            answer.some((v) => conditionValues.includes(v));
        } else {
          met = conditionValues.includes(answer);
        }
        break;
      case 'is_not':
        if (
          sourceField.type === 'checkbox' ||
          sourceField.type === 'multiselect'
        ) {
          met =
            Array.isArray(answer) &&
            !answer.some((v) => conditionValues.includes(v));
        } else {
          met = !conditionValues.includes(answer);
        }
        break;
      case 'is_empty':
        met = !answer || (Array.isArray(answer) && answer.length === 0);
        break;
      case 'is_not_empty':
        met = !!answer && (!Array.isArray(answer) || answer.length > 0);
        break;
      case 'contains':
        met =
          Array.isArray(answer) &&
          conditionValues.some((v) => answer.includes(v));
        break;
      case 'is_every_of':
        met =
          Array.isArray(answer) &&
          conditionValues.every((v) => answer.includes(v));
        break;
      case 'is_not_any_of':
        met =
          Array.isArray(answer) &&
          !conditionValues.some((v) => answer.includes(v));
        break;
      default:
        break;
    }
    return met;
  };

  const areConditionsMet = (logicBlock) => {
    if (!logicBlock.conditions || logicBlock.conditions.length === 0)
      return false;
    if (logicBlock.conditionType === 'when')
      return isConditionMet(logicBlock.conditions[0]);
    if (logicBlock.conditionType === 'and')
      return logicBlock.conditions.every(isConditionMet);
    if (logicBlock.conditionType === 'or')
      return logicBlock.conditions.some(isConditionMet);
    return false;
  };

  for (const logicBlock of logicArray || []) {
    const conditionsMet = areConditionsMet(logicBlock);
    if (!conditionsMet) continue;
    // If any target matches this option, apply action
    if (
      logicBlock.action?.targets?.some((t) => optionIdCandidates.includes(t))
    ) {
      if (logicBlock.action.type === 'hide') return true;
      if (logicBlock.action.type === 'show') return false;
    }
  }

  // Fallback to default option hide flag
  return option.hide || false;
}

const ServiceFormRenderer = ({ onEdit, onDelete, workProfileId }) => {
  const serviceRequest = useGetServiceRequestForm(workProfileId);

  // Extract the actual form data from the API response structure and handle proxy objects
  const actualForm =
    serviceRequest?.data?.requestForm ||
    serviceRequest?.requestForm ||
    serviceRequest?.data ||
    serviceRequest;

  // Delete confirmation states
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const [formState, setFormState] = useState(() =>
    (actualForm.fields || []).reduce((acc, field) => {
      acc[field._id || field.id] = {
        value:
          field.type === 'checkbox' || field.type === 'multiselect' ? [] : '',
        error: '',
        touched: false,
      };
      return acc;
    }, {}),
  );

  const {
    mutate: addServiceRequest,
    isLoading: isAdding,
    isError,
  } = useAddServiceRequestForm();

  // Validation logic (adapted from FormPreview)
  const validateField = (field, value) => {
    if (
      field.required &&
      (!value || (Array.isArray(value) && value.length === 0))
    )
      return 'This field is required';
    if (field.regex) {
      try {
        const regex = new RegExp(field.regex);
        if (value && !regex.test(value)) return 'This field is required';
      } catch (e) {}
    }
    return '';
  };

  // Handlers for all field types (adapted from FormPreview)
  const handleFieldInteraction = (field, value, error) => {
    setFormState((prev) => ({
      ...prev,
      [field._id || field.id]: {
        ...prev[field._id || field.id],
        value,
        error,
        touched: true,
      },
    }));
  };

  const handleChange = (field, e) => {
    const value = e.target.value;
    const error = validateField(field, value);
    handleFieldInteraction(field, value, error);
  };

  const handleDropdownChange = (field, value) => {
    const error = field.required && !value ? 'This field is required' : '';
    handleFieldInteraction(field, value, error);
  };

  const handleCheckboxChange = (field, checked, option) => {
    const currentValues = formState[field._id || field.id]?.value || [];
    const newValues = checked
      ? [...currentValues, option]
      : currentValues.filter((v) => v !== option);
    const error =
      field.required && newValues.length === 0 ? 'This field is required' : '';
    handleFieldInteraction(field, newValues, error);
  };

  const handleRadioChange = (field, value) => {
    const error = field.required && !value ? 'This field is required' : '';
    handleFieldInteraction(field, value, error);
  };

  const handleMultiSelectChange = (field, value) => {
    const error =
      field.required && (!value || value.length === 0)
        ? 'This field is required'
        : '';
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

  // Delete handler
  const handleDelete = () => {
    if (onDelete && actualForm._id) {
      onDelete(actualForm._id);
    }
    setDeleteConfirmOpen(false);
  };

  // Submit handler
  const handleSubmit = (e) => {
    e.preventDefault();
    // Validate all fields
    let hasError = false;
    const newState = { ...formState };
    (actualForm.fields || []).forEach((field) => {
      if (field.type === 'conditional') return;
      if (isFieldHidden(field, actualForm.fields, formState, actualForm.logic))
        return;
      const value = formState[field._id || field.id]?.value;
      const error = validateField(field, value);
      if (error) hasError = true;
      newState[field._id || field.id] = {
        ...formState[field._id || field.id],
        error,
        touched: true,
      };
    });
    setFormState(newState);
    if (!hasError) {
      // Log the data
      console.log('Form submitted:', newState);
      const result = [];
      Object.keys(newState).forEach((key) => {
        let temp = {};
        temp['fieldId'] = key;
        temp['value'] = newState[key].value;
        result.push(temp);
      });
      console.log('Form submitted:', result, workProfileId);

      return;
      // Then replace the console.log with:
      try {
        addServiceRequest(
          {
            formId: actualForm._id,
            workProfileId,
            responses: result,
          },
          {
            onSuccess: (data) => {
              toast.custom(
                () => (
                  <Alert variant="mono" icon="success">
                    <AlertIcon>
                      <RiCheckboxCircleFill />
                    </AlertIcon>
                    <AlertTitle>{data.message}</AlertTitle>
                  </Alert>
                ),
                {
                  position: TOASTER_POSITION,
                },
              );
              // handleClear();
              router.push('/request-management');
              queryClient.invalidateQueries(['getCustomerRequests']);
            },
            onError: (error) => {
              console.log(error);
              const errorMessage =
                error.response?.data?.message ||
                error.message ||
                'An unknown error occurred.';
              toast.custom(
                () => (
                  <Alert variant="mono" icon="destructive">
                    <AlertIcon>
                      <RiCheckboxCircleFill />
                    </AlertIcon>
                    <AlertTitle>{errorMessage}</AlertTitle>
                  </Alert>
                ),
                {
                  position: TOASTER_POSITION,
                },
              );
            },
          },
        );
      } catch (error) {
        console.error('Error submitting form:', error);
      }
    }
  };

  if (!actualForm || !actualForm.fields) return <div>Loading form...</div>;

  return (
    <div className="max-w-lg mx-auto">
      <form
        onSubmit={handleSubmit}
        noValidate={true}
        className="bg-white p-6 rounded shadow space-y-6"
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">{actualForm.title || 'Form'}</h2>
          {/* <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={onEdit}
              disabled={!onEdit}
              title={onEdit ? 'Edit form' : 'Edit functionality not available'}
            >
              <Pencil className="h-4 w-4" />
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={() => setDeleteConfirmOpen(true)}
              className="h-8 w-8 p-0"
              disabled={!onDelete}
              title={
                onDelete ? 'Delete form' : 'Delete functionality not available'
              }
            >
              <Trash className="h-4 w-4" />
            </Button>
          </div> */}
        </div>
        {actualForm.fields.map((field) =>
          field.type === 'conditional' ? null : isFieldHidden(
              field,
              actualForm.fields,
              formState,
              actualForm.logic,
            ) ? null : (
            <div key={field._id || field.id} className="space-y-1">
              <Label className="block font-medium pb-1">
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
                  {field.options?.map((opt, idx) =>
                    isOptionHidden(
                      field,
                      opt,
                      actualForm.fields,
                      formState,
                      actualForm.logic,
                    ) ? null : (
                      <label key={idx} className="flex items-center gap-2">
                        <Checkbox
                          checked={formState[
                            field._id || field.id
                          ]?.value?.includes(opt.label || opt.value)}
                          onCheckedChange={(checked) =>
                            handleCheckboxChange(
                              field,
                              checked,
                              opt.label || opt.value,
                            )
                          }
                        />
                        <span>{opt.label || opt.value}</span>
                      </label>
                    ),
                  )}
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
                    {field.options?.map(
                      (opt, idx) =>
                        !isOptionHidden(
                          field,
                          opt,
                          actualForm.fields,
                          formState,
                          actualForm.logic,
                        ) && (
                          <SelectItem
                            key={`${opt.label || opt.value}-${idx}`}
                            value={opt.label || opt.value}
                          >
                            {opt.label || opt.value}
                          </SelectItem>
                        ),
                    )}
                  </SelectContent>
                </Select>
              )}
              {field.type === 'radio' && (
                <RadioGroup
                  value={formState[field._id || field.id]?.value || ''}
                  onValueChange={(val) => handleRadioChange(field, val)}
                  className="flex flex-col gap-2"
                >
                  {field.options?.map((opt, idx) =>
                    isOptionHidden(
                      field,
                      opt,
                      actualForm.fields,
                      formState,
                      actualForm.logic,
                    ) ? null : (
                      <label key={idx} className="flex items-center gap-2">
                        <RadioGroupItem value={opt.label || opt.value} />
                        <span>{opt.label || opt.value}</span>
                      </label>
                    ),
                  )}
                </RadioGroup>
              )}
              {field.type === 'multiselect' && (
                <MultiSelect
                  options={
                    field.options
                      ?.filter(
                        (opt) =>
                          !isOptionHidden(
                            field,
                            opt,
                            actualForm.fields,
                            formState,
                            actualForm.logic,
                          ),
                      )
                      .map((opt) => ({
                        value: opt.label || opt.value,
                        label: opt.label || opt.value,
                      })) || []
                  }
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
                        !formState[field._id || field.id]?.value &&
                          'text-muted-foreground',
                      )}
                    >
                      <CalendarDays className="mr-2 h-4 w-4" />
                      {formState[field._id || field.id]?.value ? (
                        format(formState[field._id || field.id]?.value, 'PPP')
                      ) : (
                        <span>Pick a date</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formState[field._id || field.id]?.value}
                      onSelect={(date) => handleDateChange(field, date)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              )}
              {field.type === 'timepicker' && (
                <TimePicker
                  value={formState[field._id || field.id]?.value || ''}
                  onChange={(time) => handleTimeChange(field, time)}
                  placeholder="Pick a time"
                />
              )}
              {field.type === 'switch' && (
                <Switch
                  checked={formState[field._id || field.id]?.value || false}
                  onCheckedChange={(checked) =>
                    handleSwitchChange(field, checked)
                  }
                  id={`switch-${field._id || field.id}`}
                />
              )}
              {field.type === 'fileupload' && (
                <ImgFile
                  value={formState[field._id || field.id]?.value || null}
                  onChange={(file) => handleFileChange(field, file)}
                  placeholder="Upload File"
                />
              )}
              {field.type === 'masterRadio' && (
                <RadioGroup
                  value={formState[field._id || field.id]?.value || ''}
                  onValueChange={(val) => handleRadioChange(field, val)}
                  className="flex flex-col gap-2"
                >
                  {field.options?.map((opt, idx) =>
                    isOptionHidden(
                      field,
                      opt,
                      actualForm.fields,
                      formState,
                      actualForm.logic,
                    ) ? null : (
                      <label key={idx} className="flex items-center gap-2">
                        <RadioGroupItem value={opt.label || opt.value} />
                        <span>{opt.label || opt.value}</span>
                      </label>
                    ),
                  )}
                </RadioGroup>
              )}
              {field.type === 'masterCheckbox' && (
                <div className="flex flex-col gap-2">
                  {field.options?.map((opt, idx) =>
                    isOptionHidden(
                      field,
                      opt,
                      actualForm.fields,
                      formState,
                      actualForm.logic,
                    ) ? null : (
                      <label key={idx} className="flex items-center gap-2">
                        <Checkbox
                          checked={formState[
                            field._id || field.id
                          ]?.value?.includes(opt.label || opt.value)}
                          onCheckedChange={(checked) =>
                            handleCheckboxChange(
                              field,
                              checked,
                              opt.label || opt.value,
                            )
                          }
                        />
                        <span>{opt.label || opt.value}</span>
                      </label>
                    ),
                  )}
                </div>
              )}
              {/* Error display */}
              {formState[field._id || field.id]?.error && (
                <div className="text-xs text-red-500 mt-1">
                  {formState[field._id || field.id].error}
                </div>
              )}
            </div>
          ),
        )}

        {/* Submit button */}
        {actualForm.fields.length > 0 && (
          <Button
            type="submit"
            className="w-full"
            disabled={isAdding || isError}
          >
            Submit
          </Button>
        )}
      </form>

      {/* Delete Confirmation Dialog */}
      <ConfirmDismissDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={handleDelete}
        onCancel={() => setDeleteConfirmOpen(false)}
        title="Delete Form?"
        description="Are you sure you want to delete this form? This action cannot be undone."
        confirmText="Yes, Delete!"
      />
    </div>
  );
};

export default ServiceFormRenderer;