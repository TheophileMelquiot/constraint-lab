export function latinStatus(order, values) {
  const seen = new Map();
  const conflicts = new Set();
  const size = order * order;
  let filled = 0;

  for (let slot = 0; slot < size; slot += 1) {
    const value = values[slot];
    if (!value) continue;
    filled += 1;
    const row = Math.floor(slot / order);
    const col = slot % order;
    for (const key of [`r${row}:${value}`, `c${col}:${value}`]) {
      if (seen.has(key)) {
        conflicts.add(slot);
        conflicts.add(seen.get(key));
      } else {
        seen.set(key, slot);
      }
    }
  }
  return { filled, conflicts, complete: filled === size && conflicts.size === 0 };
}

export function packingStatus(sizes, capacity, bins) {
  const loads = [0, 0];
  let filled = 0;
  sizes.forEach((size, index) => {
    const bin = bins[index];
    if (bin === 1 || bin === 2) {
      loads[bin - 1] += size;
      filled += 1;
    }
  });
  return { filled, loads, complete: filled === sizes.length && loads.every((load) => load <= capacity) };
}

export function sequenceStatus(classes, windows, values) {
  const counts = classes.map(() => 0);
  const length = classes.reduce((sum, { count }) => sum + count, 0);
  const conflicts = new Set();
  const violated = [];
  let filled = 0;
  for (let slot = 0; slot < length; slot += 1) {
    const id = values[slot];
    if (id) {
      counts[id - 1] += 1;
      filled += 1;
    }
  }
  for (const { option, width, max } of windows) {
    for (let start = 0; start <= length - width; start += 1) {
      const uses = [];
      for (let i = start; i < start + width; i += 1) {
        if (classes[values[i] - 1]?.options[option]) uses.push(i);
      }
      if (uses.length > max) {
        violated.push({ option, start });
        uses.forEach((slot) => conflicts.add(slot));
      }
    }
  }
  const demandOk = counts.every((count, i) => count === classes[i].count);
  return { filled, counts, conflicts, violated, complete: filled === length && demandOk && conflicts.size === 0 };
}

export function binaryDifferentDomains(domains) {
  let current = domains.map((domain) => [...domain]);
  while (true) {
    const next = current.map((domain, i) => domain.filter((value) => current.every((other, j) => i === j || other.some((candidate) => candidate !== value))));
    if (current.every((domain, i) => domain.length === next[i].length)) return next;
    current = next;
  }
}

export function allDifferentSupports(domains) {
  const supports = domains.map(() => new Set());
  const assignment = [];
  const taken = new Set();

  function visit(index) {
    if (index === domains.length) {
      assignment.forEach((value, i) => supports[i].add(value));
      return;
    }
    for (const value of domains[index]) {
      if (taken.has(value)) continue;
      assignment[index] = value;
      taken.add(value);
      visit(index + 1);
      taken.delete(value);
    }
  }

  visit(0);
  return domains.map((domain, i) => domain.filter((value) => supports[i].has(value)));
}

export function rulerStatus(positions) {
  const marks = [...positions].sort((a, b) => a - b);
  const distances = marks.flatMap((mark, i) => marks.slice(i + 1).map((other) => other - mark)).sort((a, b) => a - b);
  const length = marks.length ? marks.at(-1) - marks[0] : 0;
  const unique = distances.length === new Set(distances).size;
  return { marks, distances, length, unique, complete: marks.length === 4 && unique };
}

export function invertPermutation(values) {
  const inverse = [];
  values.forEach((value, i) => { inverse[value - 1] = i + 1; });
  return inverse;
}

export function queenStatus(order, values) {
  const active = Array.from({ length: order * order }, (_, i) => i).filter((i) => values[i]);
  const conflicts = new Set();
  const columns = Array.from({ length: order }, () => []);
  for (const [index, slot] of active.entries()) {
    const row = Math.floor(slot / order);
    const col = slot % order;
    columns[row].push(col + 1);
    for (const other of active.slice(index + 1)) {
      const otherRow = Math.floor(other / order);
      const otherCol = other % order;
      if (row === otherRow || col === otherCol || Math.abs(row - otherRow) === Math.abs(col - otherCol)) {
        conflicts.add(slot);
        conflicts.add(other);
      }
    }
  }
  return { columns, conflicts, complete: active.length === order && conflicts.size === 0 };
}
