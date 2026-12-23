'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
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
import { TOASTER_POSITION } from '@/config/settings.config';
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
import OtpInput from '@/components/ui/otpInput';
import { Spinner } from '@/components/ui/spinners';

const passwordSchema = z
  .string()
  .trim()
  .min(8, 'Password must be at least 8 characters long.')
  .regex(/[A-Z]/, 'Must include at least one uppercase letter.')
  .regex(/[a-z]/, 'Must include at least one lowercase letter.')
  .regex(/\d/, 'Must include at least one number.')
  .regex(
    /[!@#$%^&*(),.?":{}|<>]/,
    'Must include at least one special character.',
  );

const numberSchema = z.object({
  number: z
    .string()
    .trim()
    .min(10, 'Enter a valid phone number.')
    .max(10, 'Enter a valid phone number.')
    .regex(/^\d+$/, 'Enter a valid phone number.'),
});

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
  const { branding } = useBranding();

  const [step, setStep] = useState(1);
  const [error, setError] = useState(null);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);

  const [otpArray, setOtpArray] = useState(['', '', '', '', '', '']);
  const otp = otpArray.join('');

  const [otpError, setOtpError] = useState('');
  const [resendTimer, setResendTimer] = useState(15);
  const [resendActive, setResendActive] = useState(false);
  const [receivedOtp, setReceivedOtp] = useState('');

  const firstInputRef = useRef(null);
  const otpInputRef = useRef(null);

  const schema = step === 3 ? fullSchema : numberSchema;

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      number: '',
      newPassword: '',
      confirmPassword: '',
    },
    mode: 'onChange',
  });

  const watchNumber = form.watch('number');

  const handleApiError = (error, defaultMessage) => {
    if (axios.isAxiosError(error)) {
      setError(error.response?.data?.message || defaultMessage);
    } else {
      setError(defaultMessage);
    }
  };

  // SEND OTP
  const sendOtpMutation = useMutation({
    mutationFn: sendOtpApi,
    onSuccess: (data) => {
      if (data.OTP) setReceivedOtp(data.OTP);

      setOtpArray(['', '', '', '', '', '']);
      setOtpError('');
      setResendTimer(15);
      setResendActive(false);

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

      setError(null);
      setStep(2);

      setTimeout(() => {
        otpInputRef.current?.focusFirst();
      }, 100);
    },
    onError: (error) => handleApiError(error, 'Failed to send OTP'),
  });

  // RESEND OTP
  const resendOtpMutation = useMutation({
    mutationFn: resendOtpApi,
    onSuccess: (data) => {
      if (data.OTP) setReceivedOtp(data.OTP);

      setOtpArray(['', '', '', '', '', '']);
      setOtpError('');
      setError(null);
      setResendTimer(15);
      setResendActive(false);

      setTimeout(() => {
        otpInputRef.current?.focusFirst();
      }, 100);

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
    onError: (error) => handleApiError(error, 'Failed to resend OTP'),
  });

  // RESET PASSWORD
  const resetPasswordMutation = useMutation({
    mutationFn: resetPasswordApi,
    onSuccess: (data) => {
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

      router.push('/signin');
    },
    onError: (error) => handleApiError(error, 'Failed to reset password'),
  });

  useEffect(() => {
    let timer;

    if (step === 2 && resendTimer > 0) {
      timer = setTimeout(() => setResendTimer((prev) => prev - 1), 1000);
    } else if (resendTimer === 0) {
      setResendActive(true);
    }

    return () => clearTimeout(timer);
  }, [step, resendTimer]);

  const handleResend = () => {
    resendOtpMutation.mutate(watchNumber);
  };

  const handleBack = () => {
    if (step === 3) {
      setStep(2);
      form.setValue('newPassword', '');
      form.setValue('confirmPassword', '');
      setPasswordVisible(false);
      setConfirmVisible(false);
    } else if (step === 2) {
      setStep(1);
      setOtpArray(['', '', '', '', '', '']);
      setOtpError('');
      setReceivedOtp('');
      setResendTimer(15);
      setResendActive(false);
    }
  };

  const handleSubmit = (values) => {
    if (step === 1) {
      sendOtpMutation.mutate(values.number);
    } else if (step === 3) {
      resetPasswordMutation.mutate({
        phone: values.number,
        otp,
        newPassword: values.newPassword,
      });
    }
  };

  const handleOtpSubmit = () => {
    if (otp.length !== 6) {
      setOtpError('Please enter a valid 6-digit OTP');
      setTimeout(() => {
        otpInputRef.current?.focusFirst();
      }, 100);
      return;
    }

    if (receivedOtp && otp !== receivedOtp) {
      setOtpError('Invalid OTP. Please try again.');
      setOtpArray(['', '', '', '', '', '']);
      setTimeout(() => {
        otpInputRef.current?.focusFirst();
      }, 100);
      return;
    }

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

    setStep(3);
  };

  const isProcessing =
    sendOtpMutation.isPending ||
    resendOtpMutation.isPending ||
    resetPasswordMutation.isPending;

  const cardElement = (
    <Card className="w-full max-w-sm brand-glass-card rounded-3xl shadow-2xl">
      <CardContent className="p-10">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-6"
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

            <h1 className="text-2xl font-bold text-center text-slate-900">
              Reset Password
            </h1>

            {error && (
              <Alert variant="destructive">
                <AlertIcon>
                  <AlertCircle />
                </AlertIcon>
                <AlertTitle>{error}</AlertTitle>
              </Alert>
            )}

            {step === 1 && (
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
                        ref={(e) => {
                          field.ref(e);
                          if (step === 1) firstInputRef.current = e;
                        }}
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
            )}

            {step === 2 && (
              <div className="space-y-6">
                <p className="text-center text-slate-600 text-sm">
                  OTP sent to +91 {watchNumber}{' '}
                  <Pencil
                    size={14}
                    className="inline ml-1 cursor-pointer text-primary"
                    onClick={handleBack}
                  />
                </p>

                <div className="flex flex-col items-center space-y-4">
                  <OtpInput
                    ref={otpInputRef}
                    value={otpArray}
                    setValue={(val) => {
                      setOtpArray(val);
                      setOtpError('');
                    }}
                  />

                  {otpError && (
                    <p className="text-sm text-red-600">{otpError}</p>
                  )}

                  <p className="text-sm text-slate-600">
                    Didn&apos;t receive OTP?{' '}
                    {!resendActive ? (
                      <span>Resend in {resendTimer}s</span>
                    ) : (
                      <button
                        type="button"
                        onClick={handleResend}
                        className="text-primary font-medium hover:underline"
                      >
                        Resend OTP
                      </button>
                    )}
                  </p>

                  <Button
                    type="button"
                    onClick={handleOtpSubmit}
                    disabled={isProcessing}
                    className="w-full h-10 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold rounded-2xl shadow-md"
                  >
                    {isProcessing ? (
                      <Spinner className="size-5 animate-spin" />
                    ) : (
                      'Verify OTP'
                    )}
                  </Button>
                </div>
              </div>
            )}

            {step === 3 && (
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
                        <Input
                          type={passwordVisible ? 'text' : 'password'}
                          placeholder="Enter new password"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            if (form.getValues('confirmPassword')) {
                              form.trigger('confirmPassword');
                            }
                          }}
                          className="brand-glass-input rounded-2xl h-10 pr-10 focus-visible:ring-0"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setPasswordVisible(!passwordVisible)
                          }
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
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-slate-700 font-medium">
                        Confirm Password
                      </FormLabel>
                      <div className="relative">
                        <Input
                          type={confirmVisible ? 'text' : 'password'}
                          placeholder="Re-enter password"
                          {...field}
                          className="brand-glass-input rounded-2xl h-10 pr-10 focus-visible:ring-0"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setConfirmVisible(!confirmVisible)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:bg-transparent hover:text-slate-900"
                        >
                          {confirmVisible ? (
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
              </>
            )}

            {/* Submit Buttons */}
            {(step === 1 || step === 3) && (
              <Button
                type="submit"
                disabled={isProcessing}
                className="w-full h-10 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold rounded-2xl shadow-md"
              >
                {isProcessing ? (
                  <Spinner className="size-5 animate-spin" />
                ) : step === 1 ? (
                  'Send OTP'
                ) : (
                  'Reset Password'
                )}
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              className="w-full h-10 border-slate-300 text-slate-700 hover:bg-slate-900/5 bg-white/60 rounded-2xl"
              asChild
            >
              <Link href="/signin">Back to Sign In</Link>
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
