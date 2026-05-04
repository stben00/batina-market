/**
 * Тонкая прослойка над react-icons, совместимая с React 19.
 *
 * Проблема: react-icons типизирует компоненты как
 *   `(props) => ReactNode`
 * а в React 19 такой тип уже не валиден как JSX-компонент.
 * Здесь мы однократно кастуем нужные иконки к `FC`, чтобы во всех
 * остальных файлах они использовались без лишнего шума и приведений типов.
 *
 * Если нужна ещё иконка — добавь импорт и экспортируй через `cast(...)`.
 */

import * as React from 'react'
import {
    FiPlus as RawFiPlus,
    FiMinus as RawFiMinus,
    FiX as RawFiX,
    FiSearch as RawFiSearch,
    FiShoppingCart as RawFiShoppingCart,
    FiArrowLeft as RawFiArrowLeft,
    FiPhone as RawFiPhone,
    FiMapPin as RawFiMapPin,
    FiMail as RawFiMail,
    FiChevronRight as RawFiChevronRight,
} from 'react-icons/fi'

export interface IconProps extends React.SVGAttributes<SVGElement> {
    size?: string | number
    className?: string
    title?: string
}

type Icon = React.FC<IconProps>

// Каст через `unknown` — это тонкий обход ограничения react-icons.
// Сами иконки работают корректно в рантайме; мы лишь исправляем JSX-тип.
const cast = (c: unknown): Icon => c as Icon

export const FiPlus: Icon = cast(RawFiPlus)
export const FiMinus: Icon = cast(RawFiMinus)
export const FiX: Icon = cast(RawFiX)
export const FiSearch: Icon = cast(RawFiSearch)
export const FiShoppingCart: Icon = cast(RawFiShoppingCart)
export const FiArrowLeft: Icon = cast(RawFiArrowLeft)
export const FiPhone: Icon = cast(RawFiPhone)
export const FiMapPin: Icon = cast(RawFiMapPin)
export const FiMail: Icon = cast(RawFiMail)
export const FiChevronRight: Icon = cast(RawFiChevronRight)
