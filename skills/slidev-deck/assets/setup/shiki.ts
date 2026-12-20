// High-contrast themes keep every token above WCAG 4.5:1 on the preset panels (the default Shiki themes fail the audit).
export default () => ({
  themes: { dark: 'github-dark-high-contrast', light: 'github-light-high-contrast' },
})
