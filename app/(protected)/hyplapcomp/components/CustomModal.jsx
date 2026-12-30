'use client';

import { useState } from 'react';
import { RiCheckboxCircleFill } from '@remixicon/react';
import { toast } from 'sonner';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Container } from '@/components/common/container';
import { TOASTER_POSITION } from '@/config/settings.config';

export default function CustomModal() {
  const [open, setOpen] = useState(false);

  const handleConfirm = () => {
    toast.custom(
      () => (
        <Alert variant="mono" icon="success" close={false}>
          <AlertIcon>
            <RiCheckboxCircleFill />
          </AlertIcon>
          <AlertTitle>Confirmed successfully</AlertTitle>
        </Alert>
      ),
      {
        position: TOASTER_POSITION,
      },
    );
    setOpen(false); // Close modal after toast
  };

  return (
    <Container>
      <div className="flex flex-col gap-2 items-start h-50">
        <div>Modal component</div>
        <br />
        <Button onClick={() => setOpen(true)}>Open Modal</Button>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
                <DialogTitle>Welcome!</DialogTitle>
            </DialogHeader>

            <p className="text-sm text-muted-foreground">
              This is a reusable custom modal component.
            </p>

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Close</Button>
              </DialogClose>
              <Button onClick={handleConfirm}>Confirm</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Container>
  );
}
