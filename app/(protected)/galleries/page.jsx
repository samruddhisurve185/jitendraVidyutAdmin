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
import GalleryList from './components/gallery-list';

export const metadata = {
  title: 'Galleries',
  description: 'Manage gallery images and their categories.',
};

export default async function Page() {
  return (
    <PermissionGuard
      permission="view-websitemanagement-galleries"
      redirectTo="/permission-error"
    >
      <Container className="pb-3">
        <Toolbar>
          <ToolbarHeading>
            <ToolbarTitle>Galleries Management</ToolbarTitle>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">Home</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Galleries</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </ToolbarHeading>
          <ToolbarActions></ToolbarActions>
        </Toolbar>
      </Container>

      <Container>
        <GalleryList />
      </Container>
    </PermissionGuard>
  );
}
