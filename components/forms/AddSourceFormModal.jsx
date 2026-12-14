"use client";

import React, { useState } from 'react';
import { Dialog, DialogClose, DialogHeader, DialogTitle, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';

const AddSourceModal = ({ isOpen, onClose, onAddSource }) => {
  const [newSourceName, setNewSourceName] = useState('');
  const [newSourceStatus, setNewSourceStatus] = useState('active'); // Default status
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null); // State for handling potential errors

  // Handler for when the "Add Source" button is clicked
  const handleAddSourceConfirm = async () => {
    setError(null); // Clear previous errors
    if (!newSourceName.trim()) {
      setError('Source Name cannot be empty.');
      return;
    }

    setIsLoading(true);
    try {
      // Call the onAddSource prop function, which will handle the actual logic (e.g., API call)
      await onAddSource({ name: newSourceName, status: newSourceStatus });
      // If onAddSource completes successfully, close the modal and reset form
      onClose();
      setNewSourceName('');
      setNewSourceStatus('active');
    } catch (err) {
      console.error('Failed to add source:', err);
      setError('Failed to add source. Please try again.'); // Display a generic error message
      // You might want to get a more specific error message from 'err' if possible
    } finally {
      setIsLoading(false);
    }
  };

  // Handler for when the modal's open state changes (e.g., clicking outside or pressing Esc)
  const handleOpenChange = (open) => {
    if (!open) {
      onClose(); // Call the onClose prop when the modal is closed by the dialog itself
      // Optionally reset form state if modal is closed without submission
      setNewSourceName('');
      setNewSourceStatus('active');
      setError(null);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Source</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4"> {/* Added some padding */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="sourceName" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Source Name
            </Label>
            <Input
              id="sourceName"
              type="text"
              value={newSourceName}
              onChange={(e) => setNewSourceName(e.target.value)}
              placeholder="e.g., Website, Social Media, Referral"
              className="col-span-3" // Adjust styling as needed
            />
            {error && newSourceName.trim() === '' && (
              <p className="text-red-500 text-sm mt-1">{error}</p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="sourceStatus" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Status
            </Label>
            <Select
              value={newSourceStatus}
              onValueChange={setNewSourceStatus}
            >
              <SelectTrigger id="sourceStatus" className="w-[180px]"> {/* Adjusted width for clarity */}
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {error && newSourceName.trim() !== '' && ( // Show general error if not specific to name field
          <p className="text-red-500 text-sm">{error}</p>
        )}

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" onClick={() => {
              // Reset form state when closing with "Cancel" or "Close" button
              setNewSourceName('');
              setNewSourceStatus('active');
              setError(null);
            }}>
              Cancel
            </Button>
          </DialogClose>
          <Button onClick={handleAddSourceConfirm} disabled={isLoading || !newSourceName.trim()}>
            {isLoading ? 'Adding...' : 'Add Source'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddSourceModal;