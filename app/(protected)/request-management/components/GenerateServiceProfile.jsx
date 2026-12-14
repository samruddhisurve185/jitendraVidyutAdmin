'use client';

import React, { useRef, useState } from 'react';
import domtoimage from 'dom-to-image-more';
import { Check, ChevronsUpDown } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
import { RiCheckboxCircleFill } from '@remixicon/react';
import { TOASTER_POSITION } from '@/config/settings.config';


const GenerateServiceProfile = ({ requestId }) => {
  const [services, setServices] = useState([
    {
      id: '1',
      name: 'John Doe',
      serviceType: 'Maid',
      bgColor: '#009189',
      personalInfo: {
        age: 30,
        maritalStatus: 'Single',
        religion: 'Hindu',
        petFriendly: true,
        languages: ['Hindi', 'English'],
        experience: '3 years',
        location: 'Mumbai, India',
      },
    },
    {
      id: '2',
      name: 'Jane Smith',
      serviceType: 'Maid',
      bgColor: '#116DA2',
      personalInfo: {
        age: 28,
        maritalStatus: 'Married',
        religion: 'Christian',
        petFriendly: false,
        languages: ['English'],
        experience: '5 years',
        location: 'Delhi, India',
      },
    },
    {
      id: '3',
      name: 'Susan Lee',
      serviceType: 'Maid',
      bgColor: '#F47C71',
      personalInfo: {
        age: 35,
        maritalStatus: 'Divorced',
        religion: 'Buddhist',
        petFriendly: true,
        languages: ['English', 'Mandarin'],
        experience: '4 years',
        location: 'Mumbai, India',
      },
    },
    {
      id: '4',
      name: 'Kate Brown',
      serviceType: 'Maid',
      bgColor: '#00BBCC',
      personalInfo: {
        age: 32,
        maritalStatus: 'Single',
        religion: 'Muslim',
        petFriendly: true,
        languages: ['English', 'Arabic'],
        experience: '2 years',
        location: 'Delhi, India',
      },
    },
  ]);
  const [selectedRequest, setSelectedRequest] = useState('');
  const [open, setOpen] = useState(false);
  const profileRefs = useRef({});

  // Function to generate and download images
  const generateImages = async () => {
    if (selectedRequest.length === 0) {
      toast.custom(
        () => (
          <Alert variant="mono" icon="success">
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>Please select at least one profile</AlertTitle>
          </Alert>
        ),
        {
          position: TOASTER_POSITION,
        },
      );
      return;
    }

    for (let i = 0; i < selectedRequest.length; i++) {
      const request = selectedRequest[i];
      const serviceName = request.split(' (')[0];
      const serviceData = services.find((s) => s.name === serviceName);

      const profileElement = profileRefs.current[i];
      if (profileElement) {
        try {
          const dataUrl = await domtoimage.toPng(profileElement, {
            quality: 1.0,
            bgcolor: '#ffffff',
            width: profileElement.offsetWidth * 2,
            height: profileElement.offsetHeight * 2,
            style: {
              transform: 'scale(2)',
              transformOrigin: 'top left',
              width: profileElement.offsetWidth + 'px',
              height: profileElement.offsetHeight + 'px',
            },
            filter: (node) => {
              // Remove any problematic elements that might cause border issues
              if (
                node.classList &&
                (node.classList.contains('hover:bg-gray-100') ||
                  node.classList.contains('cursor-pointer'))
              ) {
                // Remove hover states and cursor styles
                node.style.background = '';
                node.style.cursor = 'default';
              }
              return true;
            },
          });

          // Create download link
          const link = document.createElement('a');
          link.download = `KaamEzy-${serviceData?.id || i + 1}_${serviceName.replace(/\s+/g, '_')}.png`;
          link.href = dataUrl;

          // Trigger download
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);

          console.log(`Successfully generated image for ${serviceName}`);
        } catch (error) {
          console.error('Error generating image for', serviceName, error);
          alert(
            `Failed to generate image for ${serviceName}. Please try again.`,
          );
        }
      }
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="col-span-3">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Request Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="col-span-2">
                <p className="text-xs font-medium text-gray-500">Request ID</p>
                <p className="text-sm font-semibold">
                  {requestId || 'REQ-001'}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500">Name</p>
                <p className="text-sm font-semibold">Sarah Johnson</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500">
                  Phone Number
                </p>
                <p className="text-sm font-semibold">+91 98765 43210</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500">
                  Request Type
                </p>
                <p className="text-sm font-semibold">Maid</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500">Location</p>
                <p className="text-sm font-semibold">New York, NY</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500">Status</p>
                <span className="inline-flex items-center capitalize px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  active
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="col-span-2">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Select Profiles</CardTitle>
          </CardHeader>
          <CardContent>
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={open}
                  className="w-full justify-between h-auto py-2"
                >
                  <div className="grow basis-full flex flex-wrap gap-1">
                    {selectedRequest.length === 0 ? (
                      'Select profiles'
                    ) : (
                      <>
                        {selectedRequest.map((request, index) => (
                          <span
                            key={index}
                            className="bg-gray-200 px-2 py-1 rounded text-xs"
                          >
                            {request}
                          </span>
                        ))}
                      </>
                    )}
                  </div>
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0">
                <Command>
                  <CommandInput placeholder="Search services..." />
                  <CommandEmpty>No service found.</CommandEmpty>
                  <CommandGroup className="max-h-64 overflow-auto">
                    {services.map((service) => (
                      <CommandItem
                        key={service.id}
                        onSelect={() => {
                          const serviceLabel = `${service.name} (${service.serviceType})`;
                          setSelectedRequest((prev) =>
                            prev.includes(serviceLabel)
                              ? prev.filter((item) => item !== serviceLabel)
                              : [...prev, serviceLabel],
                          );
                        }}
                      >
                        <Check
                          className={cn(
                            'mr-2 h-4 w-4 text-primary',
                            selectedRequest.includes(
                              `${service.name} (${service.serviceType})`,
                            )
                              ? 'opacity-100'
                              : 'opacity-0',
                          )}
                        />
                        {service.name} ({service.serviceType})
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </Command>
              </PopoverContent>
            </Popover>
          </CardContent>
        </Card>
      </div>
      <div>
        <Button
          className="w-full h-auto py-2"
          variant="primary"
          onClick={generateImages}
        >
          Generate
        </Button>
      </div>
      <div className="col-span-3">
        {/* Selected Profiles design */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Selected Profiles</CardTitle>
          </CardHeader>
          <CardContent>
            <ServiceProfiles
              selectedRequest={selectedRequest}
              services={services}
              profileRefs={profileRefs}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default GenerateServiceProfile;

function ServiceProfiles({ selectedRequest, services, profileRefs }) {
  // State to track which field is being edited (format: `${index}-${fieldName}`)
  const [editingField, setEditingField] = useState(null);
  // State to store edited values temporarily
  const [editedValues, setEditedValues] = useState({});

  // Handle starting edit mode for a field
  const startEditing = (index, field) => {
    setEditingField(`${index}-${field}`);
  };

  // Handle input change for a field
  const handleChange = (index, field, value) => {
    setEditedValues((prev) => ({
      ...prev,
      [`${index}-${field}`]: value,
    }));
  };

  // Handle saving the edited value (just exits edit mode, no changes to original data)
  const saveEdit = (index, field) => {
    setEditingField(null); // Exit edit mode
  };

  return (
    <>
      {selectedRequest.length > 0 ? (
        <>
          <div
            id="broadcast-content"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {selectedRequest.map((request, index) => {
              const serviceName = request.split(' (')[0];
              const serviceData = services.find((s) => s.name === serviceName);

              return (
                <>
                  <style>
                    {`
                    .testing>* {
                      border-color: transparent !important;

                      table {
                        border-collapse: collapse;
                        width: 100%;
                      }

                      td,
                      th {
                        border: 1px solid #dddddd !important;
                        vertical-align: top;
                      }

                      div,
                      p,
                      span,
                      img,
                      svg,
                      b,
                      i,
                      h3,
                      h4,
                      ol, ul, li,
                      strike,
                      strong {
                        border: none !important;
                      }
                    }
                  `}
                  </style>
                  <div
                    key={index}
                    id={`service-profile-${index}`}
                    ref={(el) => (profileRefs.current[index] = el)}
                    className="rounded-xl bg-white shadow-none max-w-sm mx-auto overflow-hidden testing"
                    style={{
                      border: 'none',
                      boxShadow: 'none',
                      outline: 'none',
                    }}
                  >
                    {/* Header with KaamEzy branding */}
                    <div
                      className="text-white p-3 flex items-center justify-center"
                      style={{ backgroundColor: '#233c4e' }}
                    >
                      <div className="flex items-center gap-2">
                        <img
                          src="/media/Logo/Logo_for_dark_bg.png"
                          alt="KaamEzy Logo"
                          className="h-6"
                        />
                      </div>
                    </div>

                    {/* Profile Image - Centered */}
                    <div className="grid grid-cols-2 gap-3 px-3 pt-4">
                      <div className="flex flex-col items-center">
                        <div className="w-full aspect-[4/5] bg-gray-200 rounded-md flex items-center justify-center overflow-hidden">
                          <img
                            src="/media/avatars/gray/1.png"
                            alt="Profile"
                            className="object-cover h-full"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col">
                        {/* Name (Non-editable) */}
                        <div className="mb-2">
                          <h3
                            className="text-lg font-semibold leading-tight"
                            style={{ color: '#233c4e' }}
                          >
                            {serviceData?.name ?? serviceName}
                          </h3>
                        </div>

                        {/* Languages */}
                        <div className="mb-2">
                          {editingField === `${index}-languages` ? (
                            <input
                              type="text"
                              value={
                                editedValues[`${index}-languages`] ??
                                serviceData?.personalInfo?.languages?.join(
                                  ', ',
                                ) ??
                                'N/A'
                              }
                              onChange={(e) =>
                                handleChange(index, 'languages', e.target.value)
                              }
                              onBlur={() => saveEdit(index, 'languages')}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter')
                                  saveEdit(index, 'languages');
                              }}
                              className="text-xs font-medium border rounded px-2 py-1 w-full"
                              autoFocus
                            />
                          ) : (
                            <p
                              className="font-medium text-xs py-1 rounded"
                              style={{
                                background: 'transparent',
                                border: 'none',
                                cursor: 'default',
                              }}
                              onClick={() => startEditing(index, 'languages')}
                            >
                              {editedValues[`${index}-languages`] ??
                                serviceData?.personalInfo?.languages?.join(
                                  ', ',
                                ) ??
                                'N/A'}
                            </p>
                          )}
                        </div>

                        {/* KaamEzy ID */}
                        <div className="mb-2">
                          <p className="text-xs" style={{ color: '#5F717C' }}>
                            ID: KaamEzy-{serviceData?.id || ''}
                          </p>
                        </div>

                        {/* Address (Editable) */}
                        <div
                          className="flex items-center text-xs mb-2"
                          style={{ color: '#FF5722' }}
                        >
                          <span className="mr-1">📍</span>
                          {editingField === `${index}-address` ? (
                            <input
                              type="text"
                              value={
                                editedValues[`${index}-address`] ??
                                serviceData?.personalInfo?.location ??
                                'Goregaon West'
                              }
                              onChange={(e) =>
                                handleChange(index, 'address', e.target.value)
                              }
                              onBlur={() => saveEdit(index, 'address')}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter')
                                  saveEdit(index, 'address');
                              }}
                              className="text-xs border rounded px-2 py-1 flex-1"
                              style={{ color: '#5F717C' }}
                              autoFocus
                            />
                          ) : (
                            <span
                              className="px-2 py-1 rounded flex-1 text-xs"
                              style={{
                                background: 'transparent',
                                border: 'none',
                                cursor: 'default',
                              }}
                              onClick={() => startEditing(index, 'address')}
                            >
                              {editedValues[`${index}-address`] ??
                                serviceData?.personalInfo?.location ??
                                'Goregaon West'}
                            </span>
                          )}
                        </div>

                        {/* KaamEzy type */}
                        <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm w-fit font-medium">
                          {serviceData?.serviceType || ''}
                        </span>
                      </div>
                    </div>

                    <hr
                      className="my-3"
                      style={{ border: 'none', borderTop: '1px solid #e5e7eb' }}
                    />

                    {/* Personal Details Grid */}
                    <div className="px-3 pb-2">
                      <div className="grid grid-cols-3 gap-3 text-sm mb-3">
                        {/* Age (Editable) */}
                        <div className="text-center">
                          <p className="text-xs" style={{ color: '#5F717C' }}>
                            Age
                          </p>
                          {editingField === `${index}-age` ? (
                            <input
                              type="text"
                              value={
                                editedValues[`${index}-age`] ??
                                serviceData?.personalInfo?.age ??
                                'N/A'
                              }
                              onChange={(e) =>
                                handleChange(index, 'age', e.target.value)
                              }
                              onBlur={() => saveEdit(index, 'age')}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') saveEdit(index, 'age');
                              }}
                              className="text-sm font-medium border rounded px-2 py-1 w-full"
                              autoFocus
                            />
                          ) : (
                            <p
                              className="font-medium min-h-6 px-2 py-1 rounded"
                              style={{
                                background: 'transparent',
                                border: 'none',
                                cursor: 'default',
                              }}
                              onClick={() => startEditing(index, 'age')}
                            >
                              {editedValues[`${index}-age`] ??
                                serviceData?.personalInfo?.age ??
                                'N/A'}
                            </p>
                          )}
                        </div>

                        {/* Experience (Editable) */}
                        <div className="text-center">
                          <p className="text-xs" style={{ color: '#5F717C' }}>
                            Experience
                          </p>
                          {editingField === `${index}-experience` ? (
                            <input
                              type="text"
                              value={
                                editedValues[`${index}-experience`] ??
                                serviceData?.personalInfo?.experience ??
                                'N/A'
                              }
                              onChange={(e) =>
                                handleChange(
                                  index,
                                  'experience',
                                  e.target.value,
                                )
                              }
                              onBlur={() => saveEdit(index, 'experience')}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter')
                                  saveEdit(index, 'experience');
                              }}
                              className="text-sm font-medium border rounded px-2 py-1 w-full"
                              autoFocus
                            />
                          ) : (
                            <p
                              className="font-medium min-h-6 px-2 py-1 rounded"
                              style={{
                                background: 'transparent',
                                border: 'none',
                                cursor: 'default',
                              }}
                              onClick={() => startEditing(index, 'experience')}
                            >
                              {editedValues[`${index}-experience`] ??
                                serviceData?.personalInfo?.experience ??
                                'N/A'}
                            </p>
                          )}
                        </div>

                        {/* Religion (Editable) */}
                        <div className="text-center">
                          <p className="text-xs" style={{ color: '#5F717C' }}>
                            Religion
                          </p>
                          {editingField === `${index}-religion` ? (
                            <input
                              type="text"
                              value={
                                editedValues[`${index}-religion`] ??
                                serviceData?.personalInfo?.religion ??
                                'N/A'
                              }
                              onChange={(e) =>
                                handleChange(index, 'religion', e.target.value)
                              }
                              onBlur={() => saveEdit(index, 'religion')}
                              onKeyDown={(e) => {
                                saveEdit(index, 'religion');
                              }}
                              className="text-sm font-medium border rounded px-2 py-1 w-full"
                              autoFocus
                            />
                          ) : (
                            <p
                              className="font-medium min-h-6 px-2 py-1 rounded"
                              style={{
                                background: 'transparent',
                                border: 'none',
                                cursor: 'default',
                              }}
                              onClick={() => startEditing(index, 'religion')}
                            >
                              {editedValues[`${index}-religion`] ??
                                serviceData?.personalInfo?.religion ??
                                'N/A'}
                            </p>
                          )}
                        </div>
                      </div>

                      <hr
                        className="my-3"
                        style={{
                          border: 'none',
                          borderTop: '1px solid #e5e7eb',
                        }}
                      />

                      <div
                        className="grid grid-cols-2 text-sm"
                        style={{ borderRight: '1px solid #e5e7eb' }}
                      >
                        {/* Pet Friendly (Editable Toggle) */}
                        <div className="text-center">
                          <p className="text-xs" style={{ color: '#5F717C' }}>
                            Pet Friendly
                          </p>
                          {editingField === `${index}-petFriendly` ? (
                            <select
                              value={
                                editedValues[`${index}-petFriendly`] ??
                                (serviceData?.personalInfo?.petFriendly
                                  ? 'Yes'
                                  : 'No')
                              }
                              onChange={(e) =>
                                handleChange(
                                  index,
                                  'petFriendly',
                                  e.target.value,
                                )
                              }
                              onBlur={() => saveEdit(index, 'petFriendly')}
                              className="text-sm font-medium border rounded px-2 py-1 w-full"
                              autoFocus
                            >
                              <option value="Yes">Yes</option>
                              <option value="No">No</option>
                            </select>
                          ) : (
                            <p
                              className="font-medium min-h-6 px-2 py-1 rounded"
                              style={{
                                background: 'transparent',
                                border: 'none',
                                cursor: 'default',
                              }}
                              onClick={() => startEditing(index, 'petFriendly')}
                            >
                              {editedValues[`${index}-petFriendly`] ??
                                (serviceData?.personalInfo?.petFriendly
                                  ? 'Yes'
                                  : 'No')}
                            </p>
                          )}
                        </div>

                        {/* Marital Status (Editable) */}
                        <div className="text-center pl-3">
                          <p className="text-xs" style={{ color: '#5F717C' }}>
                            Marital Status
                          </p>
                          {editingField === `${index}-maritalStatus` ? (
                            <input
                              type="text"
                              value={
                                editedValues[`${index}-maritalStatus`] ??
                                serviceData?.personalInfo?.maritalStatus ??
                                'N/A'
                              }
                              onChange={(e) =>
                                handleChange(
                                  index,
                                  'maritalStatus',
                                  e.target.value,
                                )
                              }
                              onBlur={() => saveEdit(index, 'maritalStatus')}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter')
                                  saveEdit(index, 'maritalStatus');
                              }}
                              className="text-sm font-medium border rounded px-2 py-1 w-full"
                              autoFocus
                            />
                          ) : (
                            <p
                              className="font-medium min-h-6 px-2 py-1 rounded"
                              style={{
                                background: 'transparent',
                                border: 'none',
                                cursor: 'default',
                              }}
                              onClick={() =>
                                startEditing(index, 'maritalStatus')
                              }
                            >
                              {editedValues[`${index}-maritalStatus`] ??
                                serviceData?.personalInfo?.maritalStatus ??
                                'N/A'}
                            </p>
                          )}
                        </div>
                      </div>

                      <hr
                        className="my-3"
                        style={{
                          border: 'none',
                          borderTop: '1px solid #e5e7eb',
                        }}
                      />

                      {/* Work Details */}
                      <div className="bg-gray-50 rounded-lg">
                        <h4
                          className="font-semibold text-center mb-2 text-sm"
                          style={{ color: '#233c4e' }}
                        >
                          WORK DETAILS
                        </h4>
                        {/* Time (Editable) */}
                        <div className="grid grid-cols-5 text-2sm mb-2">
                          <strong className="px-2 py-1 text-deepSea">
                            Time:{' '}
                          </strong>
                          {editingField === `${index}-workTime` ? (
                            <input
                              type="text"
                              value={
                                editedValues[`${index}-workTime`] ??
                                '3 hours (11:00 am - 2:00 pm)'
                              }
                              onChange={(e) =>
                                handleChange(index, 'workTime', e.target.value)
                              }
                              onBlur={() => saveEdit(index, 'workTime')}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter')
                                  saveEdit(index, 'workTime');
                              }}
                              className="text-sm text-deepSea col-span-4 border rounded px-2 py-1"
                              autoFocus
                            />
                          ) : (
                            <p
                              className="text-deepSea col-span-4 cursor-pointer hover:bg-gray-100 px-2 py-1 rounded"
                              onClick={() => startEditing(index, 'workTime')}
                            >
                              {editedValues[`${index}-workTime`] ??
                                '3 hours (11:00 am - 2:00 pm)'}
                            </p>
                          )}
                        </div>
                        {/* Kaam (Editable) */}
                        <div className="grid grid-cols-5 text-2sm mb-3">
                          <strong className="px-2 py-1 text-deepSea">
                            Kaam:{' '}
                          </strong>
                          {editingField === `${index}-workKaam` ? (
                            <textarea
                              value={
                                editedValues[`${index}-workKaam`] ??
                                'Kapde ki ghadi, Bathroom safai, Dusting, Kitchen mein madat'
                              }
                              onChange={(e) =>
                                handleChange(index, 'workKaam', e.target.value)
                              }
                              onBlur={() => saveEdit(index, 'workKaam')}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter')
                                  saveEdit(index, 'workKaam');
                              }}
                              className="text-sm text-deepSea col-span-4 border rounded px-2 py-1"
                              autoFocus
                            />
                          ) : (
                            <p
                              className="text-deepSea col-span-4 cursor-pointer hover:bg-gray-100 px-2 py-1 rounded"
                              onClick={() => startEditing(index, 'workKaam')}
                            >
                              {editedValues[`${index}-workKaam`] ??
                                'Kapde ki ghadi, Bathroom safai, Dusting, Kitchen mein madat'}
                            </p>
                          )}
                        </div>

                        <hr
                          className="my-3"
                          style={{
                            border: 'none',
                            borderTop: '1px solid #e5e7eb',
                          }}
                        />

                        {/* Expected Salary (Editable) */}
                        <div className="bg-green-100 text-center p-2 rounded">
                          {editingField === `${index}-workSalary` ? (
                            <input
                              type="text"
                              value={
                                editedValues[`${index}-workSalary`] ??
                                'Rs. 7,500'
                              }
                              onChange={(e) =>
                                handleChange(
                                  index,
                                  'workSalary',
                                  e.target.value,
                                )
                              }
                              onBlur={() => saveEdit(index, 'workSalary')}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter')
                                  saveEdit(index, 'workSalary');
                              }}
                              className="text-sm text-green-800 font-semibold border rounded px-2 py-1 w-full"
                              autoFocus
                            />
                          ) : (
                            <p
                              className="text-green-800 text-sm font-semibold cursor-pointer hover:bg-gray-200 rounded"
                              onClick={() => startEditing(index, 'workSalary')}
                            >
                              Expected Salary:{' '}
                              {editedValues[`${index}-workSalary`] ??
                                'Rs. 7,500'}
                            </p>
                          )}
                        </div>
                      </div>

                      <hr
                        className="my-3"
                        style={{
                          border: 'none',
                          borderTop: '1px solid #e5e7eb',
                        }}
                      />

                      {/* Footer */}
                      <div className="text-center text-2xs text-gray-400">
                        <p>Aadhar Verified | KaamEzy Staff</p>
                        <p>© {new Date().getFullYear()} KaamEzy</p>
                      </div>
                    </div>
                  </div>
                </>
              );
            })}
          </div>
        </>
      ) : (
        <p className="text-sm text-gray-500">No profiles selected.</p>
      )}
    </>
  );
}