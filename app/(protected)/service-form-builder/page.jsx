'use client';
import React, { useState } from 'react';
import { useGetWorkProfiles, useGetRequestForm, useAddRequestForm, useUpdateRequestForm, useDeleteRequestForm } from '@/data/request-form-api';
import DynamicFormRenderer from '@/components/form-builder/DynamicFormRenderer';
import FormBuilder from '@/app/(protected)/form-builder/page';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const ServiceFormBuilderPage = () => {
  // State management
  const [selectedWorkProfile, setSelectedWorkProfile] = useState('');
  const [editMode, setEditMode] = useState(false);
  
  // API hooks
  const { data: workProfilesData, isLoading: workProfilesLoading } = useGetWorkProfiles();
  const { data: formData, isLoading: formLoading, refetch: refetchForm } = useGetRequestForm(selectedWorkProfile);
  const addRequestForm = useAddRequestForm();
  const updateRequestForm = useUpdateRequestForm();
  const deleteRequestForm = useDeleteRequestForm();

  // Extract work profiles from API response
  const workProfiles = workProfilesData?.workprofiles || [];
  
  // Add logging to debug
  console.log('ServiceFormBuilderPage - Work Profiles:', workProfiles);
  console.log('ServiceFormBuilderPage - Selected Work Profile:', selectedWorkProfile);
  console.log('ServiceFormBuilderPage - Form Data:', formData);

  // Handler for form creation
  const handleCreateForm = (formData) => {
    const formDataWithWorkProfile = {
      ...formData,
      workProfileId: selectedWorkProfile
    };
    
    addRequestForm.mutate(formDataWithWorkProfile, {
      onSuccess: () => {
        refetchForm(); // Refetch to show the new form in view mode
      }
    });
  };

  // Handler for form update (edit mode)
  const handleUpdateForm = (formData) => {
    console.log('ServiceFormBuilderPage - Updating form:', formData);
    updateRequestForm.mutate(formData, {
      onSuccess: () => {
        setEditMode(false); // Exit edit mode
        refetchForm(); // Refetch to show updated form in view mode
      }
    });
  };

  // Handler for form deletion
  const handleDeleteForm = (formId) => {
    deleteRequestForm.mutate(formId, {
      onSuccess: () => {
        setEditMode(false); // Exit edit mode if active
        refetchForm(); // Refetch to show create mode after deletion
      }
    });
  };

  // Handler to enter edit mode
  const handleEditForm = () => {
    console.log('ServiceFormBuilderPage - Entering edit mode');
    setEditMode(true);
  };

  // Handler to cancel edit mode
  const handleCancelEdit = () => {
    console.log('ServiceFormBuilderPage - Cancelling edit mode');
    setEditMode(false);
  };

  // Handler for work profile selection
  const handleWorkProfileChange = (workProfileId) => {
    setSelectedWorkProfile(workProfileId);
    setEditMode(false); // Reset edit mode when changing service
  };

  if (workProfilesLoading) {
    return <div className="p-8 text-center">Loading work profiles...</div>;
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Service Form Builder</h1>
      
      {/* Work Profile Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Select Service</label>
        <Select value={selectedWorkProfile} onValueChange={handleWorkProfileChange}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="Choose a service" />
          </SelectTrigger>
          <SelectContent>
            {workProfiles.map((profile) => (
              <SelectItem key={profile._id} value={profile._id}>
                {profile.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Form Content */}
      {selectedWorkProfile ? (
        formLoading ? (
          <div className="text-center">Loading form...</div>
        ) : formData && formData.requestForm && formData.requestForm.fields && formData.requestForm.fields.length > 0 ? (
          // Form exists - conditional rendering based on edit mode
          editMode ? (
            // Edit mode - show FormBuilder with existing data
            <div className="border rounded p-6 bg-white shadow">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">
                  Edit Form for {workProfiles.find(p => p._id === selectedWorkProfile)?.name}
                </h2>
                <button 
                  onClick={handleCancelEdit}
                  className="px-3 py-1 text-sm bg-gray-200 hover:bg-gray-300 rounded"
                >
                  Cancel
                </button>
              </div>
              <FormBuilder 
                mode="edit" 
                editData={formData.requestForm}
                onSubmit={handleUpdateForm}
                workProfileId={selectedWorkProfile}
              />
            </div>
          ) : (
            // View mode - show form with edit/delete buttons
            <DynamicFormRenderer 
              form={formData.requestForm} 
              onEdit={handleEditForm}
              onDelete={handleDeleteForm} 
            />
          )
        ) : (
          // No form exists - show create mode
          <div className="border rounded p-6 bg-white shadow">
            <h2 className="text-lg font-semibold mb-4 text-center">
              Create Form for {workProfiles.find(p => p._id === selectedWorkProfile)?.name}
            </h2>
            <FormBuilder mode="create" onSubmit={handleCreateForm} workProfileId={selectedWorkProfile} />
          </div>
        )
      ) : (
        // No service selected
        <div className="text-center text-gray-500">
          Please select a service to create or view its form.
        </div>
      )}
    </div>
  );
};

export default ServiceFormBuilderPage;