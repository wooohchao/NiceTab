import { Button } from 'antd';
import styled from 'styled-components';
import { useIntlUtls } from '~/entrypoints/common/hooks/global';

const StyledTemplates = styled.div`
  @layer woootab-legacy {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-top: 12px;
    .nicetab-btn {
      height: 40px;
      min-height: 40px;
      padding: 8px 12px;
      border-radius: 4px;
      font-size: 14px;
      line-height: 24px;
      color: var(--workspace-muted, #616875);
      border-color: var(--workspace-line, #e5e2eb);
      background: var(--workspace-canvas, #faf9fc);
      box-shadow: none;
    }
  }
`;
export default function QuickActions({ onChange }: { onChange: (type: string) => void }) {
  const { $fmt } = useIntlUtls();
  return (
    <StyledTemplates
      className="settings-quick-actions"
      role="group"
      aria-label={$fmt('common.quickAction')}
    >
      <Button onClick={() => onChange('{{url}} | {{title}}')}>
        {$fmt('common.url')} | {$fmt('common.title')}
      </Button>
      <Button onClick={() => onChange('{{title}}: {{url}}')}>
        {$fmt('common.title')}: {$fmt('common.url')}
      </Button>
      <Button onClick={() => onChange('[{{title}}]({{url}})')}>
        [{$fmt('common.title')}]({$fmt('common.url')})
      </Button>
    </StyledTemplates>
  );
}
