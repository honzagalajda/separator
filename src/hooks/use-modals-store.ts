import type { ComponentProps, FC } from "react";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";

type Optional<T, K extends keyof T> = Pick<Partial<T>, K> & Omit<T, K>;

/** Props every modal component gets from ModalProvider. */
export type ModalProps = {
  modalId: number;
  // unknown so onClose can go straight to onClick, which passes the click event here.
  onClose(source?: unknown, skipCloseGuardCheck?: boolean): void;
  isClosing: boolean;
  closeOnOverlayClick?: boolean;
};

type ModalOptions = {
  /** `above` (default) stacks on the open modals; `replace` closes them first. */
  position?: "above" | "replace";

  /** In ms; the modal unmounts once it has played. */
  closeAnimationDuration?: number;
};

type ModalData = {
  // oxlint-disable-next-line typescript/no-explicit-any
  Component: FC<any>;
  // oxlint-disable-next-line typescript/no-explicit-any
  componentProps: ComponentProps<any>;
  closeAnimationDuration: number;
  isClosing: boolean;
};

export type Store = {
  data: Record<string, ModalData>;

  lastId: number;

  /** The guard runs before the modal closes; false keeps it open, e.g. on unsaved changes. */
  setCloseGuard: (
    id: number,
    closeGuard: () => boolean | Promise<boolean>,
  ) => void;

  show<M extends FC<ComponentProps<M>>>(
    ModalComponent: M,
    // @ts-expect-error string satisfies the constraint
    props?: Optional<ComponentProps<M>, "onClose" | "isClosing" | "modalId">,
    options?: ModalOptions,
  ): Promise<number>;

  /** Resolves to false when the close guard keeps the modal open. */
  hide(id: number, skipGuardCheck?: boolean): Promise<boolean>;

  hideAll(): Promise<boolean>;

  closeGuards: Record<number, () => boolean | Promise<boolean>>;
};

export const useModalsStore = create<Store>()(
  immer((set, get) => ({
    data: {},
    lastId: 0,
    closeGuards: {},
    setCloseGuard: (id, closeGuard) => {
      set((state) => {
        state.closeGuards[id] = closeGuard;
      });
    },
    show: async (ModalComponent, props, options) => {
      if (options?.position === "replace") {
        if (!(await get().hideAll())) {
          return get().lastId;
        }
      }
      set((state) => {
        const newId = state.lastId + 1;
        state.data[newId] = {
          closeAnimationDuration: options?.closeAnimationDuration ?? 0,
          Component: ModalComponent,
          componentProps: props,
          isClosing: false,
        };
        state.lastId = newId;
      });
      return get().lastId;
    },
    hide: async (id, skipGuardCheck) => {
      const data = get().data[id];
      if (!data) {
        console.error(`Data for modal ID ${id} not found.`);
        return false;
      }
      const closeGuard = get().closeGuards[id];
      if (closeGuard && !skipGuardCheck) {
        if (!(await closeGuard())) {
          return false;
        }
      }
      set((state) => {
        state.data[id].isClosing = true;
      });
      return new Promise<boolean>((resolve) => {
        setTimeout(() => {
          set((state) => {
            delete state.data[id];
            delete state.closeGuards[id];
          });
          resolve(true);
        }, data.closeAnimationDuration);
      });
    },
    hideAll: async () => {
      const { data, hide } = get();
      return (
        await Promise.all(Object.keys(data).map((id) => hide(parseInt(id))))
      ).every((result) => result === true);
    },
  })),
);
