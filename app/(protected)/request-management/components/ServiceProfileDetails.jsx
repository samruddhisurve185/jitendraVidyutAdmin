import React from 'react';
import {
  BarChart2,
  BookOpen,
  File,
  Mail,
  Map,
  MapPinHouse,
  Phone,
  Settings,
} from 'lucide-react';

export default function ServiceProfileDetails() {
  // Sample data - replace with props or API data
  const profileData = {
    address: {
      address1: '123 Main Street',
      address2: 'Apt 4B',
      country: 'India',
      state: 'Maharashtra',
      district: 'Mumbai',
      city: 'Mumbai',
      landmark: 'Near City Mall',
      pincode: '400001',
      latitude: '19.0760',
      longitude: '72.8777',
      placeId: 'ChIJM3j4D2zY5zsR7W3Xb9z9D3M',
      pluseCode: '7FJF+QX Mumbai, Maharashtra',
      googleAddress: '123 Main Street, Mumbai, Maharashtra 400001, India',
    },
    _id: '6895fc5ef0227b932f9f6b98',
    formId: '6895fb08f0227b932f9f6a15',
    workprofileId: {
      _id: '6895faf4f0227b932f9f69bf',
      name: 'Elder Care',
    },
    referenceId: 'RQ-1',
    responses: [
      {
        fieldId: '6895fb08f0227b932f9f69d0',
        question: 'Do you have a gender preference for the helper?',
        columnName: 'Gender Preference',
        value: 'Yes',
        _id: '6895fc5ef0227b932f9f6b99',
      },
      {
        fieldId: '6895fb08f0227b932f9f69d3',
        question: 'Please provide the size of the house?',
        columnName: 'House Size',
        value: '3',
        _id: '6895fc5ef0227b932f9f6b9a',
      },
      {
        fieldId: '6895fb08f0227b932f9f69d9',
        question: 'Please provide the number of family members',
        columnName: 'Family Members',
        value: '2-3 Peoples',
        _id: '6895fc5ef0227b932f9f6b9b',
      },
      {
        fieldId: '6895fb08f0227b932f9f69de',
        question:
          'Please select the category of maid you are planning to hire?',
        columnName: 'Maaid Category',
        value: 'For Specific Hours',
        _id: '6895fc5ef0227b932f9f6b9c',
      },
      {
        fieldId: '6895fb08f0227b932f9f69e1',
        question: 'What is the required reporting time for the maid?',
        columnName: 'Maaid Reporting Time',
        value: '08:00',
        _id: '6895fc5ef0227b932f9f6b9d',
      },
      {
        fieldId: '6895fb08f0227b932f9f69e2',
        question: 'How many hours per day is the maid expected to work?',
        columnName: 'Maid Hours Per Day',
        value: '4',
        _id: '6895fc5ef0227b932f9f6b9e',
      },
      {
        fieldId: '6895fb08f0227b932f9f69ef',
        question: 'Please select the relevant duties for the maid',
        columnName: 'Maid Duties',
        value: ['Brooming & Mopping', 'Storing Utensils'],
        _id: '6895fc5ef0227b932f9f6b9f',
      },
      {
        fieldId: '6895fb08f0227b932f9f69f3',
        question: 'Please provide your dietary preferences',
        columnName: 'Dietary Preference',
        value: 'Vegetarian',
        _id: '6895fc5ef0227b932f9f6ba0',
      },
      {
        fieldId: '6895fb08f0227b932f9f69f8',
        question: 'Which meals does the cook have to prepare?',
        columnName: 'Cook Meals',
        value: ['Breakfast', 'Lunch'],
        _id: '6895fc5ef0227b932f9f6ba1',
      },
      {
        fieldId: '6895fb08f0227b932f9f69fc',
        question: 'What is the required reporting time for the cook?',
        columnName: 'Cook Reporting Time',
        value: '07:30',
        _id: '6895fc5ef0227b932f9f6ba2',
      },
      {
        fieldId: '6895fb08f0227b932f9f69fd',
        question: 'How many times per day does the cook have to visit?',
        columnName: 'Cook Visits Per Day',
        value: 'Twice A Day',
        _id: '6895fc5ef0227b932f9f6ba3',
      },
      {
        fieldId: '6895fb08f0227b932f9f6a00',
        question:
          'When visiting twice, what time is the cook expected to come in the evening?',
        columnName: 'Cook Evening Time',
        value: '18:00',
        _id: '6895fc5ef0227b932f9f6ba4',
      },
      {
        fieldId: '6895fb08f0227b932f9f6a01',
        question: 'How many children require does the nanny have to manage?',
        columnName: 'Children Count',
        value: '2',
        _id: '6895fc5ef0227b932f9f6ba5',
      },
      {
        fieldId: '6895fb08f0227b932f9f6a04',
        question: 'Age of child 1',
        columnName: 'Child 1 Age',
        value: '1 to 3 years',
        _id: '6895fc5ef0227b932f9f6ba6',
      },
      {
        fieldId: '6895fb08f0227b932f9f6a0b',
        question: 'Age of child 2',
        columnName: 'Child 2 Age',
        value: '3 to 10 years',
        _id: '6895fc5ef0227b932f9f6ba7',
      },
      {
        fieldId: '6895fb08f0227b932f9f6a12',
        question:
          "Will the nanny's responsibilities include maalish (baby massage) for your child/children?",
        columnName: 'Nanny Maalish',
        value: 'Yes',
        _id: '6895fc5ef0227b932f9f6ba8',
      },
    ],
    name: 'John Doe',
    phone: '9876543210',
    email: 'john.doe@example.com',
    leadSourceId: {
      _id: '68677b8accf814800fe38649',
      name: 'Google',
    },
    locationLink: 'https://www.google.com/maps?q=19.076,72.8777',
    type: 'Permanent',
    serviceable: false,
    status: 'true',
    stage: 'Spam Pending',
    deleteId: false,
    createdAt: '2025-08-08T13:32:14.112Z',
    updatedAt: '2025-08-08T13:32:14.112Z',
    __v: 0,
  };

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'Spam Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Active':
        return 'bg-green-100 text-green-800';
      case 'Inactive':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const renderValue = (value) => {
    if (Array.isArray(value)) {
      return (
        <div className="flex flex-wrap gap-1">
          {value.map((item, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
            >
              {item}
            </span>
          ))}
        </div>
      );
    }
    return value;
  };

  return (
    <div className="max-w-7xl mx-auto py-2 space-y-6">
      {/* Header Section */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {profileData.name}
            </h1>
            <p className="text-sm text-stone-600">
              Reference ID: {profileData.referenceId}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium text-center ${getStatusBadgeColor(profileData.stage)}`}
            >
              {profileData.stage}
            </span>
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium text-center ${
                profileData.serviceable
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {profileData.serviceable ? 'Serviceable' : 'Not Serviceable'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <div className="flex items-center gap-2">
            <span className="text-stone-600">
              <Mail />
            </span>
            <span className="text-sm text-stone-800">{profileData.email}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-stone-600">
              <Phone />
            </span>
            <span className="text-sm text-stone-800">{profileData.phone}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-stone-600">
              <BookOpen />
            </span>
            <span className="text-sm text-stone-800">
              {profileData.workprofileId.name}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-stone-600">
              <BarChart2 />
            </span>
            <span className="text-sm text-stone-800">
              {profileData.leadSourceId.name}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Address Information */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <span>
              <MapPinHouse />
            </span>
            Address Information
          </h2>
          <div className="space-y-3">
            <div>
              <p className="text-sm font-medium text-gray-700">
                Street Address
              </p>
              <p className="text-sm text-gray-600">
                {profileData.address.address1}
              </p>
              {profileData.address.address2 && (
                <p className="text-sm text-gray-600">
                  {profileData.address.address2}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-sm font-medium text-gray-700">City</p>
                <p className="text-sm text-gray-600">
                  {profileData.address.city}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">State</p>
                <p className="text-sm text-gray-600">
                  {profileData.address.state}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-sm font-medium text-gray-700">Pincode</p>
                <p className="text-sm text-gray-600">
                  {profileData.address.pincode}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Country</p>
                <p className="text-sm text-gray-600">
                  {profileData.address.country}
                </p>
              </div>
            </div>

            {profileData.address.landmark && (
              <div>
                <p className="text-sm font-medium text-gray-700">Landmark</p>
                <p className="text-sm text-gray-600">
                  {profileData.address.landmark}
                </p>
              </div>
            )}

            <div className="pt-2">
              <a
                href={profileData.locationLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1"
              >
                <span>
                  <Map />
                </span>
                View on Google Maps
              </a>
            </div>
          </div>
        </div>

        {/* Service Details */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <span>
              <Settings />
            </span>
            Service Details
          </h2>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-sm font-medium text-gray-700">Type</p>
                <span className="inline-flex px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                  {profileData.type}
                </span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Status</p>
                <span
                  className={`inline-flex px-2 py-1 text-xs rounded ${
                    profileData.status === 'true'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {profileData.status === 'true' ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-700">Created Date</p>
              <p className="text-sm text-gray-600">
                {new Date(profileData.createdAt).toLocaleDateString('en-IN', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-700">Last Updated</p>
              <p className="text-sm text-gray-600">
                {new Date(profileData.updatedAt).toLocaleDateString('en-IN', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-700">Coordinates</p>
              <p className="text-xs text-gray-500 font-mono">
                {profileData.address.latitude}, {profileData.address.longitude}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <span>
              <BarChart2 />
            </span>
            Quick Stats
          </h2>
          <div className="space-y-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-sm font-medium text-blue-900">
                Total Responses
              </p>
              <p className="text-2xl font-semibold text-blue-600">
                {profileData.responses.length}
              </p>
            </div>

            <div className="bg-green-50 rounded-lg p-4">
              <p className="text-sm font-medium text-green-900">
                Service Category
              </p>
              <p className="text-lg font-semibold text-green-600">
                {profileData.workprofileId.name}
              </p>
            </div>

            <div className="bg-purple-50 rounded-lg p-4">
              <p className="text-sm font-medium text-purple-900">Lead Source</p>
              <p className="text-lg font-semibold text-purple-600">
                {profileData.leadSourceId.name}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Service Requirements */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
          <span>
            <File />
          </span>
          Service Requirements & Responses
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {profileData.responses.map((response, index) => (
            <div
              key={response._id}
              className="border rounded-lg p-3 hover:shadow-md transition-shadow"
            >
              <div className="mb-2">
                <p className="text-sm font-medium text-gray-900 mb-1">
                  {response.columnName}
                </p>
                <p className="text-xs text-gray-500 mb-2">
                  {response.question}
                </p>
              </div>

              <div className="mt-2 text-sm">{renderValue(response.value)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
