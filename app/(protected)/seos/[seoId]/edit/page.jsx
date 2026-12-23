'use client';

import { use, useEffect, useState } from 'react';
import { axiosInstance } from '@/lib/utils';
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
  ToolbarHeading,
  ToolbarTitle,
} from '@/components/common/toolbar';
import SeoEditForm from '../../components/SeoEditForm';

export default function page({ params }) {
  const { seoId } = typeof params.then === 'function' ? use(params) : params;

  const [seoData, setSEOData] = useState(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSEO = async () => {
      try {
        const res = await axiosInstance.get(`/seo/update/${seoId}`, {
          withCredentials: true,
        });
        setSEOData(res.data);
      } catch (err) {
        console.error(
          'Failed to fetch SEO data:',
          err?.response?.data || err.message,
        );
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    if (seoId) fetchSEO();
  }, [seoId]);

  if (loading) {
    return (
      <Container className="py-8 h-full">
        <div className="flex items-center justify-center h-full">
          Loading...
        </div>
      </Container>
    );
  }

  if (error || !seoData?.data) {
    return (
      <Container className="py-8 h-full">
        <div className="flex items-center justify-center bg-darkgray-50 h-full">
          <div className="p-8 bg-white rounded-lg shadow-sm border border-darkgray-100">
            <div className="max-w-lg bg-red-50/50">
              <div className="text-xl font-semibold text-darkgray-400">
                SEO Data Not Found
              </div>
              <div className="mt-2 text-darkgray-400">
                {/* The details for SEO ID "{seoId}" could not be loaded. It might not exist or there was an API error. */}
                The details for the given SEO could not be loaded. It might not
                exist or there was an API error.
              </div>
            </div>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <>
      <Container className="pb-3">
        <Toolbar>
          <ToolbarHeading>
            <ToolbarTitle>SEO Management</ToolbarTitle>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">Home</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="/seos">SEO</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Edit</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </ToolbarHeading>
        </Toolbar>
      </Container>
      <Container>
        <SeoEditForm seoId={seoId} initialData={seoData.data} />
      </Container>
    </>
  );
}
