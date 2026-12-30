'use client';

import { useEffect } from 'react';
import {
  useCreateEnquiry,
  useGetEnquiryServiceOptions,
} from '@/data/enquiry-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import PhoneInput, {
  isValidPhoneNumber,
  parsePhoneNumber,
} from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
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
import { ENQUIRY_STATUSES, EnquiryAddSchema } from '../schemas/enquirySchema';

// Add more ISO 3166-1 alpha-2 country codes here whenever needed (e.g. 'US', 'GB', 'AE')
const ALLOWED_COUNTRIES = ['AU', 'CA', 'IN'];

const AddEnquiryModal = ({ open, onClose, resetFilters }) => {
  const createMutation = useCreateEnquiry();
  const isLoading = createMutation.isPending;
  const { data: serviceOptions = [], isLoading: isServicesLoading } =
    useGetEnquiryServiceOptions();

  const { permissions } = usePermission();
  const canAdd = permissions.includes('add-othermanagement-websiteenquiries');

  const form = useForm({
    resolver: zodResolver(EnquiryAddSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      countryCode: '+91',
      phone: '',
      email: '',
      serviceId: '',
      subject: '',
      consentFlag: true,
      message: '',
      status: 'New',
      followupdate: '',
      adminRemark: '',
    },
    mode: 'onChange',
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      firstName: '',
      lastName: '',
      countryCode: '+91',
      phone: '',
      email: '',
      serviceId: '',
      subject: '',
      consentFlag: true,
      message: '',
      status: 'New',
      followupdate: '',
      adminRemark: '',
    });
    form.clearErrors();
  }, [open, form]);

  const handleSubmit = async (values) => {
    try {
      const parsedPhone = parsePhoneNumber(values.phone || '');
      if (!parsedPhone || !isValidPhoneNumber(values.phone || '')) {
        form.setError('phone', {
          type: 'manual',
          message: 'Please enter valid phone number',
        });
        return;
      }

      const nationalPhone = String(parsedPhone.nationalNumber || '');
      const countryCode = `+${parsedPhone.countryCallingCode}`;

      await createMutation.mutateAsync({
        ...values,
        phone: nationalPhone,
        countryCode,
        consentFlag: true,
        followupdate: values.followupdate
          ? new Date(values.followupdate).toISOString()
          : null,
      });
      resetFilters?.();
      onClose();
    } catch (error) {
      console.error('Failed to add enquiry:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[660px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Website Enquiry</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 sm:col-span-6">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        First Name <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter first name"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-12 sm:col-span-6">
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Last Name <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter last name"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 sm:col-span-6">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Phone <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <PhoneInput
                          id="enquiry-phone"
                          value={field.value || ''}
                          onChange={(value) => {
                            const val = value || '';
                            field.onChange(val);
                            const parsed = val ? parsePhoneNumber(val) : null;
                            const code = parsed?.countryCallingCode
                              ? `+${parsed.countryCallingCode}`
                              : '';
                            if (code) {
                              form.setValue('countryCode', code, {
                                shouldValidate: true,
                                shouldTouch: true,
                              });
                            }
                          }}
                          onBlur={field.onBlur}
                          international
                          countries={ALLOWED_COUNTRIES}
                          defaultCountry="IN"
                          countryCallingCodeEditable={false}
                          disabled={isLoading}
                          className="flex h-9 w-full items-center rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 [&_.PhoneInputInput]:w-full [&_.PhoneInputInput]:bg-transparent [&_.PhoneInputInput]:outline-none"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-12 sm:col-span-6">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="Enter email"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <FormField
              control={form.control}
              name="serviceId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Subject / Service <span className="text-red-500">*</span>
                  </FormLabel>
                  <Select
                    onValueChange={(value) => {
                      field.onChange(value);
                      const selectedService = serviceOptions.find(
                        (s) => String(s._id) === String(value),
                      );
                      form.setValue('subject', selectedService?.title || '');
                    }}
                    value={field.value || ''}
                    disabled={isLoading || isServicesLoading}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue
                          placeholder={
                            isServicesLoading
                              ? 'Loading services...'
                              : 'Select service'
                          }
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {serviceOptions.map((srv) => (
                        <SelectItem key={srv._id} value={String(srv._id)}>
                          {srv.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Message <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter enquiry message"
                      className="min-h-[90px]"
                      {...field}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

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
              {canAdd && (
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
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default AddEnquiryModal;
