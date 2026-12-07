import { Card } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';
import { type ReactNode } from 'react';

interface AccordionCardProps {
    title: string;
    summary?: ReactNode;
    icon?: ReactNode;
    children: ReactNode;
    defaultOpen?: boolean;
    className?: string;
}

export default function AccordionCard({ title, summary, icon, children, defaultOpen = false, className }: AccordionCardProps) {
    return (
        <Collapsible defaultOpen={defaultOpen} className={cn('min-w-0', className)}>
            <Card className="overflow-hidden p-0">
                <CollapsibleTrigger className="group hover:bg-accent/50 focus-visible:ring-ring flex min-h-16 w-full items-center gap-3 px-4 py-4 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset sm:px-5">
                    {icon && <span className="text-primary bg-accent flex size-9 shrink-0 items-center justify-center rounded-full">{icon}</span>}
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold sm:text-base">{title}</span>
                    {summary && <span className="text-muted-foreground max-w-[42%] shrink-0 truncate text-right text-sm">{summary}</span>}
                    <ChevronDown
                        className="text-muted-foreground size-4 shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-180"
                        aria-hidden="true"
                    />
                </CollapsibleTrigger>
                <CollapsibleContent className="clinic-accordion-content overflow-hidden border-t">
                    <div className="px-4 py-4 sm:px-5">{children}</div>
                </CollapsibleContent>
            </Card>
        </Collapsible>
    );
}
