'use client';

import { useEffect } from 'react';
import { useUpdateEnquiryStatus } from '@/data/enquiry-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { usePermission } from '@/hooks/use-permission';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinners';
import { Textarea } from '@/components/ui/textarea';
import {
  ENQUIRY_NO_FOLLOWUP_STATUSES,
  ENQUIRY_STATUSES,
  EnquiryStatusUpdateSchema,
} from '../schemas/enquirySchema';

const formatDatetimeLocalValue = (value) => {
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(
    parsed.getDate(),
  )}T${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`;
};

const UpdateStatusModal = ({ open, onClose, enquiry, resetFilters }) => {
  const updateStatusMutation = useUpdateEnquiryStatus();
  const isLoading = updateStatusMutation.isPending;

  const { permissions } = usePermission();
  const canUpdate = permissions.includes(
    'update-othermanagement-websiteenquiries',
  );

  const form = useForm({
    resolver: zodResolver(EnquiryStatusUpdateSchema),
    defaultValues: {
      status: '',
      followupdate: '',
      adminRemark: '',
    },
    mode: 'onChange',
  });

  const selectedStatus = form.watch('status');
  const isFollowupDisabled =
    ENQUIRY_NO_FOLLOWUP_STATUSES.includes(selectedStatus);

  useEffect(() => {
    if (!open) return;

    form.reset({
      status: '',
      followupdate: '',
      adminRemark: '',
    });
    form.clearErrors();
  }, [open, enquiry, form]);

  const handleSubmit = async (values) => {
    if (!enquiry?._id) return;
    const disableFollowup = ENQUIRY_NO_FOLLOWUP_STATUSES.includes(
      values.status,
    );
    try {
      await updateStatusMutation.mutateAsync({
        id: enquiry._id,
        status: values.status,
        followupdate:
          disableFollowup || !values.followupdate
            ? null
            : new Date(values.followupdate).toISOString(),
        adminRemark: values.adminRemark || '',
      });
      resetFilters?.();
      onClose();
    } catch (error) {
      console.error('Failed to update enquiry status:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>Update Enquiry Status</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            <div className="grid grid-cols-12 gap-5">
              <div className={isFollowupDisabled ? 'col-span-12' : 'col-span-6'}>
                {/* Status Dropdown */}
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Status <span className="text-red-500">*</span>
                      </FormLabel>
                      <Select
                        onValueChange={(val) => {
                          field.onChange(val);
                          if (ENQUIRY_NO_FOLLOWUP_STATUSES.includes(val)) {
                            form.setValue('followupdate', '', {
                              shouldValidate: true,
                            });
                          }
                        }}
                        value={field.value}
                        disabled={isLoading}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {ENQUIRY_STATUSES.map((statusOption) => (
                            <SelectItem key={statusOption} value={statusOption}>
                              {statusOption}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              {!isFollowupDisabled && (
                <div className="col-span-6">
                  {/* Follow Up Date */}
                  <FormField
                    control={form.control}
                    name="followupdate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Follow Up Date</FormLabel>
                        <FormControl>
                          <Input
                            type="datetime-local"
                            min={formatDatetimeLocalValue(new Date())}
                            {...field}
                            disabled={isLoading}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}
            </div>

            {/* Admin Remark */}
            <FormField
              control={form.control}
              name="adminRemark"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Admin Remark</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter admin remark"
                      className="min-h-[90px]"
                      maxLength={1000}
                      {...field}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="mt-4">
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isLoading}
                  className="min-w-[74px]"
                >
                  Cancel
                </Button>
              </DialogClose>
              {canUpdate && (
                <Button
                  type="submit"
                  disabled={!form.formState.isValid || isLoading}
                  className="min-w-[74px]"
                >
                  {isLoading && (
                    <Spinner className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {isLoading ? 'Updating...' : 'Update Status'}
                </Button>
              )}
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default UpdateStatusModal;
