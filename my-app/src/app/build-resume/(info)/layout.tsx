// app/build/layout.tsx
import React from 'react';
import DashboardLayout from '@/src/components/DashboardLayout';

export const metadata = {
  title: 'Build Resume',
};

export default function BuildLayout({ children }: { children: React.ReactNode }) {
  // This wraps every page under /build with the DashboardLayout
  return <DashboardLayout>{children}</DashboardLayout>;
}
