/* Sorting algorithms that record every step, so a page can replay them.
   Each run returns the steps, the comparison and swap counts, and the
   sorted array. Works in the browser (window.Sorts) and in Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Sorts = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function makeRun(values) {
    var a = values.slice();
    var steps = [];
    var comparisons = 0;
    var swaps = 0;
    var writes = 0;

    return {
      compare: function (i, j) {
        comparisons += 1;
        steps.push(['c', i, j]);
        return a[i] - a[j];
      },
      swap: function (i, j) {
        if (i === j) return;
        var temporary = a[i];
        a[i] = a[j];
        a[j] = temporary;
        swaps += 1;
        steps.push(['s', i, j]);
      },
      write: function (i, value) {
        a[i] = value;
        writes += 1;
        steps.push(['w', i, value]);
      },
      values: function () { return a; },
      steps: function () { return steps; },
      counts: function () {
        return { comparisons: comparisons, swaps: swaps, writes: writes };
      }
    };
  }

  function bubbleSort(values) {
    var run = makeRun(values);
    var a = run.values();
    for (var end = a.length - 1; end > 0; end -= 1) {
      var swapped = false;
      for (var i = 0; i < end; i += 1) {
        if (run.compare(i, i + 1) > 0) {
          run.swap(i, i + 1);
          swapped = true;
        }
      }
      if (!swapped) break;
    }
    return run;
  }

  function insertionSort(values) {
    var run = makeRun(values);
    var a = run.values();
    for (var i = 1; i < a.length; i += 1) {
      var j = i;
      while (j > 0 && run.compare(j - 1, j) > 0) {
        run.swap(j - 1, j);
        j -= 1;
      }
    }
    return run;
  }

  function selectionSort(values) {
    var run = makeRun(values);
    var a = run.values();
    for (var i = 0; i < a.length - 1; i += 1) {
      var smallest = i;
      for (var j = i + 1; j < a.length; j += 1) {
        if (run.compare(j, smallest) < 0) smallest = j;
      }
      if (smallest !== i) run.swap(i, smallest);
    }
    return run;
  }

  function mergeSort(values) {
    var run = makeRun(values);
    var a = run.values();

    function merge(left, middle, right) {
      var leftPart = a.slice(left, middle + 1);
      var rightPart = a.slice(middle + 1, right + 1);
      var i = 0;
      var j = 0;
      var target = left;
      while (i < leftPart.length && j < rightPart.length) {
        run.compare(left + i, middle + 1 + j);
        if (leftPart[i] <= rightPart[j]) {
          run.write(target, leftPart[i]);
          i += 1;
        } else {
          run.write(target, rightPart[j]);
          j += 1;
        }
        target += 1;
      }
      while (i < leftPart.length) {
        run.write(target, leftPart[i]);
        i += 1;
        target += 1;
      }
      while (j < rightPart.length) {
        run.write(target, rightPart[j]);
        j += 1;
        target += 1;
      }
    }

    function sort(left, right) {
      if (left >= right) return;
      var middle = Math.floor((left + right) / 2);
      sort(left, middle);
      sort(middle + 1, right);
      merge(left, middle, right);
    }

    sort(0, a.length - 1);
    return run;
  }

  function quickSort(values) {
    var run = makeRun(values);
    var a = run.values();

    function partition(low, high) {
      var pivot = a[high];
      var boundary = low;
      for (var i = low; i < high; i += 1) {
        run.compare(i, high);
        if (a[i] < pivot) {
          run.swap(i, boundary);
          boundary += 1;
        }
      }
      run.swap(boundary, high);
      return boundary;
    }

    function sort(low, high) {
      if (low >= high) return;
      var pivotIndex = partition(low, high);
      sort(low, pivotIndex - 1);
      sort(pivotIndex + 1, high);
    }

    sort(0, a.length - 1);
    return run;
  }

  var ALGORITHMS = {
    bubble: { label: 'Bubble sort', sort: bubbleSort, note: 'Compares neighbours and swaps them; stops early when a pass makes no swap.' },
    insertion: { label: 'Insertion sort', sort: insertionSort, note: 'Walks each value left until it is in place.' },
    selection: { label: 'Selection sort', sort: selectionSort, note: 'Finds the smallest remaining value and swaps it forward.' },
    merge: { label: 'Merge sort', sort: mergeSort, note: 'Splits in half, sorts each half, merges them back.' },
    quick: { label: 'Quick sort', sort: quickSort, note: 'Partitions around the last value, then sorts each side.' }
  };

  function run(name, values) {
    if (!ALGORITHMS[name]) throw new Error('unknown algorithm: ' + name);
    var result = ALGORITHMS[name].sort(values);
    return {
      algorithm: name,
      steps: result.steps(),
      counts: result.counts(),
      sorted: result.values().slice(),
      input: values.slice()
    };
  }

  return {
    algorithms: ALGORITHMS,
    names: Object.keys(ALGORITHMS),
    run: run
  };
});
