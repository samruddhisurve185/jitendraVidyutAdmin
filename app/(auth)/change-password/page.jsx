'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Check, Eye, EyeOff } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { apiFetch } from '@/lib/api';
import { useBranding } from '@/providers/branding-provider';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinners';
import { getChangePasswordSchema } from '../forms/change-password-schema';

export default function Page() {
  const router = useRouter();
  const { branding } = useBranding();
  const searchParams = useSearchParams();
  const token = searchParams?.get('token') || null;

  const [verifyingToken, setVerifyingToken] = useState(false);
  const [isValidToken, setIsValidToken] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [passwordConfirmationVisible, setPasswordConfirmationVisible] =
    useState(false);

  const form = useForm({
    resolver: zodResolver(getChangePasswordSchema()),
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    const verifyToken = async () => {
      try {
        setVerifyingToken(true);

        const response = await apiFetch('/api/auth/reset-password-verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        });

        if (response.ok) {
          setIsValidToken(true);
        } else {
          const errorData = await response.json();
          setError(errorData.message || 'Invalid or expired token.');
        }
      } catch {
        setError('Unable to verify the reset token.');
      } finally {
        setVerifyingToken(false);
      }
    };

    if (token) {
      verifyToken();
    } else {
      setError('No reset token provided.');
    }
  }, [token]);

  async function onSubmit(values) {
    setIsProcessing(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await apiFetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: values.newPassword }),
      });

      if (response.ok) {
        setSuccessMessage('Password reset successful! Redirecting to login...');
        setTimeout(() => router.push('/signin'), 3000);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Password reset failed.');
      }
    } catch {
      setError('An error occurred while resetting the password.');
    } finally {
      setIsProcessing(false);
    }
  }

  const cardElement = (
    <Card className="w-full max-w-sm brand-glass-card rounded-3xl shadow-2xl">
      <CardContent className="p-10">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="block w-full space-y-5"
          >
            {branding.loginLogo && (
              <div className="flex justify-center mb-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={branding.loginLogo}
                  alt="Logo"
                  className="max-h-16 max-w-[200px] object-contain"
                />
              </div>
            )}

            <div className="text-center space-y-1 pb-1">
              <h1 className="text-2xl font-bold text-slate-900">
                Reset Password
              </h1>
              <p className="text-sm text-slate-600">
                Enter your new password below.
              </p>
            </div>

            {error && (
              <div className="text-center space-y-4">
                <Alert variant="destructive">
                  <AlertIcon>
                    <AlertCircle />
                  </AlertIcon>
                  <AlertTitle>{error}</AlertTitle>
                </Alert>
                <Button
                  asChild
                  className="w-full h-10 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold rounded-2xl shadow-md"
                >
                  <Link href="/signin">Go back to Login</Link>
                </Button>
              </div>
            )}

            {successMessage && (
              <Alert>
                <AlertIcon>
                  <Check />
                </AlertIcon>
                <AlertTitle>{successMessage}</AlertTitle>
              </Alert>
            )}

            {verifyingToken && (
              <Alert>
                <AlertIcon>
                  <Spinner className="size-4 animate-spin" />
                </AlertIcon>
                <AlertTitle>Verifing..</AlertTitle>
              </Alert>
            )}

            {isValidToken && !successMessage && !verifyingToken && (
              <>
                <FormField
                  control={form.control}
                  name="newPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-slate-700 font-medium">
                        New Password
                      </FormLabel>
                      <div className="relative">
                        <FormControl>
                          <Input
                            type={passwordVisible ? 'text' : 'password'}
                            placeholder="Enter new password"
                            className="brand-glass-input rounded-2xl h-10 pr-10 focus-visible:ring-0"
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              if (form.getValues('confirmPassword')) {
                                form.trigger('confirmPassword');
                              }
                            }}
                          />
                        </FormControl>
                        <Button
                          type="button"
                          variant="ghost"
                          mode="icon"
                          onClick={() => setPasswordVisible(!passwordVisible)}
                          className="absolute end-0 top-1/2 -translate-y-1/2 h-7 w-7 me-1.5 bg-transparent! text-slate-500 hover:text-slate-900"
                          aria-label={
                            passwordVisible ? 'Hide password' : 'Show password'
                          }
                        >
                          {passwordVisible ? (
                            <Eye className="h-5 w-5" />
                          ) : (
                            <EyeOff className="h-5 w-5" />
                          )}
                        </Button>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-slate-700 font-medium">
                        Confirm New Password
                      </FormLabel>
                      <div className="relative">
                        <FormControl>
                          <Input
                            type={passwordConfirmationVisible ? 'text' : 'password'}
                            placeholder="Confirm new password"
                            className="brand-glass-input rounded-2xl h-10 pr-10 focus-visible:ring-0"
                            {...field}
                          />
                        </FormControl>
                        <Button
                          type="button"
                          variant="ghost"
                          mode="icon"
                          onClick={() =>
                            setPasswordConfirmationVisible(
                              !passwordConfirmationVisible,
                            )
                          }
                          className="absolute end-0 top-1/2 -translate-y-1/2 h-7 w-7 me-1.5 bg-transparent! text-slate-500 hover:text-slate-900"
                          aria-label={
                            passwordConfirmationVisible
                              ? 'Hide password confirmation'
                              : 'Show password confirmation'
                          }
                        >
                          {passwordConfirmationVisible ? (
                            <EyeOff className="h-5 w-5" />
                          ) : (
                            <Eye className="h-5 w-5" />
                          )}
                        </Button>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full h-10 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold rounded-2xl shadow-md"
                >
                  {isProcessing && <Spinner className="size-4 animate-spin" />}
                  Reset Password
                </Button>
              </>
            )}
          </form>
        </Form>
      </CardContent>
    </Card>
  );

  if (branding.loginBgImage) {
    return (
      <div className="relative min-h-screen w-full overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={branding.loginBgImage}
          alt="Login background"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="relative z-10 flex min-h-screen w-full items-center justify-center p-6 md:p-8 lg:justify-end lg:pr-10 xl:pr-16 2xl:pr-24">
          {cardElement}
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen w-screen items-center justify-center overflow-hidden bg-black/70 px-6">
      {cardElement}
    </div>
  );
}
