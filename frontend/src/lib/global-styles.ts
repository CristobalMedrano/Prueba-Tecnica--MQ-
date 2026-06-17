"use client"

import { createGlobalStyle } from "styled-components"

export const GlobalStyles = createGlobalStyle`
  :root {
    --color-primary: #00B0CA;
    --color-primary-contrast: #001217;
    --color-primary-strong: #004D5A;
    --color-page: #f8f9fb;
    --color-panel: #ffffff;
    --color-border: #e5eaf0;
    --color-text: #151a23;
    --color-muted: #3b4452;
    --shadow-card: 0 12px 24px rgba(0, 0, 0, 0.08);
  }

  * {
    box-sizing: border-box;
  }

  html,
  body {
    margin: 0;
    padding: 0;
    font-family: Inter, Arial, sans-serif;
    background: var(--color-page);
    color: var(--color-text);
  }

  button,
  input,
  select {
    font: inherit;
  }

  a {
    color: inherit;
    text-decoration: none;
  }
`
