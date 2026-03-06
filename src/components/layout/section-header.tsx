interface SectionHeaderProps {
  title: string;
  description?: string;
}

export function SectionHeader({ title, description }: SectionHeaderProps) {
  return (
    <div className="flex items-center gap-3 pt-2">
      <div className="h-5 w-1 rounded-full bg-primary/60" />
      <div>
        <h3 className="text-sm font-semibold text-foreground tracking-wide uppercase">{title}</h3>
        {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
      </div>
      <div className="flex-1 h-px bg-border ml-2" />
    </div>
  );
}
