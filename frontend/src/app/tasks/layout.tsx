"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { ReactNode } from "react"
import styled from "styled-components"

type Props = {
  readonly children: ReactNode
}

const navItems = [
  { href: "/tasks", label: "Histórico" },
  { href: "/tasks/reconcile", label: "Conciliar" },
  { href: "/tasks/setup", label: "Datos base" },
]

const Shell = styled.div`
  min-height: 100vh;
  background: var(--color-page);
`

const TopBar = styled.header`
  background: var(--color-panel);
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.06);
`

const TopBarInner = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: center;
  max-width: 1180px;
  margin: 0 auto;
  padding: 1rem 2rem;

  @media (max-width: 720px) {
    display: grid;
    padding: 1rem;
  }
`

const Brand = styled(Link)`
  display: grid;
  gap: 0.1rem;
  min-width: 12rem;
`

const BrandTitle = styled.strong`
  color: var(--color-text);
  font-size: 1rem;
`

const BrandSubtitle = styled.span`
  color: var(--color-muted);
  font-size: 0.8125rem;
`

const Nav = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`

const NavLink = styled(Link)<{ readonly $active: boolean }>`
  border-radius: 8px;
  padding: 0.625rem 0.875rem;
  color: ${({ $active }) => ($active ? "var(--color-primary-contrast)" : "var(--color-text)")};
  background: ${({ $active }) => ($active ? "var(--color-primary)" : "var(--color-panel)")};
  font-size: 0.875rem;
  font-weight: 800;

  &:focus-visible {
    outline: 3px solid var(--color-primary-strong);
    outline-offset: 2px;
  }
`

export default function TasksLayout({ children }: Props): JSX.Element {
  const pathname = usePathname()

  return (
    <Shell>
      <TopBar>
        <TopBarInner>
          <Brand href="/tasks">
            <BrandTitle>Conciliación de arriendos</BrandTitle>
            <BrandSubtitle>Pagos, cobros y saldo a favor</BrandSubtitle>
          </Brand>
          <Nav aria-label="Navegación del módulo">
            {navItems.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                $active={pathname === item.href}
                aria-current={pathname === item.href ? "page" : undefined}
              >
                {item.label}
              </NavLink>
            ))}
          </Nav>
        </TopBarInner>
      </TopBar>
      {children}
    </Shell>
  )
}
