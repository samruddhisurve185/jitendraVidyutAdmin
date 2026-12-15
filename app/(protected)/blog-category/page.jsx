import { othermanagement_BLOGCATEGORIES } from '@/constants/permissions-map';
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
import BlogCategoryList from './components/blogcategory-list';

export const metadata = {
  title: 'Blog Categories',
  description: 'Manage blog categories and their sequence',
};

export default async function Page() {
  return (
    <>
      <PermissionGuard permission={othermanagement_BLOGCATEGORIES.VIEW}>
        <Container className="pb-3">
          <Toolbar>
            <ToolbarHeading>
              <ToolbarTitle>Blog Categories Management</ToolbarTitle>
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/">Home</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>Blog Categories</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </ToolbarHeading>
            <ToolbarActions></ToolbarActions>
          </Toolbar>
        </Container>

        <Container>
          <BlogCategoryList />
        </Container>
      </PermissionGuard>
    </>
  );
}
