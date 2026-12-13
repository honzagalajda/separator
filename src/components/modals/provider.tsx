import { Dialog } from "@/components/ui/dialog";
import { useModalsStore } from "@/hooks/use-modals-store";

export const ModalProvider = () => {
  const data = useModalsStore((s) => s.data);
  const hide = useModalsStore((s) => s.hide);

  const handleOpenChange = (id: number) => () => hide(id);
  // "_" is ModalProps.onClose's source argument, unused here.
  const handleClose =
    (id: number) => (_?: unknown, skipCloseGuardCheck?: boolean) =>
      hide(id, skipCloseGuardCheck);

  return Object.entries(data).map(
    ([id, { Component, componentProps, isClosing }]) => (
      <Dialog
        key={id}
        open={!isClosing}
        onOpenChange={handleOpenChange(parseInt(id))}
      >
        <Component
          modalId={parseInt(id)}
          onClose={handleClose(parseInt(id))}
          isClosing={isClosing}
          {...componentProps}
        />
      </Dialog>
    ),
  );
};
