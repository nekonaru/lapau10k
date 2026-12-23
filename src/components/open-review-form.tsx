"use client";

import { useActionState, useState } from "react";
import {
  kirimUlasanTerbuka,
  type OpenReviewState,
} from "@/app/(publik)/review-actions";
import { Turnstile } from "@/components/turnstile";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";

const initialState: OpenReviewState = {};

export function OpenReviewForm({
  productId,
  targetLabel,
}: {
  productId: string | null;
  targetLabel: string;
}) {
  const [state, formAction, pending] = useActionState(
    kirimUlasanTerbuka,
    initialState,
  );
  const [rating, setRating] = useState(0);

  if (state.ok) {
    return (
      <p
        role="status"
        className="rounded-xl border border-leaf/30 bg-leaf-soft px-3 py-2 text-sm text-leaf-deep"
      >
        {state.status === "menunggu"
          ? "Terima kasih. Ulasanmu akan tampil setelah disetujui admin."
          : "Terima kasih. Ulasanmu sudah tampil."}
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="product_id" value={productId ?? ""} />

      <Field label="Nama" htmlFor={`nama-${productId ?? "toko"}`} required>
        <Input
          id={`nama-${productId ?? "toko"}`}
          name="nama"
          required
          minLength={2}
          maxLength={50}
          placeholder="Nama yang tampil di ulasan"
        />
      </Field>

      <fieldset>
        <legend className="text-sm font-semibold">
          Rating untuk {targetLabel}
        </legend>
        <div className="mt-1 flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <label
              key={star}
              className="rounded-lg p-1 text-2xl leading-none transition-transform hover:scale-110 focus-within:outline focus-within:outline-2 focus-within:outline-orange-deep"
            >
              <input
                type="radio"
                name="rating"
                value={star}
                required
                className="peer sr-only"
                onChange={() => setRating(star)}
              />
              <span
                aria-hidden
                className={star <= rating ? "text-orange-deep" : "text-brown/20"}
              >
                ★
              </span>
              <span className="sr-only">{star} bintang</span>
            </label>
          ))}
        </div>
      </fieldset>

      <Textarea
        name="komentar"
        maxLength={500}
        className="min-h-16"
        placeholder="Komentar (opsional, maks 500 huruf)."
        aria-label="Komentar ulasan"
      />

      <Turnstile />

      {state.error ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {state.error}
        </p>
      ) : null}

      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "Mengirim..." : "Kirim ulasan"}
      </Button>
    </form>
  );
}
