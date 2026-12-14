'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  deleteAccountApi,
  getStudiosToDeactivateApi,
  resendOtpApi,
  sendOtpApi,
} from '@/data/delete-partner-profile';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiCheckboxCircleFill } from '@remixicon/react';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import { AlertCircle, Pencil } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { TOASTER_POSITION } from '@/config/settings.config';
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

const numberSchema = z.object({
  number: z
    .string()
    .trim()
    .min(10, 'Enter a valid phone number.')
    .max(10, 'Enter a valid phone number.')
    .regex(/^\d+$/, 'Enter a valid phone number.'),
});

export default function DeleteAccountPage() {
  const [step, setStep] = useState(1);
  const [error, setError] = useState(null);
  const [studios, setStudios] = useState([]);
  const [otpArray, setOtpArray] = useState(['', '', '', '', '', '']);
  const otp = otpArray.join('');
  const [resendTimer, setResendTimer] = useState(15);
  const [resendActive, setResendActive] = useState(false);
  const [receivedOtp, setReceivedOtp] = useState('');
  const [isDeleted, setIsDeleted] = useState(false);
  const otpInputRef = useRef(null);

  const form = useForm({
    resolver: zodResolver(numberSchema),
    defaultValues: { number: '' },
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

  const fetchStudiosMutation = useMutation({
    mutationFn: getStudiosToDeactivateApi,
    onSuccess: (data) => {
      if (data.success) {
        const studiosList = data.studiosToDeactivate || [];
        setStudios(studiosList);
        if (studiosList.length === 0) {
          sendOtpMutation.mutate(watchNumber);
        } else {
          setStep(2);
        }
      } else {
        setError(data.message || 'Failed to load studio information');
      }
    },
    onError: (err) => {
      handleApiError(err, 'User not found with this phone number');
    },
  });

  const sendOtpMutation = useMutation({
    mutationFn: sendOtpApi,
    onSuccess: (data) => {
      if (data.OTP) setReceivedOtp(data.OTP);
      toast.custom(
        () => (
          <Alert variant="mono" icon="success" close={false}>
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>{data.message || 'OTP Sent Successfully'}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
      setOtpArray(['', '', '', '', '', '']);
      setError(null);
      setStep(3);
      setTimeout(() => {
        otpInputRef.current?.focusFirst();
      }, 100);
    },
    onError: (error) =>
      handleApiError(error, 'User not found with this phone number'),
  });

  const resendOtpMutation = useMutation({
    mutationFn: resendOtpApi,
    onSuccess: (data) => {
      if (data.OTP) setReceivedOtp(data.OTP);
      setOtpArray(['', '', '', '', '', '']);
      setResendTimer(15);
      setResendActive(false);
      setError(null);   
      toast.custom(
        () => (
          <Alert variant="mono" icon="success" close={false}>
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>{data.message || 'OTP Sent Successfully'}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
      setTimeout(() => {
        otpInputRef.current?.focusFirst();
      }, 100);
    },
    onError: (error) => handleApiError(error, 'Invalid or Expired OTP'),
  });

  const deleteAccountMutation = useMutation({
    mutationFn: deleteAccountApi,
    onSuccess: () => {
      setIsDeleted(true);
    },
    onError: (error) => {
      handleApiError(error, 'Invalid or Expired OTP');
      setOtpArray(['', '', '', '', '', '']);
      setTimeout(() => {
        otpInputRef.current?.focusFirst();
      }, 100);
    },
  });

  useEffect(() => {
    let timer;
    if (step === 3 && resendTimer > 0) {
      timer = setTimeout(() => setResendTimer((prev) => prev - 1), 1000);
    } else if (resendTimer === 0) {
      setResendActive(true);
    }
    return () => clearTimeout(timer);
  }, [step, resendTimer]);

  const handleSubmit = (values) => {
    setError(null);
    fetchStudiosMutation.mutate(values.number);
  };

  const handleContinue = () => {
    sendOtpMutation.mutate(watchNumber);
  };

  const handleResend = () => {
    resendOtpMutation.mutate(watchNumber);
  };

  const handleOtpSubmit = () => {
    if (otp.length !== 6) return;
    deleteAccountMutation.mutate({
      phone: watchNumber,
      otp,
    });
  };

  const handleCancel = () => {
    setStep(1);
    setStudios([]);
    setError(null);
  };

  const isProcessing =
    sendOtpMutation.isPending ||
    fetchStudiosMutation.isPending ||
    resendOtpMutation.isPending ||
    deleteAccountMutation.isPending;

  return (
    <div className="relative min-h-screen w-screen overflow-hidden">
      <div className="absolute inset-0 hidden lg:flex">
        <div className="relative w-1/2 h-full">
          <Image
            src="/media/signin/hero1.webp"
            alt="Wellness workout"
            fill
            className="object-cover"
          />
        </div>
        <div className="relative w-1/2 h-full">
          <Image
            src="/media/signin/hero3.webp"
            alt="Wellness recovery"
            fill
            className="object-cover"
          />
        </div>
      </div>
      <div className="absolute inset-0 bg-black/70" />
      <div className="relative z-10 flex min-h-screen items-center justify-center px-6">
        <Card className="w-full max-w-sm bg-black border-0 rounded-3xl shadow-2xl">
          <CardContent className="p-10">
            {isDeleted ? (
              <div className="text-center space-y-5">
                <RiCheckboxCircleFill
                  className="mx-auto text-green-400"
                  size={60}
                />
                <h2 className="text-xl font-semibold text-white">
                  Account Deleted
                </h2>
                <p className="text-white/70 text-sm">
                  Your account has been permanently deleted.
                </p>
              </div>
            ) : (
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(handleSubmit)}
                  className="space-y-8"
                >
                  <h1 className="text-3xl font-bold text-center text-white">
                    Delete Account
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
                          <FormLabel className="text-white/70">
                            Registered Phone Number
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter Registered Phone Number"
                              {...field}
                              maxLength={10}
                              type="tel"
                              className="bg-gray-100/90 border-0 text-black placeholder:text-gray rounded-2xl h-10"
                              onChange={(e) => {
                                field.onChange(
                                  e.target.value.replace(/\D/g, ''),
                                );
                                setError(null);
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                  {step === 2 && (
                    <div className="space-y-6 text-white">
                      <h2 className="text-xl text-center font-semibold">
                        Confirm Deletion
                      </h2>
                      <p className="text-center text-sm text-white/80">
                        The following studio
                        {studios.length > 1 ? 's' : ''} will be{' '}
                        <span className="text-red-400">deactivated</span>{' '}
                        because you are the only active owner.
                      </p>
                      <div className="space-y-3">
                        {studios.map((studio) => (
                          <div
                            key={studio.partnerId}
                            className="bg-gray-900 p-4 rounded-xl"
                          >
                            {studio.displayName}
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-4">
                        <Button
                          type="button"
                          onClick={handleCancel}
                          className="w-full h-10 bg-white text-black font-semibold rounded-2xl hover:bg-gray-100"
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          onClick={handleContinue}
                          className="w-full h-10 bg-white text-black font-semibold rounded-2xl hover:bg-gray-100"
                        >
                          Continue
                        </Button>
                      </div>
                    </div>
                  )}
                  {step === 3 && (
                    <div className="space-y-6">
                      <p className="text-center text-white/70 text-sm">
                        OTP Sent to +91 {watchNumber}
                        <Pencil
                          size={14}
                          className="inline ml-1 cursor-pointer text-[#ffddad]"
                          onClick={() => {
                            setStep(1);
                            setError(null);           
                            setResendActive(true);  
                          }}
                        />
                      </p>
                      <div className="flex flex-col items-center space-y-4">
                        <OtpInput
                          ref={otpInputRef}
                          value={otpArray}
                          setValue={setOtpArray}
                        />
                        {/* {receivedOtp && (
                          <p className="text-xs text-green-400">
                            OTP: <strong>{receivedOtp}</strong>
                          </p>
                        )} */}
                        <p className="text-sm text-white/70">
                          Didn't Receive OTP?{' '}
                          {!resendActive ? (
                            <span>Resend in {resendTimer}s</span>
                          ) : (
                            <button
                              type="button"
                              onClick={handleResend}
                              className="text-[#ffddad] hover:underline"
                            >
                              Resend OTP
                            </button>
                          )}
                        </p>
                        <Button
                          type="button"
                          onClick={handleOtpSubmit}
                          className="w-full bg-white text-black rounded-2xl hover:bg-gray-100"
                        >
                          Verify OTP & Delete Account
                        </Button>
                      </div>
                    </div>
                  )}
                  {step === 1 && (
                    <Button
                      type="submit"
                      disabled={isProcessing}
                      className="w-full h-10 bg-white text-black font-semibold rounded-2xl hover:bg-gray-100"
                    >
                      {isProcessing ? (
                        <Spinner className="size-5 animate-spin" />
                      ) : (
                        'Continue'
                      )}
                    </Button>
                  )}
                </form>
              </Form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}