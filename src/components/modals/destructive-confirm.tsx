import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ModalProps } from "@/hooks/use-modals-store";

type Props = ModalProps & {
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
};

export const DestructiveConfirmModal = ({
  onClose,
  title,
  description,
  confirmLabel,
  onConfirm,
}: Props) => {
  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <DialogContent showCloseButton={false}>
      <DialogHeader>
        <DialogTitle className="wrap-anywhere">{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="destructive" onClick={handleConfirm}>
          {confirmLabel}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
};
