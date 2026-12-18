import { registerHooks } from 'node:module';

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.css')) {
      return {
        format: 'module',
        shortCircuit: true,
        source:
          'export default new Proxy({}, { get(_target, prop) { return typeof prop === "string" ? prop : ""; } });\n',
      };
    }

    return nextLoad(url, context);
  },
});
