import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

export function AllTabsExamples() {
  return (
    <div className="space-y-8 p-6">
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

      <div>
        <h2 className="mb-4 text-xl font-bold">Line Variant</h2>
        <Tabs defaultValue="profile">
          <TabsList variant="line" size="lg">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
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

      <div>
        <h2 className="mb-4 text-xl font-bold">Button Style with Icons</h2>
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

      <div>
        <h2 className="mb-4 text-xl font-bold">Pill Shaped Tabs</h2>
        <Tabs defaultValue="messages">
          <TabsList variant="default" shape="pill">
            <TabsTrigger value="messages">Messages</TabsTrigger>
            <TabsTrigger value="contacts">Contacts</TabsTrigger>
            <TabsTrigger value="archive">Archive</TabsTrigger>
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

// Example icons (you should replace with your actual icon components)
function DashboardIcon(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="7" height="9" x="3" y="3" rx="1" />
      <rect width="7" height="5" x="14" y="3" rx="1" />
      <rect width="7" height="9" x="14" y="12" rx="1" />
      <rect width="7" height="5" x="3" y="16" rx="1" />
    </svg>
  );
}

function AnalyticsIcon(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 3v18h18" />
      <path d="M18 17V9" />
      <path d="M13 17V5" />
      <path d="M8 17v-3" />
    </svg>
  );
}

function ReportsIcon(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" x2="8" y1="13" y2="13" />
      <line x1="16" x2="8" y1="17" y2="17" />
      <line x1="10" x2="8" y1="9" y2="9" />
    </svg>
  );
}