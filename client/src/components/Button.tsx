import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';

type Variant = 'solid' | 'line' | 'text';
interface Common { variant?: Variant; children: ReactNode; className?: string }
type Props = Common & ({ to: string } | ({ to?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>));

/** The outline is the mark's bowl: three round corners and one square. */
export function Button({ variant = 'solid', children, className = '', ...rest }: Props) {
  const cls = `btn btn-${variant} ${className}`;
  const inner = <><i className="btn-knot" aria-hidden="true" /><span>{children}</span></>;
  if (rest.to !== undefined) return <Link className={cls} to={rest.to} viewTransition>{inner}</Link>;
  return <button type="button" {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)} className={cls}>{inner}</button>;
}
