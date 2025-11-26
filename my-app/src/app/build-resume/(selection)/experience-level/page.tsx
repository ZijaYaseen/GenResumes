// app/build-resume/experience/page.tsx
'use client';

import OnboardForm from '@/src/components/questionnaire/OnboardForm';

export default function BuildExperiencePage() {
  return (
    <main className="min-h-screen md:py-12 mt-[70px] px-2 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <OnboardForm />
      </div>
    </main>
  );
}
