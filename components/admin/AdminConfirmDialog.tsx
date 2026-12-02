"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { adminCancelButtonClass } from "@/components/admin/admin-ui";

type ConfirmOptions = {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
};

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const AdminConfirmContext = createContext<ConfirmFn | null>(null);

export function useAdminConfirm() {
  const confirm = useContext(AdminConfirmContext);
  if (!confirm) {
    throw new Error("useAdminConfirm must be used within AdminConfirmProvider");
  }
  return confirm;
}

export function AdminConfirmProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<ConfirmOptions>({ message: "" });
  const resolverRef = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback<ConfirmFn>((next) => {
    setOptions(next);
    setOpen(true);
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
    });
  }, []);

  function settle(value: boolean) {
    setOpen(false);
    resolverRef.current?.(value);
    resolverRef.current = null;
  }

  const value = useMemo(() => confirm, [confirm]);

  return (
    <AdminConfirmContext.Provider value={value}>
      {children}
      {open ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-charcoal/45 p-4 backdrop-blur-[2px]"
          role="presentation"
          onClick={() => settle(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="admin-confirm-title"
            aria-describedby="admin-confirm-message"
            className="w-full max-w-md rounded-2xl border border-border bg-white p-5 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <h2
              id="admin-confirm-title"
              className="font-display text-xl font-semibold text-charcoal"
            >
              {options.title ?? "Confirm delete"}
            </h2>
            <p id="admin-confirm-message" className="mt-2 text-sm text-muted">
              {options.message}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                className={`${adminCancelButtonClass} !px-4 !py-2 text-xs`}
                onClick={() => settle(false)}
              >
                {options.cancelLabel ?? "Cancel"}
              </button>
              <button
                type="button"
                className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-call-border/40 bg-call px-4 py-2 text-xs font-semibold text-call-border transition hover:bg-call-hover hover:text-white"
                onClick={() => settle(true)}
              >
                {options.confirmLabel ?? "Delete"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </AdminConfirmContext.Provider>
  );
}
