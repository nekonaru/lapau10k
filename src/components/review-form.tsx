"use client";

import { useActionState, useState } from "react";
import { kirimUlasan, type ReviewState } from "@/app/(publik)/pesanan/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/field";

const initialState: ReviewState = {};

export function ReviewForm({
  kode,
  token,
  productId,
  targetLabel,
}: {
  kode: string;
  token: string;
  productId: string | null;
  targetLabel: string;
}) {
  const [state, formAction, pending] = useActionState(kirimUlasan, initialState);
  const [rating, setRating] = useState(0);

  if (state.ok) {
    return (
      <p className="rounded-xl bg-leaf-soft px-3 py-2 text-sm text-leaf-deep">
        Terima kasih, ulasanmu sudah terkirim.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="kode" value={kode} />
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="product_id" value={productId ?? ""} />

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
