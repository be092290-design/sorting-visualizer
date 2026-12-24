/* Self-check for sorts.js. Run: node test_sorts.js */

const assert = require('assert');
const Sorts = require('./sorts.js');

let checks = 0;
function ok(message) {
  checks += 1;
  console.log('ok   ' + message);
}

function replay(input, steps) {
  const array = input.slice();
  for (const step of steps) {
    const [kind, a, b] = step;
    if (kind === 's') {
      const temporary = array[a];
      array[a] = array[b];
      array[b] = temporary;
    } else if (kind === 'w') {
      array[a] = b;
    } else if (kind !== 'c') {
      throw new Error('unknown step ' + kind);
    }
  }
  return array;
}

function randomArray(length, seed) {
  let state = seed;
  const values = [];
  for (let i = 0; i < length; i += 1) {
    state = (state * 1103515245 + 12345) % 2147483648;
    values.push(1 + (state % 100));
  }
  return values;
}

const cases = [
  [],
  [1],
  [2, 1],
  [1, 2],
  [5, 5, 5],
  [3, 1, 2],
  [9, 8, 7, 6, 5, 4, 3, 2, 1],
  [1, 2, 3, 4, 5, 6, 7, 8, 9],
  [4, 2, 9, 1, 7, 3, 8, 6, 5],
  randomArray(40, 7),
  randomArray(120, 21)
];

for (const name of Sorts.names) {
  for (const input of cases) {
    const result = Sorts.run(name, input);
    const expected = input.slice().sort((a, b) => a - b);
    assert.deepStrictEqual(result.sorted, expected,
      name + ' sorted output is wrong for ' + JSON.stringify(input));
    assert.deepStrictEqual(replay(input, result.steps), expected,
      name + ' replay of the steps does not end sorted');
    assert.deepStrictEqual(result.input, input, name + ' changed the caller array');

    const counted = { comparisons: 0, swaps: 0, writes: 0 };
    for (const step of result.steps) {
      if (step[0] === 'c') counted.comparisons += 1;
      if (step[0] === 's') counted.swaps += 1;
      if (step[0] === 'w') counted.writes += 1;
    }
    assert.deepStrictEqual(result.counts, counted, name + ' counters do not match the steps');
    if (input.length > 1) {
      assert.ok(result.counts.comparisons > 0, name + ' made no comparisons');
    }
    const alreadySorted = input.every((value, index) => index === 0 || input[index - 1] <= value);
    if (input.length > 1 && name !== 'merge' && !alreadySorted) {
      assert.ok(result.counts.swaps > 0, name + ' made no swaps');
    }
  }
  ok(name + ' sorts, replays and counts correctly on ' + cases.length + ' inputs');
}

const reversed = [5, 4, 3, 2, 1];
assert.strictEqual(Sorts.run('bubble', reversed).counts.comparisons, 10);
assert.strictEqual(Sorts.run('selection', reversed).counts.comparisons, 10);
assert.strictEqual(Sorts.run('insertion', reversed).counts.comparisons, 10);
ok('reversed 5 values take 10 comparisons in bubble, selection and insertion');

const sortedInput = [1, 2, 3, 4, 5, 6, 7, 8];
const reversedInput = [8, 7, 6, 5, 4, 3, 2, 1];
assert.ok(
  Sorts.run('bubble', sortedInput).counts.comparisons <
  Sorts.run('bubble', reversedInput).counts.comparisons,
  'bubble sort should do less work on sorted input'
);
ok('bubble sort does less work on already sorted input');

let unknownThrew = false;
try {
  Sorts.run('bogosort', [1, 2]);
} catch (error) {
  unknownThrew = true;
}
assert.ok(unknownThrew);
ok('unknown algorithm name is rejected');

console.log('');
console.log(checks + ' checks passed');
