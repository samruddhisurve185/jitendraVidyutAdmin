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
import ErrorPage from "./component/error-page"

// Metadata for Permission
export const metadata = {
  title: "Access Denied",
  description: "You don't have permission to view this page.",
}

// Server Component - handles layout and static elements
export default async function Page() {

  return (
    <>
      <Container className="pb-3">
        <Toolbar>
          <ToolbarHeading>
            <ToolbarTitle></ToolbarTitle>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage></BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </ToolbarHeading>
          <ToolbarActions></ToolbarActions>
        </Toolbar>
      </Container>
      <Container>
        <ErrorPage />
      </Container>
    </>
  )
}
