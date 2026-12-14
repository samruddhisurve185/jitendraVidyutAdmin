
import React from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { LayoutDashboard, BarChart2, FileText, User, Settings, CreditCard, Mail, Contact, Archive } from 'lucide-react';

export function AllTabsExamples() {
  return (
    <div className="space-y-8 p-6">
      {/* Basic Tabs */}
      <div>
        <h2 className="mb-4 text-xl font-bold">Basic Tabs</h2>
        <Tabs defaultValue="account" className="w-full">
          <TabsList>
            <TabsTrigger value="account">Account</TabsTrigger>
            <TabsTrigger value="password">Password</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
          </TabsList>
          
          <TabsContent value="account" className="p-4 border rounded-b-md">
            Make changes to your account here.
          </TabsContent>
          <TabsContent value="password" className="p-4 border rounded-b-md">
            Change your password here.
          </TabsContent>
          <TabsContent value="notifications" className="p-4 border rounded-b-md">
            Configure your notifications.
          </TabsContent>
        </Tabs>
      </div>

      {/* Line Variant */}
      <div>
        <h2 className="mb-4 text-xl font-bold">Line Variant</h2>
        <Tabs defaultValue="profile">
          <TabsList variant="line" size="lg">
            <TabsTrigger value="profile">
              <User className="mr-2 h-4 w-4" />
              Profile
            </TabsTrigger>
            <TabsTrigger value="settings">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </TabsTrigger>
            <TabsTrigger value="billing">
              <CreditCard className="mr-2 h-4 w-4" />
              Billing
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="profile" className="p-4">
            Profile content goes here.
          </TabsContent>
          <TabsContent value="settings" className="p-4">
            Settings content goes here.
          </TabsContent>
          <TabsContent value="billing" className="p-4">
            Billing content goes here.
          </TabsContent>
        </Tabs>
      </div>

      {/* Button Style with Icons */}
      <div>
        <h2 className="mb-4 text-xl font-bold">Button Style with Icons</h2>
        <Tabs defaultValue="dashboard">
          <TabsList variant="button" size="md">
            <TabsTrigger value="dashboard">
              <LayoutDashboard className="mr-2 h-4 w-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="analytics">
              <BarChart2 className="mr-2 h-4 w-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="reports">
              <FileText className="mr-2 h-4 w-4" />
              Reports
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="dashboard" className="p-4 border rounded-b-md">
            Dashboard overview and metrics.
          </TabsContent>
          <TabsContent value="analytics" className="p-4 border rounded-b-md">
            Analytics data and charts.
          </TabsContent>
          <TabsContent value="reports" className="p-4 border rounded-b-md">
            Generated reports and insights.
          </TabsContent>
        </Tabs>
      </div>

      {/* Pill Shaped Tabs */}
      <div>
        <h2 className="mb-4 text-xl font-bold">Pill Shaped Tabs</h2>
        <Tabs defaultValue="messages">
          <TabsList variant="default" shape="pill">
            <TabsTrigger value="messages">
              <Mail className="mr-2 h-4 w-4" />
              Messages
            </TabsTrigger>
            <TabsTrigger value="contacts">
              <Contact className="mr-2 h-4 w-4" />
              Contacts
            </TabsTrigger>
            <TabsTrigger value="archive">
              <Archive className="mr-2 h-4 w-4" />
              Archive
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="messages" className="p-4 border rounded-b-md">
            Your messages appear here.
          </TabsContent>
          <TabsContent value="contacts" className="p-4 border rounded-b-md">
            Contact list and details.
          </TabsContent>
          <TabsContent value="archive" className="p-4 border rounded-b-md">
            Archived items storage.
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
