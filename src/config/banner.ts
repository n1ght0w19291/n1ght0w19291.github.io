// Home hero images: one per theme. Leave `src` empty to use the built-in pattern instead.
// `position` is the CSS background-position that decides which part of the image survives the crop
// (the banner is 2:1 on phones and up to 4.5:1 on wide screens).
// `credit` shows a small attribution pill; always credit artwork you did not make.
// `srcSmall` (optional) is a smaller copy, about 1200px wide, used below 640px to save bandwidth on phones.
//
// Example:
//   light: {
//     src: '/banner/banner-light.webp',
//     srcSmall: '/banner/banner-light-1200.webp',
//     position: 'center 60%',
//     credit: { text: 'Artist name', url: 'https://example.com/artwork' },
//   },
export const BANNER_CONFIG: {
  light: { src: string; srcSmall?: string; position?: string; credit?: { text: string; url?: string } };
  dark: { src: string; srcSmall?: string; position?: string; credit?: { text: string; url?: string } };
} = {
  light: { src: '' },
  dark: { src: '' },
};
