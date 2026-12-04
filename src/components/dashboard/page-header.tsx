import { PageEyebrow } from "@/components/dashboard/page-eyebrow";

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  /** The small label above the title; by default the page's sidebar group */
  eyebrow?: string;
}) {
  return (
    <div data-tour="page-header" className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1.5">
        <PageEyebrow label={eyebrow} />
        <h1 className="font-serif text-4xl leading-[1.05] tracking-[-0.01em] sm:text-[2.75rem]">{title}</h1>
        {description && <p className="text-muted-foreground text-base">{description}</p>}
      </div>
      {actions && (
        <div data-tour="page-actions" className="flex flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}
