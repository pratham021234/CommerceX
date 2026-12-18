import { registerHooks } from 'node:module';
import { URL } from 'node:url';
import * as React from 'react';

globalThis.React = React;

const NEXT_LINK_STUB_URL = new URL('./__next_link_stub.mjs', import.meta.url).href;
const NEXT_IMAGE_STUB_URL = new URL('./__next_image_stub.mjs', import.meta.url).href;
const NEXT_NAVIGATION_STUB_URL = new URL('./__next_navigation_stub.mjs', import.meta.url).href;

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'next/link') {
      return { url: NEXT_LINK_STUB_URL, shortCircuit: true };
    }
    if (specifier === 'next/image') {
      return { url: NEXT_IMAGE_STUB_URL, shortCircuit: true };
    }
    if (specifier === 'next/navigation') {
      return { url: NEXT_NAVIGATION_STUB_URL, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url === NEXT_LINK_STUB_URL) {
      return {
        format: 'module',
        shortCircuit: true,
        source: `
          import { createElement } from 'react';
          export default function Link({ href, children, ...rest }) {
            return createElement('a', { href: typeof href === 'string' ? href : '', ...rest }, children);
          }
        `,
      };
    }
    if (url === NEXT_IMAGE_STUB_URL) {
      return {
        format: 'module',
        shortCircuit: true,
        source: `
          import { createElement } from 'react';
          export default function Image({ src, alt, preload: _preload, priority: _priority, fill: _fill, loader: _loader, quality: _quality, placeholder: _placeholder, blurDataURL: _blurDataURL, unoptimized: _unoptimized, overrideSrc: _overrideSrc, ...rest }) {
            return createElement('img', { src: typeof src === 'string' ? src : '', alt, ...rest });
          }
        `,
      };
    }
    if (url === NEXT_NAVIGATION_STUB_URL) {
      return {
        format: 'module',
        shortCircuit: true,
        source: `
          export function useRouter() {
            return { replace() {}, push() {}, refresh() {} };
          }
          export function usePathname() {
            return '/';
          }
          export function useSearchParams() {
            return new URLSearchParams();
          }
          export function notFound() {
            throw new Error('NEXT_NOT_FOUND');
          }
        `,
      };
    }
    return nextLoad(url, context);
  },
});
