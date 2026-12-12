import type { ReactNode } from 'react';
import WorkbenchIcon from './WorkbenchIcon';

/** Empty-state markup from the approved management pages. */
export default function WorkbenchEmpty({ description }: { description: ReactNode }) {
  return (
    <div className="admin-empty">
      <span className="empty-icon">
        <WorkbenchIcon name="inbox" />
      </span>
      <h3>{description}</h3>
    </div>
  );
}
