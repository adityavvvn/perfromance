import { Suspense } from 'react';
import { DataProvider } from '@/components/providers/DataProvider';
import { DataGenerator } from '@/lib/dataGenerator';
import DashboardClient from '@/components/DashboardClient';

// Server Component - Generate initial data
async function getInitialData() {
  const generator = new DataGenerator();
  return generator.generateInitialDataset(1000);
}

export default async function DashboardPage() {
  const initialData = await getInitialData();

  return (
    <DataProvider initialData={initialData}>
      <Suspense fallback={<DashboardLoading />}>
        <DashboardClient />
      </Suspense>
    </DataProvider>
  );
}

function DashboardLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-950 via-violet-950 to-purple-950">
      <div className="text-center">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-500/20 border-t-purple-500 mx-auto"></div>
          <div className="absolute inset-0 animate-ping rounded-full h-16 w-16 border-4 border-purple-500/10"></div>
        </div>
        <p className="mt-6 text-purple-300 font-semibold text-lg">Loading dashboard...</p>
        <p className="mt-2 text-purple-400/70 text-sm">Preparing your analytics experience</p>
      </div>
    </div>
  );
}



