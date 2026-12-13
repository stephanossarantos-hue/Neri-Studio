'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { toPlaceXml } = require('./place-xml');

const project = {
  version: 1,
  roots: [{
    cls: 'Workspace', name: 'Workspace', p: {}, kids: [{
      cls: 'Part', name: 'Test & Part', p: {
        Size: [4, 1, 2], Position: [0, 0.5, 0], Orientation: [0, 0, 0],
        Color: '#a3a2a5', Shape: 'Block', Material: 'Plastic',
        Anchored: true, CanCollide: true, Transparency: 0, Reflectance: 0
      }, kids: []
    }]
  }]
};

test('exports supported parts and escapes instance names', () => {
  const xml = toPlaceXml(project);
  assert.match(xml, /<roblox version="4">/);
  assert.match(xml, /<Item class="Workspace" referent="RBX0">/);
  assert.match(xml, /<string name="Name">Test &amp; Part<\/string>/);
  assert.match(xml, /<bool name="Anchored">true<\/bool>/);
  assert.match(xml, /<Vector3 name="size"><X>4<\/X><Y>1<\/Y><Z>2<\/Z><\/Vector3>/);
});

test('rejects invalid project data and unsupported object classes', () => {
  assert.throws(() => toPlaceXml({ version: 1, roots: [] }), /Workspace/);
  const unsupported = structuredClone(project);
  unsupported.roots[0].kids[0].cls = 'Unsupported';
  assert.throws(() => toPlaceXml(unsupported), /does not support/);
});

test('exports wedge parts using the Roblox WedgePart class', () => {
  const wedge = structuredClone(project);
  wedge.roots[0].kids[0].p.Shape = 'Wedge';
  const xml = toPlaceXml(wedge);
  assert.match(xml, /<Item class="WedgePart"/);
  assert.doesNotMatch(xml, /name="Shape"/);
});

test('preserves script text without breaking CDATA boundaries', () => {
  const scripted = structuredClone(project);
  scripted.roots[0].kids = [{
    cls: 'Script', name: 'Server Script', p: { Source: 'print("]]>")', Disabled: false }, kids: []
  }];
  const xml = toPlaceXml(scripted);
  assert.match(xml, /<!\[CDATA\[print\("]]\]\]><!\[CDATA\[>"\)\]\]>/);
});
