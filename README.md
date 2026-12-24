# sorting-visualizer

A single page that animates five sorting algorithms and counts the work they do.

No framework, no build step, no dependencies: `index.html` and `sorts.js`, opened in a browser.

## What it does

- Five algorithms: bubble, insertion, selection, merge and quick sort.
- Bars are drawn to scale and replayed step by step: compared pairs turn orange, the array is swapped or overwritten in place, and the finished bars turn green.
- Comparisons, swaps and writes are counted live while the sort runs, plus how far through the recorded steps the animation is.
- Controls for the algorithm, the number of values (8 to 120) and the speed (1 to 40 recorded steps per frame). "New values" reshuffles.
- With the system "reduce motion" setting on, the sort runs to completion immediately instead of animating.

`sorts.js` records every comparison, swap and write as a step, so the same run can be replayed, counted and checked. It works in the browser (`window.Sorts`) and in Node (`require('./sorts.js')`).

## How to run

Open `index.html` in a browser. That is the whole install.

```bash
# optional: the logic self-check, no dependencies
node test_sorts.js

# optional: the page self-check, needs jsdom
npm install jsdom
node test_page.js
```

## Example output

`sorts.js` from Node, on the same 40 values in a fixed order:

```js
const Sorts = require('./sorts.js');
const input = [42,17,93,8,61,25,74,3,88,51,36,69,12,97,44,21,58,83,6,71,
               30,55,19,64,91,27,48,76,14,39,85,62,9,53,32,80,23,67,46,99];
for (const name of Sorts.names) console.log(name, Sorts.run(name, input).counts);
```

Real output:

```
algorithm       comparisons  swaps  writes
bubble                735     358       0
insertion             394     358       0
selection             780      36       0
merge                 170       0     216
quick                 205      74       0
```

Sorted result: `3,6,8,9,12,14,17,19,21,23,25,27,30,32,36,39,42,44,46,48,51,53,55,58,61,62,64,67,69,71,74,76,80,83,85,88,91,93,97,99`

What the numbers show on this input: selection sort makes the most comparisons but only 36 swaps, merge sort makes the fewest comparisons and does its work in writes instead of swaps, and bubble sort makes about three and a half times as many comparisons as quick sort for the same result.

## What the tests check

`test_sorts.js` (Node, no dependencies) runs all five algorithms over 11 inputs, including empty, one element, all-equal, already sorted, reversed, and two random arrays of 40 and 120 values. For every pair it asserts:

- the returned sorted array equals `input.sort()`;
- replaying the recorded steps onto a copy of the input also ends sorted, so the animation really shows the algorithm;
- the caller's array was not modified;
- the comparison, swap and write counters equal the number of recorded steps of each kind;
- a reversed 5-element array takes exactly 10 comparisons in bubble, selection and insertion sort;
- bubble sort does less work on already sorted input than on reversed input;
- an unknown algorithm name throws.

`test_page.js` (jsdom) loads `index.html`, runs all five algorithms through the real page, and asserts the bars end in ascending order and the counters update.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page: layout, styles and the replay loop. |
| `sorts.js` | The five algorithms, recording comparisons, swaps and writes. |
| `test_sorts.js` | Self-check for the algorithms. |
| `test_page.js` | Self-check for the page. |

## Limits

- The algorithms are the textbook versions, not tuned: quick sort takes the last value as pivot, merge sort uses a temporary copy per merge.
- Values are drawn as bar heights, so very large arrays (over 120) would be unreadable rather than slow.
