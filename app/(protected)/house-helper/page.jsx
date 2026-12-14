"use client"

import { useMemo, useState } from "react"
import { getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { Filter, Search, Trash, X, User, Pencil, RotateCcw } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardFooter, CardHeader, CardHeading, CardTable } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { DataGrid } from "@/components/ui/data-grid"
import { DataGridPagination } from "@/components/ui/data-grid-pagination"
import { DataGridTable } from "@/components/ui/data-grid-table"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Container } from "@/components/common/container"
import { Toolbar, ToolbarActions, ToolbarHeading, ToolbarTitle } from "@/components/common/toolbar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

// Sample data for house helpers
const INITIAL_HOUSE_HELPER_DATA = [
  {
    id: 1,
    profileImage: "https://www.shutterstock.com/image-photo/smiling-bearded-young-male-model-260nw-788313199.jpg",
    imageAlt: "Kamla Patil",
    fullName: "Kamla Patil",
    mobileNo: "8976074001",
    whatsappNo: "8976074001",
    secondaryMobileNo: "8976074002",
    secondaryMobileRelation: "Brother",
    bastiAddress: "Ambedkar Nagar, Vile Parle East",
    address: "",
    station: "Vile Parle",
    workProfile: ["Maid", "Cook"],
    cookingType: "Veg",
    nannyServiceableAge: [],
    elderCare: [],
    availableFor24Hrs: "Yes",
    petFriendly: "Yes",
    placementStatus: "Placed",
    blacklisted: "No",
    experience: 5,
    age: 31,
    gender: "Female",
    language: ["Marathi", "Hindi"],
    religion: "Hindu",
    education: "10th",
    maritalStatus: "Married",
    noOfChilds: 2,
    dateOfJoining: "2024-01-15",
    kycVerification: "Verified",
    kycVerificationNote: "",
    policeVerificationStatus: "Done",
    policeVerificationResult: "Positive Report",
    comment: "",
    createdBy: "Mehboob Shaikh",
    verifiedBy: "Zurez Malik",
  },
  {
    id: 2,
    profileImage: null,
    imageAlt: "",
    fullName: "Sunita Sharma",
    mobileNo: "9876543210",
    whatsappNo: "9876543210",
    secondaryMobileNo: "9876543211",
    secondaryMobileRelation: "Sister",
    bastiAddress: "Shivaji Nagar, Andheri West",
    address: "",
    station: "Andheri",
    workProfile: ["Nanny", "Eldercare"],
    cookingType: "",
    nannyServiceableAge: ["2-4 years"],
    elderCare: ["Specific Work (Bathing, dressing)", "12H Duty - Day"],
    availableFor24Hrs: "No",
    petFriendly: "No",
    placementStatus: "Partially Available",
    blacklisted: "No",
    experience: 8,
    age: 28,
    gender: "Female",
    language: ["Hindi", "English"],
    religion: "Hindu",
    education: "12th",
    maritalStatus: "Single",
    noOfChilds: 0,
    dateOfJoining: "2024-02-20",
    kycVerification: "Unverified",
    kycVerificationNote: "Photo Missing",
    policeVerificationStatus: "Pending",
    policeVerificationResult: "",
    comment: "Phone number is not working",
    createdBy: "Mehboob Shaikh",
    verifiedBy: "",
  },
  {
    id: 3,
    profileImage: null,
    imageAlt: "",
    fullName: "Ravi Kumar",
    mobileNo: "7654321098",
    whatsappNo: "7654321098",
    secondaryMobileNo: "7654321099",
    secondaryMobileRelation: "Mother",
    bastiAddress: "Dharavi, Mumbai Central",
    address: "",
    station: "Mumbai Central",
    workProfile: ["Cook"],
    cookingType: "Both",
    nannyServiceableAge: [],
    elderCare: [],
    availableFor24Hrs: "Yes",
    petFriendly: "Yes",
    placementStatus: "Not Available",
    blacklisted: "Yes",
    experience: 3,
    age: 35,
    gender: "Male",
    language: ["Hindi", "Tamil"],
    religion: "Muslim",
    education: "Below 10th",
    maritalStatus: "Divorced",
    noOfChilds: 1,
    dateOfJoining: "2024-03-10",
    kycVerification: "Rejected",
    kycVerificationNote: "Invalid documents",
    policeVerificationStatus: "Done",
    policeVerificationResult: "Negative Report",
    comment: "Behavioral issues reported",
    createdBy: "Vikrant Tiwari",
    verifiedBy: "Zurez Malik",
  },
]

const HouseHelperManagement = () => {
  const [houseHelpers, setHouseHelpers] = useState(INITIAL_HOUSE_HELPER_DATA)
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  })
  const [rowSelection, setRowSelection] = useState({})
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStatuses, setSelectedStatuses] = useState([])

  // Filter house helpers based on search query and status
  const filteredData = useMemo(() => {
    let filtered = houseHelpers

    // Filter by status
    if (selectedStatuses.length > 0) {
      filtered = filtered.filter((item) => selectedStatuses.includes(item.placementStatus))
    }

    // Filter by search query (case-insensitive)
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (item) =>
          item.fullName.toLowerCase().includes(searchLower) ||
          item.mobileNo.includes(searchLower) ||
          item.station.toLowerCase().includes(searchLower) ||
          item.bastiAddress.toLowerCase().includes(searchLower) ||
          item.workProfile.some((profile) => profile.toLowerCase().includes(searchLower)),
      )
    }

    return filtered
  }, [searchQuery, selectedStatuses, houseHelpers])

  // Count statuses for filter badges
  const statusCounts = useMemo(() => {
    return houseHelpers.reduce((acc, item) => {
      const status = item.placementStatus
      acc[status] = (acc[status] || 0) + 1
      return acc
    }, {})
  }, [houseHelpers])

  // Handle status filter changes
  const handleStatusChange = (checked, value) => {
    setSelectedStatuses((prev = []) => (checked ? [...prev, value] : prev.filter((v) => v !== value)))
  }

  // Handle resetting all filters
  const handleResetFilters = () => {
    setSearchQuery("")
    setSelectedStatuses([])
  }

  // Table columns definition
  const columns = useMemo(
    () => [
      {
        header: "#",
        size: 40,
        cell: ({ row, table }) => {
          const index = table.getSortedRowModel().rows.indexOf(row)
          return (
            <span className="text-sm font-medium text-mono">
              {index + 1 + pagination.pageIndex * pagination.pageSize}
            </span>
          )
        },
      },
      {
        id: "profileImage",
        accessorKey: "profileImage",
        header: "Photo",
        size: 65,
        cell: ({ row }) => (
          <Avatar className="h-10 w-10 rounded-lg">
            <AvatarImage 
             style={{ objectFit: 'cover' }}
              src={row.original.profileImage || "/placeholder.svg?height=40&width=40"}
              alt={row.original.imageAlt || `${row.original.fullName}'s profile`}
              className="rounded-lg"
            />
            <AvatarFallback className="bg-gray-100 rounded-lg">
              <User className="h-5 w-5 text-gray-400" />
            </AvatarFallback>
          </Avatar>
        ),
      },
      {
        id: "fullName",
        accessorKey: "fullName",
        header: "Full Name",
        size: 150,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono hover:text-primary-active">{row.original.fullName}</span>
        ),
      },
      {
        id: "mobileNo",
        accessorKey: "mobileNo",
        header: "Mobile No",
        size: 120,
        cell: ({ row }) => <span className="text-sm  text-mono">{row.original.mobileNo}</span>,
      },
      {
        id: "whatsappNo",
        accessorKey: "whatsappNo",
        header: "WhatsApp No",
        size: 120,
        cell: ({ row }) => <span className="text-sm  text-mono">{row.original.whatsappNo}</span>,
      },
      {
        id: "secondaryMobileNo",
        accessorKey: "secondaryMobileNo",
        header: "Secondary Mobile",
        size: 140,
        cell: ({ row }) => (
          <div className="space-y-1">
            <span className="text-sm  text-mono block">{row.original.secondaryMobileNo}</span>
            <span className="text-xs text-gray-500">{row.original.secondaryMobileRelation}</span>
          </div>
        ),
      },
      {
        id: "bastiAddress",
        accessorKey: "bastiAddress",
        header: "Basti Address",
        size: 180,
        cell: ({ row }) => <span className="text-sm text-mono line-clamp-2">{row.original.bastiAddress}</span>,
      },
      {
        id: "station",
        accessorKey: "station",
        header: "Station",
        size: 100,
        cell: ({ row }) => <span className="text-sm  text-mono">{row.original.station}</span>,
      },
      {
        id: "workProfile",
        accessorKey: "workProfile",
        header: "Work Profile",
        size: 150,
        cell: ({ row }) => (
          <div className="flex flex-wrap">
            {row.original.workProfile.map((profile, index) => (
              <Badge key={index} variant="outline" className="text-sm font-medium">
                {profile}
              </Badge>
            ))}
          </div>
        ),
      },
      {
        id: "cookingType",
        accessorKey: "cookingType",
        header: "Cooking Type",
        size: 100,
        cell: ({ row }) => <span className="text-sm text-mono">{row.original.cookingType}</span>,
      },
      {
        id: "nannyServiceableAge",
        accessorKey: "nannyServiceableAge",
        header: "Nanny Age",
        size: 120,
        cell: ({ row }) => (
          <div className="space-y-1">
            {row.original.nannyServiceableAge.map((age, index) => (
              <span key={index} className="text-xs text-mono block">
                {age}
              </span>
            ))}
          </div>
        ),
      },
      {
        id: "elderCare",
        accessorKey: "elderCare",
        header: "Elder Care",
        size: 150,
        cell: ({ row }) => (
          <div className="space-y-1">
            {row.original.elderCare.map((care, index) => (
              <span key={index} className="text-xs text-mono block">
                {care}
              </span>
            ))}
          </div>
        ),
      },
      {
        id: "availableFor24Hrs",
        accessorKey: "availableFor24Hrs",
        header: "24 Hrs Available",
        size: 120,
        cell: ({ row }) => <span className="text-sm font-medium text-mono">{row.original.availableFor24Hrs}</span>,
      },
      {
        id: "petFriendly",
        accessorKey: "petFriendly",
        header: "Pet Friendly",
        size: 100,
        cell: ({ row }) => <span className="text-sm font-medium text-mono">{row.original.petFriendly}</span>,
      },
      {
        id: "placementStatus",
        accessorKey: "placementStatus",
        header: "Placement Status",
        size: 140,
        cell: ({ row }) => (
         <span
  className={`text-sm font-medium ${
    row.original.placementStatus === "Placed"
      ? "text-[var(--color-status-replacementClosed)]"
      : row.original.placementStatus === "Partially Available"
        ? "text-[var(--color-brandYellow)]"
        : row.original.placementStatus === "Not Available"
          ? "text-[var(--color-status-closed-adminFault)]"
          : "text-[var(--color-status-onHold)]"
  }`}
>
            {row.original.placementStatus}
          </span>
        ),
      },
      {
        id: "blacklisted",
        accessorKey: "blacklisted",
        header: "Blacklisted",
        size: 100,
        cell: ({ row }) => (
          <span
            className={`text-sm font-medium ${row.original.blacklisted === "Yes" ? "text-red-500" : "text-green-500"}`}
          >
            {row.original.blacklisted}
          </span>
        ),
      },
      {
        id: "experience",
        accessorKey: "experience",
        header: "Experience",
        size: 100,
        cell: ({ row }) => <span className="text-sm text-mono">{row.original.experience} years</span>,
      },
      {
        id: "age",
        accessorKey: "age",
        header: "Age",
        size: 70,
        cell: ({ row }) => <span className="text-sm text-mono">{row.original.age}</span>,
      },
      {
        id: "gender",
        accessorKey: "gender",
        header: "Gender",
        size: 80,
        cell: ({ row }) => <span className="text-sm text-mono">{row.original.gender}</span>,
      },
      {
        id: "language",
        accessorKey: "language",
        header: "Language",
        size: 120,
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {row.original.language.map((lang, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {lang}
              </Badge>
            ))}
          </div>
        ),
      },
      {
        id: "religion",
        accessorKey: "religion",
        header: "Religion",
        size: 80,
        cell: ({ row }) => <span className="text-sm text-mono">{row.original.religion}</span>,
      },
      {
        id: "education",
        accessorKey: "education",
        header: "Education",
        size: 100,
        cell: ({ row }) => <span className="text-sm text-mono">{row.original.education}</span>,
      },
      {
        id: "maritalStatus",
        accessorKey: "maritalStatus",
        header: "Marital Status",
        size: 120,
        cell: ({ row }) => <span className="text-sm text-mono">{row.original.maritalStatus}</span>,
      },
      {
        id: "noOfChilds",
        accessorKey: "noOfChilds",
        header: "Children",
        size: 80,
        cell: ({ row }) => <span className="text-sm text-mono">{row.original.noOfChilds}</span>,
      },
      {
        id: "dateOfJoining",
        accessorKey: "dateOfJoining",
        header: "Date of Joining",
        size: 120,
        cell: ({ row }) => <span className="text-sm text-mono">{row.original.dateOfJoining}</span>,
      },
      {
        id: "kycVerification",
        accessorKey: "kycVerification",
        header: "KYC Status",
        size: 120,
        cell: ({ row }) => (
          <div className="space-y-1">
            <span
              className={`text-sm font-medium ${
                row.original.kycVerification === "Verified"
                  ? "text-green-500"
                  : row.original.kycVerification === "Unverified"
                    ? "text-yellow-500"
                    : "text-red-500"
              }`}
            >
              {row.original.kycVerification}
            </span>
            {row.original.kycVerificationNote && (
              <span className="text-xs text-mono block">{row.original.kycVerificationNote}</span>
            )}
          </div>
        ),
      },
      {
        id: "policeVerificationStatus",
        accessorKey: "policeVerificationStatus",
        header: "Police Verification",
        size: 140,
        cell: ({ row }) => (
          <div className="space-y-1">
            <span
              className={`text-sm font-medium ${
                row.original.policeVerificationStatus === "Done" ? "text-green-500" : "text-yellow-500"
              }`}
            >
              {row.original.policeVerificationStatus}
            </span>
            {row.original.policeVerificationResult && (
              <span
                className={`text-xs text-mono block ${
                  row.original.policeVerificationResult === "Positive Report" ? "text-green-600" : "text-red-600"
                }`}
              >
                {row.original.policeVerificationResult}
              </span>
            )}
          </div>
        ),
      },
      {
        id: "comment",
        accessorKey: "comment",
        header: "Comment",
        size: 150,
        cell: ({ row }) => <span className="text-sm text-mono line-clamp-2">{row.original.comment || "-"}</span>,
      },
      {
        id: "createdBy",
        accessorKey: "createdBy",
        header: "Created By",
        size: 120,
        cell: ({ row }) => <span className="text-sm text-mono">{row.original.createdBy}</span>,
      },
      {
        id: "verifiedBy",
        accessorKey: "verifiedBy",
        header: "Verified By",
        size: 120,
        cell: ({ row }) => <span className="text-sm text-mono">{row.original.verifiedBy || "-"}</span>,
      },
      {
        id: "actions",
        header: "Actions",
        size: 100,
        cell: ({ row }) => (
          <div className="flex items-center space-x-2">
            <Button size="sm" variant="outline">
              <Pencil className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="outline">
              <Trash className="h-4 w-4" />
            </Button>
          </div>
        ),
      },
    ],
    [pagination.pageIndex, pagination.pageSize],
  )

  // Create the table instance
  const table = useReactTable({
    data: filteredData,
    columns,
    pageCount: Math.ceil((filteredData?.length || 0) / pagination.pageSize),
    getRowId: (row) => String(row.id),
    state: {
      pagination,
      rowSelection,
      globalFilter: searchQuery,
    },
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
  })

  return (
    <div>
      <Container className="pb-3">
        <Toolbar>
          <ToolbarHeading>
            <ToolbarTitle>House Helpers Management</ToolbarTitle>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">Home</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>House Helpers</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </ToolbarHeading>
          <ToolbarActions></ToolbarActions>
        </Toolbar>
      </Container>

      <Container>
        <DataGrid
          table={table}
          recordCount={filteredData?.length || 0}
          tableLayout={{
            cellBorder: true,
          }}
        >
          <Card>
            <CardHeader className={"py-3"}>
              <CardHeading>
                <div className="flex items-center gap-2.5">
                  <div className="relative">
                    <Search className="size-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
                    <Input
                      placeholder="Search house helpers..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="ps-9 w-45"
                    />

                    {searchQuery.length > 0 && (
                      <Button
                        mode="icon"
                        variant="ghost"
                        className="absolute end-1.5 top-1/2 -translate-y-1/2 h-6 w-6"
                        onClick={() => setSearchQuery("")}
                      >
                        <X />
                      </Button>
                    )}
                  </div>

                  {/* Status Filter */}
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline">
                        <Filter />
                        Placement Status
                        {selectedStatuses.length > 0 && (
                          <Badge size="sm" appearance="stroke">
                            {selectedStatuses.length}
                          </Badge>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-48 p-3" align="start">
                      <div className="space-y-3">
                        <div className="text-xs font-medium text-muted-foreground">Placement Status Filter</div>
                        <div className="space-y-3">
                          <div className="flex items-center gap-2.5">
                            <Checkbox
                              id="status-all"
                              checked={selectedStatuses.length === 0}
                              onCheckedChange={(checked) => {
                                if (checked) setSelectedStatuses([])
                              }}
                            />
                            <Label
                              htmlFor="status-all"
                              className="grow flex items-center justify-between font-normal gap-1.5"
                            >
                              All
                              <span className="text-muted-foreground">{houseHelpers.length}</span>
                            </Label>
                          </div>
                          {Object.keys(statusCounts).map((status) => (
                            <div key={status} className="flex items-center gap-2.5">
                              <Checkbox
                                id={`status-${status}`}
                                checked={selectedStatuses.includes(status)}
                                onCheckedChange={(checked) => handleStatusChange(checked === true, status)}
                              />

                              <Label
                                htmlFor={`status-${status}`}
                                className="grow flex items-center justify-between font-normal gap-1.5"
                              >
                                {status}
                                <span className="text-muted-foreground">{statusCounts[status]}</span>
                              </Label>
                            </div>
                          ))}
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>

                  {/* Reset Filters Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-3 bg-transparent"
                    onClick={handleResetFilters}
                    disabled={searchQuery === "" && selectedStatuses.length === 0}
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeading>
            </CardHeader>
            <CardTable>
              <ScrollArea>
                <DataGridTable />
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
            </CardTable>
            <CardFooter>
              <DataGridPagination />
            </CardFooter>
          </Card>
        </DataGrid>
      </Container>
    </div>
  )
}

export default HouseHelperManagement
