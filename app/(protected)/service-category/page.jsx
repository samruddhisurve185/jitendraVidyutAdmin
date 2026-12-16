import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Container } from '@/components/common/container';
import { PermissionGuard } from '@/components/common/permission-guard';
import {
  Toolbar,
  ToolbarActions,
  ToolbarHeading,
  ToolbarTitle,
} from '@/components/common/toolbar';
import ServiceCategoryList from './components/servicecategory-list';

export const metadata = {
  title: 'Service Categories',
  description: 'Manage service categories and their sequence',
};

export default async function Page() {
  return (
    <>
      <PermissionGuard permission="view-websitemanagement-servicecategories">
        <Container className="pb-3">
          <Toolbar>
            <ToolbarHeading>
              <ToolbarTitle>Service Categories Management</ToolbarTitle>
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/">Home</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>Service Categories</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </ToolbarHeading>
            <ToolbarActions></ToolbarActions>
          </Toolbar>
        </Container>

        <Container>
          <ServiceCategoryList />
        </Container>
      </PermissionGuard>
    </>
  );
}
