import styled from "styled-components"

export const Page = styled.main`
  display: grid;
  gap: 1.25rem;
  max-width: 1180px;
  margin: 0 auto;
  padding: 2rem;

  @media (max-width: 720px) {
    padding: 1rem;
  }
`

export const PageHeader = styled.header`
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: end;

  @media (max-width: 760px) {
    display: grid;
  }
`

export const TitleGroup = styled.div`
  display: grid;
  gap: 0.25rem;
`

export const Title = styled.h1`
  margin: 0;
  color: var(--color-text);
  font-size: 1.75rem;
  line-height: 1.15;
`

export const Subtitle = styled.p`
  margin: 0;
  color: var(--color-muted);
`

export const HeaderActions = styled.div`
  display: grid;
  grid-template-columns: minmax(12rem, 18rem) auto;
  gap: 0.75rem;
  align-items: end;

  @media (max-width: 520px) {
    grid-template-columns: 1fr;
  }
`

export const Panel = styled.section`
  background: var(--color-panel);
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: var(--shadow-card);
`

export const PanelTitle = styled.h2`
  margin: 0 0 1rem;
  font-size: 1.125rem;
  line-height: 1.2;
`

export const Form = styled.form`
  display: grid;
  gap: 0.75rem;
`

export const Field = styled.label`
  display: grid;
  gap: 0.35rem;
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--color-text);
`

export const Input = styled.input`
  width: 100%;
  min-height: 2.5rem;
  border: 1px solid #cbd5df;
  border-radius: 8px;
  padding: 0.625rem 0.75rem;
  font: inherit;
  color: var(--color-text);
  background: var(--color-panel);

  &:focus {
    outline: 2px solid var(--color-primary-strong);
    outline-offset: 1px;
    border-color: var(--color-primary-strong);
  }
`

export const Select = styled.select`
  width: 100%;
  min-height: 2.5rem;
  border: 1px solid #cbd5df;
  border-radius: 8px;
  padding: 0.625rem 0.75rem;
  font: inherit;
  color: var(--color-text);
  background: var(--color-panel);

  &:focus {
    outline: 2px solid var(--color-primary-strong);
    outline-offset: 1px;
    border-color: var(--color-primary-strong);
  }
`

export const Button = styled.button`
  min-height: 2.5rem;
  border: 0;
  border-radius: 8px;
  padding: 0.75rem 1rem;
  font: inherit;
  font-weight: 800;
  color: var(--color-primary-contrast);
  background: var(--color-primary);
  cursor: pointer;

  &:focus-visible {
    outline: 3px solid var(--color-primary-strong);
    outline-offset: 2px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }
`

export const EmptyText = styled.p`
  margin: 0;
  color: var(--color-muted);
  line-height: 1.5;
`

export const Alert = styled.div<{ readonly $tone: "error" | "success" }>`
  border: 1px solid ${({ $tone }) => ($tone === "error" ? "#b84b61" : "#5a8e80")};
  border-radius: 8px;
  padding: 0.875rem 1rem;
  color: ${({ $tone }) => ($tone === "error" ? "#5f1123" : "#123d34")};
  background: ${({ $tone }) => ($tone === "error" ? "#fff0f3" : "#edf9f5")};
  font-weight: 700;
`
