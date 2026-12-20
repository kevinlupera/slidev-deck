// Monaco (code editor and {monaco-run}) at 16px: the default 11.5px fails the 14px floor of `pnpm shoot`.
export default () => ({
  editorOptions: { fontSize: 16 },
})
