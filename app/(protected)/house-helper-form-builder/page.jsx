'use client';

import React from 'react';
import { useGetMaidForm, useAddMaidForm, useUpdateMaidForm, useDeleteMaidForm } from '@/data/maid-form-api';
import DynamicFormRenderer from '@/components/form-builder/DynamicFormRenderer';
import FormBuilder from '@/app/(protected)/form-builder/page';

const HouseHelperFormBuilderPage = () => {
  // API hooks
  const { data, isLoading, error, refetch } = useGetMaidForm();
  const addMaidForm = useAddMaidForm();
  const updateMaidForm = useUpdateMaidForm();
  const deleteMaidForm = useDeleteMaidForm();

  // Edit mode state management
  const [editMode, setEditMode] = React.useState(false);

  // Add logging to debug API response
  console.log('HouseHelperFormBuilderPage - API Response:', data);

  // Handler for form creation
  const handleCreateForm = (formData) => {
    addMaidForm.mutate(formData, {
      onSuccess: () => {
        refetch(); // Refetch to show the new form in view mode
      }
    });
  };

  // Handler for form update (edit mode)
  const handleUpdateForm = (formData) => {
    console.log('HouseHelperFormBuilderPage - Updating form:', formData);
    updateMaidForm.mutate(formData, {
      onSuccess: () => {
        setEditMode(false); // Exit edit mode
        refetch(); // Refetch to show updated form in view mode
      }
    });
  };

  // Handler for form deletion
  const handleDeleteForm = (formId) => {
    deleteMaidForm.mutate(formId, {
      onSuccess: () => {
        setEditMode(false); // Exit edit mode if active
        refetch(); // Refetch to show create mode after deletion
      }
    });
  };

  // Handler to enter edit mode
  const handleEditForm = () => {
    console.log('HouseHelperFormBuilderPage - Entering edit mode');
    setEditMode(true);
  };

  // Handler to cancel edit mode
  const handleCancelEdit = () => {
    console.log('HouseHelperFormBuilderPage - Cancelling edit mode');
    setEditMode(false);
  };

  if (isLoading) {
    return <div className="p-8">Loading form...</div>;
  }
  if (error) {
    return <div className="p-8 text-red-500">Error loading form.</div>;
  }

  // Extract form data for easier access
  const formExists = data && data.houseHelperForm && data.houseHelperForm.length > 0;
  const formData = formExists ? data.houseHelperForm[0] : null;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">House Helper Form Builder</h1>
      
      {/* Conditional rendering based on form existence and edit mode */}
      {formExists ? (
        editMode ? (
          // Edit mode - show FormBuilder with existing data
          <div className="border rounded p-6 bg-white shadow">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Edit Form</h2>
              <button 
                onClick={handleCancelEdit}
                className="px-3 py-1 text-sm bg-gray-200 hover:bg-gray-300 rounded"
              >
                Cancel
              </button>
            </div>
            <FormBuilder 
              mode="edit" 
              editData={formData}
              onSubmit={handleUpdateForm} 
            />
          </div>
        ) : (
          // View mode - show form with edit/delete buttons
          <DynamicFormRenderer 
            form={data} 
            onEdit={handleEditForm}
            onDelete={handleDeleteForm} 
          />
        )
      ) : (
        // No form exists - show create mode
        <div className="border rounded p-6 bg-white shadow">
          <FormBuilder mode="create" onSubmit={handleCreateForm} />
        </div>
      )}
    </div>
  );
};

export default HouseHelperFormBuilderPage;