import { cn } from '../../lib/format'

export default function Skeleton({ className }: { className?: string }) {
    return (
        <div
            className={cn(
                'animate-pulse rounded-lg bg-ink-100',
                className
            )}
        />
    )
}
