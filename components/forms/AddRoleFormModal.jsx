"use client";

import React, { useState } from 'react';
import { Dialog, DialogClose, DialogHeader, DialogTitle, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';


const AddRoleModal = ({ isOpen, onClose, onAddRole }) => {
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleStatus, setNewRoleStatus] = useState('active'); // Default status
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null); // State for handling potential errors

  // Handler for when the "Add Role" button is clicked
  const handleAddRoleConfirm = async () => {
    setError(null); // Clear previous errors
    if (!newRoleName.trim()) {
      setError('Role Name cannot be empty.');
      return;
    }

    setIsLoading(true);
    try {
      // Call the onAddRole prop function, which will handle the actual logic (e.g., API call)
      await onAddRole({ name: newRoleName, status: newRoleStatus });
      // If onAddRole completes successfully, close the modal and reset form
      onClose();
      setNewRoleName('');
      setNewRoleStatus('active');
    } catch (err) {
      console.error('Failed to add role:', err);
      setError('Failed to add role. Please try again.'); // Display a generic error message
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
      setNewRoleName('');
      setNewRoleStatus('active');
      setError(null);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Role</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4"> {/* Added some padding */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="roleName" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Role Name
            </Label>
            <Input
              id="roleName"
              type="text"
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              placeholder="e.g., Administrator, Editor, Viewer"
              className="col-span-3" // Adjust styling as needed
            />
            {error && newRoleName.trim() === '' && (
              <p className="text-red-500 text-sm mt-1">{error}</p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="roleStatus" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Status
            </Label>
            <Select
              value={newRoleStatus}
              onValueChange={setNewRoleStatus}
            >
              <SelectTrigger id="roleStatus" className="w-[180px]"> {/* Adjusted width for clarity */}
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {error && newRoleName.trim() !== '' && ( // Show general error if not specific to name field
          <p className="text-red-500 text-sm">{error}</p>
        )}

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" onClick={() => {
              // Reset form state when closing with "Cancel" or "Close" button
              setNewRoleName('');
              setNewRoleStatus('active');
              setError(null);
              className="min-w-[74px]"
            }}>
              Cancel
            </Button>
          </DialogClose>
          <Button onClick={handleAddRoleConfirm} disabled={isLoading || !newRoleName.trim()} className="min-w-[74px]">
            {isLoading ? 'Adding...' : 'Add'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddRoleModal;