import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
  } from "@/components/ui/breadcrumb"
  import { Container } from "@/components/common/container"
  import { Toolbar, ToolbarActions, ToolbarHeading, ToolbarTitle } from "@/components/common/toolbar"
  import FormInputList from "./components/forminput-list"
  
  export const metadata = {
    title: "Form Fields Management",
    description: "Manage form fields and their configurations.",
  }

  export default function Page() {
    return (
      <>
        <Container className="pb-3">
          <Toolbar>
            <ToolbarHeading>
              <ToolbarTitle>Form Fields Management</ToolbarTitle>
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/">Home</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>Form Fields Management</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </ToolbarHeading>
            <ToolbarActions></ToolbarActions>
          </Toolbar>
        </Container>
  
        <Container>
          <FormInputList />
        </Container>
      </>
    )
  }