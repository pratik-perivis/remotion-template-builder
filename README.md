# test-webpack

Remotion compositions bundled as standalone singlefile HTML via webpack.

## Setup

```bash
npm install
```

## Dev server

```bash
npm run dev
# open http://localhost:5173/comp1.html
```

## Production build

```bash
npm run build
# outputs dist/comp1.html — fully standalone, no external dependencies
```

## Preview build output

```bash
npm run preview
# open http://localhost:3000/comp1.html
```

## Adding a new composition

1. Create `src/compositions/CompN.tsx`
2. Create `src/entries/compN.tsx` (copy comp1.tsx, swap the component)
3. Run `npm run build` — webpack auto-discovers the new entry
