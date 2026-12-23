export function buildMap(body) {
  const paths = {},
    paints = {},
    values = {},
    output = [];
  let combined = '';
  const palette = ['#182531', '#a6bbc6', '#465766', '#386c72'];
  const box = ([x, y, u, v]) => 'M' + x + ' ' + y + 'H' + u + 'V' + v + 'H' + x + 'Z';
  for (let line of body.split('b_(')[0].split(/\n|\}if/)) {
    line = line.replace(/\w+\.\$1\(([\d.]+)\)/g, '$1');
    let m;
    if ((m = line.match(/(\w+)=A\.V\(/))) paths[m[1]] = '';
    if ((m = line.match(/^(\w+)=([\d.]+)$/))) values[m[1]] = Number(m[2]);
    if ((m = line.match(/(\w+)\.h\(new A\.(ab|b)\(([\d.]+),([\d.]+)\)/)))
      paths[m[1]] += (m[2] === 'ab' ? 'M' : 'L') + m[3] + ' ' + m[4];
    if ((m = line.match(/(\w+)\.h\(new A\.aC/))) paths[m[1]] += 'Z';
    if ((m = line.match(/(\w+)\.h\(new A\.aS\((\w+),/))) paths[m[1]] += paths[m[2]];
    if ((m = line.match(/(\w+)\.(?:HM|jf)\(new A\.a\((\w+),(\w+)\)/)))
      paths[m[1]] += 'L' + values[m[2]] + ' ' + values[m[3]];
    const nums = [...line.matchAll(/(?<=[,(])([\d.]+)(?=[,)])/g)].map((a) => Number(a[1]));
    if ((m = line.match(/(\w+)\.h\(new A\.dN/)) && nums.length === 4) paths[m[1]] += box(nums);
    if ((m = line.match(/(\w+)=A\.aj\(\)/))) paints[m[1]] = { color: '#86a2ad', width: 1 };
    if ((m = line.match(/^(\w+)\.b=B\.(R|am)$/)) && paints[m[1]]) paints[m[1]].stroke = m[2] === 'R';
    if ((m = line.match(/^(\w+)\.c=([\d.]+)$/)) && paints[m[1]]) paints[m[1]].width = m[2];
    if ((m = line.match(/^(\w+)\.r=\w+\[(\d)\]\.gt/)) && paints[m[1]])
      paints[m[1]].color = palette[m[2]] ?? '#78909c';
    if ((m = line.match(/\.ad\((\w+),(\w+)\)/))) combined = paths[m[1]];
    else if (line.includes('.M(') && nums.length === 4) combined = box(nums);
    else if (line.includes('.aq(') && nums.length === 4)
      combined = 'M' + nums.slice(0, 2).join(' ') + 'L' + nums.slice(2).join(' ');
    else if (line.includes('.bE(') && nums.length === 3) {
      const [x, y, r] = nums;
      combined =
        'M' +
        (x - r) +
        ' ' +
        y +
        'a' +
        r +
        ' ' +
        r +
        ' 0 1 0 ' +
        2 * r +
        ' 0a' +
        r +
        ' ' +
        r +
        ' 0 1 0 ' +
        -2 * r +
        ' 0';
    } else continue;
    const style =
      paints[
        line
          .match(/,(\w+)\)/g)
          ?.at(-1)
          ?.slice(1, -1)
      ];
    if (!style || !combined) continue;
    output.push(
      '<path d="' +
        combined +
        '" ' +
        (style.stroke
          ? 'fill="none" stroke="' + style.color + '" stroke-width="' + style.width + '"'
          : 'fill="' + style.color + '" fill-rule="evenodd"') +
        '/>',
    );
  }
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">' + output.join('\n') + '</svg>';
  if (/undefined|NaN/.test(svg) || !svg.includes('fill="#465766"')) throw Error('Invalid map geometry');
  return svg;
}
