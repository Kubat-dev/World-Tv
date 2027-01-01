import { KnowledgeGraph } from "@/components/graph";
import { one, PageHeader } from "@/components/ui";
import { translator } from "@/lib/i18n";
import { type PageProps, titled } from "@/lib/page";

export const generateMetadata = titled("graph");
export default async function Graph({ params, searchParams }: PageProps) {
  const { locale } = await params, tr = translator(locale), focus = one((await searchParams).focus) ?? "supply-chain-management";
  return <><PageHeader locale={locale} crumbs={[[tr("graph")]]} title={tr("graph")} intro={tr("graphHelp")} /><KnowledgeGraph key={focus} locale={locale} initial={focus} /></>;
}
