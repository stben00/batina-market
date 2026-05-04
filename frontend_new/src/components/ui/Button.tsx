import { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/format'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: Variant
    size?: Size
    leftIcon?: ReactNode
    rightIcon?: ReactNode
    fullWidth?: boolean
}

const variants: Record<Variant, string> = {
    primary:
        'bg-brand-600 text-white hover:bg-brand-700 active:bg-brand-800 disabled:bg-brand-300',
    secondary:
        'bg-ink-100 text-ink-800 hover:bg-ink-200 active:bg-ink-300 disabled:bg-ink-100 disabled:text-ink-400',
    ghost: 'bg-transparent text-ink-700 hover:bg-ink-100 active:bg-ink-200',
    danger: 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800'
}

const sizes: Record<Size, string> = {
    sm: 'h-9 px-3 text-sm rounded-lg',
    md: 'h-11 px-5 text-[15px] rounded-xl',
    lg: 'h-13 px-6 text-base rounded-xl'
}

export default function Button({
    variant = 'primary',
    size = 'md',
    leftIcon,
    rightIcon,
    fullWidth,
    className,
    children,
    ...rest
}: Props) {
    return (
        <button
            {...rest}
            className={cn(
                'inline-flex items-center justify-center gap-2 font-medium transition-all',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2',
                'disabled:cursor-not-allowed',
                variants[variant],
                sizes[size],
                fullWidth && 'w-full',
                className
            )}
        >
            {leftIcon && <span className='shrink-0'>{leftIcon}</span>}
            {children}
            {rightIcon && <span className='shrink-0'>{rightIcon}</span>}
        </button>
    )
}
