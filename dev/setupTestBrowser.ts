// jsdom does not evaluate media queries. Tests start in a regular browser tab.
Object.defineProperty(window, 'matchMedia', {
  configurable: true,
  value: (media: string): MediaQueryList => Object.assign(new EventTarget(), {
    media,
    matches: false,
    // eslint-disable-next-line no-null/no-null -- MediaQueryList starts without a listener.
    onchange: null,
    addListener() {},
    removeListener() {},
  }),
});
