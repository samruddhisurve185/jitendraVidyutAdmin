import dynamic from 'next/dynamic';

// Dynamically import components with SSR disabled
const ChannelStats = dynamic(() => import('./components').then(mod => ({ default: mod.ChannelStats })), { ssr: false });
const EarningsChart = dynamic(() => import('./components').then(mod => ({ default: mod.EarningsChart })), { ssr: false });
const EntryCallout = dynamic(() => import('./components').then(mod => ({ default: mod.EntryCallout })), { ssr: false });
const Highlights = dynamic(() => import('./components').then(mod => ({ default: mod.Highlights })), { ssr: false });
const TeamMeeting = dynamic(() => import('./components').then(mod => ({ default: mod.TeamMeeting })), { ssr: false });
const Teams = dynamic(() => import('./components').then(mod => ({ default: mod.Teams })), { ssr: false });

export function Demo1LightSidebarContent() {
  return (
    <div className="grid gap-5 lg:gap-7.5">
      {/* <div className="grid lg:grid-cols-3 gap-y-5 lg:gap-7.5 items-stretch">
        <div className="lg:col-span-1">
          <div className="grid grid-cols-2 gap-5 lg:gap-7.5 h-full items-stretch">
            <ChannelStats />
          </div>
        </div>
        <div className="lg:col-span-2">
          <EntryCallout className="h-full" />
        </div>
      </div>
      <div className="grid lg:grid-cols-3 gap-5 lg:gap-7.5 items-stretch">
        <div className="lg:col-span-1">
          <Highlights limit={3} />
        </div>
        <div className="lg:col-span-2">
          <EarningsChart />
        </div>
      </div>
      <div className="grid lg:grid-cols-3 gap-5 lg:gap-7.5 items-stretch">
        <div className="lg:col-span-1">
          <TeamMeeting />
        </div>
        <div className="lg:col-span-2">
          <Teams />
        </div>
      </div> */}
    </div>
  );
}
