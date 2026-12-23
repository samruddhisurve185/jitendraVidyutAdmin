// 'use client';

// import { useEffect, useState } from 'react';
// import { FILE_MESSAGES, FILE_SIZES } from '@/constants/fileConstants';
// import {
//   useCreateServiceSubcategory,
//   useGetServiceCategories,
//   useUpdateServiceSubcategory,
// } from '@/data/service-subcategory-api';
// import { zodResolver } from '@hookform/resolvers/zod';
// import { RiErrorWarningFill } from '@remixicon/react';
// import { useQueryClient } from '@tanstack/react-query';
// import { Check, ChevronDown, Image, Pencil, PlusCircle, X } from 'lucide-react';
// import { useForm } from 'react-hook-form';
// import { toast } from 'sonner';
// import { TOASTER_POSITION } from '@/config/settings.config';
// import { resolveFileUrl } from '@/lib/upload';
// import { cn } from '@/lib/utils';
// import { usePermission } from '@/hooks/use-permission';
// import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
// import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
// import { Button } from '@/components/ui/button';
// import {
//   Command,
//   CommandEmpty,
//   CommandGroup,
//   CommandInput,
//   CommandItem,
//   CommandList,
// } from '@/components/ui/command';
// import {
//   Dialog,
//   DialogClose,
//   DialogContent,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
// } from '@/components/ui/dialog';
// import {
//   Form,
//   FormControl,
//   FormField,
//   FormItem,
//   FormLabel,
//   FormMessage,
// } from '@/components/ui/form';
// import { Input } from '@/components/ui/input';
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from '@/components/ui/popover';
// import { ScrollArea } from '@/components/ui/scroll-area';
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from '@/components/ui/select';
// import { Spinner } from '@/components/ui/spinners';
// import {
//   ServiceSubcategorySchema,
//   slugifyServiceSubcategory,
// } from '../schemas/serviceSubcategorySchema';

// const ServiceSubcategoryFormModal = ({
//   open,
//   resetFilters,
//   onClose,
//   subcategory,
//   mode = 'add',
// }) => {
//   const [imagePreview, setImagePreview] = useState(null);
//   const [isSlugEdited, setIsSlugEdited] = useState(false);
//   const [categoryOpen, setCategoryOpen] = useState(false);
//   const isEditMode = mode === 'edit';

//   const createMutation = useCreateServiceSubcategory();
//   const updateMutation = useUpdateServiceSubcategory();
//   const {
//     data: categoriesData,
//     isLoading: isCategoriesLoading,
//     refetch: refetchServiceCategoriesQuery,
//   } = useGetServiceCategories({ page: 1, limit: 1000 });

//   const useRefetchServiceCategories = () => {
//     const queryClient = useQueryClient();

//     return () => {
//       queryClient.invalidateQueries({ queryKey: ['servicecategories'] });
//     };
//   };

//   const refetchServiceCategories = useRefetchServiceCategories();

//   const serviceCategories = categoriesData?.data || [];

//   const isLoading = createMutation.isPending || updateMutation.isPending;

//   const { permissions } = usePermission();
//   const canAdd = permissions.includes(
//     'add-websitemanagement-servicesubcategories',
//   );
//   const canUpdate = permissions.includes(
//     'update-websitemanagement-servicesubcategories',
//   );
//   const canAddCategory = permissions.includes(
//     'add-websitemanagement-servicecategories',
//   );

//   const form = useForm({
//     resolver: zodResolver(ServiceSubcategorySchema),
//     defaultValues: {
//       name: '',
//       slug: '',
//       serviceCategoryId: '',
//       imageAlt: '',
//       status: 'active',
//       image: null,
//       removeImage: false,
//     },
//     mode: 'onChange',
//   });

//   useEffect(() => {
//     if (!open) return;

//     refetchServiceCategoriesQuery();

//     if (isEditMode && subcategory) {
//       const categoryId =
//         subcategory.serviceCategoryId?._id ||
//         subcategory.serviceCategoryId ||
//         '';
//       form.reset({
//         name: subcategory.name || '',
//         slug: subcategory.slug || '',
//         serviceCategoryId: String(categoryId),
//         imageAlt: subcategory.imageAlt || '',
//         image: null,
//         removeImage: false,
//         status:
//           subcategory.status === true || subcategory.status === 'active'
//             ? 'active'
//             : 'inactive',
//       });
//       setImagePreview(resolveFileUrl(subcategory.image) || null);
//       setIsSlugEdited(true);
//     } else {
//       form.reset({
//         name: '',
//         slug: '',
//         serviceCategoryId: '',
//         imageAlt: '',
//         status: 'active',
//         image: null,
//         removeImage: false,
//       });
//       setImagePreview(null);
//       setIsSlugEdited(false);
//     }

//     form.clearErrors();
//   }, [open, subcategory, isEditMode, form, refetchServiceCategoriesQuery]);

//   // Refetch service categories when window regains focus while modal is open
//   useEffect(() => {
//     if (!open) return;
//     const handleFocus = () => {
//       refetchServiceCategories();
//     };
//     window.addEventListener('focus', handleFocus);
//     return () => window.removeEventListener('focus', handleFocus);
//   }, [open, refetchServiceCategories]);

//   // Reset serviceCategoryId if the selected category was removed or deactivated
//   useEffect(() => {
//     if (!open || isCategoriesLoading) return;
//     const selectedCategoryId = form.watch('serviceCategoryId');
//     if (
//       selectedCategoryId &&
//       serviceCategories.length > 0 &&
//       !serviceCategories.find(
//         (cat) => String(cat._id) === String(selectedCategoryId),
//       )
//     ) {
//       form.setValue('serviceCategoryId', '', {
//         shouldValidate: true,
//         shouldDirty: true,
//       });
//     }
//   }, [open, isCategoriesLoading, serviceCategories, form]);

//   const handleImageUpload = () => {
//     const input = document.createElement('input');
//     input.type = 'file';
//     input.accept =
//       '.jpg,.jpeg,.webp,.png,image/jpeg,image/jpg,image/webp,image/png';
//     input.onchange = (e) => {
//       const file = e.target.files?.[0];
//       if (!file) return;

//       if (file.size > FILE_SIZES.IMAGE) {
//         toast.custom(
//           () => (
//             <Alert variant="mono" icon="destructive" close={false}>
//               <AlertIcon>
//                 <RiErrorWarningFill />
//               </AlertIcon>
//               <AlertTitle>Image {FILE_MESSAGES.IMAGE}</AlertTitle>
//             </Alert>
//           ),
//           { position: TOASTER_POSITION },
//         );
//         return;
//       }

//       const reader = new FileReader();
//       reader.onloadend = () => {
//         setImagePreview(reader.result);
//       };
//       reader.readAsDataURL(file);
//       form.setValue('image', file, { shouldValidate: true });
//       form.setValue('removeImage', false, { shouldValidate: true });
//     };
//     input.click();
//   };

//   const handleRemoveImage = () => {
//     setImagePreview(null);
//     form.setValue('image', null, { shouldValidate: true });
//     form.setValue('removeImage', true, { shouldValidate: true });
//     form.trigger('image');
//   };

//   const handleAddServiceCategory = () => {
//     try {
//       window.open('/service-category', '_blank');
//     } catch (error) {
//       console.error('Error in handleAddServiceCategory:', error);
//       toast.error('Failed to open service category page', {
//         position: TOASTER_POSITION,
//       });
//     }
//   };

//   const handleSubmit = async (values) => {
//     try {
//       if (isEditMode) {
//         await updateMutation.mutateAsync({
//           id: subcategory._id,
//           ...values,
//         });
//       } else {
//         await createMutation.mutateAsync(values);
//       }
//       resetFilters?.();
//       onClose();
//     } catch (error) {
//       console.error('Operation failed:', error);
//     }
//   };

//   const hasImage =
//     Boolean(imagePreview) ||
//     (isEditMode && Boolean(subcategory?.image) && !form.watch('removeImage'));

//   return (
//     <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
//       <DialogContent className="sm:max-w-[540px] max-h-[90vh] overflow-y-auto">
//         <DialogHeader>
//           <DialogTitle>
//             {isEditMode ? 'Edit' : 'Add'} Service Subcategory
//           </DialogTitle>
//         </DialogHeader>

//         <Form {...form}>
//           <form
//             onSubmit={form.handleSubmit(handleSubmit)}
//             className="space-y-4"
//           >
//             {/* IMAGE */}
//             <FormField
//               control={form.control}
//               name="image"
//               render={() => (
//                 <FormItem className="flex flex-col items-center">
//                   <FormLabel>Image</FormLabel>
//                   <FormControl>
//                     <div className="relative">
//                       <Avatar
//                         className="h-24 w-24 rounded-lg cursor-pointer"
//                         onClick={hasImage ? undefined : handleImageUpload}
//                       >
//                         <AvatarImage
//                           style={{ objectFit: 'cover' }}
//                           src={imagePreview || undefined}
//                           alt={
//                             form.watch('imageAlt') ||
//                             subcategory?.name ||
//                             'Service subcategory'
//                           }
//                           className="rounded-lg"
//                         />
//                         <AvatarFallback className="bg-gray-100 rounded-lg">
//                           <Image className="h-10 w-10 text-gray-400" />
//                         </AvatarFallback>
//                       </Avatar>
//                       <Button
//                         type="button"
//                         variant="outline"
//                         size="sm"
//                         className="absolute -top-1 -right-1 h-6 w-6 rounded-full p-0 bg-white border"
//                         onClick={
//                           hasImage ? handleRemoveImage : handleImageUpload
//                         }
//                         disabled={isLoading}
//                       >
//                         {hasImage ? (
//                           <X className="h-3 w-3" />
//                         ) : (
//                           <Pencil className="h-3 w-3" />
//                         )}
//                       </Button>
//                     </div>
//                   </FormControl>
//                   <p className="text-xs text-muted-foreground text-center">
//                     Click to {hasImage ? 'remove' : 'upload'} photo
//                   </p>
//                   <FormMessage />
//                 </FormItem>
//               )}
//             />

//             {/* Searchable Service Category Combobox (with Add New) & Status */}
//             <div className="grid grid-cols-12 gap-4">
//               <div className="col-span-12 sm:col-span-8">
//                 <FormField
//                   control={form.control}
//                   name="serviceCategoryId"
//                   render={({ field }) => (
//                     <FormItem>
//                       <FormLabel>
//                         Service Category <span className="text-red-500">*</span>
//                       </FormLabel>
//                       <Popover
//                         open={categoryOpen}
//                         onOpenChange={setCategoryOpen}
//                       >
//                         <PopoverTrigger asChild>
//                           <FormControl>
//                             <Button
//                               type="button"
//                               variant="outline"
//                               role="combobox"
//                               disabled={isLoading || isCategoriesLoading}
//                               className={cn(
//                                 'w-full justify-between font-normal',
//                                 !field.value && 'text-muted-foreground',
//                               )}
//                             >
//                               {field.value
//                                 ? serviceCategories.find(
//                                     (cat) =>
//                                       String(cat._id) === String(field.value),
//                                   )?.name || 'Select Service Category'
//                                 : isCategoriesLoading
//                                   ? 'Loading categories...'
//                                   : 'Select Service Category'}
//                               <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
//                             </Button>
//                           </FormControl>
//                         </PopoverTrigger>
//                         <PopoverContent
//                           className="w-[300px] p-0"
//                           align="start"
//                           side="bottom"
//                           sideOffset={4}
//                         >
//                           <Command>
//                             <CommandInput
//                               placeholder="Search Service Categories..."
//                               className="h-9"
//                             />
//                             <CommandList>
//                               <ScrollArea>
//                                 <CommandEmpty className="py-6 text-center text-sm">
//                                   No service category found.
//                                 </CommandEmpty>
//                                 <CommandGroup>
//                                   {canAddCategory && (
//                                     <CommandItem
//                                       onSelect={() => {
//                                         handleAddServiceCategory();
//                                         setCategoryOpen(false);
//                                       }}
//                                       className="text-primary cursor-pointer"
//                                     >
//                                       <PlusCircle className="mr-2 h-4 w-4" />
//                                       Add New
//                                     </CommandItem>
//                                   )}
//                                   {serviceCategories.map((cat) => (
//                                     <CommandItem
//                                       value={cat.name}
//                                       key={cat._id}
//                                       onSelect={() => {
//                                         form.setValue(
//                                           'serviceCategoryId',
//                                           String(cat._id),
//                                           { shouldValidate: true },
//                                         );
//                                         setCategoryOpen(false);
//                                       }}
//                                     >
//                                       <Check
//                                         className={cn(
//                                           'mr-2 h-4 w-4 text-primary',
//                                           String(cat._id) ===
//                                             String(field.value)
//                                             ? 'opacity-100'
//                                             : 'opacity-0',
//                                         )}
//                                       />
//                                       {cat.name}
//                                     </CommandItem>
//                                   ))}
//                                 </CommandGroup>
//                               </ScrollArea>
//                             </CommandList>
//                           </Command>
//                         </PopoverContent>
//                       </Popover>
//                       <FormMessage />
//                     </FormItem>
//                   )}
//                 />
//               </div>

//               <div className="col-span-12 sm:col-span-4">
//                 <FormField
//                   control={form.control}
//                   name="status"
//                   render={({ field }) => (
//                     <FormItem>
//                       <FormLabel>
//                         Status <span className="text-red-500">*</span>
//                       </FormLabel>
//                       <Select
//                         onValueChange={field.onChange}
//                         value={field.value}
//                         disabled={isLoading}
//                       >
//                         <FormControl>
//                           <SelectTrigger>
//                             <SelectValue placeholder="Select status" />
//                           </SelectTrigger>
//                         </FormControl>
//                         <SelectContent>
//                           <SelectItem value="active">Active</SelectItem>
//                           <SelectItem value="inactive">Inactive</SelectItem>
//                         </SelectContent>
//                       </Select>
//                       <FormMessage />
//                     </FormItem>
//                   )}
//                 />
//               </div>
//             </div>

//             {/* Name & Slug */}
//             <div className="grid grid-cols-12 gap-4">
//               <div className="col-span-12 sm:col-span-6">
//                 <FormField
//                   control={form.control}
//                   name="name"
//                   render={({ field }) => (
//                     <FormItem>
//                       <FormLabel>
//                         Name <span className="text-red-500">*</span>
//                       </FormLabel>
//                       <FormControl>
//                         <Input
//                           placeholder="Enter Subcategory Name"
//                           {...field}
//                           disabled={isLoading}
//                           onChange={(e) => {
//                             const nextName = e.target.value;
//                             field.onChange(nextName);
//                             if (!isSlugEdited) {
//                               form.setValue(
//                                 'slug',
//                                 slugifyServiceSubcategory(nextName),
//                                 { shouldValidate: true },
//                               );
//                             }
//                           }}
//                         />
//                       </FormControl>
//                       <FormMessage />
//                     </FormItem>
//                   )}
//                 />
//               </div>

//               <div className="col-span-12 sm:col-span-6">
//                 {/* Image Alt */}
//                 <FormField
//                   control={form.control}
//                   name="imageAlt"
//                   render={({ field }) => (
//                     <FormItem>
//                       <FormLabel>Image Alt</FormLabel>
//                       <FormControl>
//                         <Input
//                           placeholder="Describe the subcategory image"
//                           {...field}
//                           disabled={isLoading}
//                         />
//                       </FormControl>
//                       <FormMessage />
//                     </FormItem>
//                   )}
//                 />
//               </div>
//             </div>

//             <DialogFooter>
//               <DialogClose asChild>
//                 <Button
//                   type="button"
//                   variant="outline"
//                   disabled={isLoading}
//                   className="min-w-[74px]"
//                 >
//                   Cancel
//                 </Button>
//               </DialogClose>
//               {canAdd && !isEditMode && (
//                 <Button
//                   type="submit"
//                   className="min-w-[74px]"
//                   disabled={!form.formState.isValid || isLoading}
//                 >
//                   {isLoading && <Spinner className="mr-2 h-4 w-4" />}
//                   {isLoading ? 'Adding...' : 'Add'}
//                 </Button>
//               )}
//               {canUpdate && isEditMode && (
//                 <Button
//                   type="submit"
//                   className="min-w-[74px]"
//                   disabled={!form.formState.isValid || isLoading}
//                 >
//                   {isLoading && <Spinner className="mr-2 h-4 w-4" />}
//                   {isLoading ? 'Saving...' : 'Save Changes'}
//                 </Button>
//               )}
//             </DialogFooter>
//           </form>
//         </Form>
//       </DialogContent>
//     </Dialog>
//   );
// };

// export default ServiceSubcategoryFormModal;

'use client';

import { useEffect, useState } from 'react';
import { FILE_MESSAGES, FILE_SIZES } from '@/constants/fileConstants';
import {
  useCreateServiceSubcategory,
  useGetServiceCategories,
  useUpdateServiceSubcategory,
} from '@/data/service-subcategory-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiErrorWarningFill } from '@remixicon/react';
import { Check, ChevronDown, Image, Pencil, PlusCircle, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { createImageAlt } from '@/lib/helpers';
import { resolveFileUrl } from '@/lib/upload';
import { cn } from '@/lib/utils';
import { usePermission } from '@/hooks/use-permission';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinners';
import {
  ServiceSubcategorySchema,
  slugifyServiceSubcategory,
} from '../schemas/serviceSubcategorySchema';

const ServiceSubcategoryFormModal = ({
  open,
  resetFilters,
  onClose,
  subcategory,
  mode = 'add',
}) => {
  const [imagePreview, setImagePreview] = useState(null);
  const [isSlugEdited, setIsSlugEdited] = useState(false);
  const [isImageAltEdited, setIsImageAltEdited] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const isEditMode = mode === 'edit';

  const createMutation = useCreateServiceSubcategory();
  const updateMutation = useUpdateServiceSubcategory();

  // Categories come from the subcategory API file (GET /service-category/get)
  // and are returned as a plain array.
  const {
    data: serviceCategories = [],
    isLoading: isCategoriesLoading,
    refetch: refetchServiceCategories,
  } = useGetServiceCategories();

  const isLoading = createMutation.isPending || updateMutation.isPending;

  const { permissions } = usePermission();
  const canAdd = permissions.includes(
    'add-websitemanagement-servicesubcategories',
  );
  const canUpdate = permissions.includes(
    'update-websitemanagement-servicesubcategories',
  );
  const canAddCategory = permissions.includes(
    'add-websitemanagement-servicecategories',
  );

  const form = useForm({
    resolver: zodResolver(ServiceSubcategorySchema),
    defaultValues: {
      name: '',
      slug: '',
      serviceCategoryId: '',
      imageAlt: '',
      status: 'active',
      image: null,
      removeImage: false,
    },
    mode: 'onChange',
  });

  const selectedCategoryId = form.watch('serviceCategoryId');
  const removeImageFlag = form.watch('removeImage');

  // Reset form + refresh categories whenever the modal opens
  useEffect(() => {
    if (!open) return;

    refetchServiceCategories();

    if (isEditMode && subcategory) {
      const categoryId =
        subcategory.serviceCategoryId?._id ||
        subcategory.serviceCategoryId ||
        '';
      const defaultAlt = createImageAlt(subcategory.name || '');
      const existingAlt = subcategory.imageAlt || '';
      form.reset({
        name: subcategory.name || '',
        slug: subcategory.slug || '',
        serviceCategoryId: String(categoryId),
        imageAlt: existingAlt || defaultAlt,
        image: null,
        removeImage: false,
        status:
          subcategory.status === true || subcategory.status === 'active'
            ? 'active'
            : 'inactive',
      });
      setImagePreview(resolveFileUrl(subcategory.image) || null);
      setIsSlugEdited(true);
      setIsImageAltEdited(
        Boolean(existingAlt.trim() && existingAlt.trim() !== defaultAlt),
      );
    } else {
      form.reset({
        name: '',
        slug: '',
        serviceCategoryId: '',
        imageAlt: '',
        status: 'active',
        image: null,
        removeImage: false,
      });
      setImagePreview(null);
      setIsSlugEdited(false);
      setIsImageAltEdited(false);
    }

    form.clearErrors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, subcategory, isEditMode]);

  // Refetch categories when the window regains focus (e.g. after "Add New"
  // opened the service category page in another tab)
  useEffect(() => {
    if (!open) return;
    const handleFocus = () => refetchServiceCategories();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [open, refetchServiceCategories]);

  // Clear the selected category if it no longer exists / was deactivated
  useEffect(() => {
    if (!open || isCategoriesLoading) return;
    if (
      selectedCategoryId &&
      serviceCategories.length > 0 &&
      !serviceCategories.some(
        (cat) => String(cat._id) === String(selectedCategoryId),
      )
    ) {
      form.setValue('serviceCategoryId', '', {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  }, [open, isCategoriesLoading, serviceCategories, selectedCategoryId, form]);

  const handleImageUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept =
      '.jpg,.jpeg,.webp,.png,image/jpeg,image/jpg,image/webp,image/png';
    input.onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (file.size > FILE_SIZES.IMAGE) {
        toast.custom(
          () => (
            <Alert variant="mono" icon="destructive" close={false}>
              <AlertIcon>
                <RiErrorWarningFill />
              </AlertIcon>
              <AlertTitle>Image {FILE_MESSAGES.IMAGE}</AlertTitle>
            </Alert>
          ),
          { position: TOASTER_POSITION },
        );
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
      form.setValue('image', file, { shouldValidate: true });
      form.setValue('removeImage', false, { shouldValidate: true });
    };
    input.click();
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
    form.setValue('image', null, { shouldValidate: true });
    form.setValue('removeImage', true, { shouldValidate: true });
    form.trigger('image');
  };

  const handleAddServiceCategory = () => {
    try {
      window.open('/service-category', '_blank');
    } catch (error) {
      console.error('Error in handleAddServiceCategory:', error);
      toast.error('Failed to open service category page', {
        position: TOASTER_POSITION,
      });
    }
  };

  const handleSubmit = async (values) => {
    try {
      if (isEditMode) {
        await updateMutation.mutateAsync({
          id: subcategory._id,
          ...values,
        });
      } else {
        await createMutation.mutateAsync(values);
      }
      resetFilters?.();
      onClose();
    } catch (error) {
      console.error('Operation failed:', error);
    }
  };

  const hasImage =
    Boolean(imagePreview) ||
    (isEditMode && Boolean(subcategory?.image) && !removeImageFlag);

  const selectedCategoryName = serviceCategories.find(
    (cat) => String(cat._id) === String(selectedCategoryId),
  )?.name;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[540px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? 'Edit' : 'Add'} Service Subcategory
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            {/* IMAGE */}
            <FormField
              control={form.control}
              name="image"
              render={() => (
                <FormItem className="flex flex-col items-center">
                  <FormLabel>Image</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Avatar
                        className="h-24 w-24 rounded-lg cursor-pointer"
                        onClick={hasImage ? undefined : handleImageUpload}
                      >
                        <AvatarImage
                          style={{ objectFit: 'cover' }}
                          src={imagePreview || undefined}
                          alt={
                            form.watch('imageAlt') ||
                            subcategory?.name ||
                            'Service subcategory'
                          }
                          className="rounded-lg"
                        />
                        <AvatarFallback className="bg-gray-100 rounded-lg">
                          <Image className="h-10 w-10 text-gray-400" />
                        </AvatarFallback>
                      </Avatar>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="absolute -top-1 -right-1 h-6 w-6 rounded-full p-0 bg-white border"
                        onClick={
                          hasImage ? handleRemoveImage : handleImageUpload
                        }
                        disabled={isLoading}
                      >
                        {hasImage ? (
                          <X className="h-3 w-3" />
                        ) : (
                          <Pencil className="h-3 w-3" />
                        )}
                      </Button>
                    </div>
                  </FormControl>
                  <p className="text-xs text-muted-foreground text-center">
                    Click to {hasImage ? 'remove' : 'upload'} photo
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Service Category combobox & Status */}
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 sm:col-span-8">
                <FormField
                  control={form.control}
                  name="serviceCategoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Service Category <span className="text-red-500">*</span>
                      </FormLabel>
                      <Popover
                        open={categoryOpen}
                        onOpenChange={setCategoryOpen}
                      >
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              type="button"
                              variant="outline"
                              role="combobox"
                              disabled={isLoading || isCategoriesLoading}
                              className={cn(
                                'w-full justify-between font-normal',
                                !field.value && 'text-muted-foreground',
                              )}
                            >
                              {isCategoriesLoading
                                ? 'Loading categories...'
                                : selectedCategoryName ||
                                  'Select Service Category'}
                              <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent
                          className="w-[300px] p-0"
                          align="start"
                          side="bottom"
                          sideOffset={4}
                          avoidCollisions={false}
                        >
                          <Command>
                            <CommandInput
                              placeholder="Search Service Categories..."
                              className="h-9"
                            />
                            <CommandList className="max-h-[200px] overflow-y-auto overscroll-contain">
                              <ScrollArea>
                                <CommandEmpty className="py-6 text-center text-sm">
                                  No service category found.
                                </CommandEmpty>
                                <CommandGroup>
                                  {canAddCategory && (
                                    <CommandItem
                                      onSelect={() => {
                                        handleAddServiceCategory();
                                        setCategoryOpen(false);
                                      }}
                                      className="text-primary cursor-pointer"
                                    >
                                      <PlusCircle className="mr-2 h-4 w-4" />
                                      Add New
                                    </CommandItem>
                                  )}
                                  {serviceCategories.map((cat) => (
                                    <CommandItem
                                      value={cat.name}
                                      key={cat._id}
                                      onSelect={() => {
                                        form.setValue(
                                          'serviceCategoryId',
                                          String(cat._id),
                                          { shouldValidate: true },
                                        );
                                        setCategoryOpen(false);
                                      }}
                                    >
                                      <Check
                                        className={cn(
                                          'mr-2 h-4 w-4 text-primary',
                                          String(cat._id) ===
                                            String(field.value)
                                            ? 'opacity-100'
                                            : 'opacity-0',
                                        )}
                                      />
                                      {cat.name}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </ScrollArea>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-12 sm:col-span-4">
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
              </div>
            </div>

            {/* Name & Image Alt */}
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 sm:col-span-6">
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
                          placeholder="Enter Subcategory Name"
                          {...field}
                          disabled={isLoading}
                          onChange={(e) => {
                            const nextName = e.target.value;
                            field.onChange(nextName);
                            if (!isSlugEdited) {
                              form.setValue(
                                'slug',
                                slugifyServiceSubcategory(nextName),
                                { shouldValidate: true },
                              );
                            }
                            if (!isImageAltEdited) {
                              form.setValue(
                                'imageAlt',
                                createImageAlt(nextName),
                                { shouldValidate: true },
                              );
                            }
                          }}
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
                  name="imageAlt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Image Alt</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Describe the subcategory image"
                          {...field}
                          onChange={(e) => {
                            setIsImageAltEdited(e.target.value.trim() !== '');
                            field.onChange(e.target.value);
                          }}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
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
                  className="min-w-[74px]"
                  disabled={!form.formState.isValid || isLoading}
                >
                  {isLoading && <Spinner className="mr-2 h-4 w-4" />}
                  {isLoading ? 'Adding...' : 'Add'}
                </Button>
              )}
              {canUpdate && isEditMode && (
                <Button
                  type="submit"
                  className="min-w-[74px]"
                  disabled={!form.formState.isValid || isLoading}
                >
                  {isLoading && <Spinner className="mr-2 h-4 w-4" />}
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

export default ServiceSubcategoryFormModal;