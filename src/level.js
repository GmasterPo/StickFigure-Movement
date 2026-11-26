// SPDX-License-Identifier: MIT
// A minimal platform level adapter for PlatformerController. It is deliberately
// small: platforms are one-way from above, walls block sideways, ladders and
// ledges are simple rectangles/points. Swap it for your own collision world —
// the controller only needs `resolve(controller, prevY)` and
// `contactAt(x, feetY, facing)`.

export class PlatformLevel {
  constructor(options = {}) {
    this.platforms = options.platforms || []; // { x, y, w, h } — y is the top surface
    this.walls = options.walls || []; // solid rectangles that block horizontally
    this.ladders = options.ladders || []; // climbable rectangles
    this.ledges = options.ledges || []; // { x, y, dir } grab points
    this.groundY = options.groundY ?? 0;
    this.bounds = options.bounds || { minX: -2000, maxX: 2000 };
  }

  /** Resolve vertical landing and horizontal wall collisions. */
  resolve(controller, prevY) {
    const halfW = controller.width / 2;
    let grounded = false;

    if (controller.y >= this.groundY) {
      controller.y = this.groundY;
      if (controller.vy > 0) controller.vy = 0;
      grounded = true;
    }

    for (const p of this.platforms) {
      const overlapsX = controller.x + halfW > p.x && controller.x - halfW < p.x + p.w;
      if (!overlapsX) continue;
      if (controller.vy >= 0 && prevY <= p.y + 0.5 && controller.y >= p.y) {
        controller.y = p.y;
        controller.vy = 0;
        grounded = true;
      }
    }

    for (const w of this.walls) {
      const overlapsX = controller.x + halfW > w.x && controller.x - halfW < w.x + w.w;
      const overlapsY = controller.y > w.y + 4 && controller.y - controller.height < w.y + w.h;
      if (!overlapsX || !overlapsY) continue;
      const pushLeft = w.x - halfW - controller.x;
      const pushRight = w.x + w.w + halfW - controller.x;
      if (Math.abs(pushLeft) < Math.abs(pushRight)) {
        controller.x += pushLeft;
        if (controller.vx > 0) controller.vx = 0;
      } else {
        controller.x += pushRight;
        if (controller.vx < 0) controller.vx = 0;
      }
    }

    controller.x = Math.min(Math.max(controller.x, this.bounds.minX), this.bounds.maxX);
    controller.grounded = grounded;
    return controller;
  }

  /** Ladder, wall and ledge proximity used by the controller every frame. */
  contactAt(x, feetY, facing = 1) {
    const halfW = 14;
    const ladder = this.ladders.some(
      (l) => x + halfW > l.x && x - halfW < l.x + l.w && feetY > l.y && feetY - 110 < l.y + l.h
    );

    let wallDir = 0;
    for (const w of this.walls) {
      const overlapsY = feetY > w.y + 6 && feetY - 100 < w.y + w.h;
      if (!overlapsY) continue;
      if (Math.abs(x + halfW - w.x) < 7) wallDir = 1;
      else if (Math.abs(x - halfW - (w.x + w.w)) < 7) wallDir = -1;
    }

    const ledge =
      this.ledges.find((l) => Math.abs(l.x - x) < 30 && Math.abs(l.y - feetY) < 70 && (l.dir ?? facing) === facing) || null;

    return { ladder, wallDir, ledge };
  }
}
