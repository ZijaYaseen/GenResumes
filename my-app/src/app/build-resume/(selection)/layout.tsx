// app/resume-builder/selection/layout.tsx
import Footer from '@/src/components/Footer';
import Header from '@/src/components/Header';
import React from 'react';

export const metadata = {
    title: 'Resume Builder — Selection',
    description: 'Choose templates and selection steps.',
};

export default function SelectionLayout({ children }: { children: React.ReactNode }) {
    return (
            <>
                <Header />
                {children}
                <Footer />
            </>
    );
}
