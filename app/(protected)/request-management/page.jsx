import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { Container } from '@/components/common/container';
import { Toolbar, ToolbarHeading, ToolbarTitle } from '@/components/common/toolbar';
import ServiceProfilesList from './components/ServiceProfilesList';


export const metadata = {
  title: 'Service Profiles Management',
  description: 'Manage service profiles and information',
};
  
const ServiceProfiles = () => {

  return (
    <>
      <Container className="pb-3">
        <Toolbar>
          <ToolbarHeading>
            <ToolbarTitle>Request Management</ToolbarTitle>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">Home</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Service Requests</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </ToolbarHeading>
        </Toolbar>
      </Container>
      <Container>
        <ServiceProfilesList />
      </Container>
    </>
  );
};

export default ServiceProfiles;