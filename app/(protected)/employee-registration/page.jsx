'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';

const EmployeeRegistrationPage = () => {
  const router = useRouter();

  const handleAddEmployee = () => {
    router.push('/employee-registration/add');
  };

  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Employee Registration</h1>
        </div>
        
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-700 mb-2">
              Register New Employee
            </h2>
            <p className="text-gray-500">
              Fill out the employee registration form with all required details
            </p>
          </div>
          
          <Button 
            onClick={handleAddEmployee}
            size="lg"
            className="flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add New Employee
          </Button>
        </div>
      </div>
    </div>
  );
};

export default EmployeeRegistrationPage;
