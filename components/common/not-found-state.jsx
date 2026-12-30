'use client';

import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * NotFoundState — common 404 / resource-not-found UI component.
 *
 * Props:
 *   @param {string}  [title]     — Headline (default: "Not Found")
 *   @param {string}  [message]   — Body text shown under the title
 *   @param {string}  [backLabel] — Label for the "back" button
 *   @param {string}  [backHref]  — Where the back button navigates (defaults to router.back())
 *   @param {boolean} [fullPage]  — If true, centres the card vertically in the viewport
 *
 */
export function NotFoundState({
  title = 'Not Found',
  message = 'The resource you are looking for could not be found.',
  backLabel,
  backHref,
  fullPage = false,
}) {
  const router = useRouter();

  const handleBack = () => {
    if (backHref) router.push(backHref);
    else router.back();
  };

  const card = (
    <div className="flex flex-col items-center justify-center min-h-[60vh] py-16 px-4">
      <div className="relative mb-8">
        <div className="flex items-center justify-center w-24 h-24 rounded-2xl bg-destructive/10 border border-destructive/20">
          <AlertCircle className="w-12 h-12 text-destructive" strokeWidth={1.5} />
        </div>
        <span className="absolute inset-0 rounded-2xl border border-destructive/30 animate-ping opacity-30" />
      </div>

      <div className="text-center max-w-md space-y-3 mb-10">
        <p className="text-xs font-semibold tracking-widest uppercase text-destructive/80">
          Page Not Found
        </p>
        <h1 className="text-2xl font-bold text-mono tracking-tight">
          {title}
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {message}
        </p>
      </div>
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
        <div className="w-full max-w-md">{card}</div>
      </div>
    );
  }

  return <div className="w-full py-16">{card}</div>;
}
