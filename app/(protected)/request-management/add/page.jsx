import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { Container } from '@/components/common/container';
import { Toolbar, ToolbarHeading, ToolbarTitle } from '@/components/common/toolbar';
import ServiceFormRenderer from '../components/ServiceFormRenderer';
import ServiceStaticForm from '../components/ServiceStaticForm.jsx';


const AddCustomerRequestPage = async ({ searchParams }) => {
  const { workProfileId } = await searchParams;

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
                  <BreadcrumbLink href="/request-management">
                    Service Requests
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Add Customer Request</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </ToolbarHeading>
        </Toolbar>
      </Container>
      <Container>
        <div className="space-y-4">
          <ServiceStaticForm />
          <ServiceFormRenderer workProfileId={workProfileId} />
        </div>
      </Container>
    </>
  );
};

export default AddCustomerRequestPage;