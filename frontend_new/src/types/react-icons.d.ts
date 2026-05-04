/**
 * React 19 JSX compatibility shim for react-icons.
 *
 * В React 19 тип возвращаемого JSX стал строже: функция, возвращающая
 * `React.ReactNode`, больше не считается валидным JSX-компонентом.
 * react-icons до сих пор типизирует иконки как
 *   `type IconType = (props) => React.ReactNode`
 * что ломает проекты на React 19.
 *
 * Мы переопределяем сам путь `react-icons/lib/index` — именно из него
 * все подпакеты (fi/, fa/, md/, ...) импортируют IconType.
 * После этого FiSearch/FiPlus/FiX и прочие распознаются как обычные FC.
 */

declare module 'react-icons/lib/index' {
  import * as React from 'react'

  export interface IconBaseProps extends React.SVGAttributes<SVGElement> {
    children?: React.ReactNode
    size?: string | number
    color?: string
    title?: string
  }

  export type IconType = React.FC<IconBaseProps>

  export interface IconTree {
    tag: string
    attr: { [key: string]: string }
    child: IconTree[]
  }

  export function GenIcon(data: IconTree): React.FC<IconBaseProps>
  export function IconBase(
    props: IconBaseProps & { attr?: Record<string, string> }
  ): React.ReactElement
}

declare module 'react-icons/lib' {
  export * from 'react-icons/lib/index'
}
