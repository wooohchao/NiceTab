import type { ReactNode } from 'react';
import WorkbenchBackButton from '~/entrypoints/common/components/WorkbenchBackButton';

/** Shared leading rail keeps the back glyph and title aligned with the page content. */
export default function WorkbenchPageTitle({
  children,
  onBack,
  className = '',
}: {
  children: ReactNode;
  onBack?: () => void;
  className?: string;
}) {
  return (
    <div className={`title-row workbench-title-row ${className}`}>
      <WorkbenchBackButton
        className="collection-back workspace-row-control"
        onBack={onBack}
      />
      <div className="workbench-title-copy">{children}</div>
    </div>
  );
}
