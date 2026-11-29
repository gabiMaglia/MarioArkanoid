// Marco de nubes del nivel 2: solo decorado. Los limites reales los pone level.bounds.
export default class CloudBorder {
  constructor(scene, { lines }) {
    for (const { x, y, count, stepX, stepY } of lines) {
      for (let i = 0; i < count; i++) {
        scene.add.image(x + i * stepX, y + i * stepY, 'cloud').setScale(0.16);
      }
    }
  }

  attach() {}
}
