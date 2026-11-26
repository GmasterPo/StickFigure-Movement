// SPDX-License-Identifier: MIT
// Platformer movement controller: acceleration, friction, coyote time, jump
// buffering, variable jump height, wall slide/jump, slide, roll, ladder climbing
// and ledge mantles — with the matching animation state selected automatically.

import { AnimationStateMachine, clamp, damp } from '../vendor/stickfigure-engine.mjs';
import { CLIPS, buildLocomotionStates } from './library.js';

export const EMPTY_INPUT = {
  left: false,
  right: false,
  up: false,
  down: false,
  jump: false,
  run: false,
  sprint: false,
};

const RIG_HALF_HEIGHT = 44; // hips are 44px above the feet in the stick rig

function approach(value, target, delta) {
  if (value < target) return Math.min(value + delta, target);
  if (value > target) return Math.max(value - delta, target);
  return target;
}

export class PlatformerController {
  constructor(options = {}) {
    this.clips = options.clips || CLIPS;
    this.level = options.level || null;

    this.x = options.x ?? 0;
    this.y = options.y ?? 0; // feet position
    this.vx = 0;
    this.vy = 0;
    this.facing = options.facing === -1 ? -1 : 1;
    this.width = options.width ?? 28;
    this.height = options.height ?? 112;

    this.gravity = options.gravity ?? 2200;
    this.maxFallSpeed = options.maxFallSpeed ?? 1100;
    this.walkSpeed = options.walkSpeed ?? 96;
    this.runSpeed = options.runSpeed ?? 220;
    this.sprintSpeed = options.sprintSpeed ?? 305;
    this.accel = options.accel ?? 1500;
    this.airAccel = options.airAccel ?? 900;
    this.friction = options.friction ?? 1900;
    this.jumpVelocity = options.jumpVelocity ?? 640;
    this.maxJumps = options.maxJumps ?? 1;
    this.jumpsLeft = this.maxJumps;
    this.coyoteTime = options.coyoteTime ?? 0.1;
    this.jumpBufferTime = options.jumpBufferTime ?? 0.13;
    this.wallSlideSpeed = options.wallSlideSpeed ?? 190;
    this.wallJumpPush = options.wallJumpPush ?? 320;
    this.climbSpeed = options.climbSpeed ?? 92;
    this.slideSpeed = options.slideSpeed ?? 330;
    this.rollSpeed = options.rollSpeed ?? 300;
    this.autoSprintAfter = options.autoSprintAfter ?? 0.45;

    this.grounded = options.grounded ?? false;
    this.wallDir = 0;
    this.coyote = 0;
    this.jumpBuffer = 0;
    this.runHold = 0;
    this.sliding = false;
    this.rolling = false;
    this.slideTimer = 0;
    this.rollTimer = 0;
    this.mantleTimer = 0;
    this.landTimer = 0;
    this._prevJump = false;
    this.mantleFrom = { x: 0, y: 0 };
    this.mantleTo = { x: 0, y: 0 };
    this.state = 'idle';
    this.animState = 'idle';
    this.events = [];
    this.time = 0;

    this.sm = new AnimationStateMachine({
      clips: Object.fromEntries(this.clips),
      states: buildLocomotionStates(),
      initial: options.idleClip || 'idle',
    });
  }

  get pose() {
    return this.sm.pose;
  }

  /** Screen-space hip position for the renderer. */
  get hipY() {
    return this.y - RIG_HALF_HEIGHT;
  }

  get speed() {
    return Math.abs(this.vx);
  }

  /** True during slide and roll, where movement ignores incoming hits. */
  get invulnerable() {
    return this.state === 'slide' || this.state === 'roll';
  }

  get isBusy() {
    return this.state === 'slide' || this.state === 'roll' || this.state === 'mantle';
  }

  _anim(id, fade = 0.1) {
    if (this.animState === id) return;
    this.animState = id;
    this.sm.transitionTo(id, { duration: fade });
  }

  _syncCycleSpeed(reference) {
    const current = this.sm.current;
    if (current) current.speed = clamp(this.speed / reference, 0.65, 1.45);
  }

  _emit(name, data = {}) {
    this.events.push({ name, ...data });
  }

  update(dt, input = {}) {
    dt = Math.min(dt, 0.05);
    const i = { ...EMPTY_INPUT, ...input };
    this.time += dt;
    this.events = [];

    const jumpPressed = i.jump && !this._prevJump;
    this._prevJump = i.jump;
    this.jumpBuffer = jumpPressed ? this.jumpBufferTime : Math.max(0, this.jumpBuffer - dt);
    this.landTimer = Math.max(0, this.landTimer - dt);
    if (this.grounded) this.coyote = this.coyoteTime;
    else this.coyote = Math.max(0, this.coyote - dt);

    const contact = this.level?.contactAt?.(this.x, this.y, this.facing) || {};
    this.wallDir = contact.wallDir || 0;
    this.onLadder = !!contact.ladder;
    this.nearLedge = contact.ledge || null;

    // --- dedicated action states -------------------------------------------
    if (this.state === 'slide') return this._updateSlide(dt);
    if (this.state === 'roll') return this._updateRoll(dt);
    if (this.state === 'mantle') return this._updateMantle(dt);
    if (this.state === 'ledge') return this._updateLedge(dt, i);

    // --- ladder -------------------------------------------------------------
    if (this.onLadder && (i.up || i.down)) {
      this.state = 'climb';
      this.grounded = false;
      this.vx = damp(this.vx, 0, 16, dt);
      this.vy = (i.up ? -1 : i.down ? 1 : 0) * this.climbSpeed;
      this._anim('climb', 0.12);
      this._syncCycleSpeed(this.climbSpeed);
      this._integrate(dt, { noGravity: true });
      this.sm.update(dt);
      return this.state;
    }

    // --- start slide / roll -------------------------------------------------
    if (i.down && this.grounded) {
      if (i.jump && this.speed < 40) {
        this._startRoll();
        return this._updateRoll(dt);
      }
      if (this.speed > this.runSpeed * 0.65) {
        this._startSlide();
        return this._updateSlide(dt);
      }
    }

    // --- horizontal movement ------------------------------------------------
    const dir = (i.right ? 1 : 0) - (i.left ? 1 : 0);
    const wantSprint = i.sprint || (i.run && this.runHold > this.autoSprintAfter);
    const maxSpeed = wantSprint ? this.sprintSpeed : i.run ? this.runSpeed : this.walkSpeed;

    if (dir !== 0) {
      if (this.grounded) this.runHold = i.run ? this.runHold + dt : 0;
      this.facing = dir;
      const rate = (this.grounded ? this.accel : this.airAccel) * dt;
      this.vx = approach(this.vx, dir * maxSpeed, rate);
    } else {
      this.runHold = 0;
      const rate = (this.grounded ? this.friction : this.friction * 0.22) * dt;
      this.vx = approach(this.vx, 0, rate);
    }

    // --- wall slide ---------------------------------------------------------
    if (!this.grounded && this.wallDir !== 0 && this.vy > 0 && dir === this.wallDir) {
      this.vy = Math.min(this.vy, this.wallSlideSpeed);
      this.state = 'wallslide';
      this.jumpsLeft = this.maxJumps;
      this._anim('wall-slide', 0.08);
      if (i.jump) {
        this._wallJump();
        this.sm.update(dt);
        return this.state;
      }
    }

    // --- jump ---------------------------------------------------------------
    if (this.jumpBuffer > 0) {
      if (this.grounded || this.coyote > 0) {
        this.vy = -this.jumpVelocity;
        this.grounded = false;
        this.coyote = 0;
        this.jumpBuffer = 0;
        this.jumpsLeft = this.maxJumps - 1;
        this.state = 'jump';
        this._anim('jump-start', 0.04);
        this._emit('jump', { doubleJump: false });
      } else if (this.jumpsLeft > 0) {
        this.vy = -this.jumpVelocity * 0.9;
        this.jumpsLeft -= 1;
        this.jumpBuffer = 0;
        this.state = 'jump';
        this._anim('jump-rise', 0.06);
        this._emit('jump', { doubleJump: true });
      }
    }

    // Variable jump height: releasing the button cuts the rise.
    if (!i.jump && this.vy < -120 && this.state === 'jump') this.vy *= 0.92;

    // --- integrate + collide ------------------------------------------------
    const wasGrounded = this.grounded;
    const fallSpeed = this.vy;
    this._integrate(dt);

    if (this.grounded && !wasGrounded) {
      if (fallSpeed > 720) this._playLanding('land-hard');
      else if (fallSpeed > 180) this._playLanding('land-soft');
      else this._anim('idle');
      this._emit('land', { speed: Math.round(fallSpeed) });
    }

    // --- ledge grab ---------------------------------------------------------
    if (!this.grounded && this.nearLedge && this.vy > -40 && this.state !== 'ledge') {
      const toward = (this.nearLedge.dir || 1) === dir || dir === 0;
      if (toward && Math.abs(this.nearLedge.x - this.x) < 18) {
        this.ledgeTarget = { ...this.nearLedge };
        this.state = 'ledge';
        this.vx = 0;
        this.vy = 0;
        this.x = this.nearLedge.x;
        this.y = this.nearLedge.y + 80;
        this._anim('ledge-hang', 0.08);
        this._emit('ledge-grab');
        this.sm.update(dt);
        return this.state;
      }
    }

    // --- animation selection ------------------------------------------------
    if (this.grounded) {
      if (this.landTimer > 0) {
        this.state = 'land';
      } else if (i.down) {
        this.state = 'crouch';
        this._anim('crouch-idle', 0.12);
      } else if (this.speed < 8) {
        this.state = 'idle';
        this._anim('idle', 0.16);
      } else if (this.speed > this.runSpeed * 0.82) {
        this.state = wantSprint ? 'sprint' : 'run';
        this._anim(wantSprint ? 'sprint' : 'run', 0.12);
        this._syncCycleSpeed(wantSprint ? this.sprintSpeed : this.runSpeed);
      } else if (this.speed > this.walkSpeed * 1.05) {
        this.state = 'run';
        this._anim('run', 0.14);
        this._syncCycleSpeed(this.runSpeed);
      } else if (this.vx * this.facing < -20) {
        this.state = 'backpedal';
        this._anim('walk-backpedal', 0.14);
        this._syncCycleSpeed(this.walkSpeed * 0.7);
      } else {
        this.state = 'walk';
        this._anim('walk', 0.14);
        this._syncCycleSpeed(this.walkSpeed * 0.72);
      }
    } else if (this.state !== 'wallslide') {
      this.state = this.vy < 0 ? 'jump' : 'fall';
      this._anim(this.vy < 0 ? 'jump-rise' : 'jump-fall', 0.1);
    }

    this.sm.update(dt);
    return this.state;
  }

  _integrate(dt, { noGravity = false } = {}) {
    if (!noGravity) this.vy = Math.min(this.vy + this.gravity * dt, this.maxFallSpeed);
    const prevY = this.y;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.level?.resolve) {
      this.level.resolve(this, prevY);
    } else {
      if (this.y >= 0) {
        this.y = 0;
        this.vy = 0;
        this.grounded = true;
      } else {
        this.grounded = false;
      }
    }
  }

  _startSlide() {
    this.state = 'slide';
    this.slideTimer = this.clips.get('slide')?.duration || 0.55;
    this.vx = this.facing * this.slideSpeed;
    this._anim('slide', 0.05);
    this._emit('slide-start');
  }

  _updateSlide(dt) {
    this.slideTimer -= dt;
    this.vx = damp(this.vx, this.facing * this.slideSpeed * 0.75, 2.2, dt);
    this._integrate(dt);
    if (this.slideTimer <= 0 || (this.wallDir !== 0 && this.grounded)) {
      this.state = 'idle';
      this._anim('idle', 0.12);
      this._emit('slide-end');
    }
    this.sm.update(dt);
    return this.state;
  }

  _startRoll() {
    this.state = 'roll';
    this.rollTimer = this.clips.get('roll')?.duration || 0.6;
    this.vx = this.facing * this.rollSpeed;
    this._anim('roll', 0.04);
    this._emit('roll-start');
  }

  _updateRoll(dt) {
    this.rollTimer -= dt;
    this.vx = damp(this.vx, this.facing * this.rollSpeed * 0.6, 2.6, dt);
    this._integrate(dt);
    if (this.rollTimer <= 0) {
      this.state = 'idle';
      this._anim('idle', 0.12);
      this._emit('roll-end');
    }
    this.sm.update(dt);
    return this.state;
  }

  _wallJump() {
    this.vy = -this.jumpVelocity * 0.92;
    this.vx = -this.wallDir * this.wallJumpPush;
    this.facing = -this.wallDir;
    this.grounded = false;
    this.jumpBuffer = 0;
    this.jumpsLeft = Math.max(0, this.maxJumps - 1);
    this.state = 'jump';
    this._anim('wall-jump', 0.04);
    this._emit('wall-jump', { dir: -this.wallDir });
  }

  _playLanding(clip) {
    this.state = 'land';
    this._anim(clip, 0.04);
    const duration = this.clips.get(clip)?.duration || 0.3;
    this.landTimer = duration;
    this._emit('landing-clip', { clip });
  }

  _updateLedge(dt, i) {
    if (i.up || i.jump) {
      this.state = 'mantle';
      this.mantleTimer = this.clips.get('ledge-climb')?.duration || 0.6;
      this.mantleFrom = { x: this.x, y: this.y };
      this.mantleTo = { x: this.x + (this.ledgeTarget?.dir || this.facing) * 26, y: this.ledgeTarget?.y ?? this.y };
      this._anim('ledge-climb', 0.06);
      this._emit('mantle-start');
    } else if (i.down) {
      this.state = 'fall';
      this.vy = 60;
      this._anim('jump-fall', 0.1);
      this._emit('ledge-release');
    }
    this.sm.update(dt);
    return this.state;
  }

  _updateMantle(dt) {
    this.mantleTimer -= dt;
    const clip = this.clips.get('ledge-climb');
    const duration = clip?.duration || 0.6;
    const t = clamp(1 - this.mantleTimer / duration);
    this.x = this.mantleFrom.x + (this.mantleTo.x - this.mantleFrom.x) * t;
    this.y = this.mantleFrom.y + (this.mantleTo.y - this.mantleFrom.y) * t;
    if (this.mantleTimer <= 0) {
      this.state = 'idle';
      this.vy = 0;
      this.vx = 0;
      this._anim('idle', 0.12);
      this._emit('mantle-end');
      this.ledgeTarget = null;
    }
    this.sm.update(dt);
    return this.state;
  }

  /** Teleport (respawn, level transition). */
  setPosition(x, y = this.y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    return this;
  }

  setLevel(level) {
    this.level = level;
    return this;
  }
}

/** Frame-rate independent helper for input smoothing (used by examples). */
export function axis(input) {
  return (input.right ? 1 : 0) - (input.left ? 1 : 0);
}
