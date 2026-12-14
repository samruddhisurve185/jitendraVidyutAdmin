'use client';
import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

// Edit a single field's properties
const FieldEditor = ({ field, onSave, onCancel }) => {
  // Local state for editing
  const [label, setLabel] = useState(field.label || '');
  const [placeholder, setPlaceholder] = useState(field.placeholder || '');
  const [options, setOptions] = useState((field.options || []).join(', '));
  const [required, setRequired] = useState(!!field.required);

  // Save changes
  const handleSave = () => {
    onSave({
      ...field,
      label,
      placeholder: field.type === 'input' || field.type === 'textarea' ? placeholder : '',
      options: (field.type === 'checkbox' || field.type === 'dropdown') ? options.split(',').map(o => o.trim()).filter(Boolean) : [],
      required,
    });
  };

  return (
    <div className="border rounded p-4 bg-white shadow-md max-w-md mx-auto">
      <h3 className="text-lg font-semibold mb-4">Edit Field</h3>
      <div className="space-y-4">
        {/* Label */}
        <div>
          <Label htmlFor="edit-label">Label</Label>
          <Input id="edit-label" value={label} onChange={e => setLabel(e.target.value)} className="mt-1" />
        </div>
        {/* Placeholder for input/textarea */}
        {(field.type === 'input' || field.type === 'textarea') && (
          <div>
            <Label htmlFor="edit-placeholder">Placeholder</Label>
            <Input id="edit-placeholder" value={placeholder} onChange={e => setPlaceholder(e.target.value)} className="mt-1" />
          </div>
        )}
        {/* Options for checkbox/dropdown */}
        {(field.type === 'checkbox' || field.type === 'dropdown') && (
          <div>
            <Label htmlFor="edit-options">Options (comma separated)</Label>
            <Input id="edit-options" value={options} onChange={e => setOptions(e.target.value)} className="mt-1" />
          </div>
        )}
        {/* Required */}
        <div className="flex items-center gap-1">
          <Checkbox id="edit-required" checked={required} onCheckedChange={setRequired} />
          <Label htmlFor="edit-required">Required</Label>
        </div>
        {/* Actions */}
        <div className="flex gap-2 mt-4">
          <Button onClick={handleSave} disabled={!label.trim()}>Save</Button>
          <Button variant="outline" onClick={onCancel}>Cancel</Button>
        </div>
      </div>
    </div>
  );
};

export default FieldEditor; 