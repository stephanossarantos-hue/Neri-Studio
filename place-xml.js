'use strict';

const ROOT_SERVICES = new Set([
  'Workspace', 'Players', 'Lighting', 'MaterialService', 'ReplicatedFirst',
  'ReplicatedStorage', 'ServerScriptService', 'ServerStorage', 'StarterGui',
  'StarterPack', 'StarterPlayer', 'Teams', 'SoundService', 'TextChatService'
]);
const CHILD_CLASSES = new Set([
  'Part', 'Model', 'Folder', 'Script', 'LocalScript', 'ModuleScript', 'PointLight',
  'Camera', 'Terrain'
]);
const xmlSafeText = value => {
  const text = String(value);
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text)) throw new Error('Experience contains invalid XML text.');
  return text;
};
const escapeXml = value => xmlSafeText(value).replace(/[<>&"']/g, c => ({
    '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;'
  }[c]));
const finite3 = value => Array.isArray(value) && value.length === 3 && value.every(Number.isFinite);
const scalar = n => Number(n).toString();

function partProperties(node) {
  const p = node.p || {};
  const size = p.Size, position = p.Position, orientation = p.Orientation;
  if (!finite3(size) || size.some(n => n <= 0) || !finite3(position) || !finite3(orientation)) {
    throw new Error(`Part "${node.name}" has invalid size or transform data.`);
  }
  if (typeof p.Color !== 'string' || !/^#[\da-f]{6}$/i.test(p.Color)) {
    throw new Error(`Part "${node.name}" has an invalid color.`);
  }
  const transparency = Number(p.Transparency ?? 0), reflectance = Number(p.Reflectance ?? 0);
  if (!Number.isFinite(transparency) || transparency < 0 || transparency > 1 ||
      !Number.isFinite(reflectance) || reflectance < 0 || reflectance > 1) {
    throw new Error(`Part "${node.name}" has invalid appearance values.`);
  }
  const [x, y, z] = orientation.map(n => n * Math.PI / 180);
  const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y);
  const cz = Math.cos(z), sz = Math.sin(z);
  const r = [
    cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx,
    cx * sz, cx * cz, -sx,
    -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx
  ];
  const cframe = `<CoordinateFrame name="CFrame"><X>${scalar(position[0])}</X><Y>${scalar(position[1])}</Y><Z>${scalar(position[2])}</Z>` +
    r.map((v, i) => `<R${Math.floor(i / 3)}${i % 3}>${scalar(v)}</R${Math.floor(i / 3)}${i % 3}>`).join('') +
    '</CoordinateFrame>';
  const hex = p.Color.slice(1);
  const color = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16));
  const shape = ({ Block: 0, Ball: 1, Cylinder: 2 })[p.Shape];
  if (shape === undefined && p.Shape !== 'Wedge') throw new Error(`Part "${node.name}" has an unsupported shape.`);
  const materials = { Plastic: 256, SmoothPlastic: 272, Metal: 1088, Neon: 288, Glass: 1568, Wood: 512, Concrete: 816, Grass: 1280 };
  const properties = [
    `<bool name="Anchored">${!!p.Anchored}</bool>`,
    `<bool name="CanCollide">${p.CanCollide !== false}</bool>`,
    cframe,
    `<Color3uint8 name="Color3uint8"><R>${color[0]}</R><G>${color[1]}</G><B>${color[2]}</B></Color3uint8>`,
    `<token name="Material">${materials[p.Material] ?? materials.Plastic}</token>`,
    `<Vector3 name="size"><X>${scalar(size[0])}</X><Y>${scalar(size[1])}</Y><Z>${scalar(size[2])}</Z></Vector3>`,
    `<float name="Reflectance">${scalar(reflectance)}</float>`,
    `<float name="Transparency">${scalar(transparency)}</float>`
  ];
  if (p.Shape !== 'Wedge') properties.push(`<token name="Shape">${shape}</token>`);
  return properties.join('');
}

function itemXml(node, nextRef, depth = 0) {
  if (depth > 64) throw new Error('Experience hierarchy is too deeply nested.');
  const cls = node.cls;
  if (!ROOT_SERVICES.has(cls) && !CHILD_CLASSES.has(cls)) {
    throw new Error(`Publishing does not support "${cls}" objects yet.`);
  }
  const ref = `RBX${nextRef()}`;
  const itemClass = cls === 'Part' && node.p?.Shape === 'Wedge' ? 'WedgePart' : cls;
  const props = [`<string name="Name">${escapeXml(node.name || cls)}</string>`];
  if (cls === 'Part') props.push(partProperties(node));
  if (cls === 'Script' || cls === 'LocalScript' || cls === 'ModuleScript') {
    const source = xmlSafeText(node.p?.Source || '').replace(/\]\]>/g, ']]]]><![CDATA[>');
    props.push(`<ProtectedString name="Source"><![CDATA[${source}]]></ProtectedString>`);
    props.push(`<bool name="Disabled">${!!node.p?.Disabled}</bool>`);
  }
  const children = Array.isArray(node.kids) ? node.kids.map(child => itemXml(child, nextRef, depth + 1)).join('') : '';
  return `<Item class="${escapeXml(itemClass)}" referent="${ref}"><Properties>${props.join('')}</Properties>${children}</Item>`;
}

function toPlaceXml(project) {
  if (!project || project.version !== 1 || !Array.isArray(project.roots)) {
    throw new Error('Invalid experience data.');
  }
  const roots = project.roots.filter(node => ROOT_SERVICES.has(node?.cls));
  if (!roots.some(node => node.cls === 'Workspace')) {
    throw new Error('Experience is missing its Workspace service.');
  }
  let ref = 0;
  const xml = roots.map(node => itemXml(node, () => ref++)).join('');
  return `<?xml version="1.0" encoding="utf-8"?>\n<roblox version="4">${xml}</roblox>`;
}

module.exports = { toPlaceXml };
