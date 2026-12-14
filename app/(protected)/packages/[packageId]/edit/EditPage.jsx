'use client';

import { useEffect, useState } from 'react';
import { fetchPackageForEdit } from '@/data/package-api';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Container } from '@/components/common/container';
import {
  Toolbar,
  ToolbarActions,
  ToolbarHeading,
  ToolbarTitle,
} from '@/components/common/toolbar';
import PackageEditForm from '../../components/edit-form';
import { PermissionGuard } from '@/components/common/permission-guard';
import { useNotFound } from '@/hooks/use-not-found';
import { NotFoundState } from '@/components/common/not-found-state';

export default function EditPage({ packageId }) {
  const [pkg, setPkg] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const { notFound, triggerNotFound } = useNotFound();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetchPackageForEdit(packageId);
        if (response?.package) {
          setPkg(response.package);
        } else {
          triggerNotFound('This package does not exist or has been removed.');
        }
      } catch (error) {
        console.error('Fetch error:', error);
        const msg =
          'This package does not exist or has been removed' || error?.response?.data?.message ||
        triggerNotFound(msg);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [packageId, triggerNotFound]);

  if (isLoading) {
    return (
      <Container className="flex flex-col items-center gap-2 justify-center fixed inset-0 z-50">
        <div className="text-muted-foreground font-medium text-sm">
          Loading...
        </div>
      </Container>
    );
  }

  if (notFound || !pkg) {
    return (
      <PermissionGuard
        permission="update-generalmanagement-packages"
        redirectTo="/permission-error"
      >
        <Container className="pb-3">
          <Toolbar>
            <ToolbarHeading>
              <ToolbarTitle>Packages Management</ToolbarTitle>
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/">Home</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/packages">Packages</BreadcrumbLink>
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
            title="Package Not Found"
            message={
              notFound?.message ??
              'This package may have been deleted or you followed an invalid link.'
            }
            backLabel="Back to Packages"
            backHref="/packages"
          />
        </Container>
      </PermissionGuard>
    );
  }

  return (
    <PermissionGuard
      permission="update-generalmanagement-packages"
      redirectTo="/permission-error"
    >
      <Container className="pb-3">
        <Toolbar>
          <ToolbarHeading>
            <ToolbarTitle>Packages Management</ToolbarTitle>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">Home</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="/packages">Packages</BreadcrumbLink>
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
        <PackageEditForm initialData={pkg} />
      </Container>
    </PermissionGuard>
  );
}
