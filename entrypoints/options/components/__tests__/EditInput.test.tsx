// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { afterEach, describe, expect, it, vi } from 'vitest';
import EditInput from '../EditInput';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function startEditing() {
  const save = vi.fn();
  const editing = vi.fn();
  render(
    <IntlProvider locale="en-US" messages={{ 'common.edit': 'Edit' }}>
      <EditInput value="旧名称" onValueChange={save} onEditingStatusChange={editing} />
    </IntlProvider>,
  );
  fireEvent.click(screen.getByTitle('Edit'));
  const input = screen.getByRole<HTMLInputElement>('textbox');
  fireEvent.focus(input);
  return { input, save, editing };
}

describe('重命名输入法', () => {
  it('Enter 确认中文候选时继续编辑，切换英文后仅保存最终名称', () => {
    const { input, save } = startEditing();
    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: '中文' } });
    fireEvent.keyDown(input, { key: 'Enter', code: 'Enter', isComposing: true });
    expect(save).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox')).toBe(input);
    fireEvent.compositionEnd(input, { data: '中文' });
    fireEvent.keyUp(input, { key: 'Enter', code: 'Enter' });
    fireEvent.change(input, { target: { value: '中文English' } });
    fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });
    expect(save.mock.calls).toEqual([['中文English']]);
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('compositionend 先于候选确认 Enter 时，keyCode 229 不提交', () => {
    const { input, save } = startEditing();
    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: '中文' } });
    fireEvent.compositionEnd(input, { data: '中文' });
    fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 });
    expect(save).not.toHaveBeenCalled();
    fireEvent.keyUp(input, { key: 'Enter' });
    fireEvent.keyDown(input, { key: 'Enter', keyCode: 13 });
    expect(save.mock.calls).toEqual([['中文']]);
  });

  it('组合输入中失焦，等候选结束后只提交一次最终文字', () => {
    const { input, save } = startEditing();
    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: 'zhong' } });
    fireEvent.blur(input);
    expect(save).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: '中文' } });
    fireEvent.compositionEnd(input, { data: '中文' });
    expect(save.mock.calls).toEqual([['中文']]);
  });

  it('Enter 后同一批次失焦只保存一次，用户输入的空格原样保留', () => {
    const { input, save, editing } = startEditing();
    fireEvent.change(input, { target: { value: '中文 English  项目' } });
    act(() => {
      fireEvent.keyDown(input, { key: 'Enter' });
      fireEvent.blur(input);
    });
    expect(save.mock.calls).toEqual([['中文 English  项目']]);
    expect(editing.mock.calls.filter(([status]) => status === false)).toHaveLength(1);
  });

  it('正常失焦保存一次，重新进入编辑仍可继续保存', () => {
    const { input, save } = startEditing();
    fireEvent.change(input, { target: { value: '第一次' } });
    fireEvent.blur(input);
    fireEvent.click(screen.getByTitle('Edit'));
    const nextInput = screen.getByRole<HTMLInputElement>('textbox');
    fireEvent.change(nextInput, { target: { value: '第二次' } });
    fireEvent.blur(nextInput);
    expect(save.mock.calls).toEqual([['第一次'], ['第二次']]);
  });
});

it('异步重命名等待真实回执，Enter和失焦不会重复写入，失败保留草稿可重试', async () => {
  let reject!: (error: Error) => void;
  const save = vi
    .fn()
    .mockImplementationOnce(
      () =>
        new Promise<void>((_, no) => {
          reject = no;
        }),
    )
    .mockResolvedValueOnce(undefined);
  render(
    <IntlProvider locale="en-US" messages={{ 'common.edit': 'Edit' }}>
      <EditInput value="原快照" onValueChange={save} />
    </IntlProvider>,
  );
  fireEvent.click(screen.getByTitle('Edit'));
  const input = screen.getByRole<HTMLInputElement>('textbox');
  fireEvent.change(input, { target: { value: '中文 English 新快照' } });
  fireEvent.keyDown(input, { key: 'Enter' });
  fireEvent.blur(input);
  expect(save).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('textbox')).toBe(input);
  await act(async () => reject(new Error('storage failed')));
  expect(input.value).toBe('中文 English 新快照');
  expect(input.readOnly).toBe(false);
  await act(async () => fireEvent.keyDown(input, { key: 'Enter' }));
  expect(save).toHaveBeenCalledTimes(2);
  expect(screen.queryByRole('textbox')).toBeNull();
  expect(screen.getByText('中文 English 新快照')).toBeTruthy();
});
