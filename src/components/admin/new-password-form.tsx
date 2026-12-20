"use client";

import { useActionState, useState } from "react";
import { simpanPasswordBaru, type PasswordState } from "@/app/admin/login/actions";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

const initialState: PasswordState = {};

export function NewPasswordForm({ code }: { code: string }) {
  const [state, formAction, pending] = useActionState(
    simpanPasswordBaru,
    initialState,
  );
  const [show, setShow] = useState(false);

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <input type="hidden" name="code" value={code} />

      <Field
        label="Password baru"
        htmlFor="password"
        required
        hint="Minimal 8 karakter."
      >
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={show ? "text" : "password"}
            required
            minLength={8}
            autoComplete="new-password"
            className="pr-24"
          />
          <button
            type="button"
            onClick={() => setShow((value) => !value)}
            aria-pressed={show}
            aria-controls="password"
            className="absolute inset-y-1 right-1 rounded-lg px-3 text-xs font-semibold text-brown/60 transition-colors hover:bg-cream-deep hover:text-brown"
          >
            {show ? "Sembunyikan" : "Lihat"}
          </button>
        </div>
      </Field>

      <Field label="Ulangi password" htmlFor="konfirmasi" required>
        <Input
          id="konfirmasi"
          name="konfirmasi"
          type={show ? "text" : "password"}
          required
          minLength={8}
          autoComplete="new-password"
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

      <Button type="submit" className="w-full" size="lg" disabled={pending}>
        {pending ? "Menyimpan..." : "Simpan password"}
      </Button>
    </form>
  );
}
