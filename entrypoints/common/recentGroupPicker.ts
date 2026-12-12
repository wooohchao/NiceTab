import type { MenuGroupRef } from './contextMenuTargets';
import type { ContextSendScope } from './contextSend';

export const OPEN_RECENT_PICKER = 'woootab:recent-group:open';
export const SEND_RECENT_SCOPE = 'woootab:recent-group:send';

export type RecentGroupPicker = {
  type: typeof OPEN_RECENT_PICKER;
  target: MenuGroupRef;
  tagName: string;
  groupName: string;
  sourceTitle: string;
  actions: { scope: ContextSendScope; count: number }[];
};

export type RecentGroupSend = {
  type: typeof SEND_RECENT_SCOPE;
  target: MenuGroupRef;
  scope: ContextSendScope;
};
