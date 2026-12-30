'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signInUser } from '@/data/auth';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiCheckboxCircleFill } from '@remixicon/react';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { useAuth } from '@/providers/auth-provider.jsx';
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
import { SignInSchema } from '../forms/signin-schema.js';

export default function Page() {
  const auth = useAuth();
  const setUser = auth?.setUser;
  const user = auth?.user;
  const loading = auth?.loading;
  const router = useRouter();
  const { branding } = useBranding();

  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState(null);

  const form = useForm({
    resolver: zodResolver(SignInSchema),
    defaultValues: {
      number: '',
      password: '',
    },
    mode: 'onChange',
  });

  const signInMutation = useMutation({
    mutationFn: signInUser,
    onSuccess: (data) => {
      setError(null);
      if (data?.user) {
        setUser(data.user);
      } else {
        setError('Login succeeded but user data is missing');
        return;
      }
      toast.custom(
        () => (
          <Alert variant="mono" icon="success" close={false}>
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>Login Successful!</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
      router.push('/');
    },
    onError: (error) => {
      console.log('Login failed:', error);
      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNABORTED') {
          setError('Request timeout. Please try again.');
        } else if (error.code === 'ERR_NETWORK') {
          setError(
            'Unable to connect to server. Please check if the server is running.',
          );
        } else if (error.response) {
          const { status, data } = error.response;
          if (status === 400) {
            if (
              data.message &&
              data.message.toLowerCase().includes('password')
            ) {
              setError('Password is incorrect');
            } else if (
              data.message &&
              data.message.toLowerCase().includes('user')
            ) {
              setError('User not found in our records');
            } else {
              setError(data.message || 'Invalid credentials');
            }
          } else if (status === 401) {
            setError('Invalid credentials');
          } else if (status === 404) {
            setError('User not found in our records');
          } else {
            setError(data.message || 'Login failed. Please try again.');
          }
        } else {
          setError('No response from server. Please try again.');
        }
      } else {
        setError(
          error.message || 'An unexpected error occurred. Please try again.',
        );
      }
    },
  });

  async function onSubmit(values) {
    setError(null);
    signInMutation.mutate(values);
  }

  useEffect(() => {
    if (!loading && user) {
      router.replace('/');
    }
  }, [user, loading, router]);

  if (loading || user) return null;

  const cardElement = (
    <Card className="w-full max-w-sm brand-glass-card rounded-3xl shadow-2xl">
      <CardContent className="p-10">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-5"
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

                {/* Title */}
                <h1 className="text-2xl font-bold text-center text-slate-900">
                  Sign In
                </h1>

                {/* Error Message */}
                {error && (
                  <Alert variant="destructive">
                    <AlertIcon>
                      <AlertCircle />
                    </AlertIcon>
                    <AlertTitle>{error}</AlertTitle>
                  </Alert>
                )}

                {/* Phone Number Field */}
                <FormField
                  control={form.control}
                  name="number"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-slate-700 font-medium">
                        Phone Number
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter Phone Number"
                          {...field}
                          maxLength={10}
                          type="tel"
                          inputMode="numeric"
                          className="brand-glass-input rounded-2xl h-10 focus-visible:ring-0"
                          onChange={(e) => {
                            const value = e.target.value.replace(/\D/g, '');
                            field.onChange(value);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Password Field */}
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex justify-between items-center">
                        <FormLabel className="text-slate-700 font-medium">
                          Password
                        </FormLabel>
                      </div>
                      <div className="relative">
                        <Input
                          type={passwordVisible ? 'text' : 'password'}
                          placeholder="Enter Password"
                          {...field}
                          className="brand-glass-input rounded-2xl h-10 pr-10 focus-visible:ring-0"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setPasswordVisible(!passwordVisible)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:bg-transparent hover:text-slate-900"
                        >
                          {passwordVisible ? (
                            <Eye className="h-5 w-5" />
                          ) : (
                            <EyeOff className="h-5 w-5" />
                          )}
                        </Button>
                      </div>
                      <FormMessage />

                      {/* Forgot Password - BELOW input, RIGHT aligned */}
                      <div className="flex justify-end  mt-0.5">
                        <Link
                          href="/reset-password"
                          className="text-sm font-medium text-primary hover:underline"
                        >
                          Forgot Password?
                        </Link>
                      </div>
                    </FormItem>
                  )}
                />

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={signInMutation.isPending}
                  className="w-full h-10 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold rounded-2xl shadow-md"
                >
                  {signInMutation.isPending ? (
                    <Spinner className="size-5 animate-spin" />
                  ) : (
                    'Sign In'
                  )}
                </Button>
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
