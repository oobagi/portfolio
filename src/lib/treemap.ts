export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Squarified treemap, ported from Headroom's Treemap.swift. */
export function treemap(values: number[], width: number, height: number): Rect[] {
  const total = values.reduce((sum, value) => sum + value, 0);
  const areas = values.map((value) => (value / total) * width * height);
  const result: Rect[] = [];
  const left = { x: 0, y: 0, width, height };
  let index = 0;

  while (index < areas.length) {
    const side = Math.min(left.width, left.height);
    const worst = (end: number, sum: number) => {
      const thickness = sum / side;
      return Math.max(
        ...areas
          .slice(index, end)
          .map((area) => Math.max(thickness ** 2 / area, area / thickness ** 2)),
      );
    };

    let end = index + 1;
    let sum = areas[index];
    while (end < areas.length && worst(end + 1, sum + areas[end]) <= worst(end, sum)) {
      sum += areas[end];
      end += 1;
    }

    const thickness = sum / side;
    const wide = left.width >= left.height;
    let offset = 0;
    for (const area of areas.slice(index, end)) {
      const length = area / thickness;
      result.push(
        wide
          ? { x: left.x, y: left.y + offset, width: thickness, height: length }
          : { x: left.x + offset, y: left.y, width: length, height: thickness },
      );
      offset += length;
    }
    if (wide) {
      left.x += thickness;
      left.width -= thickness;
    } else {
      left.y += thickness;
      left.height -= thickness;
    }
    index = end;
  }
  return result;
}
