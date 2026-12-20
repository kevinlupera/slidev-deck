// Python runner for ```python {monaco-run}: Pyodide (CPython on WebAssembly) in the browser, loaded on the first run.
// Each run gets fresh globals and returns stdout, stderr and the error message as text. Imports of Pyodide packages
// (numpy, pandas...) are installed on demand; pure-Python wheels are not (use micropip in the snippet).
// ponytail: pinned CDN version and network needed at the first run (about 10 MB); bundle pyodide locally for offline talks.
const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/'
let lines: string[] = []
let ready: Promise<any> | undefined
const load = () => (ready ??= import(/* @vite-ignore */ `${PYODIDE}pyodide.mjs`)
  .then(m => m.loadPyodide({ indexURL: PYODIDE, stdout: (l: string) => lines.push(l), stderr: (l: string) => lines.push(l) })))

export default () => ({
  async python(code: string) {
    lines = []
    try {
      const py = await load()
      await py.loadPackagesFromImports(code)
      await py.runPythonAsync(code, { globals: py.globals.get('dict')() })
    } catch (e) {
      lines.push(String((e as Error)?.message ?? e))
    }
    return { text: lines.join('\n') }
  },
})
