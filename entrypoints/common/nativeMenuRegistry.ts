import { isEqual } from 'lodash-es';
import type { NativeMenu } from './nativeContextMenus';

const registryKey = 'nativeMenuRegistry';

// Chrome 不提供菜单显示/关闭事件。保留未变菜单的身份，避免标签页刷新打断层级。
export function createNativeMenuRegistry() {
  let registered: NativeMenu[] | undefined;

  return async (menus: NativeMenu[]) => {
    try {
      if (!registered) {
        const cached = await browser.storage.session.get(registryKey);
        registered = cached[registryKey] as NativeMenu[] | undefined;
      }
      if (isEqual(registered, menus)) return;
      // 先撤销旧定义；若更新中断，下次不能把部分成功当作完整菜单。
      await browser.storage.session.remove(registryKey);
      if (!registered) {
        // 会话缓存跨后台休眠保留，扩展重新加载时清空。
        await browser.contextMenus.removeAll();
        registered = [];
      }
      const previous = new Map(registered.map(menu => [menu.id, menu]));
      const next = new Map(menus.map(menu => [menu.id, menu]));
      const remove = new Set<string>();
      const parents = new Set(registered.map(menu => menu.parentId));
      for (const parent of parents) {
        const oldChildren = registered.filter(menu => menu.parentId === parent);
        const newChildren = menus.filter(menu => menu.parentId === parent);
        const firstDifference = oldChildren.findIndex(
          (menu, index) => menu.id !== newChildren[index]?.id,
        );
        // API 没有 index 更新；只重建顺序变化后的同级项，而非整棵树。
        if (firstDifference !== -1)
          oldChildren.slice(firstDifference).forEach(menu => remove.add(menu.id));
      }
      for (const menu of registered) {
        const replacement = next.get(menu.id);
        if (!replacement || (menu.type || 'normal') !== (replacement.type || 'normal'))
          remove.add(menu.id);
        if (menu.parentId && remove.has(String(menu.parentId))) remove.add(menu.id);
      }
      // remove(parent) 已经递归移除子项，不能再重复调用子项。
      for (const menu of registered) {
        if (remove.has(menu.id) && !(menu.parentId && remove.has(String(menu.parentId))))
          await browser.contextMenus.remove(menu.id);
      }
      for (const menu of menus) {
        const old = previous.get(menu.id);
        if (!old || remove.has(menu.id)) {
          await new Promise<void>((resolve, reject) => {
            browser.contextMenus.create(menu, () => {
              const error = browser.runtime.lastError;
              if (error) reject(new Error(error.message));
              else resolve();
            });
          });
        } else if (!isEqual(old, menu)) {
          // 重传 parentId 会让 Chrome 把子项移到同级末尾，打断展开中的菜单。
          const properties = Object.fromEntries(
            Object.entries(menu).filter(
              ([key, value]) =>
                key !== 'id' && !isEqual(value, old[key as keyof NativeMenu]),
            ),
          );
          for (const key of ['enabled', 'visible'] as const) {
            if ((old[key] ?? true) !== (menu[key] ?? true))
              properties[key] = menu[key] ?? true;
          }
          if (Object.keys(properties).length)
            await browser.contextMenus.update(menu.id, properties);
        }
      }
      await browser.storage.session.set({ [registryKey]: menus });
      registered = menus;
    } catch (error) {
      // 部分 API 已成功时，下次重新读取定义并重新注册，避免缓存伪装成成功。
      registered = undefined;
      await browser.storage.session.remove(registryKey);
      throw error;
    }
  };
}
