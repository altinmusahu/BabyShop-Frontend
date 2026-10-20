import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

type DataTableProps = {
  caption: string;
  /** Show the caption to everyone, or only to screen readers (when a heading says the same). */
  captionVisible?: boolean;
  columns: readonly string[];
  rows: readonly { id: string; cells: readonly ReactNode[]; highlight?: boolean }[];
  className?: string;
};

/**
 * A simple table on a white card: eyebrow headers, hairline rows, Soleil wash on highlighted
 * rows (the newborn sizes, today's temperature). Scrolls sideways on narrow phones.
 */
export function DataTable({
  caption,
  captionVisible = false,
  columns,
  rows,
  className,
}: DataTableProps) {
  return (
    <div
      className={cn(
        'overflow-x-auto rounded-card bg-white p-2 ring-2 ring-line ring-inset sm:p-3',
        className,
      )}
    >
      <table className="w-full min-w-[32rem] border-collapse text-left">
        <caption className={captionVisible ? 'p-3 text-left font-bold' : 'sr-only'}>
          {caption}
        </caption>
        <thead>
          <tr className="border-b-2 border-line">
            {columns.map((column) => (
              <th key={column} scope="col" className="px-4 py-4 eyebrow text-encre/65">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.id}
              className={cn(
                'border-b-2 border-line last:border-b-0',
                row.highlight && 'bg-tint-soleil',
              )}
            >
              {row.cells.map((cell, index) =>
                index === 0 ? (
                  <th key={index} scope="row" className="px-4 py-4 font-bold tabular-nums">
                    {cell}
                  </th>
                ) : (
                  <td key={index} className="px-4 py-4 font-bold tabular-nums">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
