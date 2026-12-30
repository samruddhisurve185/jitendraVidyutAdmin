'use client';

import React, { useEffect, useState } from 'react';
import { Dialog, DialogClose, DialogHeader, DialogTitle, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react'; // For error icon

const NannyServiceableAgeFormModal = ({ isOpen, onClose, onSubmit, initialData, isLoading }) => {
  const [ageRange, setAgeRange] = useState('');
  const [error, setError] = useState(null);

  // Use useEffect to update form fields when initialData changes (for edit mode)
  useEffect(() => {
    if (isOpen && initialData) {
      setAgeRange(initialData.range);
      setError(null); // Clear errors when modal opens for edit
    } else if (isOpen && !initialData) {
      // Clear fields when modal opens for add
      setAgeRange('');
      setError(null);
    }
  }, [isOpen, initialData]);

  // Handler for when the "Save" button is clicked
  const handleSaveConfirm = async () => {
    setError(null); // Clear previous errors
    if (!ageRange.trim()) {
      setError('Age Range cannot be empty.');
      return;
    }

    try {
      // Pass the data up to the parent component's onSubmit function
      // Include id if it's an edit operation
      await onSubmit({
        id: initialData?.id, // Will be undefined/null for add operations
        range: ageRange,
      });
      // Parent component (NannyServiceableAgeManagement) will handle closing the modal and resetting state on success
    } catch (err) {
      // Error handling is largely done in the parent's onSubmit, but we can set a local error too
      console.error('Failed to save age range:', err);
      setError('Failed to save age range. Please try again.');
    }
  };

  // Handler for when the modal's open state changes (e.g., clicking outside or pressing Esc)
  const handleOpenChange = (open) => {
    if (!open) {
      onClose(); // Call the onClose prop when the modal is closed by the dialog itself
      // Reset form state to ensure it's clean for the next open
      setAgeRange('');
      setError(null);
    }
  };

  // Determine modal title and button text based on initialData presence
  const isEditMode = !!initialData;
  const modalTitle = isEditMode ? 'Edit Nanny Serviceable Age' : 'Add New Nanny Serviceable Age';
  const buttonText = isLoading ? (isEditMode ? 'Updating...' : 'Adding...') : (isEditMode ? 'Update Age Range' : 'Add Age Range');

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{modalTitle}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="ageRange" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Age Range
            </Label>
            <Input
              id="ageRange"
              type="text"
              value={ageRange}
              onChange={(e) => setAgeRange(e.target.value)}
              placeholder="e.g., 0-1 Year (Infant), 1-3 Years (Toddler)"
              className="col-span-3"
              disabled={isLoading} // Disable input when loading
            />
            {error && (
              <p className="text-red-500 text-sm mt-1 flex items-center">
                <AlertCircle className="size-4 mr-1" /> {error}
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" onClick={() => {
              // Reset form state when closing with "Cancel" or "Close" button
              setAgeRange('');
              setError(null);
            }} disabled={isLoading}>
              Cancel
            </Button>
          </DialogClose>
          <Button onClick={handleSaveConfirm} disabled={isLoading || !ageRange.trim()}>
            {buttonText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default NannyServiceableAgeFormModal;