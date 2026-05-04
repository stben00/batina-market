import { NavLink } from 'react-router-dom'
import { Category } from '../../types/catalog'
import { cn } from '../../lib/format'

interface Props {
    categories: Category[]
}

export default function CategoryNav({ categories }: Props) {
    return (
        <nav
            aria-label='Категории'
            className='-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
        >
            <NavLink
                to='/catalog'
                end
                className={({ isActive }) =>
                    cn(
                        'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-xs font-bold transition-colors whitespace-nowrap',
                        isActive
                            ? 'border-ink-900 bg-ink-900 text-white'
                            : 'border-ink-200 bg-white text-ink-600 hover:border-ink-400 hover:text-ink-900'
                    )
                }
            >
                Все товары
            </NavLink>
            {categories.map((cat) => (
                <NavLink
                    key={cat.id}
                    to={`/catalog/${cat.slug}`}
                    className={({ isActive }) =>
                        cn(
                            'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-xs font-bold transition-colors whitespace-nowrap',
                            isActive
                                ? 'border-brand-600 bg-brand-600 text-white'
                                : 'border-ink-200 bg-white text-ink-600 hover:border-ink-400 hover:text-ink-900'
                        )
                    }
                >
                    {cat.icon && <span className='text-sm'>{cat.icon}</span>}
                    {cat.title}
                </NavLink>
            ))}
        </nav>
    )
}
