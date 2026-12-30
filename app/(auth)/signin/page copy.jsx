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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinners';
import { Container } from '@/components/common/container';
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

  // React Query mutation for sign-in
  const signInMutation = useMutation({
    mutationFn: signInUser,
    onSuccess: (data) => {
      // Clear any previous errors
      setError(null);

      // console.log('Login successful, user data:', data.user);
      if (data?.user) {
        setUser(data.user);
      } else {
        setError('Login succeeded but user data is missing');
        return;
      }

      // Show success toast
      toast.custom(
        () => (
          <Alert variant="mono" icon="success" close={false}>
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>Login Successful!</AlertTitle>
          </Alert>
        ),
        {
          position: TOASTER_POSITION,
        },
      );

      router.push('/');
    },
    onError: (error) => {
      console.log('Login failed:', error);

      // Handle different types of errors
      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNABORTED') {
          // Timeout error
          setError('Request timeout. Please try again.');
        } else if (error.code === 'ERR_NETWORK') {
          // Network error - backend server down
          setError(
            'Unable to connect to server. Please check if the server is running.',
          );
        } else if (error.response) {
          // Server responded with error status
          const { status, data } = error.response;
          console.log('Error response:', { status, data });

          if (status === 400) {
            // Check specific error messages from backend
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
          // Request was made but no response received
          setError('No response from server. Please try again.');
        }
      } else {
        // Non-axios error
        setError(
          error.message || 'An unexpected error occurred. Please try again.',
        );
      }
    },
  });

  async function onSubmit(values) {
    // Clear previous errors
    setError(null);

    // Trigger the mutation
    signInMutation.mutate(values);
  }

  useEffect(() => {
    if (!loading && user) {
      router.replace('/');
    }
  }, [user, loading, router]);

  if (loading || user) return null;

  return (
    <div className="grow min-h-screen">
      {/* Background SVG decorations */}
      <div className="top-svg absolute hidden md:block">
        <svg
          width="250"
          height="250"
          viewBox="0 0 240 200"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle
            cx="20"
            cy="0"
            r="120"
            fill="none"
            stroke="#F8B4C2"
            strokeWidth="30"
          />
        </svg>
      </div>
      <div className="top-svg absolute right-0 bottom-0 transform rotate-180 hidden md:block">
        <svg
          width="250"
          height="250"
          viewBox="0 0 240 200"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle
            cx="20"
            cy="0"
            r="120"
            fill="none"
            stroke="#F8B4C2"
            strokeWidth="30"
          />
        </svg>
      </div>

      <Container className="max-w-[500px] min-h-screen flex items-center">
        <Card className="w-full">
          <CardContent className="gap-5 p-4">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="w-full space-y-5 md:p-5"
              >
                {/* Logo */}
                <div className="flex justify-center">
                  {/* <Image
                    src="/media/brand-logos/sidebar-small-logo.png"
                    alt="Logo"
                    width={100}
                    height={100}
                    priority={true}
                    className="object-contain mb-2"
                  /> */}
                </div>

                {/* Title */}
                <div className="space-y-1.5 pb-3">
                  <h1 className="text-2xl font-semibold tracking-tight text-center">
                    Sign In
                  </h1>
                </div>

                {/* Error Alert - Shows when API returns error */}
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
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter Phone Number"
                          {...field}
                          size="lg"
                          maxLength={10}
                          type="tel"
                          inputMode="numeric"
                          onChange={(e) => {
                            const value = e.target.value.replace(/\D/g, '');
                            field.onChange(value);
                          }}
                          //                           onKeydown={(e) => {
                          //   e.target.value = e.target.value.replace(/\D/g, '');
                          // }}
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
                      <div className="flex justify-between items-center gap-2.5">
                        <FormLabel>Password</FormLabel>
                        <Link
                          href="/reset-password"
                          className="text-sm font-semibold text-primary"
                        >
                          Forgot Password?
                        </Link>
                      </div>
                      <div className="relative">
                        <Input
                          type={passwordVisible ? 'text' : 'password'}
                          placeholder="Enter Password"
                          size="lg"
                          {...field}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          mode="icon"
                          size="sm"
                          onClick={() => setPasswordVisible(!passwordVisible)}
                          className="absolute end-0 top-1/2 -translate-y-1/2 h-7 w-7 me-1.5"
                        >
                          {passwordVisible ? (
                            <Eye className="text-muted-foreground" />
                          ) : (
                            <EyeOff className="text-muted-foreground" />
                          )}
                        </Button>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={signInMutation.isPending}
                  className="w-full h-10"
                >
                  {signInMutation.isPending ? (
                    <Spinner className="size-4 animate-spin" />
                  ) : (
                    'Sign In'
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </Container>
    </div>
  );
}
