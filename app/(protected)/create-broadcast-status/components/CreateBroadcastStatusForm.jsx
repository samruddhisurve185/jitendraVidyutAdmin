'use client';

import { useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { zodResolver } from '@hookform/resolvers/zod';
import domtoimage from 'dom-to-image-more';
import { Briefcase, Check, ChevronsUpDown, Clock, IndianRupee, MapPinHouse } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from '@/components/ui/command';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';


const SummernoteEditor = dynamic(
  () => import('../../hyplapcomp/components/SummernoteEditor'),
  { ssr: false },
);

const formSchema = z.object({
  workTitle: z.string().min(1, 'Work title is required'),
  workLocation: z.string().min(1, 'Work location is required'),
  landmark: z.string().min(1, 'Landmark is required'),
  workList: z.string().min(1, 'Work list is required'),
  workTiming: z.string().min(1, 'Work timing is required'),
  salary: z
    .string()
    .regex(/^\d+$/, 'Salary must contain only numbers')
    .min(1, 'Salary is required'),
  instructions: z.string().min(1, 'Instructions are required'),
});

const CreateBroadcastStatusForm = ({ selectedRequestID = 'Not Selected' }) => {
  const imageRef = useRef(null); // For rendering the styled image block
  const [submittedData, setSubmittedData] = useState(null);
  const [imageURL, setImageURL] = useState(null);
  const [requests, setRequests] = useState([
    { id: 'RQ1', serviceType: 'Maid', bgColor: '#009189' },
    { id: 'RQ2', serviceType: 'Cook', bgColor: '#116DA2' },
    { id: 'RQ4', serviceType: 'Nanny', bgColor: '#F47C71' },
    { id: 'RQ5', serviceType: 'ElderCare', bgColor: '#00BBCC' },
  ]);
  const [selectedRequest, setSelectedRequest] = useState(selectedRequestID);
  const [open, setOpen] = useState(false);

  const isFormDisabled = selectedRequest === 'Not Selected';

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      // workTitle: '',
      // workLocation: '',
      // landmark: '',
      // workList: '',
      // workTiming: '',
      // salary: '',
      // instructions: '',
      workTitle: 'बच्चे संभालने का काम',
      workLocation: 'मीरा रोड | Mira Road',
      landmark:
        'Near Meera Road Station, away from the main road about 15 min walking distance',
      workList: 'Kapde ki ghadi, Bathroom safai, Dusting, Kitchen mein madat, 1 bachha (5 mahine) ki dekhbhal',
      workTiming: '10 hours (8:00 am to 6:00 pm)',
      salary: '7500',
      instructions: 'लड़की या महिला चाहिए',
    },
    mode: 'onChange',
  });

  const onSubmit = (data) => {
    setSubmittedData(data);
    setTimeout(() => generateImage(), 100);
  };

  const generateImage = async () => {
    if (!imageRef.current) return;

    try {
      const dataURL = await domtoimage.toPng(imageRef.current);
      setImageURL(dataURL);

      const link = document.createElement('a');
      link.href = dataURL;
      link.download = `${selectedRequest}-broadcast.png`;
      link.click();
    } catch (error) {
      console.error('Image generation failed:', error);
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Select Request</CardTitle>
            </CardHeader>
            <CardContent>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className="w-full justify-between"
                  >
                    {selectedRequest === 'Not Selected'
                      ? 'Select request...'
                      : selectedRequest}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0">
                  <Command>
                    <CommandInput placeholder="Search requests..." />
                    <CommandEmpty>No request found.</CommandEmpty>
                    <CommandGroup className="max-h-64 overflow-auto">
                      {requests.map((request) => (
                        <CommandItem
                          key={request.id}
                          onSelect={() => {
                            setSelectedRequest(
                              request.id === selectedRequest
                                ? 'Not Selected'
                                : request.id,
                            );
                            setOpen(false);
                          }}
                        >
                          <Check
                            className={cn(
                              'mr-2 h-4 w-4 text-primary',
                              selectedRequest === request.id
                                ? 'opacity-100'
                                : 'opacity-0',
                            )}
                          />
                          {request.id}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>
            </CardContent>
          </Card>
        </div>
        <div className="md:col-span-2">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-md">
                Request ID: {selectedRequest}
              </CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Create Broadcast Message</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="workTitle" required>
                      Work Title
                    </Label>
                    <Controller
                      name="workTitle"
                      control={control}
                      render={({ field }) => (
                        <Input
                          id="workTitle"
                          {...field}
                          disabled={isFormDisabled}
                          className={errors.workTitle ? '' : ''}
                        />
                      )}
                    />
                    {errors.workTitle && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.workTitle.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="workLocation" required>
                      Work Location
                    </Label>
                    <Controller
                      name="workLocation"
                      control={control}
                      render={({ field }) => (
                        <Input
                          id="workLocation"
                          {...field}
                          disabled={isFormDisabled}
                          className={errors.workLocation ? '' : ''}
                        />
                      )}
                    />
                    {errors.workLocation && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.workLocation.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="landmark" required>
                      Landmark
                    </Label>
                    <Controller
                      name="landmark"
                      control={control}
                      render={({ field }) => (
                        <Input
                          id="landmark"
                          {...field}
                          disabled={isFormDisabled}
                          className={errors.landmark ? '' : ''}
                        />
                      )}
                    />
                    {errors.landmark && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.landmark.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="workList" required>
                      Work List
                    </Label>
                    <Controller
                      name="workList"
                      control={control}
                      render={({ field }) => (
                        <Input
                          id="workList"
                          {...field}
                          disabled={isFormDisabled}
                          className={errors.workList ? '' : ''}
                        />
                      )}
                    />
                    {errors.workList && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.workList.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="workTiming" required>
                      Work Timing
                    </Label>
                    <Controller
                      name="workTiming"
                      control={control}
                      render={({ field }) => (
                        <Input
                          id="workTiming"
                          {...field}
                          disabled={isFormDisabled}
                          className={errors.workTiming ? '' : ''}
                        />
                      )}
                    />
                    {errors.workTiming && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.workTiming.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="salary" required>
                      Salary
                    </Label>
                    <Controller
                      name="salary"
                      control={control}
                      render={({ field }) => (
                        <Input
                          id="salary"
                          {...field}
                          disabled={isFormDisabled}
                          className={errors.salary ? '' : ''}
                        />
                      )}
                    />
                    {errors.salary && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.salary.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor="instructions" required>
                    Instructions
                  </Label>
                  <Controller
                    name="instructions"
                    control={control}
                    render={({ field }) => (
                      <div
                        className={
                          isFormDisabled ? 'opacity-50 pointer-events-none' : ''
                        }
                      >
                        <SummernoteEditor
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="Add your instructions here..."
                        />
                      </div>
                    )}
                  />
                  {errors.instructions && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.instructions.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isFormDisabled}
                  className="w-full"
                >
                  Create Broadcast
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>

      {submittedData && (
        <>
          <style>
            {`
              #broadcast-content>* {
                border-color: transparent !important;

                table {
                  border-collapse: collapse;
                  width: 100%;
                }

                td,
                th {
                  border: 1px solid #dddddd !important;
                  padding: 6px;
                  font-size: 14px;
                  vertical-align: top;
                  background-color: #ffffff !important;
                  color: #111111 !important;
                }

                div,
                p,
                span,
                img,
                svg,
                b,
                i,
                ol, ul, li,
                strike,
                strong {
                  border: none !important;
                  background: none !important;
                }
                  
                .broadcast-template {
                  font-family: 'Arial', sans-serif;
                  color: #333;
                  line-height: 1.4;
                }

                .logo-section {
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  margin-bottom: 40px;
                  flex-wrap: wrap;
                  gap: 10px;
                }

                .title-section {
                  text-align: center;
                  margin: 40px 0;
                }

                .info-row {
                  display: flex;
                  align-items: center;
                  margin: 20px 0;
                  font-size: 18px;
                }

                .icon {
                  width: 40px;
                  height: 40px;
                  margin-right: 15px;
                  flex-shrink: 0;
                }

                .gender-highlight {
                  margin: 30px 0;
                }

                .action-text {
                  text-align: center;
                  font-size: 18px;
                  margin: 8px 0;
                }

                .contact-footer {
                  background: #000;
                  color: #fff;
                  text-align: center;
                  padding: 8px;
                  font-size: 18px;
                  font-weight: bold;
                  margin-top: 40px;
                }
              }
            `}
          </style>
          <div
            id="broadcast-content"
            style={{ position: 'absolute', top: '-9999px', left: '-9999px' }}
          >
            <div
              ref={imageRef}
              className="broadcast-template"
              style={{
                maxWidth: '500px',
                width: '100%',
                height: 'auto',
                backgroundColor: '#ffffff',
                border: '1px solid #ddd',
              }}
            >
              <div
                style={{
                  padding: '30px',
                  backgroundColor:
                    requests.find((req) => req.id === selectedRequest)
                      ?.bgColor || '#f8f9fa',
                }}
              >
                <div className="logo-section">
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div
                      style={{
                        width: '150px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: '10px',
                        backgroundColor: '#fff',
                        padding: '12px 10px',
                      }}
                    >
                      <img
                        src="/media/brand-logos/sidebar-large-logo.png"
                        alt="KaamEzy logo"
                        width="auto"
                      />
                    </div>
                  </div>
                  <div
                    style={{
                      backgroundColor: '#fff',
                      padding: '12px 10px',
                      border: '1px solid #000',
                      width: 'auto',
                      fontWeight: 'bold',
                      fontSize: '14px',
                      lineHeight: '1.2',
                      textAlign: 'center',
                      textWrap: 'nowrap',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {selectedRequest}
                  </div>
                </div>

                {/* Title */}
                <div className="title-section">
                  <h1
                    style={{
                      fontSize: '42px',
                      fontWeight: 'bold',
                      color: '#fff',
                      margin: 0,
                      borderColor: 'transparent',
                    }}
                  >
                    {submittedData.workTitle}
                  </h1>
                </div>
              </div>

              <div
                style={{
                  padding: '30px',
                  paddingBottom: '0px',
                }}
              >
                {/* Location */}
                <div className="info-row">
                  <div
                    className="icon"
                    style={{
                      backgroundColor: '#dc3545',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <MapPinHouse color="#ffffff" />
                  </div>
                  <div>
                    <strong>{submittedData.workLocation}</strong>
                    <p className="text-gray-500">{submittedData.landmark}</p>
                  </div>
                </div>

                {/* Time */}
                <div className="info-row">
                  <div
                    className="icon"
                    style={{
                      backgroundColor: '#007bff',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Clock color="#ffffff" />
                  </div>
                  <div className="flex gap-4 items-center">
                    <strong className="basis-16">Time: </strong>
                    <p className="grow">{submittedData.workTiming}</p>
                  </div>
                </div>

                {/* Kaam */}
                <div className="info-row">
                  <div
                    className="icon"
                    style={{
                      backgroundColor: '#28a745',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Briefcase color="#ffffff" />
                  </div>
                  <div className="flex gap-4 items-center">
                    <strong className="basis-16">Kaam: </strong>
                    <p className="grow">{submittedData.workList}</p>
                  </div>
                </div>

                {/* Salary */}
                <div className="info-row">
                  <div
                    className="icon"
                    style={{
                      backgroundColor: '#ffc107',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <IndianRupee color="#ffffff" />
                  </div>
                  <div className="flex gap-4 items-center">
                    <strong className="basis-16">Pagar: </strong>
                    <p className="grow">{submittedData.salary}</p>
                  </div>
                </div>

                {/* Gender/Instructions */}
                <div className="gender-highlight">
                  <div
                    className="prose"
                    dangerouslySetInnerHTML={{
                      __html: submittedData.instructions,
                    }}
                  />
                </div>

                {/* Action Text */}
                <div className="action-text">
                  Neeche <strong className="text-red-500">"Yes"</strong> likh ke
                  reply kare
                </div>
              </div>

              {/* Contact Footer */}
              <div
                className="contact-footer"
                style={{ backgroundColor: '#000', color: '#fff' }}
              >
                Kaam ke liye call kare - 83694 64697
              </div>
            </div>
          </div>
        </>
      )}
      {/* {imageURL && (
        <div className="mt-6">
          <h3 className="text-lg mb-2">Generated Image Preview</h3>
          <img
            src={imageURL}
            alt="Broadcast Preview"
            className="border rounded"
          />
        </div>
      )} */}
    </>
  );
};

export default CreateBroadcastStatusForm;