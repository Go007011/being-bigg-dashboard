'use client';

import React from 'react';
import { ClerkProvider } from '@clerk/nextjs';

type ProvidersProps = {
  children: React.ReactNode;
  activeThemeValue?: string;
};

export default function Providers({
  children,
  activeThemeValue
}: ProvidersProps) {
  void activeThemeValue;

  return <ClerkProvider>{children}</ClerkProvider>;
}
