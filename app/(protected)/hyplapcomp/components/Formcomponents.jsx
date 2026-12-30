'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { AvatarInput } from '@/partials/common/avatar-input';
import { format } from 'date-fns';
import { CalendarDays, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
// for  breadcrum and title
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ImgFile } from '@/components/ui/img-file';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Container } from '@/components/common/container';
import {
  Toolbar,
  ToolbarActions,
  ToolbarHeading,
  ToolbarTitle,
} from '@/components/common/toolbar';
import { AllTabsExamples } from './AllTabsExamples';
// import { Offcanvas } from './Offcanvas';
import SelectWithSearch from './SelectWithSearch';

const SummernoteEditor = dynamic(
  () => import('../components/SummernoteEditor'),
  { ssr: false },
);

const Formcomponents = () => {
  const [date, setDate] = useState();
  const [file, setFile] = useState(null);

  return (
    <div>
      <Container>
        <SelectWithSearch />
        <Toolbar>
          <ToolbarHeading>
            <ToolbarTitle>Users</ToolbarTitle>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">Home</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>User Management</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </ToolbarHeading>
          <ToolbarActions></ToolbarActions>
        </Toolbar>
      </Container>
      <Container>
        <Card className="pb-2.5">
          <CardHeader id="general_settings">
            <CardTitle>Form Inputs</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="flex flex-col gap-2">
              <Label className="flex w-full max-w-56">Name</Label>
              <Input type="text" placeholder="Enter your name" />
            </div>
            <ImgFile
              value={file}
              onChange={setFile}
              accept="image/*,.pdf,.doc,.docx" // Only images and specific documents
              placeholder="Upload Resume"
            />
            <div className="w-full">
              <div className="flex flex-col gap-2">
                <Label className="flex w-full items-center gap-1 max-w-56">
                  Birth Date
                </Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      mode="input"
                      variant="outline"
                      id="date"
                      className={cn(
                        'w-full data-[state=open]:border-primary',
                        !date && 'text-muted-foreground',
                      )}
                    >
                      <CalendarDays className="-ms-0.5" />
                      {date ? (
                        format(date, 'LLL dd, y')
                      ) : (
                        <span>Pick a date</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      initialFocus
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      numberOfMonths={1}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label className="flex w-full max-w-56">Phone number</Label>
              <Input type="tel" placeholder="Enter phone number" />
            </div>
            <div className="flex flex-col gap-2">
              <Label className="flex w-full max-w-56">Email</Label>
              <Input type="email" placeholder="Enter email address" />
            </div>

            <div className="flex flex-col gap-2">
              <Label className="flex w-full max-w-56">dropdown</Label>
              <Select className="w-50">
                <SelectTrigger className="w-50">
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Option1</SelectItem>
                  <SelectItem value="2">Option 2</SelectItem>
                  <SelectItem value="3">Option 3</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Label className="flex w-full max-w-56">Search</Label>
            <div className="relative">
              <Search className="size-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
              <Input placeholder="Search..." className="ps-9 w-50" />
            </div>
            <div className="flex flex-col gap-2">
              <Label className="flex w-full max-w-56">Message</Label>
              <Textarea placeholder="Enter your message" rows={3} />
            </div>
            <div className="flex flex-col gap-2">
              <Label className="flex w-full max-w-56">Subscribe</Label>
              <div className="flex items-center gap-2.5">
                <Checkbox style={{ cursor: 'pointer' }} id="subscribe" />
                <Label htmlFor="subscribe" className="text-sm font-normal">
                  Check
                </Label>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label className="flex w-full max-w-56">Select Option</Label>
              <RadioGroup size="sm" className="flex gap-4">
                {/* can set defaultvalue defaultValue="option1" */}
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="option1" id="option1" />
                  <Label htmlFor="option1">Option 1</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="option2" id="option2" />
                  <Label htmlFor="option2">Option 2</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="option3" id="option3" />
                  <Label htmlFor="option3">Option 3</Label>
                </div>
              </RadioGroup>
            </div>
            <div className="flex flex-col gap-2">
              <Label className="flex w-full max-w-56">Summernote</Label>
              <SummernoteEditor />
            </div>

            <div className="flex flex-col gap-2">
              <Label className="flex w-full max-w-56">Default Switch</Label>
              <div className="flex gap-3 items-center">
                <Switch id="size-sm" size="sm" />
                <Switch id="size-sm" size="md" />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label className="flex w-full max-w-56">Checkbox</Label>
              <div className="flex gap-3 items-center">
                <Switch defaultChecked size="sm" />
                <Switch defaultChecked size="md" />
              </div>
            </div>

            <div className="pt-5 flex flex-wrap gap-5">
              <Button size="sm">Small Button</Button>
              <Button size="md">Medium Button</Button>
              <Button size="lg">Large Button</Button>
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="mono">Mono</Button>
              <Button variant="destructive">Destructive</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="dashed">Dashed</Button>
            </div>
          </CardContent>
        </Card>

        <div className="pt-5">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Sample Card Header</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 p-5 lg:p-7.5 lg:pt-4">
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-normal">Sample Card Content</span>
                <p>
                  Lorem ipsum dolor sit amet consectetur adipisicing elit.
                  Libero officia ullam dignissimos labore molestias perferendis
                  reprehenderit, rem ab, ex corporis velit inventore saepe eum.
                  Quibusdam porro autem tempore! Similique, nemo.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </Container>

      <AllTabsExamples />
      {/* <Offcanvas/> */}
    </div>
  );
};

export default Formcomponents;
