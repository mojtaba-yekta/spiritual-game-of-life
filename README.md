[![github pages](https://github.com/mojtaba-yekta/spiritual-game-of-life/actions/workflows/github-pages.yml/badge.svg)](https://github.com/mojtaba-yekta/spiritual-game-of-life/actions/workflows/github-pages.yml)

# Spiritual Game of Life

Conway's Game of Life, where cells can leave a memory behind when they die.

[demo](https://mojtaba-yekta.github.io/spiritual-game-of-life/)

This is a fork of [krikchaip/game-of-life](https://github.com/krikchaip/game-of-life).

## What's different from the original

- **Memories of the past**: an optional mode that colors each spot by how many times a cell has died there.
- **New colors**: a dark grid with light gray living cells, instead of light green cells on a light background.
- **GitHub Pages**: every push to `master` builds and deploys the app.

## Overview

> _"The Game of Life, also known simply as Life, is a cellular automaton devised by the British mathematician John Horton Conway in 1970.
> \- Wikipedia"_

This game has no player. The only thing you need to do is provide an initial state to a grid. Each cell can be either live (on) or dead (off), and the next state for each cell is calculated with these rules.

1. Any living cell with less than two neighbors dies, as if by solitude.
2. Any living cell with more than three neighbors dies, as if by overpopulation.
3. Any dead(empty) cell with exactly three living neighbors becomes alive, as if by reproduction.

## Memories of the past

Use the `memories: off` / `memories: on` button to toggle this mode. It is off by default.

While it is on, each death brightens the spot where it happened. The color starts at the dark grid background and moves through blue towards white as more cells die in the same place. Living cells are drawn on top of the memories.

Memories are only for display and never affect the rules above. They are cleared when you turn the mode off, press `seed`, or choose another pattern.

## Approach

### Each living cell represents a single HTML `<div>` element

Intuitively, many people may try to fill all the spaces with divs and using nested array to track each cell state. Which I think it's a little bit too slow to render on each update, but going to use a full-blown canvas or WebGL to solve this problem seems like overkill to me, so why not to try representing each living cell to a single element?

Memories work the same way: only spots where a cell has died get an extra `<div>`.

### Using CSS Grid to manage cell positions

With `grid-row` and `grid-column` property. You can easily manipulate any cell's position.

## Development

Requires Node.js 18 or newer and [pnpm](https://pnpm.io). The pnpm version is set in `package.json`.

```sh
pnpm install   # install dependencies
pnpm start     # run locally at http://localhost:3000
pnpm test      # run the tests in watch mode
pnpm validate  # check formatting, types and tests
pnpm build     # build for production into dist/
```

## Improvement

- [ ] highlight on each cell when hover
- [ ] click to edit cell on the grid
- [ ] custom game rule

## Credits

Original game by [krikchaip](https://github.com/krikchaip), released under the [MIT License](LICENSE).
