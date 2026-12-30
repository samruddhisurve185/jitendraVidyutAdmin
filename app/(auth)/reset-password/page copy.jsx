'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { resendOtpApi, resetPasswordApi, sendOtpApi } from '@/data/auth';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiCheckboxCircleFill } from '@remixicon/react';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import { AlertCircle, Eye, EyeOff, Pencil } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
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
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import { Spinner } from '@/components/ui/spinners';
import { Container } from '@/components/common/container';
import { TOASTER_POSITION } from '@/config/settings.config';

// Password validation schema - same as before
const passwordSchema = z
  .string().trim()
  .min(8, 'Password must be at least 8 characters long.')
  .regex(/[A-Z]/, 'Must include at least one uppercase letter.')
  .regex(/[a-z]/, 'Must include at least one lowercase letter.')
  .regex(/\d/, 'Must include at least one number.')
  .regex(
    /[!@#$%^&*(),.?":{}|<>]/,
    'Must include at least one special character.',
  );

// Phone number validation schema
const numberSchema = z.object({
  number: z
    .string().trim()
    .min(10, 'Enter a valid phone number.')
    .max(10, 'Enter a valid phone number.')
    .regex(/^\d+$/, 'Enter a valid phone number.'),
});

// Full schema for step 3 (password reset)
const fullSchema = numberSchema
  .extend({
    newPassword: passwordSchema,
    confirmPassword: z.string().trim(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export default function ResetPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [error, setError] = useState(null);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [resendTimer, setResendTimer] = useState(15);
  const [resendActive, setResendActive] = useState(false);

  // Store the actual OTP received from API for validation
  const [receivedOtp, setReceivedOtp] = useState('');

  const firstInputRef = useRef(null);

  const otpInputRef = useRef(null);
  // Dynamic schema based on current step
  const schema = step === 3 ? fullSchema : numberSchema;

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      number: '',
      newPassword: '',
      confirmPassword: '',
    },
    mode: 'onChange',
    reValidateMode: 'onChange',
  });

  const watchNumber = form.watch('number');

  // React Query Mutations
  // ====================

  // Send OTP Mutation
  const sendOtpMutation = useMutation({
    mutationFn: sendOtpApi,
    onSuccess: (data) => {
      console.log('Send OTP successful, response:', data);

      // Store the received OTP for validation (in production, you might not want to do this)
      if (data.OTP) {
        setReceivedOtp(data.OTP);
        console.log('OTP received from server:', data.OTP);
      }

      // Clear any previous errors
      setError(null);

      // Show success toast
      toast.custom(
        () => (
          <Alert variant="mono" icon="success" close={false}>
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>{data.message || 'OTP sent successfully'}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );

      // Move to step 2 (OTP verification)
      setStep(2);
    },
    onError: (error) => {
      console.log('Send OTP failed:', error);
      handleApiError(error, 'Failed to send OTP');
    },
  });

  // Resend OTP Mutation
  const resendOtpMutation = useMutation({
    mutationFn: resendOtpApi,
    onSuccess: (data) => {
      console.log('Resend OTP successful, response:', data);

      // Update the received OTP for validation
      if (data.OTP) {
        setReceivedOtp(data.OTP);
        console.log('New OTP received', data.OTP);
      }

      // Clear OTP input and errors
      setOtp('');
      setOtpError('');
      setError(null);
      // Reset timer
      setResendTimer(15);
      setResendActive(false);
      setTimeout(() => {
        if (otpInputRef.current) {
          otpInputRef.current.focus();
        }
      }, 100);
      // Show success toast
      toast.custom(
        () => (
          <Alert variant="mono" icon="success" close={false}>
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>{data.message || 'OTP resent successfully'}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
    },
    onError: (error) => {
      console.log('Resend OTP failed:', error);
      handleApiError(error, 'Failed to resend OTP');
    },
  });

  // Reset Password Mutation
  const resetPasswordMutation = useMutation({
    mutationFn: resetPasswordApi,
    onSuccess: (data) => {
      console.log('Password reset successful, response:', data);

      // Clear any previous errors
      setError(null);

      // Show success toast
      toast.custom(
        () => (
          <Alert variant="mono" icon="success" close={false}>
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>
              {data.message || 'Password reset successful!'}
            </AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );

      // Redirect to sign in page
      router.push('/signin');
    },
    onError: (error) => {
      console.log(' Password reset failed:', error);
      handleApiError(error, 'Failed to reset password');
    },
  });

  // Error handling function - similar to your sign-in implementation
  const handleApiError = (error, defaultMessage) => {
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
          setError(data.message || 'Invalid request. Please check your input.');
        } else if (status === 401) {
          setError('Unauthorized. Please try again.');
        } else if (status === 404) {
          setError('User not found in our records.');
        } else if (status === 500) {
          setError('Server error. Please try again later.');
        } else {
          setError(data.message || defaultMessage);
        }
      } else {
        // Request was made but no response received
        setError('No response from server. Please try again.');
      }
    } else {
      // Non-axios error
      setError(error.message || defaultMessage);
    }
  };

  // useEffect hooks - same as before
  useEffect(() => {
    // Reset errors on any input change
    const subscription = form.watch(() => {
      if (error) setError(null);
      if (otpError) setOtpError('');
    });
    return () => subscription.unsubscribe();
  }, [form, error, otpError]);

  useEffect(() => {
    // Timer for resend OTP countdown
    let timer;
    if (step === 2 && resendTimer > 0) {
      timer = setTimeout(() => setResendTimer((prev) => prev - 1), 1000);
    } else if (resendTimer === 0) {
      setResendActive(true);
    }
    return () => clearTimeout(timer);
  }, [step, resendTimer]);

  useEffect(() => {
    if (step === 1 && firstInputRef.current) {
      firstInputRef.current.focus();
    } else if (step === 2 && otpInputRef.current) {
      otpInputRef.current.focus();
    } else if (step === 3 && firstInputRef.current) {
      firstInputRef.current.focus();
    }
  }, [step]);

  // Event Handlers
  // ==============

  // Handle resend OTP
  const handleResend = () => {
    console.log('User clicked resend OTP');
    const phoneNumber = form.getValues('number');
    resendOtpMutation.mutate(phoneNumber);
  };

  // Handle back navigation
  const handleBack = () => {
    console.log('User clicked back from step:', step);

    if (step === 3) {
      setStep(2);
      form.setValue('newPassword', '');
      form.setValue('confirmPassword', '');
      setPasswordVisible(false);
      setConfirmVisible(false);
    } else if (step === 2) {
      setStep(1);
      setOtp('');
      setOtpError('');
      setReceivedOtp('');
      setResendTimer(15);
      setResendActive(false);
    } else {
      router.push('/signin');
    }
  };

  // Handle form submission (Step 1 and Step 3)
  const handleSubmit = async (values) => {
    console.log('Form submitted for step:', step, 'with values:', values);

    if (step === 1) {
      // Step 1: Send OTP
      console.log('Sending OTP to phone number:', values.number);
      sendOtpMutation.mutate(values.number);
    } else if (step === 3) {
      // Step 3: Reset Password
      console.log('Resetting password...');
      const resetData = {
        phone: values.number,
        otp: otp, // Use the OTP entered by user
        newPassword: values.newPassword,
      };
      resetPasswordMutation.mutate(resetData);
    }
  };

  const handleOtpSubmit = async () => {
    console.log(' Verifying OTP:', otp);

    if (otp.length !== 6) {
      setOtpError('Please enter a valid 6-digit OTP');
      setTimeout(() => {
        if (otpInputRef.current) {
          otpInputRef.current.focus();
        }
      }, 100);
      return;
    }

    // Validate OTP against received OTP
    // Note: In production, this validation should be done on the server
    if (receivedOtp && otp !== receivedOtp) {
      console.log('OTP validation failed. Expected:', receivedOtp, 'Got:', otp);
      setOtpError('Invalid OTP. Please try again.');
      setOtp('');
      return;
    }

    console.log('OTP validation successful');
    setOtpError('');

    // Show success toast
    toast.custom(
      () => (
        <Alert variant="mono" icon="success" close={false}>
          <AlertIcon>
            <RiCheckboxCircleFill />
          </AlertIcon>
          <AlertTitle>OTP verified successfully</AlertTitle>
        </Alert>
      ),
      { position: TOASTER_POSITION },
    );

    // Move to step 3 (password reset)
    setStep(3);
  };

  // Detect Enter key on OTP input to submit if length === 6
  const handleOtpKeyDown = (e) => {
    if (e.key === 'Enter' && otp.length === 6) {
      e.preventDefault();
      handleOtpSubmit();
    }
  };

  // Check if any mutation is pending
  const isProcessing =
    sendOtpMutation.isPending ||
    resendOtpMutation.isPending ||
    resetPasswordMutation.isPending;

  return (
    <div className="grow min-h-screen">
      {/* <Container>
        <Card>
          <CardContent className="gap-5"> */}
      <Container className="max-w-[500px] min-h-screen flex items-center">
        <Card className="w-full">
          <CardContent className="gap-5 p-4">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(handleSubmit)}
                className="block w-full space-y-5 md:w-[400px] md:p-5"
                noValidate
              >
                {/* Header Section */}
                <div className="text-center space-y-1 pb-3">
                  <h1 className="text-2xl font-semibold tracking-tight">
                    Reset Password
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    {step === 1 && 'Enter your phone number to reset password.'}
                    {step === 2 && (
                      <>
                        We have sent a verification code to{' '}
                        <span
                        className="inline ml-1 cursor-pointer text-primary"
                          onClick={() => handleBack()}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ')
                              handleBack();
                          }}
                        >
                          +91 {watchNumber} <Pencil size={14} />
                        </span>
                      </>
                    )}
                    {step === 3 && 'Set your new password.'}
                  </p>
                </div>

                {/* Error Alert */}
                {error && (
                  <Alert variant="destructive" onClose={() => setError(null)}>
                    <AlertIcon>
                      <AlertCircle />
                    </AlertIcon>
                    <AlertTitle>{error}</AlertTitle>
                  </Alert>
                )}

                {/* Step 1: Phone Number Input */}
                {step === 1 && (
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
                            ref={(e) => {
                              field.ref(e);
                              if (step === 1) {
                                firstInputRef.current = e;
                              }
                            }}
                            inputMode="numeric"
                            maxLength={10}
                            autoFocus
                            size="lg"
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
                )}

                {/* Step 2: OTP Verification */}
                {step === 2 && (
                  <div className="space-y-2 flex flex-col items-center">
                    <InputOTP
                      maxLength={6}
                      value={otp}
                      onChange={(value) => {
    // Remove any non-digit characters
    const numericValue = value.replace(/\D/g, '');
    setOtp(numericValue);
  }}
                      onKeyDown={handleOtpKeyDown}
                      autoFocus
                      ref={otpInputRef} // Add this ref to the InputOTP component
                      
                    >
                      <InputOTPGroup className="gap-3">
                        {Array.from({ length: 6 }).map((_, i) => (
                          <InputOTPSlot
                            key={i}
                            index={i}
                            size="lg"
                            className="rounded-md border-1"
                          />
                        ))}
                      </InputOTPGroup>
                    </InputOTP>

                    {otpError && (
                      <p className="text-xs font-normal text-destructive">{otpError}</p>
                    )}
                    {receivedOtp && (
                      <span className="text-xs text-[var(--color-status-replacementClosed)] mt-2">
                        OTP for testing: <strong>{receivedOtp}</strong>
                      </span>
                    )}

                    <p className="text-xs text-muted-foreground select-none">
                      Didn't receive OTP?{' '}
                      {!resendActive ? (
                        <span className="text-primary">
                          Resend in {resendTimer}s
                        </span>
                      ) : (
                        <span
                          className="text-primary cursor-pointer hover:underline"
                          onClick={handleResend}
                          role="button"
                          tabIndex={0}
                        >
                          Resend OTP
                        </span>
                      )}
                    </p>

                    <Button
                      type="button"
                      onClick={handleOtpSubmit}
                      className="w-full h-10 mt-2"
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <Spinner className="size-4 animate-spin" />
                      ) : (
                        'Verify OTP'
                      )}
                    </Button>
                  </div>
                )}

                {/* Step 3: Password Reset */}
                {step === 3 && (
                  <>
                    <FormField
                      control={form.control}
                      name="newPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>New Password</FormLabel>
                          <div className="relative">
                            <Input
                              type={passwordVisible ? 'text' : 'password'}
                              placeholder="Enter new password"
                              size="lg"
                              {...field}
                              ref={(e) => {
                                field.ref(e);
                                if (step === 3) firstInputRef.current = e;
                              }}
                              autoFocus
                              onChange={(e) => {
                                field.onChange(e.target.value);
                                // Clear confirm password error when new password changes
                                if (
                                  form.formState.errors.confirmPassword
                                    ?.message === "Passwords don't match"
                                ) {
                                  form.clearErrors('confirmPassword');
                                }
                              }}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              mode="icon"
                              size="sm"
                              onClick={() =>
                                setPasswordVisible(!passwordVisible)
                              }
                              className="absolute end-0 top-1/2 -translate-y-1/2 h-7 w-7 me-1.5"
                            >
                              {passwordVisible ? <Eye /> : <EyeOff />}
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
                          <FormLabel>Confirm Password</FormLabel>
                          <div className="relative">
                            <Input
                              type={confirmVisible ? 'text' : 'password'}
                              placeholder="Re-enter password"
                              {...field}
                              autoComplete="new-password"
                              size="lg"
                              onChange={(e) => {
                                field.onChange(e.target.value);
                                // Clear error when confirm password changes
                                if (
                                  form.formState.errors.confirmPassword
                                    ?.message === "Passwords don't match"
                                ) {
                                  form.clearErrors('confirmPassword');
                                }
                              }}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              mode="icon"
                              size="sm"
                              onClick={() => setConfirmVisible(!confirmVisible)}
                              className="absolute end-0 top-1/2 -translate-y-1/2 h-7 w-7 me-1.5"
                            >
                              {confirmVisible ? <Eye /> : <EyeOff />}
                            </Button>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      disabled={isProcessing}
                      className="w-full h-10"
                    >
                      {isProcessing ? (
                        <Spinner className="size-4 animate-spin" />
                      ) : (
                        'Reset Password'
                      )}
                    </Button>
                  </>
                )}

                {/* Step 1: Submit Button */}
                {step === 1 && (
                  <Button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full h-10"
                  >
                    {isProcessing ? (
                      <Spinner className="size-4 animate-spin" />
                    ) : (
                      'Send OTP'
                    )}
                  </Button>
                )}

                {/* Back to Sign In Button */}
                <Button
                  type="button"
                  variant="outline"
                  className="w-full h-10"
                  asChild
                >
                  <Link href="/signin">Back to Sign In</Link>
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </Container>
    </div>
  );
}
