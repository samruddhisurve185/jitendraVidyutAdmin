'use client';
import React, { useState } from 'react';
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

// Helper: Evaluate if a field should be hidden based on all conditionals
function shouldHideField(field, fields, formState) {
  const allConditionals = fields
    .filter(f => f.type === 'conditional' && Array.isArray(f.conditionals))
    .flatMap(f => f.conditionals || []);
  for (const cond of allConditionals) {
    if (cond.then.action !== 'hide' || !cond.then.targets?.includes(field.id)) {
      continue;
    }
    const sourceField = fields.find(f => f.id === cond.when.questionId);
    if (!sourceField || !formState[sourceField.id]?.touched) {
      // Only evaluate if the source field has been interacted with
      continue;
    }
    const answer = formState[sourceField.id]?.value;
    const operator = cond.when.operator;
    const conditionValue = cond.when.value;
    let conditionMet = false;
    switch (operator) {
      case 'is':
        conditionMet = Array.isArray(answer) ? answer.includes(conditionValue) : answer === conditionValue;
        break;
      case 'is_not':
        conditionMet = Array.isArray(answer) ? !answer.includes(conditionValue) : answer !== conditionValue;
        break;
      case 'is_empty':
        conditionMet = !answer || (Array.isArray(answer) && answer.length === 0);
        break;
      case 'is_not_empty':
        conditionMet = !!answer && (!Array.isArray(answer) || answer.length > 0);
        break;
      case 'contains':
        if (Array.isArray(answer) && Array.isArray(conditionValue)) {
          conditionMet = conditionValue.some(v => answer.includes(v));
        }
        break;
      case 'is_every_of':
        if (Array.isArray(answer) && Array.isArray(conditionValue)) {
          conditionMet = conditionValue.every(v => answer.includes(v));
        }
        break;
      case 'is_not_any_of':
        if (Array.isArray(answer) && Array.isArray(conditionValue)) {
          conditionMet = !conditionValue.some(v => answer.includes(v));
        }
        break;
      default:
        break;
    }
    if (conditionMet) {
      return true;
    }
  }
  return false;
}

// Helper: Determine if a field should be hidden based on the new advanced logic
function isFieldHidden(field, fields, formState) {
  // Helper to evaluate a single 'when' clause
  const isClauseMet = (clause) => {
    const sourceField = fields.find(f => f.id === clause.questionId);
    if (!sourceField || !formState[sourceField.id]?.touched) {
      return false;
    }
    const answer = formState[sourceField.id]?.value;
    const operator = clause.operator;
    const conditionValue = clause.value;
    let met = false;

    // Helper to normalize value to array for consistent handling
    const normalizeToArray = (val) => Array.isArray(val) ? val : [val];

    switch (operator) {
      case 'is':
        met = Array.isArray(answer) ? answer.includes(conditionValue) : answer === conditionValue;
        break;
      case 'is_not':
        met = Array.isArray(answer) ? !answer.includes(conditionValue) : answer !== conditionValue;
        break;
      case 'is_empty':
        met = !answer || (Array.isArray(answer) && answer.length === 0);
        break;
      case 'is_not_empty':
        met = !!answer && (!Array.isArray(answer) || answer.length > 0);
        break;
      case 'contains':
        if (Array.isArray(conditionValue)) {
          const answerArray = normalizeToArray(answer);
          met = conditionValue.some(v => answerArray.includes(v));
        }
        break;
      case 'is_every_of':
        if (Array.isArray(conditionValue)) {
          const answerArray = normalizeToArray(answer);
          met = conditionValue.every(v => answerArray.includes(v));
        }
        break;
      case 'is_not_any_of':
        if (Array.isArray(conditionValue)) {
          // For both single and multi-value fields, check if the answer(s) are not in the condition values
          const answerArray = normalizeToArray(answer);
          met = !conditionValue.some(v => answerArray.includes(v));
        }
        break;
      default:
        break;
    }
    return met;
  };

  // Helper to evaluate a whole block of 'when' clauses
  const areConditionsMet = (whenClauses) => {
    if (!whenClauses || whenClauses.length === 0) return false;

    let result = isClauseMet(whenClauses[0]);

    for (let i = 1; i < whenClauses.length; i++) {
      const clause = whenClauses[i];
      const clauseResult = isClauseMet(clause);
      if (clause.logicalOperator === 'AND') {
        result = result && clauseResult;
      } else if (clause.logicalOperator === 'OR') {
        result = result || clauseResult;
      }
    }
    return result;
  };

  const allConditionals = fields
    .filter(f => f.type === 'conditional' && Array.isArray(f.conditionals))
    .flatMap(f => f.conditionals || []);

  for (const condBlock of allConditionals) {
    const conditionsMet = areConditionsMet(condBlock.when);
    if (conditionsMet) {
      for (const thenAction of condBlock.then) {
        if (thenAction.action === 'hide' && thenAction.targets?.includes(field.id)) {
          return true; // HIDE wins if any condition block is met.
        }
      }
    }
  }

  if (field.hide) {
    let shouldShow = false;
    for (const condBlock of allConditionals) {
      const conditionsMet = areConditionsMet(condBlock.when);
      if (conditionsMet) {
        for (const thenAction of condBlock.then) {
          if (thenAction.action === 'show' && thenAction.targets?.includes(field.id)) {
            shouldShow = true;
            break;
          }
        }
      }
      if (shouldShow) break;
    }
    return !shouldShow;
  }

  return false;
}

// Helper: Determine if a single option should be hidden
function isOptionHidden(field, option, fields, formState) {
  // Helper to evaluate a single 'when' clause (can be reused)
  const isClauseMet = (clause) => {
    const sourceField = fields.find(f => f.id === clause.questionId);
    if (!sourceField || !formState[sourceField.id]?.touched) return false;
    const answer = formState[sourceField.id]?.value;
    const operator = clause.operator;
    const conditionValue = clause.value;
    let met = false;

    // Helper to normalize value to array for consistent handling
    const normalizeToArray = (val) => Array.isArray(val) ? val : [val];

    switch (operator) {
      case 'is': met = Array.isArray(answer) ? answer.includes(conditionValue) : answer === conditionValue; break;
      case 'is_not': met = Array.isArray(answer) ? !answer.includes(conditionValue) : answer !== conditionValue; break;
      case 'is_empty': met = !answer || (Array.isArray(answer) && answer.length === 0); break;
      case 'is_not_empty': met = !!answer && (!Array.isArray(answer) || answer.length > 0); break;
      case 'contains':
        if (Array.isArray(conditionValue)) {
          const answerArray = normalizeToArray(answer);
          met = conditionValue.some(v => answerArray.includes(v));
        }
        break;
      case 'is_every_of':
        if (Array.isArray(conditionValue)) {
          const answerArray = normalizeToArray(answer);
          met = conditionValue.every(v => answerArray.includes(v));
        }
        break;
      case 'is_not_any_of':
        if (Array.isArray(conditionValue)) {
          const answerArray = normalizeToArray(answer);
          met = !conditionValue.some(v => answerArray.includes(v));
        }
        break;
      default: break;
    }
    return met;
  };

  // Helper to evaluate a whole block of 'when' clauses (can be reused)
  const areConditionsMet = (whenClauses) => {
    if (!whenClauses || whenClauses.length === 0) return false;
    let result = isClauseMet(whenClauses[0]);
    for (let i = 1; i < whenClauses.length; i++) {
      const clause = whenClauses[i];
      const clauseResult = isClauseMet(clause);
      if (clause.logicalOperator === 'AND') result = result && clauseResult;
      else if (clause.logicalOperator === 'OR') result = result || clauseResult;
    }
    return result;
  };

  const allConditionals = fields.filter(f => f.type === 'conditional' && Array.isArray(f.conditionals)).flatMap(f => f.conditionals || []);
  const optionId = `${field.id}::${option.label}`;

  for (const condBlock of allConditionals) {
    const conditionsMet = areConditionsMet(condBlock.when);
    if (conditionsMet) {
      for (const thenAction of condBlock.then) {
        if (thenAction.action === 'hide' && thenAction.targets?.includes(optionId)) {
          return true;
        }
      }
    }
  }

  if (option.hide) {
    let shouldShow = false;
    for (const condBlock of allConditionals) {
      const conditionsMet = areConditionsMet(condBlock.when);
      if (conditionsMet) {
        for (const thenAction of condBlock.then) {
          if (thenAction.action === 'show' && thenAction.targets?.includes(optionId)) {
            shouldShow = true;
            break;
          }
        }
      }
      if (shouldShow) break;
    }
    return !shouldShow;
  }

  return false;
}


// Renders a live preview of the form
const FormPreview = ({ fields, enableSubmit, formTitle }) => {
  // Track values, errors, and interaction state for each field
  const [formState, setFormState] = useState(() =>
    fields.reduce((acc, field) => {
      acc[field.id] = { value: '', error: '', touched: false };
      return acc;
    }, {})
  );

  // Helper: Evaluate if a field should be hidden based on all conditionals
  function shouldHideField(field, fields, formState) {
    const allConditionals = fields
      .filter(f => f.type === 'conditional' && Array.isArray(f.conditionals))
      .flatMap(f => f.conditionals || []);
    for (const cond of allConditionals) {
      if (cond.then.action !== 'hide' || !cond.then.targets?.includes(field.id)) {
        continue;
      }
      const sourceField = fields.find(f => f.id === cond.when.questionId);
      if (!sourceField || !formState[sourceField.id]?.touched) {
        // Only evaluate if the source field has been interacted with
        continue;
      }
      const answer = formState[sourceField.id]?.value;
      const operator = cond.when.operator;
      const conditionValue = cond.when.value;
      let conditionMet = false;
      switch (operator) {
        case 'is':
          conditionMet = Array.isArray(answer) ? answer.includes(conditionValue) : answer === conditionValue;
          break;
        case 'is_not':
          conditionMet = Array.isArray(answer) ? !answer.includes(conditionValue) : answer !== conditionValue;
          break;
        case 'is_empty':
          conditionMet = !answer || (Array.isArray(answer) && answer.length === 0);
          break;
        case 'is_not_empty':
          conditionMet = !!answer && (!Array.isArray(answer) || answer.length > 0);
          break;
        case 'contains':
          if (Array.isArray(answer) && Array.isArray(conditionValue)) {
            conditionMet = conditionValue.some(v => answer.includes(v));
          }
          break;
        case 'is_every_of':
          if (Array.isArray(answer) && Array.isArray(conditionValue)) {
            conditionMet = conditionValue.every(v => answer.includes(v));
          }
          break;
        case 'is_not_any_of':
          if (Array.isArray(answer) && Array.isArray(conditionValue)) {
            conditionMet = !conditionValue.some(v => answer.includes(v));
          }
          break;
        default:
          break;
      }
      if (conditionMet) {
        return true;
      }
    }
    return false;
  }

  // Generic handler to update state and mark as touched
  const handleFieldInteraction = (field, value, error) => {
    setFormState(prev => ({
      ...prev,
      [field.id]: { ...prev[field.id], value, error, touched: true },
    }));
  };

  // Validate a field
  const validateField = (field, value) => {
    if (field.required && !value) return 'This field is required';
    if (field.regex) {
      try {
        const regex = new RegExp(field.regex);
        if (value && !regex.test(value)) return 'This field is required';
      } catch (e) {
        // Invalid regex, ignore validation
      }
    }
    return '';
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
    const currentValues = formState[field.id]?.value || [];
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

  // Dummy submit handler for preview
  const handleSubmit = (e) => {
    e.preventDefault();
    // eslint-disable-next-line no-console
    console.log('Preview form submitted!');
  };

  return (
    <form className="max-w-lg mx-auto bg-white p-6 rounded shadow space-y-6" onSubmit={handleSubmit}>
      <h2 className="text-xl font-bold mb-4 text-center">Form Preview</h2>
      {formTitle && (
        <div className="text-2xl font-semibold text-center mb-4 pb-2 border-b">
          {formTitle}
        </div>
      )}
      {fields.length === 0 && <div className="text-gray-500">No fields added yet.</div>}
      {fields.map((field) => (
        // Do not render conditional blocks in the preview, as they are for logic only
        field.type === 'conditional' ? null : (
          // Only render if not hidden by the new advanced logic
          isFieldHidden(field, fields, formState) ? null : (
        <div key={field.id} className="space-y-1">
              <Label className="block font-medium pb-1">
            {field.label}
            {field.required && <span className="ml-1 text-red-500">*</span>}
          </Label>
          {/* Render field by type */}
          {field.type === 'input' && (
                <>
                  <Input
                    placeholder={field.placeholder}
                    required={field.required}
                    value={formState[field.id]?.value || ''}
                    onChange={(e) => handleChange(field, e)}
                  />
                  {formState[field.id]?.error && (
                    <div className="text-xs text-red-500 mt-1">{formState[field.id].error}</div>
                  )}
                </>
              )}
              {field.type === 'number' && (
                <>
                  <Input
                    type="number"
                    placeholder={field.placeholder}
                    required={field.required}
                    value={formState[field.id]?.value || ''}
                    onChange={(e) => handleChange(field, e)}
                  />
                  {formState[field.id]?.error && (
                    <div className="text-xs text-red-500 mt-1">{formState[field.id].error}</div>
                  )}
                </>
          )}
          {field.type === 'textarea' && (
                <>
                  <Textarea
                    placeholder={field.placeholder}
                    required={field.required}
                    value={formState[field.id]?.value || ''}
                    onChange={(e) => handleChange(field, e)}
                  />
                  {formState[field.id]?.error && (
                    <div className="text-xs text-red-500 mt-1">{formState[field.id].error}</div>
                  )}
                </>
          )}
          {field.type === 'checkbox' && (
            <div className="flex flex-col gap-2">
              {field.options.map((opt, idx) => (
                    isOptionHidden(field, opt, fields, formState) ? null : (
                      <label key={idx} className="flex items-center gap-2">
                        <Checkbox
                          checked={formState[field.id]?.value?.includes(opt.label)}
                          onCheckedChange={(checked) => handleCheckboxChange(field, checked, opt.label)}
                        />
                        <span>{opt.label}</span>
                      </label>
                    )
                  ))}
                  {formState[field.id]?.error && (
                    <div className="text-xs text-red-500 mt-1">{formState[field.id].error}</div>
                  )}
                </div>
              )}
              {field.type === 'masterCheckbox' && (
                <div className="flex flex-col gap-2">
                  {field.options.map((opt, idx) => (
                    isOptionHidden(field, opt, fields, formState) ? null : (
                <label key={idx} className="flex items-center gap-2">
                        <Checkbox
                          checked={formState[field.id]?.value?.includes(opt.label)}
                          onCheckedChange={(checked) => handleCheckboxChange(field, checked, opt.label)}
                        />
                        <span>{opt.label}</span>
                </label>
                    )
              ))}
                  {formState[field.id]?.error && (
                    <div className="text-xs text-red-500 mt-1">{formState[field.id].error}</div>
                  )}
            </div>
          )}
          {field.type === 'dropdown' && (
                <>
                  <Select
                    value={formState[field.id]?.value || ''}
                    onValueChange={(value) => {
                      setFormState(prev => ({
                        ...prev,
                        [field.id]: {
                          value,
                          touched: true,
                          error: field.required && !value ? 'This field is required' : ''
                        }
                      }));
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select value" />
                    </SelectTrigger>
              <SelectContent>
                      {field.options?.map((opt, idx) => (
                        !isOptionHidden(field, opt, fields, formState) && (
                          <SelectItem key={`${opt.label}-${idx}`} value={opt.label}>
                            {opt.label}
                          </SelectItem>
                        )
                ))}
              </SelectContent>
            </Select>
                  {formState[field.id]?.error && (
                    <div className="text-xs text-red-500 mt-1">{formState[field.id].error}</div>
                  )}
                </>
              )}
              {field.type === 'radio' && (
                <>
                  <RadioGroup
                    value={formState[field.id]?.value || ''}
                    onValueChange={(val) => handleRadioChange(field, val)}
                    className="flex flex-col gap-2"
                  >
                    {field.options.map((opt, idx) => (
                      isOptionHidden(field, opt, fields, formState) ? null : (
                        <label key={idx} className="flex items-center gap-2">
                          <RadioGroupItem value={opt.label} />
                          <span>{opt.label}</span>
                        </label>
                      )
                    ))}
                  </RadioGroup>
                  {formState[field.id]?.error && (
                    <div className="text-xs text-red-500 mt-1">{formState[field.id].error}</div>
                  )}
                </>
              )}
              {field.type === 'masterRadio' && (
                <>
                  <RadioGroup
                    value={formState[field.id]?.value || ''}
                    onValueChange={(val) => handleRadioChange(field, val)}
                    className="flex flex-col gap-2"
                  >
                    {field.options.map((opt, idx) => (
                      isOptionHidden(field, opt, fields, formState) ? null : (
                        <label key={idx} className="flex items-center gap-2">
                          <RadioGroupItem value={opt.label} />
                          <span>{opt.label}</span>
                        </label>
                      )
                    ))}
                  </RadioGroup>
                  {formState[field.id]?.error && (
                    <div className="text-xs text-red-500 mt-1">{formState[field.id].error}</div>
                  )}
                </>
              )}
              {field.type === 'multiselect' && (
                <>
                  <MultiSelect
                    options={field.options.filter(opt => !isOptionHidden(field, opt, fields, formState)).map(opt => ({ value: opt.label, label: opt.label }))}
                    value={formState[field.id]?.value || []}
                    onChange={(val) => handleMultiSelectChange(field, val)}
                    placeholder={field.placeholder || 'Select options'}
                  />
                  {formState[field.id]?.error && (
                    <div className="text-xs text-red-500 mt-1">{formState[field.id].error}</div>
                  )}
                </>
              )}
              {field.type === 'datepicker' && (
                <>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          'w-full justify-start text-left font-normal',
                          !formState[field.id]?.value && 'text-muted-foreground',
                        )}
                      >
                        <CalendarDays className="mr-2 h-4 w-4" />
                        {formState[field.id]?.value ? format(formState[field.id].value, 'PPP') : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={formState[field.id]?.value}
                        onSelect={date => {
                          setFormState(prev => ({
                            ...prev,
                            [field.id]: {
                              value: date,
                              touched: true,
                              error: field.required && !date ? 'This field is required' : ''
                            }
                          }));
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  {formState[field.id]?.error && (
                    <div className="text-xs text-red-500 mt-1">{formState[field.id].error}</div>
                  )}
                </>
              )}
              {field.type === 'timepicker' && (
                <>
                  <TimePicker
                    value={formState[field.id]?.value || ''}
                    onChange={time => {
                      setFormState(prev => ({
                        ...prev,
                        [field.id]: {
                          value: time,
                          touched: true,
                          error: field.required && !time ? 'This field is required' : ''
                        }
                      }));
                    }}
                    placeholder="Pick a time"
                  />
                  {formState[field.id]?.error && (
                    <div className="text-xs text-red-500 mt-1">{formState[field.id].error}</div>
                  )}
                </>
              )}
              {field.type === 'switch' && (
                <>
                  <Switch
                    checked={formState[field.id]?.value || false}
                    onCheckedChange={checked => {
                      setFormState(prev => ({
                        ...prev,
                        [field.id]: {
                          value: checked,
                          touched: true,
                          error: field.required && !checked ? 'This field is required' : ''
                        }
                      }));
                    }}
                  />
                  {formState[field.id]?.error && (
                    <div className="text-xs text-red-500 mt-1">{formState[field.id].error}</div>
                  )}
                </>
              )}
              {field.type === 'fileupload' && (
                <>
                  <ImgFile
                    value={formState[field.id]?.value || null}
                    onChange={file => {
                      setFormState(prev => ({
                        ...prev,
                        [field.id]: {
                          value: file,
                          touched: true,
                          error: field.required && !file ? 'This field is required' : ''
                        }
                      }));
                    }}
                    placeholder="Upload File"
                  />
                  {formState[field.id]?.error && (
                    <div className="text-xs text-red-500 mt-1">{formState[field.id].error}</div>
                  )}
                </>
          )}
        </div>
          )
        )
      ))}
      {/* Submit button for preview */}
      {fields.length > 0 && (
        <Button type="submit" className="w-full" disabled={!enableSubmit ? true : false}>
          Submit
        </Button>
      )}
    </form>
  );
};

export default FormPreview; 