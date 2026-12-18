// 'use client';

// import { useState } from 'react';
// import Link from 'next/link';
// import { useParams } from 'next/navigation';
// import { useGetEnquiryById } from '@/data/enquiry-api';
// import {
//   ArrowLeft,
//   Calendar,
//   FileText,
//   Mail,
//   MessageSquare,
//   Pencil,
//   Phone,
//   User,
// } from 'lucide-react';
// import { usePermission } from '@/hooks/use-permission';
// import { Badge } from '@/components/ui/badge';
// import { Button } from '@/components/ui/button';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Skeleton } from '@/components/ui/skeleton';
// import { STATUS_BADGE_STYLES } from './enquiry-list';
// import UpdateStatusModal from './update-status-modal';

// const STATUS_GRAPH_COLORS = {
//   New: {
//     dot: 'border-blue-600',
//     cardTop: 'border-t-blue-600',
//   },
//   'In Progress': {
//     dot: 'border-amber-500',
//     cardTop: 'border-t-amber-500',
//   },
//   'On Hold': {
//     dot: 'border-purple-600',
//     cardTop: 'border-t-purple-600',
//   },
//   Resolved: {
//     dot: 'border-emerald-600',
//     cardTop: 'border-t-emerald-600',
//   },
//   Reopened: {
//     dot: 'border-orange-500',
//     cardTop: 'border-t-orange-500',
//   },
//   Closed: {
//     dot: 'border-slate-500',
//     cardTop: 'border-t-slate-500',
//   },
//   Cancelled: {
//     dot: 'border-red-600',
//     cardTop: 'border-t-red-600',
//   },
// };

// const formatHistoryDateTime = (value) => {
//   if (!value) return '-';
//   const parsed = new Date(value);
//   if (Number.isNaN(parsed.getTime())) return '-';
//   return parsed.toLocaleString('en-GB', {
//     day: '2-digit',
//     month: 'short',
//     year: 'numeric',
//     hour: '2-digit',
//     minute: '2-digit',
//     hour12: true,
//   });
// };

// const DetailItem = ({ icon: Icon, label, children }) => (
//   <div className="flex items-start gap-2.5">
//     <Icon className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
//     <div className="min-w-0 space-y-1">
//       <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
//         {label}
//       </div>
//       <div className="text-sm font-medium text-mono break-words">{children}</div>
//     </div>
//   </div>
// );

// const EnquiryView = () => {
//   const { id } = useParams();
//   const [statusModalOpen, setStatusModalOpen] = useState(false);

//   const { permissions } = usePermission();
//   const canUpdate = permissions.includes(
//     'update-othermanagement-websiteenquiries',
//   );

//   const { data, isLoading, isError, error } = useGetEnquiryById(id);
//   const enquiry = data?.data;

//   const historyItems = (() => {
//     if (!enquiry) return [];
//     const history = Array.isArray(enquiry.statusHistory)
//       ? [...enquiry.statusHistory]
//       : [];

//     if (history.length === 0) {
//       return [
//         {
//           _id: 'initial',
//           status: enquiry.status || 'New',
//           followupdate: enquiry.followupdate || null,
//           adminRemark: enquiry.adminRemark || '',
//           updatedAt: enquiry.createdAt,
//         },
//       ];
//     }

//     return history.sort(
//       (a, b) =>
//         new Date(a.updatedAt || 0).getTime() -
//         new Date(b.updatedAt || 0).getTime(),
//     );
//   })();

//   if (isLoading) {
//     return (
//       <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
//         <Card className="lg:col-span-6">
//           <CardContent className="p-6 space-y-4">
//             <Skeleton className="h-6 w-40" />
//             <Skeleton className="h-12 w-full" />
//             <Skeleton className="h-12 w-full" />
//             <Skeleton className="h-24 w-full" />
//           </CardContent>
//         </Card>
//         <Card className="lg:col-span-6">
//           <CardContent className="p-6 space-y-4">
//             <Skeleton className="h-6 w-40" />
//             <Skeleton className="h-20 w-full" />
//             <Skeleton className="h-20 w-full" />
//           </CardContent>
//         </Card>
//       </div>
//     );
//   }

//   if (isError || !enquiry) {
//     return (
//       <Card>
//         <CardContent className="p-8 text-center space-y-3">
//           <p className="text-sm text-destructive">
//             {error?.response?.data?.message ||
//               error?.message ||
//               'Enquiry not found'}
//           </p>
//           <Link href="/website-enquiries">
//             <Button variant="outline" size="sm">
//               <ArrowLeft className="h-4 w-4 mr-1.5" />
//               Back to Website Enquiries
//             </Button>
//           </Link>
//         </CardContent>
//       </Card>
//     );
//   }

//   const fullName = [enquiry.firstName, enquiry.lastName]
//     .filter(Boolean)
//     .join(' ')
//     .trim();
//   const phoneDisplay = [enquiry.countryCode, enquiry.phone]
//     .filter(Boolean)
//     .join(' ')
//     .trim();
//   const currentStatusBadge =
//     STATUS_BADGE_STYLES[enquiry.status || 'New'] ||
//     'bg-gray-100 text-gray-700 border-gray-200';

//   return (
//     <>
//       <div className="mb-4 flex items-center justify-between gap-3">
//         <Link href="/website-enquiries">
//           <Button variant="outline" size="sm">
//             <ArrowLeft className="h-4 w-4 mr-1.5" />
//             Back
//           </Button>
//         </Link>

//         {canUpdate && (
//           <Button
//             variant="primary"
//             size="sm"
//             onClick={() => setStatusModalOpen(true)}
//           >
//             <Pencil className="h-4 w-4 mr-1.5" />
//             Update Status
//           </Button>
//         )}
//       </div>

//       <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
//         {/* LEFT: Enquiry Details */}
//         <Card className="lg:col-span-6">
//           <CardHeader className="border-b">
//             <div className="flex items-center justify-between gap-2 w-full">
//               <CardTitle className="text-base">Enquiry Details</CardTitle>
//               <Badge variant="outline" className={currentStatusBadge}>
//                 {enquiry.status || 'New'}
//               </Badge>
//             </div>
//           </CardHeader>
//           <CardContent className="p-6 space-y-6">
//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
//               <DetailItem icon={User} label="Full Name">
//                 {fullName || '-'}
//               </DetailItem>

//               <DetailItem icon={Mail} label="Email Address">
//                 {enquiry.email || '-'}
//               </DetailItem>

//               <DetailItem icon={Phone} label="Phone Number">
//                 {phoneDisplay || '-'}
//               </DetailItem>

//               <DetailItem icon={Calendar} label="Follow Up Date">
//                 {formatHistoryDateTime(enquiry.followupdate)}
//               </DetailItem>
//             </div>

//             <DetailItem icon={FileText} label="Subject">
//               {enquiry.subject || '-'}
//             </DetailItem>

//             <DetailItem icon={MessageSquare} label="Message">
//               <div className="whitespace-pre-wrap text-sm font-normal text-mono leading-relaxed">
//                 {enquiry.message || '-'}
//               </div>
//             </DetailItem>

//             <DetailItem icon={FileText} label="Admin Remark">
//               <div className="whitespace-pre-wrap text-sm font-normal text-muted-foreground">
//                 {enquiry.adminRemark || '-'}
//               </div>
//             </DetailItem>

//             <DetailItem icon={Calendar} label="Created At">
//               {formatHistoryDateTime(enquiry.createdAt)}
//             </DetailItem>
//           </CardContent>
//         </Card>

//         {/* RIGHT: Status History Timeline Graph Tree */}
//         <Card className="lg:col-span-6">
//           <CardHeader className="border-b">
//             <CardTitle className="text-base">Status History</CardTitle>
//           </CardHeader>
//           <CardContent className="p-6">
//             <div className="relative pl-8 space-y-5 before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-gray-200">
//               {historyItems.map((entry, idx) => {
//                 const statusBadge =
//                   STATUS_BADGE_STYLES[entry.status] ||
//                   'bg-gray-100 text-gray-700 border-gray-200';
//                 const graphColor = STATUS_GRAPH_COLORS[entry.status] || {
//                   dot: 'border-gray-400',
//                   cardTop: 'border-t-gray-400',
//                 };

//                 return (
//                   <div key={entry._id || idx} className="relative">
//                     {/* Timeline Node Dot */}
//                     <span
//                       className={`absolute -left-8 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-white border-[4px] ${graphColor.dot}`}
//                     />

//                     {/* Timeline Card */}
//                     <div
//                       className={`rounded-xl border bg-white p-4 shadow-sm border-t-2 ${graphColor.cardTop}`}
//                     >
//                       <div className="flex flex-wrap items-center justify-between gap-2">
//                         <Badge variant="outline" className={statusBadge}>
//                           {entry.status}
//                         </Badge>
//                         <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
//                           <Calendar className="h-3.5 w-3.5" />
//                           <span>{formatHistoryDateTime(entry.updatedAt)}</span>
//                         </div>
//                       </div>

//                       {(entry.followupdate || entry.adminRemark) && (
//                         <div className="mt-3 space-y-1.5 border-t pt-2.5 text-xs">
//                           {entry.followupdate && (
//                             <div className="text-muted-foreground">
//                               Follow Up Date:{' '}
//                               <span className="font-semibold text-mono">
//                                 {formatHistoryDateTime(entry.followupdate)}
//                               </span>
//                             </div>
//                           )}
//                           {entry.adminRemark && (
//                             <div className="text-muted-foreground">
//                               Admin Remark:{' '}
//                               <span className="font-medium text-mono break-words">
//                                 {entry.adminRemark}
//                               </span>
//                             </div>
//                           )}
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </CardContent>
//         </Card>
//       </div>

//       <UpdateStatusModal
//         open={statusModalOpen}
//         onClose={() => setStatusModalOpen(false)}
//         enquiry={enquiry}
//       />
//     </>
//   );
// };

// export default EnquiryView;

'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useGetEnquiryById } from '@/data/enquiry-api';
import {
  ArrowLeft,
  Calendar,
  FileText,
  Mail,
  MessageSquare,
  Pencil,
  Phone,
  User,
} from 'lucide-react';
import { usePermission } from '@/hooks/use-permission';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { STATUS_BADGE_STYLES } from './enquiry-list';
import UpdateStatusModal from './update-status-modal';

const STATUS_GRAPH_COLORS = {
  New: {
    dot: 'border-blue-600',
    cardTop: 'border-t-blue-600',
  },
  'In Progress': {
    dot: 'border-amber-500',
    cardTop: 'border-t-amber-500',
  },
  Resolved: {
    dot: 'border-emerald-600',
    cardTop: 'border-t-emerald-600',
  },
  Closed: {
    dot: 'border-slate-500',
    cardTop: 'border-t-slate-500',
  },
  Cancelled: {
    dot: 'border-red-600',
    cardTop: 'border-t-red-600',
  },
};

const formatHistoryDateTime = (value) => {
  if (!value) return '-';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '-';
  return parsed.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

const DetailItem = ({ icon: Icon, label, children }) => (
  <div className="flex items-start gap-2.5">
    <Icon className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
    <div className="min-w-0 space-y-1">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="text-sm font-medium text-mono break-words">
        {children}
      </div>
    </div>
  </div>
);

/**
 * Shows text clamped to `lines` lines with a "Read more" / "Read less" toggle.
 * The toggle only appears when the text is actually longer than `lines`.
 */
const ExpandableText = ({ text, lines = 3, className = '' }) => {
  const [expanded, setExpanded] = useState(false);
  const [isClamped, setIsClamped] = useState(false);
  const ref = useRef(null);

  // Check whether the text overflows the clamped height
  useEffect(() => {
    const el = ref.current;
    if (!el || expanded) return;
    setIsClamped(el.scrollHeight > el.clientHeight + 1);
  }, [text, lines, expanded]);

  // Re-check when the container resizes (e.g. window resize)
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      if (!expanded) setIsClamped(el.scrollHeight > el.clientHeight + 1);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [expanded, text]);

  if (!text) return <span>-</span>;

  return (
    <div>
      <div
        ref={ref}
        className={`whitespace-pre-wrap break-words ${className}`}
        style={
          expanded
            ? undefined
            : {
                display: '-webkit-box',
                WebkitLineClamp: lines,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }
        }
      >
        {text}
      </div>

      {(isClamped || expanded) && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-1 text-xs font-semibold text-primary hover:underline"
        >
          {expanded ? 'Read less' : 'Read more'}
        </button>
      )}
    </div>
  );
};

const EnquiryView = () => {
  const { id } = useParams();
  const [statusModalOpen, setStatusModalOpen] = useState(false);

  const { permissions } = usePermission();
  const canUpdate = permissions.includes(
    'update-othermanagement-websiteenquiries',
  );

  const { data, isLoading, isError, error } = useGetEnquiryById(id);
  const enquiry = data?.data;

  const historyItems = (() => {
    if (!enquiry) return [];
    const history = Array.isArray(enquiry.statusHistory)
      ? [...enquiry.statusHistory]
      : [];

    if (history.length === 0) {
      return [
        {
          _id: 'initial',
          status: enquiry.status || 'New',
          followupdate: enquiry.followupdate || null,
          adminRemark: enquiry.adminRemark || '',
          updatedAt: enquiry.createdAt,
        },
      ];
    }

    return history.sort(
      (a, b) =>
        new Date(a.updatedAt || 0).getTime() -
        new Date(b.updatedAt || 0).getTime(),
    );
  })();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-6">
          <CardContent className="p-6 space-y-4">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-24 w-full" />
          </CardContent>
        </Card>
        <Card className="lg:col-span-6">
          <CardContent className="p-6 space-y-4">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isError || !enquiry) {
    return (
      <Card>
        <CardContent className="p-8 text-center space-y-3">
          <p className="text-sm text-destructive">
            {error?.response?.data?.message ||
              error?.message ||
              'Enquiry not found'}
          </p>
          <Link href="/website-enquiries">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              Back to Website Enquiries
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  const fullName = [enquiry.firstName, enquiry.lastName]
    .filter(Boolean)
    .join(' ')
    .trim();
  const phoneDisplay = [enquiry.countryCode, enquiry.phone]
    .filter(Boolean)
    .join(' ')
    .trim();
  const currentStatusBadge =
    STATUS_BADGE_STYLES[enquiry.status || 'New'] ||
    'bg-gray-100 text-gray-700 border-gray-200';

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link href="/website-enquiries">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Back
          </Button>
        </Link>

        {canUpdate && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => setStatusModalOpen(true)}
          >
            <Pencil className="h-4 w-4 mr-1.5" />
            Update Status
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Enquiry Details */}
        <Card className="lg:col-span-6">
          <CardHeader className="border-b">
            <div className="flex items-center justify-between gap-2 w-full">
              <CardTitle className="text-base">Enquiry Details</CardTitle>
              <Badge variant="outline" className={currentStatusBadge}>
                {enquiry.status || 'New'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <DetailItem icon={User} label="Full Name">
                {fullName || '-'}
              </DetailItem>

              <DetailItem icon={Mail} label="Email Address">
                {enquiry.email || '-'}
              </DetailItem>

              <DetailItem icon={Phone} label="Phone Number">
                {phoneDisplay || '-'}
              </DetailItem>

              <DetailItem icon={Calendar} label="Follow Up Date">
                {formatHistoryDateTime(enquiry.followupdate)}
              </DetailItem>
            </div>

            <DetailItem icon={FileText} label="Subject">
              {enquiry.subject || '-'}
            </DetailItem>

            <DetailItem icon={Calendar} label="Created At">
              {formatHistoryDateTime(enquiry.createdAt)}
            </DetailItem>

            <DetailItem icon={MessageSquare} label="Message">
              <ExpandableText
                text={enquiry.message}
                lines={3}
                className="text-sm font-normal text-mono leading-relaxed"
              />
            </DetailItem>

            {/* <DetailItem icon={FileText} label="Admin Remark">
              <ExpandableText
                text={enquiry.adminRemark}
                lines={3}
                className="text-sm font-normal text-muted-foreground"
              />
            </DetailItem> */}
          </CardContent>
        </Card>

        {/* RIGHT: Status History Timeline Graph Tree */}
        <Card className="lg:col-span-6">
          <CardHeader className="border-b">
            <CardTitle className="text-base">Status History</CardTitle>
          </CardHeader>
          <CardContent className="p-4 max-h-[380px] overflow-y-auto pr-3 [scrollbar-width:thin]">
            <div className="relative pl-8 space-y-3 before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-gray-200">
              {historyItems.map((entry, idx) => {
                const statusBadge =
                  STATUS_BADGE_STYLES[entry.status] ||
                  'bg-gray-100 text-gray-700 border-gray-200';
                const graphColor = STATUS_GRAPH_COLORS[entry.status] || {
                  dot: 'border-gray-400',
                  cardTop: 'border-t-gray-400',
                };

                return (
                  <div key={entry._id || idx} className="relative">
                    {/* Timeline Node Dot */}
                    <span
                      className={`absolute -left-8 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-white border-[4px] ${graphColor.dot}`}
                    />

                    {/* Timeline Card */}
                    <div
                      className={`rounded-lg border bg-white px-3 py-2.5 shadow-sm border-t-2 ${graphColor.cardTop}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge variant="outline" className={statusBadge}>
                          {entry.status}
                        </Badge>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>{formatHistoryDateTime(entry.updatedAt)}</span>
                        </div>
                      </div>

                      {(entry.followupdate || entry.adminRemark) && (
                        <div className="mt-2 space-y-1 border-t pt-2 text-xs">
                          {entry.followupdate && (
                            <div className="text-muted-foreground">
                              Follow Up Date:{' '}
                              <span className="font-semibold text-mono">
                                {formatHistoryDateTime(entry.followupdate)}
                              </span>
                            </div>
                          )}
                          {entry.adminRemark && (
                            <div className="flex gap-1 text-muted-foreground">
                              <span className="shrink-0">Admin Remark:</span>
                              <div className="min-w-0 flex-1">
                                <ExpandableText
                                  text={entry.adminRemark}
                                  lines={2}
                                  className="font-medium text-mono"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      <UpdateStatusModal
        open={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        enquiry={enquiry}
      />
    </>
  );
};

export default EnquiryView;
