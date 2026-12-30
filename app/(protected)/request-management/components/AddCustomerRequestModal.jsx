'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useGetWorkProfiles } from '@/data/request-form-api';
import { Button } from '@/components/ui/button';
import DialogContent, { Dialog, DialogBody, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


export default function AddCustomerRequestModal({ onClose, onSuccess }) {
  const [workProfileId, setWorkProfileId] = useState('');
  const { data, isLoading: workProfilesLoading } = useGetWorkProfiles();
  const router = useRouter();

  console.log(data);

  const workProfiles = data?.workprofiles || [];

  const handleSubmit = () => {
    if (workProfileId) {
      onSuccess?.(workProfileId);
      onClose();
      router.push(`/request-management/add?workProfileId=${workProfileId}`);
    }
  };

  return (
    <>
      <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add Customer Request</DialogTitle>
            <DialogDescription>
              Select a service to add a customer request.
            </DialogDescription>
          </DialogHeader>
          <DialogBody>
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">
                Select Service
              </label>
              <Select
                value={workProfileId}
                onValueChange={setWorkProfileId}
                disabled={workProfilesLoading}
              >
                <SelectTrigger className="w-64">
                  <SelectValue placeholder="Choose a service" />
                </SelectTrigger>
                <SelectContent>
                  {workProfiles.map((profile) => (
                    <SelectItem key={profile._id} value={profile._id}>
                      {profile.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!workProfileId || workProfilesLoading}
              >
                Add Request
              </Button>
            </div>
          </DialogBody>
        </DialogContent>
      </Dialog>
    </>
  );
}