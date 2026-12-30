import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

export const ConfirmDismissDialog = ({
  open,
  onOpenChange,
  onConfirm,
  onCancel,
  title = 'Are you sure?',
  description = 'This action cannot be undone.',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isLoading = false,
  userCount = 0,
  canDelete = true,
}) => {
  const hasUsers = userCount > 0;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="md:max-w-[375px]">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription className="break-all">
            {description}
          </AlertDialogDescription>
          {hasUsers && (
            <div className="mt-2 text-red-500 text-xs">
              This role has assigned users and cannot be deleted.
            </div>
          )}
          {!hasUsers && (
            <span className="block text-red-500 text-xs">
              This action cannot be undone.
            </span>
          )}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="min-w-[74px]" onClick={onCancel}>
            {cancelText}
          </AlertDialogCancel>
          {/* <AlertDialogAction onClick={onConfirm}>{confirmText}</AlertDialogAction> */}
          {canDelete && (
            <Button
              onClick={onConfirm}
              disabled={isLoading || hasUsers}
              className="min-w-[74px]"
            >
              {isLoading ? 'Processing...' : confirmText}
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
