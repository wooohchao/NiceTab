// @vitest-environment happy-dom
import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';
import useMoveTo from '../hooks/moveTo';

it('单卡移动保留来源分类和标签，供移动弹窗定位原分组', () => {
  const { result } = renderHook(useMoveTo);
  const source = {
    sourceTagId: 'source-tag',
    groupId: 'source-group',
    tabs: [{ tabId: 'tab-1', title: 'Example', url: 'https://example.test' }],
  };
  act(() => result.current.openModal(source));
  expect(result.current.modalVisible).toBe(true);
  expect(result.current.moveData).toEqual(source);
});
