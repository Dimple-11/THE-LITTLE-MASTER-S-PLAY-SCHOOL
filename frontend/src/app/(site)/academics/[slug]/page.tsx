import { cache } from 'react';
import { notFound } from 'next/navigation';
import { ProgramDetail } from '@/features/Academics/Academics';
import { isProgramSlug } from '@/features/Academics/programs';
import { programMetadata } from '@/features/site-metadata';
import { publicData } from '@/services/public-data';

interface ProgramPageProps {
  params: Promise<{ slug: string }>;
}

const findProgram = cache(async (slug: string) => {
  if (!isProgramSlug(slug)) notFound();
  const programs = await publicData.getPrograms();
  const program = programs.find(item => item.slug === slug);
  if (!program) notFound();
  return program;
});

export async function generateMetadata({ params }: ProgramPageProps) {
  const { slug } = await params;
  return programMetadata(await findProgram(slug));
}

export default async function AcademicProgramPage({ params }: ProgramPageProps) {
  const { slug } = await params;
  const program = await findProgram(slug);
  return <ProgramDetail program={program} />;
}
