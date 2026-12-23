'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { fetchBlogForUpdate } from '@/data/blog-api';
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
import BlogUpdateForm from '../../components/edit-form';
import { PermissionGuard } from '@/components/common/permission-guard';
import { useNotFound } from '@/hooks/use-not-found';
import { NotFoundState } from '@/components/common/not-found-state';


export default function EditPage() {
  const { blogId } = useParams();
  const [blog, setBlog] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const { notFound, triggerNotFound } = useNotFound();

  useEffect(() => {
    const fetchBlogData = async () => {
      if (!blogId || !/^[0-9a-fA-F]{24}$/.test(blogId)) {
        triggerNotFound('The blog ID in the URL is not valid.');
        setIsLoading(false);
        return;
      }
      try {
        const data = await fetchBlogForUpdate(blogId);
        console.log(data);
        
        if (data?.data) {
          setBlog(data.data.blog || data.data);
        } else {
          triggerNotFound(data.message || 'This blog post does not exist or has been removed.');
        }
      } catch (error) {
        console.error('Fetch blog error:', error);
        const msg =
          'This blog post does not exist or has been removed.' || error?.response?.data?.message;
        triggerNotFound(msg);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBlogData();
  }, [blogId, triggerNotFound]);

  // ─── 1. Loading ───────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <Container className="flex flex-col items-center gap-2 justify-center fixed inset-0 z-50">
        <div className="text-muted-foreground font-medium text-sm">Loading...</div>
      </Container>
    );
  }

  // ─── 2. Not found ─────────────────────────────────────────────────────────
  if (notFound || !blog) {
    return (
      <PermissionGuard permission="update-contentmanagement-blogs" redirectTo="/permission-error">
        <Container className="pb-3">
          <Toolbar>
            <ToolbarHeading>
              <ToolbarTitle>Blogs Management</ToolbarTitle>
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/">Home</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/blogs">Blogs</BreadcrumbLink>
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
            title="Blog Not Found"
            message={
              notFound?.message ??
              'This blog may have been deleted or you followed an invalid link.'
            }
            backLabel="Back to Blogs"
            backHref="/blogs"
          />
        </Container>
      </PermissionGuard>
    );
  }

  // ─── 3. Form ──────────────────────────────────────────────────────────────
  return (
    <PermissionGuard permission="update-contentmanagement-blogs" redirectTo="/permission-error">
      <Container className="pb-3">
        <Toolbar>
          <ToolbarHeading>
            <ToolbarTitle>Blogs Management</ToolbarTitle>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">Home</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="/blogs">Blogs</BreadcrumbLink>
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
        <BlogUpdateForm blog={blog} />
      </Container>
    </PermissionGuard>
  );
}