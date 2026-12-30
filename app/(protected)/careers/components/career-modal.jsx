'use client';

import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useCreateCareer, useUpdateCareer } from '@/data/career-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { cn } from '@/lib/utils';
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
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinners';
import { Textarea } from '@/components/ui/textarea';
import { CareerSchema } from '../schemas/careerSchema';

const SummernoteEditor = dynamic(
  () => import('../../hyplapcomp/components/SummernoteEditor'),
  { ssr: false },
);

const CareerFormModal = ({
  open,
  resetFilters,
  onClose,
  career,
  mode = 'add',
}) => {
  const isEditMode = mode === 'edit';
  const createMutation = useCreateCareer();
  const updateMutation = useUpdateCareer();
  const isLoading = createMutation.isPending || updateMutation.isPending;

  const form = useForm({
    resolver: zodResolver(CareerSchema),
    defaultValues: {
      name: '',
      jobType: '',
      opening: '',
      experience: '',
      location: '',
      workMode: '',
      department: '',
      shortDescription: '',
      description: '',
      sequence: '',
      status: 'active',
    },
    mode: 'onChange',
  });

  // ── RBAC ──────────────────────────────────────────────────
  const { permissions } = usePermission();

  const canUpdate = permissions.includes('update-othermanagement-careers');
  const canAdd = permissions.includes('add-othermanagement-careers');

  useEffect(() => {
    if (open) {
      if (isEditMode && career) {
        form.reset({
          name: career.name || '',
          jobType: career.jobType || '',
          opening: career.opening || '',
          experience: career.experience || '',
          location: career.location || '',
          workMode: career.workMode || '',
          department: career.department || '',
          shortDescription: career.shortDescription || '',
          description: career.description || '',
          sequence: career.sequence || '',
          status: career.status ? 'active' : 'inactive',
        });
      } else {
        form.reset({
          name: '',
          jobType: '',
          opening: '',
          experience: '',
          location: '',
          workMode: '',
          department: '',
          shortDescription: '',
          description: '',
          sequence: '',
          status: 'active',
        });
      }
      form.clearErrors();
    }
  }, [open, career, isEditMode, form]);

  const handleSubmit = async (values) => {
    try {
      if (isEditMode) {
        await updateMutation.mutateAsync({
          id: career._id,
          ...values,
        });
      } else {
        await createMutation.mutateAsync(values);
      }
      resetFilters();
      onClose();
    } catch (error) {
      console.error('Operation failed:', error);
    }
  };

  // Job Type options
  const jobTypeOptions = [
    { value: 'Full Time', label: 'Full Time' },
    { value: 'Part Time', label: 'Part Time' },
    { value: 'Internship', label: 'Internship' },
  ];

  // Work Mode options
  const workModeOptions = [
    { value: 'remote', label: 'Remote' },
    { value: 'hybrid', label: 'Hybrid' },
    { value: 'onsite', label: 'Onsite' },
    { value: 'work from office', label: 'Work From Office' },
  ];

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit' : 'Add'} Career</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-6">
                {/* Name Field */}
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Name <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter Name"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="col-span-3">
                {/* Job Type Field */}
                <FormField
                  control={form.control}
                  name="jobType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Job Type <span className="text-red-500">*</span>
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={isLoading}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Job Type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {jobTypeOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="col-span-3">
                <FormField
                  control={form.control}
                  name="opening"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Opening <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          placeholder="Enter Opening"
                          {...field}
                          disabled={isLoading}
                          maxLength={5}
                          onInput={(e) => {
                            e.target.value = e.target.value
                              .replace(/\D/g, '')
                              .slice(0, 5);
                          }}
                          onChange={(e) => {
                            field.onChange(
                              e.target.value.replace(/\D/g, '').slice(0, 5),
                            );
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-4">
                {/* Experience Field */}
                <FormField
                  control={form.control}
                  name="experience"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Experience <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., 2-3 years"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-4">
                {/* Location Field */}
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter Location"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="col-span-4">
                {/* Sequence Field */}
                <FormField
                  control={form.control}
                  name="sequence"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Sequence <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="Enter Sequence"
                          {...field}
                          disabled={isLoading}
                          onInput={(e) => {
                            e.target.value = e.target.value.replace(/\D/g, '');
                          }}
                          onChange={(e) => {
                            const value = +e.target.value;
                            field.onChange(value);
                          }}
                          value={field.value === 0 ? '' : field.value}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-4">
                {/* Work Mode Field */}
                <FormField
                  control={form.control}
                  name="workMode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Work Mode <span className="text-red-500">*</span>
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={isLoading}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Work Mode" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {workModeOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="col-span-4">
                {/* Department Field */}
                <FormField
                  control={form.control}
                  name="department"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Department <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter Department"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="col-span-4">
                {/* Status Field */}
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Status <span className="text-red-500">*</span>
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={isLoading}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="inactive">Inactive</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="col-span-12">
              {/* Short Description Field */}
              <FormField
                control={form.control}
                name="shortDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Short Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter Short Description"
                        {...field}
                        disabled={isLoading}
                        className="w-full min-h-[40px]"
                        rows={2}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Description Field - Full Width (Required) */}
            <div className="col-span-12">
              <Label htmlFor="description">
                Description <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="description"
                control={form.control}
                render={({
                  field: { onChange, value, onBlur },
                  fieldState: { error },
                }) => (
                  <>
                    <SummernoteEditor
                      id="description"
                      placeholder="Add Description"
                      value={value || ''}
                      onChange={onChange}
                      onBlur={onBlur}
                      className={cn(error && 'border-red-500')}
                    />
                    {error && (
                      <p className="text-sm text-red-500 mt-1">
                        {error.message}
                      </p>
                    )}
                  </>
                )}
              />
            </div>

            <DialogFooter>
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
              {canAdd && !isEditMode && (
                <Button
                  type="submit"
                  disabled={!form.formState.isValid || isLoading}
                  className="min-w-[74px]"
                >
                  {isLoading && (
                    <Spinner className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {isLoading ? 'Adding...' : 'Add'}
                </Button>
              )}
              {canUpdate && isEditMode && (
                <Button
                  type="submit"
                  disabled={!form.formState.isValid || isLoading}
                  className="min-w-[74px]"
                >
                  {isLoading && (
                    <Spinner className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </Button>
              )}
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default CareerFormModal;
