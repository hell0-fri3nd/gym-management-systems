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

type CustomCheckInRemoveDialogProps = {
  name: string;
  onConfirm: () => void;
  onClose: () => void;
};

const CustomCheckInRemoveDialog = ({ name, onConfirm, onClose }: CustomCheckInRemoveDialogProps) => (
  <AlertDialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Remove {name} from the waiting list?</AlertDialogTitle>
        <AlertDialogDescription>
          They are not checked in. To come in later, they send the form again or you check them in here.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Keep waiting</AlertDialogCancel>
        <AlertDialogAction onClick={onConfirm}>Remove</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);

export default CustomCheckInRemoveDialog;
