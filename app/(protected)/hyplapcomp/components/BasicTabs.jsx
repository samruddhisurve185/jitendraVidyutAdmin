import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

// Basic Tabs Example
export function BasicTabs() {
  return (
    <Tabs defaultValue="account" className="w-[400px]">
      <TabsList>
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
        <TabsTrigger value="notifications">Notifications</TabsTrigger>
      </TabsList>
      
      <TabsContent value="account">
        <div className="p-4">Make changes to your account here.</div>
      </TabsContent>
      <TabsContent value="password">
        <div className="p-4">Change your password here.</div>
      </TabsContent>
      <TabsContent value="notifications">
        <div className="p-4">Configure your notifications.</div>
      </TabsContent>
    </Tabs>
  );
}

// Line Variant Tabs Example
export function LineTabs() {
  return (
    <Tabs defaultValue="profile">
      <TabsList variant="line" size="lg">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
      </TabsList>
      
      <TabsContent value="profile">Profile content</TabsContent>
      <TabsContent value="settings">Settings content</TabsContent>
      <TabsContent value="billing">Billing content</TabsContent>
    </Tabs>
  );
}

// Button Variant with Icons Example
export function IconTabs() {
  return (
    <Tabs defaultValue="dashboard">
      <TabsList variant="button" size="md">
        <TabsTrigger value="dashboard">
          <DashboardIcon className="mr-2 h-4 w-4" />
          Dashboard
        </TabsTrigger>
        <TabsTrigger value="analytics">
          <AnalyticsIcon className="mr-2 h-4 w-4" />
          Analytics
        </TabsTrigger>
        <TabsTrigger value="reports">
          <ReportsIcon className="mr-2 h-4 w-4" />
          Reports
        </TabsTrigger>
      </TabsList>
      
      <TabsContent value="dashboard">Dashboard content</TabsContent>
      <TabsContent value="analytics">Analytics content</TabsContent>
      <TabsContent value="reports">Reports content</TabsContent>
    </Tabs>
  );
}

// Pill Shaped Tabs Example
export function PillTabs() {
  return (
    <Tabs defaultValue="messages">
      <TabsList variant="default" shape="pill">
        <TabsTrigger value="messages">Messages</TabsTrigger>
        <TabsTrigger value="contacts">Contacts</TabsTrigger>
        <TabsTrigger value="archive">Archive</TabsTrigger>
      </TabsList>
      
      <TabsContent value="messages">Messages content</TabsContent>
      <TabsContent value="contacts">Contacts content</TabsContent>
      <TabsContent value="archive">Archive content</TabsContent>
    </Tabs>
  );
}

// Responsive Tabs Example
export function ResponsiveTabs() {
  return (
    <Tabs defaultValue="overview" className="w-full">
      <TabsList className="flex-wrap">
        <TabsTrigger value="overview" className="px-4 py-2">Overview</TabsTrigger>
        <TabsTrigger value="analytics" className="px-4 py-2">Analytics</TabsTrigger>
        <TabsTrigger value="reports" className="px-4 py-2">Reports</TabsTrigger>
        <TabsTrigger value="settings" className="px-4 py-2">Settings</TabsTrigger>
      </TabsList>
      
      <div className="mt-4">
        <TabsContent value="overview">Overview content</TabsContent>
        <TabsContent value="analytics">Analytics content</TabsContent>
        <TabsContent value="reports">Reports content</TabsContent>
        <TabsContent value="settings">Settings content</TabsContent>
      </div>
    </Tabs>
  );
}