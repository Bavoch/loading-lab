import assert from 'node:assert/strict';
import test from 'node:test';
import { kineticLoaders } from './kinetic.js';

test('几何动效按实例绘制，共享时钟并在减弱动态和卸载时停止', () => {
  const media = new EventTarget();
  let reduced = false, preferenceReads = 0;
  Object.defineProperty(media, 'matches', {
    get() {
      preferenceReads++;
      return reduced;
    },
  });
  const frames = new Map();
  let counter = 0;
  const doc = Object.assign(new EventTarget(), {
    defaultView: {
      matchMedia: () => media,
      requestAnimationFrame(fn) {
        frames.set(++counter, fn);
        return counter;
      },
      cancelAnimationFrame: (key) => frames.delete(key),
    },
    createElementNS(_, tag) {
      return {
        tag,
        attrs: {},
        children: [],
        append(child) {
          this.children.push(child);
        },
        appendChild(child) {
          this.children.push(child);
        },
        setAttribute(key, value) {
          this.attrs[key] = String(value);
        },
      };
    },
  });

  const mounts = kineticLoaders.map((item) => {
    const svg = Object.assign(doc.createElementNS(null, 'svg'), {
      ownerDocument: doc,
      replaceChildren() {
        this.children = [];
      },
      style: { setProperty() {} },
    });
    const dispose = item.init({ querySelector: () => svg }, { slow: 1 });
    const read = () => JSON.stringify(svg.children);
    const initial = read();
    assert.notEqual(initial, '[]', item.id);
    return { id: item.id, read, initial, dispose, poses: new Set() };
  });

  for (let n = 0; n <= 48; n++) {
    assert.equal(frames.size, 1);
    const [[key, tick]] = frames;
    frames.delete(key);
    tick(n * 50);
    for (const { id, poses, read } of mounts) {
      const pose = read();
      assert.doesNotMatch(pose, /NaN|Infinity|undefined/, id);
      poses.add(pose);
    }
  }
  assert.equal(preferenceReads, 1, '多实例共享同一偏好，绘制过程中不能轮询媒体查询');
  reduced = true;
  media.dispatchEvent(new Event('change'));
  assert.equal(frames.size, 0);
  for (const { id, read, initial, poses } of mounts) {
    assert.ok(poses.size > 1, id);
    assert.equal(read(), initial, id);
  }
  reduced = false;
  media.dispatchEvent(new Event('change'));
  assert.equal(frames.size, 1);
  for (const mount of mounts) mount.dispose();
  assert.equal(frames.size, 0);
});
