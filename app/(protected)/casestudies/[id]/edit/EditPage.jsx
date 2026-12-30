'use client';

import { useParams } from 'next/navigation';
import { useGetCaseStudy } from '@/data/casestudy-api';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Container } from '@/components/common/container';
import { NotFoundState } from '@/components/common/not-found-state';
import { PermissionGuard } from '@/components/common/permission-guard';
import {
  Toolbar,
  ToolbarActions,
  ToolbarHeading,
  ToolbarTitle,
} from '@/components/common/toolbar';
import CaseStudyEditForm from '../../components/edit-form';

export default function EditPage() {
  const { id } = useParams();
  const isValidId = Boolean(id && /^[0-9a-fA-F]{24}$/.test(id));
  const { data: caseStudy, isLoading, isError, error } = useGetCaseStudy(id);

  if (isLoading && isValidId) {
    return (
      <Container className="flex flex-col items-center gap-2 justify-center fixed inset-0 z-50">
        <div className="text-muted-foreground font-medium text-sm">
          Loading...
        </div>
      </Container>
    );
  }

  if (!isValidId || isError || !caseStudy) {
    return (
      <PermissionGuard
        permission="update-websitemanagement-casestudies"
        redirectTo="/permission-error"
      >
        <Container className="pb-3">
          <Toolbar>
            <ToolbarHeading>
              <ToolbarTitle>Case Studies Management</ToolbarTitle>
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/">Home</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/casestudies">
                      Case Studies
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>Edit</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </ToolbarHeading>
            <ToolbarActions />
          </Toolbar>
        </Container>
        <Container>
          <NotFoundState
            title="Case Study Not Found"
            message={
              !isValidId
                ? 'The case study ID in the URL is not valid.'
                : error?.response?.data?.message ||
                  'This case study may have been deleted or you followed an invalid link.'
            }
            backLabel="Back to Case Studies"
            backHref="/casestudies"
          />
        </Container>
      </PermissionGuard>
    );
  }

  return (
    <PermissionGuard
      permission="update-websitemanagement-casestudies"
      redirectTo="/permission-error"
    >
      <Container className="pb-3">
        <Toolbar>
          <ToolbarHeading>
            <ToolbarTitle>Edit Case Study</ToolbarTitle>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">Home</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="/casestudies">
                    Case Studies
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Edit</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </ToolbarHeading>
          <ToolbarActions />
        </Toolbar>
      </Container>

      <Container>
        <CaseStudyEditForm caseStudy={caseStudy} />
      </Container>
    </PermissionGuard>
  );
}
