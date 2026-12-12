import styled from 'styled-components';
const StyledBrand = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 17px;
  letter-spacing: -0.5px;
  color: inherit;
  white-space: nowrap;
  img {
    flex-shrink: 0;
  }
  strong {
    font-weight: 650;
  }
`;
export default function Brand() {
  return (
    <StyledBrand className="workspace-brand">
      <img src="/icon/woootab.svg" alt="" width={32} height={32} />
      <strong>woootab</strong>
    </StyledBrand>
  );
}
