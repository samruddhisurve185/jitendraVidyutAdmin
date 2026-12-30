'use client';

import React, { useState, useMemo } from 'react';
import { Select, SelectTrigger, SelectContent, SelectItem } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, HelpCircle, CheckSquare, ChevronDown, CircleCheck, Layers, EllipsisVertical } from 'lucide-react';
import MultiSelect from '@/components/ui/MultiSelect';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

/**
 * ConditionalBuilder - A single component for building conditional logic in the form builder.
 * UI and logic follow best practices and your requirements.
 *
 * Props:
 * - questions: Array of all form questions (with id, label, type, options)
 * - onChange: Callback with the updated conditionals array
 * - value: Current array of conditionals (optional, for controlled usage)
 */
const OPERATOR_OPTIONS = [
  { value: 'is', label: 'Is', needsValue: true, multi: false },
  { value: 'is_not', label: 'Is not', needsValue: true, multi: false },
  { value: 'is_empty', label: 'Is empty', needsValue: false },
  { value: 'is_not_empty', label: 'Is not empty', needsValue: false },
  { value: 'contains', label: 'Contains', needsValue: true, multi: true, multiValueOnly: true },
  { value: 'is_every_of', label: 'Is every of', needsValue: true, multi: true, multiValueOnly: true },
  { value: 'is_not_any_of', label: 'Is not any of', needsValue: true, multi: true }
];

const ACTION_OPTIONS = [
  { value: 'show', label: 'Show blocks' },
  { value: 'hide', label: 'Hide blocks' },
];

// Helper: Get only questions that support conditional logic
const CONDITIONAL_TYPES = ['checkbox', 'dropdown', 'radio', 'multiselect', 'masterRadio', 'masterCheckbox'];

const ConditionalBuilder = ({ questions = [], value = [], onChange }) => {
  // Local state for conditionals (now an array of conditional blocks)
  const [conditionals, setConditionals] = useState(value.length ? value : [getEmptyConditionalBlock()]);

  // Helper to update parent when conditionals change
  const updateConditionals = (newConds) => {
    setConditionals(newConds);
    if (onChange) onChange(newConds);
  };

  // Helper: Get an empty conditional block structure
  function getEmptyConditionalBlock() {
    return {
      when: [getEmptyWhenClause(questions)],
      then: [getEmptyThenAction()],
    };
  }

  // Helper: Get an empty 'when' clause
  function getEmptyWhenClause(questions, isFirst = true) {
    const firstQ = questions.find(q => CONDITIONAL_TYPES.includes(q.type));
    const base = {
      questionId: firstQ ? firstQ.id : '', // This will be temp-field-{sequence}
      operator: 'is',
      value: '',
    };
    if (isFirst) {
      return base;
    }
    return { logicalOperator: 'AND', ...base };
  }

  // Helper: Get an empty 'then' action
  function getEmptyThenAction() {
    return {
      action: 'show',
      targets: [],
    };
  }

  // Helper: Get options for a question (by id)
  const getQuestionOptions = (qid) => {
    const q = questions.find(q => q.id === qid);
    return q && Array.isArray(q.options) ? q.options : [];
  };

  // Helper: Get label for a question (by id)
  const getQuestionLabel = (qid) => {
    const q = questions.find(q => q.id === qid);
    return q ? q.label : '';
  };

  // Helper: Get question by temp ID
  const getQuestionByTempId = (tempId) => {
    return questions.find(q => q.id === tempId);
  };

  // Helper: Get question index by temp ID
  const getQuestionIndexByTempId = (tempId) => {
    return questions.findIndex(q => q.id === tempId);
  };

  // Handler for changing a field within a when/then clause
  const handleChange = (blockIndex, clauseType, clauseIndex, key, val) => {
    const newConds = [...conditionals];
    const block = newConds[blockIndex];
    const clause = block[clauseType][clauseIndex];

    // Update the specific key
    clause[key] = val;

    // If question or operator changes, reset value
    if (clauseType === 'when' && (key === 'questionId' || key === 'operator')) {
      clause.value = Array.isArray(clause.value) ? [] : '';
    }

    // Enforce all logical operators in a block are the same (AND/OR)
    if (clauseType === 'when' && key === 'logicalOperator' && block.when.length > 1) {
      // If the first logicalOperator is changed, update all others
      if (clauseIndex === 1) {
        // The first logicalOperator is always at index 1 (since index 0 has no logicalOperator)
        const newOp = val;
        for (let i = 1; i < block.when.length; i++) {
          block.when[i].logicalOperator = newOp;
        }
      }
    }

    // If the first logicalOperator is changed, update all others and disable their dropdowns
    if (clauseType === 'when' && key === 'logicalOperator' && clauseIndex > 0) {
      const newOp = val;
      for (let i = 1; i < block.when.length; i++) {
        block.when[i].logicalOperator = newOp;
      }
    }

    updateConditionals(newConds);
  };

  // Handlers for adding/removing clauses
  const addClause = (blockIndex, clauseType) => {
    const newConds = [...conditionals];
    if (clauseType === 'when') {
      newConds[blockIndex].when.push(getEmptyWhenClause(questions, false));
    } else {
      newConds[blockIndex].then.push(getEmptyThenAction());
    }
    updateConditionals(newConds);
  };

  const removeClause = (blockIndex, clauseType, clauseIndex) => {
    const newConds = [...conditionals];
    newConds[blockIndex][clauseType].splice(clauseIndex, 1);
    // Ensure there's always at least one clause
    if (newConds[blockIndex][clauseType].length === 0) {
      if (clauseType === 'when') {
        newConds[blockIndex].when.push(getEmptyWhenClause(questions, true));
      } else {
        newConds[blockIndex].then.push(getEmptyThenAction());
      }
    }
    // If we removed the first 'when' clause, make the new first one a "base" clause
    if (clauseType === 'when' && clauseIndex === 0 && newConds[blockIndex].when.length > 0) {
      delete newConds[blockIndex].when[0].logicalOperator;
    }
    updateConditionals(newConds);
  };

  // Memoized list of all possible targets (all questions, with options for multi-option types)
  const allTargets = useMemo(() => {
    let targets = [];
    questions.forEach(q => {
      // Add the question itself as a target
      targets.push({
        value: q.id,
        label: q.label,
        type: 'question',
      });
      // If the question has options, add each option as a target
      if (CONDITIONAL_TYPES.includes(q.type) && Array.isArray(q.options)) {
        q.options.forEach(opt => {
          if (opt && opt.label) { // Ensure the option is not an empty string
            targets.push({
              value: `${q.id}::${opt.label}`,
              label: opt.label, // Just the option label, not the full question
              type: q.type, // The type of the parent question
            });
          }
        });
      }
    });
    return targets;
  }, [questions]);

  // Helper to get the correct icon for a target in the dropdown
  const getTargetIcon = (type) => {
    switch (type) {
      case 'question': return <HelpCircle className="w-4 h-4 mr-2 flex-shrink-0" />;
      case 'checkbox': return <CheckSquare className="w-4 h-4 mr-2 flex-shrink-0" />;
      case 'dropdown': return <ChevronDown className="w-4 h-4 mr-2 flex-shrink-0" />;
      case 'radio': return <CircleCheck className="w-4 h-4 mr-2 flex-shrink-0" />;
      case 'multiselect': return <Layers className="w-4 h-4 mr-2 flex-shrink-0" />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      {conditionals.map((condBlock, blockIndex) => (
        <div key={blockIndex} className="flex flex-col gap-2 border rounded p-4 relative bg-muted/30">

          {/* --- WHEN Clauses --- */}
          {condBlock.when.map((whenClause, whenIndex) => {
            const currentQ = questions.find(q => q.id === whenClause.questionId);
            // Filter operators based on question type
            const availableOperators = OPERATOR_OPTIONS.filter(op => {
              if (!op.multiValueOnly) return true;
              // Only show multiValueOnly operators for checkbox and multiselect
              return currentQ && (currentQ.type === 'checkbox' || currentQ.type === 'multiselect');
            });
            const currentOp = availableOperators.find(op => op.value === whenClause.operator) || availableOperators[0];
            const valueOptions = currentQ ? (currentQ.options || []) : [];
            const showValueSelect = currentOp.needsValue;
            const isMulti = currentOp.multi;

            // Determine if logicalOperator dropdown should be disabled
            let disableLogicalOp = false;
            if (whenIndex > 1 && condBlock.when.length > 1) {
              // If the first logicalOperator is set, disable all others
              const firstOp = condBlock.when[1]?.logicalOperator;
              if (firstOp) disableLogicalOp = true;
            }

            return (
              <div key={whenIndex} className="flex flex-wrap items-start gap-2">
                {whenIndex === 0 ? (
                  <span className="font-semibold">When</span>
                ) : (
                  <Select
                    value={whenClause.logicalOperator}
                    onValueChange={val => handleChange(blockIndex, 'when', whenIndex, 'logicalOperator', val)}
                    disabled={disableLogicalOp}
                  >
                    <SelectTrigger size="md" className="w-auto min-w-[80px]">
                      <span className="truncate">{whenClause.logicalOperator}</span>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AND">And</SelectItem>
                      <SelectItem value="OR">Or</SelectItem>
                    </SelectContent>
                  </Select>
                )}

                {/* Question Dropdown */}
                <Select value={whenClause.questionId || ''} onValueChange={val => handleChange(blockIndex, 'when', whenIndex, 'questionId', val)}>
                  <SelectTrigger size="md" className="w-full sm:w-auto flex-1 min-w-[150px]"><span className="truncate">{getQuestionLabel(whenClause.questionId) || 'Select question'}</span></SelectTrigger>
                  <SelectContent>
                    {questions.filter(q => CONDITIONAL_TYPES.includes(q.type)).map(q => q.id ? <SelectItem key={q.id} value={q.id}>{q.label}</SelectItem> : null)}
                  </SelectContent>
                </Select>

                {/* Operator Dropdown - Now using filtered operators */}
                <Select
                  value={whenClause.operator || ''}
                  onValueChange={val => handleChange(blockIndex, 'when', whenIndex, 'operator', val)}
                >
                  <SelectTrigger size="md" className="w-full sm:w-auto flex-1 min-w-[120px]">
                    <span className="truncate">{currentOp.label || 'Select operator'}</span>
                  </SelectTrigger>
                  <SelectContent>
                    {availableOperators.map(op =>
                      op.value ? <SelectItem key={op.value} value={op.value}>{op.label}</SelectItem> : null
                    )}
                  </SelectContent>
                </Select>

                {/* Value Select */}
                {showValueSelect && (
                  isMulti ? (
                    <div className="w-full sm:w-auto flex-1 min-w-[150px]">
                      <MultiSelect
                        options={valueOptions.map(opt => ({ value: opt.label, label: opt.label }))}
                        value={Array.isArray(whenClause.value) ? whenClause.value : []}
                        onChange={arr => handleChange(blockIndex, 'when', whenIndex, 'value', arr)}
                        placeholder="Select value(s)"
                      />
                    </div>
                  ) : (
                    <Select value={typeof whenClause.value === 'string' ? whenClause.value : ''} onValueChange={val => handleChange(blockIndex, 'when', whenIndex, 'value', val)}>
                      <SelectTrigger size="md" className="w-full sm:w-auto flex-1 min-w-[150px]"><span className="truncate">{whenClause.value || 'Select value'}</span></SelectTrigger>
                      <SelectContent>
                        {valueOptions.map((opt, index) => opt && opt.label ? <SelectItem key={`${opt.label}-${index}`} value={opt.label}>{opt.label}</SelectItem> : null)}
                      </SelectContent>
                    </Select>
                  )
                )}

                {/* Action Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="icon" variant="ghost"><EllipsisVertical size={18} /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onSelect={() => addClause(blockIndex, 'when')}>Add condition</DropdownMenuItem>
                    {condBlock.when.length > 1 && <DropdownMenuItem onSelect={() => removeClause(blockIndex, 'when', whenIndex)}>Remove</DropdownMenuItem>}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            );
          })}

          {/* --- THEN Clauses --- */}
          {condBlock.then.slice(0, 1).map((thenClause, thenIndex) => (
            <div key={thenIndex} className="flex flex-wrap items-start gap-2">
              <span className="font-semibold">Then</span>

              {/* Action Dropdown */}
              <Select value={thenClause.action || ''} onValueChange={val => handleChange(blockIndex, 'then', thenIndex, 'action', val)}>
                <SelectTrigger size="md" className="w-full sm:w-auto flex-1 min-w-[120px]"><span className="truncate">{ACTION_OPTIONS.find(a => a.value === thenClause.action)?.label || 'Select action'}</span></SelectTrigger>
                <SelectContent>
                  {ACTION_OPTIONS.map(a => a.value ? <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem> : null)}
                </SelectContent>
              </Select>

              {/* Target Dropdown */}
              <div className="w-full sm:w-auto flex-1 min-w-[150px]">
                <MultiSelect
                  options={allTargets.map(t => ({ value: t.value, label: t.label, icon: getTargetIcon(t.type) }))}
                  value={Array.isArray(thenClause.targets) ? thenClause.targets : []}
                  onChange={arr => handleChange(blockIndex, 'then', thenIndex, 'targets', arr)}
                  placeholder="Select blocks"
                  itemRenderer={(item) => <div className="flex items-center">{item.icon}<span className="truncate">{item.label}</span></div>}
                />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

export default ConditionalBuilder; 