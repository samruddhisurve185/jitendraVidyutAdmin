'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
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

  return (
    <div className="relative min-h-screen w-screen overflow-hidden">
      {/* <div className="absolute inset-0 hidden lg:flex">
        <div className="relative w-1/2 h-full">
          <Image
            src="/media/signin/hero1.webp"
            alt="Wellness workout"
            fill
            className="object-cover"
            priority
          />
        </div>
        <div className="relative w-1/2 h-full">
          <Image
            src="/media/signin/hero3.webp"
            alt="Wellness recovery"
            fill
            className="object-cover"
            priority
          />
        </div>
      </div> */}

      {/* <div className="absolute inset-0 lg:hidden">
        <Image
          src="/media/signin/hero1.webp"
          alt="Wellness"
          fill
          className="object-cover brightness-50"
          priority
        />
      </div> */}

      <div className="absolute inset-0 bg-black/70" />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-6">
        <Card className="w-full max-w-sm bg-black border-0 rounded-3xl shadow-2xl">
          <CardContent className="p-10">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-5"
              >
                {/* <div className="flex justify-center mb-2">
                  <Image
                    src="/media/Logo/kingLogo.jpeg"
                    alt="Master Logo"
                    width={120}
                    height={50}
                    priority={true}
                    className="object-contain"
                    unoptimized
                  />
                </div> */}

                {/* Title */}
                <h1 className="text-2xl font-bold text-center text-white">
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
                      <FormLabel className="text-white/70">
                        Phone Number
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter Phone Number"
                          {...field}
                          maxLength={10}
                          type="tel"
                          inputMode="numeric"
                          className="bg-gray-100/90 border-0 text-black placeholder:text-gray rounded-2xl h-10"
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
                        <FormLabel className="text-white/70">
                          Password
                        </FormLabel>
                      </div>
                      <div className="relative">
                        <Input
                          type={passwordVisible ? 'text' : 'password'}
                          placeholder="Enter Password"
                          {...field}
                          className="bg-gray-100/90 border-0 text-black placeholder:text-gray rounded-2xl h-10"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setPasswordVisible(!passwordVisible)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-black"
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
                          className="text-sm font-medium text-white"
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
                  className="w-full h-10 bg-white text-black font-semibold rounded-2xl hover:bg-gray-100"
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
      </div>
    </div>
  );
}
