import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

/**
 * Elevated shadcn table shell used across admin list screens.
 * Pass `columns` + `rows`, or compose children with the exported table pieces.
 */
export function AdminDataTable({
  columns,
  children,
  footer,
  className,
  empty,
}) {
  const hasColumnApi = Array.isArray(columns)

  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-border/50 bg-card shadow-[var(--shadow-elevated)]',
        className,
      )}
    >
      {hasColumnApi ? (
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent data-[state=selected]:bg-transparent data-[state=selected]:shadow-none">
              {columns.map((col) => (
                <TableHead
                  key={col.id || col.header}
                  className={col.headerClassName}
                  style={col.width ? { width: col.width } : undefined}
                >
                  {col.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          {/* Children should be TableRow elements */}
          <TableBody>{children}</TableBody>
        </Table>
      ) : (
        <Table>{children}</Table>
      )}

      {empty ? (
        <div className="border-t border-border/50 px-4 py-10">{empty}</div>
      ) : null}

      {footer ? (
        <div className="border-t border-border/50 bg-muted/30 px-4 py-2.5 text-xs text-muted-foreground">
          {footer}
        </div>
      ) : null}
    </div>
  )
}

export function AdminTableHeader({ columns }) {
  return (
    <TableHeader>
      <TableRow className="hover:bg-transparent data-[state=selected]:bg-transparent data-[state=selected]:shadow-none">
        {columns.map((col) => (
          <TableHead
            key={col.id || col.header}
            className={col.headerClassName}
            style={col.width ? { width: col.width } : undefined}
          >
            {col.header}
          </TableHead>
        ))}
      </TableRow>
    </TableHeader>
  )
}

/** Primary ID / ticket / corridor link-style cell. */
export function TableIdCell({ children, className }) {
  return (
    <TableCell
      className={cn(
        'font-mono text-sm font-semibold text-primary tabular-nums',
        className,
      )}
    >
      {children}
    </TableCell>
  )
}

/** Stacked title + muted mono subtitle (passenger, corridor+time). */
export function TableStackCell({ title, subtitle, className }) {
  return (
    <TableCell className={cn(className)}>
      <div className="font-medium text-foreground">{title}</div>
      {subtitle ? (
        <div className="mt-0.5 font-mono text-xs text-muted-foreground tabular-nums">
          {subtitle}
        </div>
      ) : null}
    </TableCell>
  )
}

export function TableMonoCell({ children, className, align = 'left' }) {
  return (
    <TableCell
      className={cn(
        'font-mono text-sm tabular-nums text-foreground',
        align === 'right' && 'text-right',
        className,
      )}
    >
      {children}
    </TableCell>
  )
}

export {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
}
