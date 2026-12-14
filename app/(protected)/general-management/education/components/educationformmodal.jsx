'use client';

import React, { useEffect, useState } from 'react';
import { Dialog, DialogClose, DialogHeader, DialogTitle, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react'; // For error icon

const EducationFormModal = ({ isOpen, onClose, onSubmit, initialData, isLoading }) => {
  const [educationDetails, setEducationDetails] = useState('');
  const [error, setError] = useState(null);

  // Use useEffect to update form fields when initialData changes (for edit mode)
  useEffect(() => {
    if (isOpen && initialData) {
      setEducationDetails(initialData.details);
      setError(null); // Clear errors when modal opens for edit
    } else if (isOpen && !initialData) {
      // Clear fields when modal opens for add
      setEducationDetails('');
      setError(null);
    }
  }, [isOpen, initialData]);

  // Handler for when the "Save" button is clicked
  const handleSaveConfirm = async () => {
    setError(null); // Clear previous errors
    if (!educationDetails.trim()) {
      setError('Education Details cannot be empty.');
      return;
    }

    try {
      // Pass the data up to the parent component's onSubmit function
      // Include id if it's an edit operation
      await onSubmit({
        id: initialData?.id, // Will be undefined/null for add operations
        details: educationDetails,
      });
      // Parent component (EducationManagement) will handle closing the modal and resetting state on success
    } catch (err) {
      // Error handling is largely done in the parent's onSubmit, but we can set a local error too
      console.error('Failed to save education details:', err);
      setError('Failed to save education. Please try again.');
    }
  };

  // Handler for when the modal's open state changes (e.g., clicking outside or pressing Esc)
  const handleOpenChange = (open) => {
    if (!open) {
      onClose(); // Call the onClose prop when the modal is closed by the dialog itself
      // Reset form state to ensure it's clean for the next open
      setEducationDetails('');
      setError(null);
    }
  };

  // Determine modal title and button text based on initialData presence
  const isEditMode = !!initialData;
  const modalTitle = isEditMode ? 'Edit Education Entry' : 'Add New Education';
  const buttonText = isLoading ? (isEditMode ? 'Updating...' : 'Adding...') : (isEditMode ? 'Update Education' : 'Add Education');

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{modalTitle}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="educationDetails" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Education Details
            </Label>
            <Input
              id="educationDetails"
              type="text"
              value={educationDetails}
              onChange={(e) => setEducationDetails(e.target.value)}
              placeholder="e.g., Bachelor of Technology, High School Diploma"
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
              setEducationDetails('');
              setError(null);
            }} disabled={isLoading}>
              Cancel
            </Button>
          </DialogClose>
          <Button onClick={handleSaveConfirm} disabled={isLoading || !educationDetails.trim()}>
            {buttonText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EducationFormModal;