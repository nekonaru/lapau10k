"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { login, type LoginState } from "@/app/admin/login/actions";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(login, initialState);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <Field label="Email" htmlFor="email" required>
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

      <Field label="Password" htmlFor="password" required>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            className="pr-28"
            onKeyUp={(event) =>
              setCapsLock(event.getModifierState?.("CapsLock") ?? false)
            }
            onKeyDown={(event) =>
              setCapsLock(event.getModifierState?.("CapsLock") ?? false)
            }
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-pressed={showPassword}
            aria-controls="password"
            className="absolute inset-y-1 right-1 rounded-lg px-3 text-xs font-semibold text-brown/60 transition-colors hover:bg-cream-deep hover:text-brown"
          >
            {showPassword ? "Sembunyikan" : "Lihat"}
          </button>
        </div>
        {capsLock ? (
          <p className="text-xs text-orange-deep">Caps Lock sedang aktif.</p>
        ) : null}
      </Field>

      {state.error ? (
        <p
          role="alert"
          aria-live="polite"
          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {state.error}
        </p>
      ) : null}

      <Button type="submit" className="w-full" size="lg" disabled={pending}>
        {pending ? "Memeriksa..." : "Masuk"}
      </Button>

      <p className="text-center text-xs text-brown/50">
        <Link href="/admin/lupa-password" className="underline">
          Lupa password?
        </Link>
      </p>
    </form>
  );
}
