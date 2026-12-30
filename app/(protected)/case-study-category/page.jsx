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
import CaseStudyCategoryList from './components/casestudycategory-list';

export const metadata = {
  title: 'Case Study Categories',
  description: 'Manage case study categories and their sequence',
};

export default async function Page() {
  return (
    <>
      <PermissionGuard permission="view-websitemanagement-casestudiescategories">
        <Container className="pb-3">
          <Toolbar>
            <ToolbarHeading>
              <ToolbarTitle>Case Study Categories Management</ToolbarTitle>
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/">Home</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>Case Study Categories</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </ToolbarHeading>
            <ToolbarActions></ToolbarActions>
          </Toolbar>
        </Container>

        <Container>
          <CaseStudyCategoryList />
        </Container>
      </PermissionGuard>
    </>
  );
}
