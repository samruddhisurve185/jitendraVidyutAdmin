// 'use client'

// import { useEffect } from 'react'
// import { zodResolver } from '@hookform/resolvers/zod'
// import { useForm } from 'react-hook-form'
// import { PincodeSchema } from '../schemas/pincodeSchema'
// import { Button } from '@/components/ui/button'
// import {
//   Dialog,
//   DialogContent,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
//   DialogClose
// } from '@/components/ui/dialog'
// import {
//   Form,
//   FormControl,
//   FormField,
//   FormItem,
//   FormLabel,
//   FormMessage
// } from '@/components/ui/form'
// import { Input } from '@/components/ui/input'
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue
// } from '@/components/ui/select'
// import { Spinner } from '@/components/ui/spinners'
// import { useCreatePincode, useUpdatePincode } from '@/data/pincode-api'
// import { toast } from 'sonner'
// import {
//   Alert,
//   AlertDescription,
//   AlertIcon,
//   AlertTitle
// } from '@/components/ui/alert'
// import { TOASTER_POSITION } from '@/config/settings.config'
// import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react'

// const PincodeFormModal = ({
//   open,
//   onClose,
//   pincode,
//   mode = 'add'
// }) => {
//   const isEditMode = mode === 'edit'

//   // API mutations
//   const createMutation = useCreatePincode()
//   const updateMutation = useUpdatePincode()
//   const isLoading = createMutation.isPending || updateMutation.isPending

//   // Form setup
//   const form = useForm({
//     resolver: zodResolver(PincodeSchema),
//     defaultValues: {
//       pinCode: '',
//       pincodeCategory: '',
//       status: 'inactive' // Default to inactive like FAQ module
//     }
//   })

//   // Reset form when opening/closing or pincode changes
//   useEffect(() => {
//     if (open) {
//       form.reset({
//         pinCode: pincode?.pincode || '',
//         pincodeCategory: pincode?.category || '',
//         status: pincode?.status ? 'active' : 'inactive'
//       })
//     }
//   }, [open, pincode, form])

//   const handleSubmit = async (data) => {
//     try {
//       if (isEditMode) {
//         await updateMutation.mutateAsync({
//           id: pincode._id,
//           ...data
//         })
//         toast.custom(
//           (t) => (
//             <Alert variant="mono" icon="success"  className="w-80">
//               <AlertIcon><RiCheckboxCircleFill /></AlertIcon>
//               <AlertTitle>Pincode updated successfully!</AlertTitle>
//             </Alert>
//           ),
//           { position: TOASTER_POSITION }
//         )
//       } else {
//         await createMutation.mutateAsync(data)
//         toast.custom(
//           (t) => (
//             <Alert variant="mono" icon="success"  className="w-80">
//               <AlertIcon><RiCheckboxCircleFill /></AlertIcon>
//               <AlertTitle>Pincode added successfully!</AlertTitle>
//             </Alert>
//           ),
//           { position: TOASTER_POSITION }
//         )
//       }
//       onClose()
//     } catch (error) {
//       console.error('Failed to save pincode:', error)
//       toast.custom(
//         (t) => (
//           <Alert variant="mono" icon="error"  className="w-80">
//             <AlertIcon><RiErrorWarningFill /></AlertIcon>
//             <AlertTitle>
//               {isEditMode ? 'Failed to update pincode' : 'Failed to add pincode'}
//             </AlertTitle>
//             <AlertDescription className="mt-1">
//               {error.response?.data?.message || 'Please try again'}
//             </AlertDescription>
//           </Alert>
//         ),
//         { position: TOASTER_POSITION, duration: 5000 }
//       )
//     }
//   }

//   return (
//     <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
//       <DialogContent className="sm:max-w-[425px]">
//         <DialogHeader>
//           <DialogTitle>
//             {isEditMode ? 'Edit Pincode' : 'Add New Pincode'}
//           </DialogTitle>
//         </DialogHeader>

//         <Form {...form}>
//           <form
//             onSubmit={form.handleSubmit(handleSubmit)}
//             className="space-y-4"
//           >
//             {/* Pincode Field */}
//             <FormField
//               control={form.control}
//               name="pinCode"
//               render={({ field }) => (
//                 <FormItem>
//                   <FormLabel>Pincode <span className="text-red-500">*</span></FormLabel>
//                   <FormControl>
//                     <Input
//                       placeholder="Enter 6-digit pincode"
//                       {...field}
//                       onChange={(e) => {
//                         const value = e.target.value.replace(/\D/g, '').slice(0, 6)
//                         field.onChange(value)
//                       }}
//                     />
//                   </FormControl>
//                   <FormMessage />
//                 </FormItem>
//               )}
//             />

//             {/* Category Field */}
//             <FormField
//               control={form.control}
//               name="pincodeCategory"
//               render={({ field }) => (
//                 <FormItem>
//                   <FormLabel>Category <span className="text-red-500">*</span></FormLabel>
//                   <Select
//                     onValueChange={field.onChange}
//                     value={field.value}
//                   >
//                     <FormControl>
//                       <SelectTrigger>
//                         <SelectValue placeholder="Select category" />
//                       </SelectTrigger>
//                     </FormControl>
//                     <SelectContent>
//                       {['A', 'B', 'C', 'D'].map((category) => (
//                         <SelectItem key={category} value={category}>
//                           {category}
//                         </SelectItem>
//                       ))}
//                     </SelectContent>
//                   </Select>
//                   <FormMessage />
//                 </FormItem>
//               )}
//             />

//             {/* Status Field */}
//             <FormField
//               control={form.control}
//               name="status"
//               render={({ field }) => (
//                 <FormItem>
//                   <FormLabel>Status <span className="text-red-500">*</span></FormLabel>
//                   <Select
//                     onValueChange={field.onChange}
//                     value={field.value}
//                   >
//                     <FormControl>
//                       <SelectTrigger>
//                         <SelectValue placeholder="Select status" />
//                       </SelectTrigger>
//                     </FormControl>
//                     <SelectContent>
//                       <SelectItem value="active">Active</SelectItem>
//                       <SelectItem value="inactive">Inactive</SelectItem>
//                     </SelectContent>
//                   </Select>
//                   <FormMessage />
//                 </FormItem>
//               )}
//             />

//             <DialogFooter className="mt-6">
//               <DialogClose asChild>
//                 <Button
//                   type="button"
//                   variant="outline"
//                   disabled={isLoading}
//                 >
//                   Cancel
//                 </Button>
//               </DialogClose>
//               <Button
//                 type="submit"
//                 disabled={!form.formState.isValid || isLoading}
//               >
//                 {isLoading && <Spinner className="mr-2 h-4 w-4" />}
//                 {isLoading
//                   ? (isEditMode ? 'Updating...' : 'Adding...')
//                   : (isEditMode ? 'Update Pincode' : 'Add Pincode')
//                 }
//               </Button>
//             </DialogFooter>
//           </form>
//         </Form>
//       </DialogContent>
//     </Dialog>
//   )
// }

// export default PincodeFormModal
'use client';

import { useEffect } from 'react';
import { useCreatePincode, useUpdatePincode } from '@/data/pincode-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Dialog,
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
import { PincodeSchema } from '../schemas/pincodeSchema';

const PincodeFormModal = ({ open,resetFilters, onClose, pincode, mode }) => {
  const isEditMode = mode === 'edit';
  const createMutation = useCreatePincode();
  const updateMutation = useUpdatePincode();
  const isLoading = createMutation.isPending || updateMutation.isPending;

  const form = useForm({
    resolver: zodResolver(PincodeSchema),
    defaultValues: {
      pinCode: '',
      pincodeCategory: '',
      status: 'active',
    },
    mode: 'onChange',
  });

  useEffect(() => {
    if (open && pincode) {
      form.reset({
        pinCode: pincode.pincode,
        pincodeCategory: pincode.category,
        status: pincode.status ? 'active' : 'inactive',
      });
    } else if (open) {
      form.reset({
        pinCode: '',
        pincodeCategory: '',
        status: 'active',
      });
    }
  }, [open, pincode, form]);

  const onSubmit = async (values) => {
    try {
      if (isEditMode) {
        await updateMutation.mutateAsync({
          id: pincode._id,
          ...values,
        });
      } else {
        await createMutation.mutateAsync(values);
      }
      resetFilters();
      onClose();
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit' : 'Add'} Pincode</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="pinCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pincode<span className="text-red-500">*</span></FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter 6-digit pincode"
                      {...field}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value.replace(/\D/g, '').slice(0, 6),
                        )
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="pincodeCategory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category<span className="text-red-500">*</span></FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {['A', 'B', 'C', 'D'].map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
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
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status<span className="text-red-500">*</span></FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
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

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} className="min-w-[74px]">
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!form.formState.isValid || isLoading}
                className="min-w-[74px]"
              >
                {isLoading && <Spinner className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading
                  ? isEditMode
                    ? 'Saving...'
                    : 'Adding...'
                  : isEditMode
                    ? 'Save Changes'
                    : 'Add Pincode'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default PincodeFormModal;
