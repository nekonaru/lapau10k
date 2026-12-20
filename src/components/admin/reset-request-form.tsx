"use client";

import { useActionState } from "react";
import { kirimResetPassword, type ResetState } from "@/app/admin/login/actions";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

const initialState: ResetState = {};

export function ResetRequestForm() {
  const [state, formAction, pending] = useActionState(
    kirimResetPassword,
    initialState,
  );

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <Field label="Email admin" htmlFor="email" required>
        <Input
          id="email"
          name="email"
          type="email"
          required
          autoFocus
          autoComplete="email"
          placeholder="nama@email.com"
        />
      </Field>

      {state.error ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {state.error}
        </p>
      ) : null}
      {state.message ? (
        <p
          role="status"
          className="rounded-xl border border-leaf/30 bg-leaf-soft px-3 py-2 text-sm text-leaf-deep"
        >
          {state.message}
        </p>
      ) : null}

      <Button type="submit" className="w-full" size="lg" disabled={pending}>
        {pending ? "Mengirim..." : "Kirim link reset"}
      </Button>
    </form>
  );
}
