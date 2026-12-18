"use client";

import * as React from "react";
import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { ActionResult } from "@/lib/validators";

const FormContext = React.createContext<ActionResult & { pending?: boolean }>({});

type ActionFn = (prev: ActionResult, formData: FormData) => Promise<ActionResult>;

export function ActionForm({
  action,
  children,
  className,
  resetOnSuccess = false,
  preserveValuesOnError = false,
  confirm,
  successToast = true,
  onSuccess,
  onSubmit,
  onChange,
  ...rest
}: {
  action: ActionFn;
  children: React.ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
  preserveValuesOnError?: boolean;
  confirm?: string;
  successToast?: boolean;
  onSuccess?: (state: ActionResult, form: HTMLFormElement | null) => void;
} & Omit<React.ComponentProps<"form">, "action" | "children">) {
  const [state, formAction, pending] = useActionState(action, {} as ActionResult);
  const [editedFields, setEditedFields] = React.useState<string[]>([]);
  const ref = useRef<HTMLFormElement>(null);
  const fieldErrors = preserveValuesOnError && state.fieldErrors
    ? Object.fromEntries(Object.entries(state.fieldErrors).filter(([name]) => !editedFields.includes(name)))
    : state.fieldErrors;
  const allFieldErrorsEdited = preserveValuesOnError && state.fieldErrors && Object.keys(state.fieldErrors).length > 0 && Object.keys(fieldErrors ?? {}).length === 0;
  const error = allFieldErrorsEdited ? undefined : state.error;
  useEffect(() => {
    if (state.ok) {
      if (successToast && state.message) toast.success(state.message);
      if (resetOnSuccess) ref.current?.reset();
      onSuccess?.(state, ref.current);
    } else if (state.error && !state.fieldErrors) {
      toast.error(state.error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <FormContext.Provider value={{ ...state, error, fieldErrors, pending }}>
      <form
        ref={ref}
        action={formAction}
        className={className}
        noValidate
        onSubmit={(e) => {
          if (confirm && !window.confirm(confirm)) {
            e.preventDefault();
            return;
          }
          onSubmit?.(e);
          if (!preserveValuesOnError || e.defaultPrevented) return;

          // React resets uncontrolled fields, including file inputs, when a form action resolves.
          // Dispatch explicitly so a validation result leaves the original form intact.
          e.preventDefault();
          if (pending) return;
          const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
          setEditedFields([]);
          React.startTransition(() => formAction(data));
        }}
        onChange={(e) => {
          onChange?.(e);
          if (preserveValuesOnError && "name" in e.target && typeof e.target.name === "string") {
            const name = e.target.name;
            if (state.fieldErrors?.[name]) setEditedFields((fields) => fields.includes(name) ? fields : [...fields, name]);
          }
        }}
        {...rest}
      >
        {error && (
          <div role="alert" className="col-span-full mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </div>
        )}
        {state.ok && state.message && !successToast && (
          <div role="status" className="col-span-full mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            {state.message}
          </div>
        )}
        {children}
      </form>
    </FormContext.Provider>
  );
}

export function SubmitButton({ children, className, pendingText, ...props }: React.ComponentProps<typeof Button> & { pendingText?: string }) {
  const formStatus = useFormStatus();
  const formContext = React.useContext(FormContext);
  const pending = formStatus.pending || formContext.pending;
  return (
    <Button type="submit" disabled={pending || props.disabled} className={className} {...props}>
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {pending && pendingText ? pendingText : children}
    </Button>
  );
}

export function useFieldError(name: string) {
  const state = React.useContext(FormContext);
  return state.fieldErrors?.[name]?.[0];
}

export function Field({
  name,
  label,
  hint,
  children,
  className,
}: {
  name: string;
  label: React.ReactNode;
  hint?: React.ReactNode;
  children: React.ReactElement<{ id?: string; name?: string; "aria-invalid"?: boolean; "aria-describedby"?: string }>;
  className?: string;
}) {
  const error = useFieldError(name);
  const id = `f-${name}`;
  const child = React.cloneElement(children, {
    id,
    name: children.props.name ?? name,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-err` : hint ? `${id}-hint` : undefined,
  });
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      {child}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="text-xs font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function NativeSelect({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-10 w-full rounded-lg border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 aria-invalid:border-destructive",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
