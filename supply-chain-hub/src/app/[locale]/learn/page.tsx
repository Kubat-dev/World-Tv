import Link from "next/link";
import { CourseMeter, LearningSummary } from "@/components/course";
import { PageHeader, Section } from "@/components/ui";
import { LEVELS } from "@/content/schema";
import { db } from "@/lib/db";
import { LEVEL_NAMES, translator } from "@/lib/i18n";
import { type PageProps, titled } from "@/lib/page";

export const generateMetadata = titled("learn");
export default async function Learn({ params }: PageProps) {
  const { locale } = await params, tr = translator(locale);
  const courses = (await db.courseDetail.findMany({ where: { item: { publishState: "PUBLISHED" } }, include: { item: true }, orderBy: { item: { nameEn: "asc" } } }))
    .map((c) => ({ ...c, lessonCount: (c.lessons as unknown[]).length, cardCount: (c.cards as unknown[]).length, quizCount: (c.quiz as unknown[]).length }));
  return (
    <>
      <PageHeader locale={locale} crumbs={[[tr("learn")]]} title={tr("learn")} intro={<LearningSummary locale={locale} total={courses.length} courses={Object.fromEntries(courses.map((c) => [c.item.slug, c.lessonCount]))} />} />
      <div className="space-y-8">{LEVELS.map((level) => ({ level, list: courses.filter((c) => c.level === level) })).filter((g) => g.list.length).map(({ level, list }) => (
        <Section key={level} title={LEVEL_NAMES[level]![locale]}><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{list.map((c) => (
          <Link key={c.itemId} href={`/${locale}/learn/${c.item.slug}`} className="card card-link flex flex-col p-5"><span className="font-semibold">{c.item.nameEn}</span><span className="text-sm text-accent">{c.item.nameTr}</span><span className="mt-2 text-sm text-soft">{locale === "tr" ? c.item.definitionTr : c.item.definitionEn}</span>
            <span className="mt-3 text-sm">{locale === "tr" ? `${c.lessonCount} ders, ${c.cardCount} hafıza kartı, ${c.quizCount} soru` : `${c.lessonCount} lessons, ${c.cardCount} flashcards, ${c.quizCount} questions`}, {c.minutes} {tr("minutes")}</span><span className="mt-auto"><CourseMeter slug={c.item.slug} lessons={c.lessonCount} locale={locale} /></span></Link>))}</div></Section>))}</div>
    </>
  );
}
