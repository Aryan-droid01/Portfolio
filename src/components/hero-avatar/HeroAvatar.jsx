import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import gsap from 'gsap';
import './HeroAvatar.css';

import bodyImg from '../../assets/animated avatar/Animated Aryan@2400x.png';
import mouthShadowImg from '../../assets/animated avatar/Mouth Shadow@2400x.png';
import mouthImg from '../../assets/animated avatar/Mouth @2400x.png';
import leftEyelidImg from '../../assets/animated avatar/Left eye lid@2400x.png';
import rightEyelidImg from '../../assets/animated avatar/Right eye lid@2400x.png';
import leftPupilImg from '../../assets/animated avatar/Left Pupil@2400x.png';
import rightPupilImg from '../../assets/animated avatar/Right Pupil@2400x.png';
import leftEyebrowImg from '../../assets/animated avatar/Left Eyebrow@2400x.png';
import rightEyebrowImg from '../../assets/animated avatar/Right Eyebrow@2400x.png';

/**
 * Exact normalized artwork centers & safe elliptical travel bounds measured from
 * the 5334x5334 registered PNGs so neither pupil can leave its eye-white shape.
 *
 * - Left eye white  (Left eye lid@2400x.png):   2184..2528 x 2184..2304 (opaque #FFFFFF fill)
 * - Left pupil      (Left Pupil@2400x.png):     2316..2416 x 2192..2296 (pupil + highlight)
 * - Right eye white (Right eye lid@2400x.png):  2924..3268 x 2188..2308 (opaque #FFFFFF fill)
 * - Right pupil     (Right Pupil@2400x.png):    3040..3140 x 2192..2300 (pupil + highlight)
 * - Left eyebrow    (Left Eyebrow@2400x.png):   2092..2616 x 1988..2100
 * - Right eyebrow   (Right Eyebrow@2400x.png):  2884..3396 x 2000..2112
 */
const AVATAR_METRICS = {
  leftEye: { x: 0.4436, y: 0.4207, maxX: 0.0145, maxY: 0.0018 },
  rightEye: { x: 0.5792, y: 0.4211, maxX: 0.0145, maxY: 0.0016 },
  leftEyebrow: { x: 0.4413, y: 0.3832 },
  rightEyebrow: { x: 0.5887, y: 0.3854 },
  mouth: { x: 0.5107, y: 0.5496 },
};

/**
 * Subtle GSAP expression presets (percentage offsets scale proportionally across
 * desktop, tablet, and mobile). Kept restrained so they stay natural over the
 * original artwork — once eyebrows are removed from the base body PNG, the `y`
 * values can be increased freely for bolder raises.
 */
const EXPRESSION_PRESETS = {
  default: {
    leftBrow: { yPercent: 0, rotation: 0 },
    rightBrow: { yPercent: 0, rotation: 0 },
    mouth: { yPercent: 0, scaleX: 1, scaleY: 1 },
    mouthShadow: { yPercent: 0, scaleX: 1, scaleY: 1 },
    stage: { rotation: 0 },
  },
  curious: {
    leftBrow: { yPercent: -0.6, rotation: -2.2 },
    rightBrow: { yPercent: 0, rotation: 0.5 },
    mouth: { yPercent: 0, scaleX: 0.98, scaleY: 1 },
    mouthShadow: { yPercent: 0, scaleX: 0.98, scaleY: 1 },
    stage: { rotation: 0.6 },
  },
  happy: {
    leftBrow: { yPercent: -0.45, rotation: -1 },
    rightBrow: { yPercent: -0.45, rotation: 1 },
    mouth: { yPercent: -0.15, scaleX: 1.03, scaleY: 1.06 },
    mouthShadow: { yPercent: -0.12, scaleX: 1.02, scaleY: 1.04 },
    stage: { rotation: 0 },
  },
  thinking: {
    leftBrow: { yPercent: 0.1, rotation: 1 },
    rightBrow: { yPercent: -0.6, rotation: -2 },
    mouth: { yPercent: 0.1, scaleX: 0.97, scaleY: 0.96 },
    mouthShadow: { yPercent: 0.08, scaleX: 0.97, scaleY: 0.96 },
    stage: { rotation: -1.3 },
  },
  surprised: {
    leftBrow: { yPercent: -0.75, rotation: -1.2 },
    rightBrow: { yPercent: -0.75, rotation: 1.2 },
    mouth: { yPercent: 0.1, scaleX: 0.96, scaleY: 1 },
    mouthShadow: { yPercent: 0.1, scaleX: 0.96, scaleY: 1 },
    stage: { rotation: 0 },
  },
};

const EYE_EASING = 0.16;
const SETTLE_EPSILON = 0.04;
const RESPONSE_RADIUS_MULTIPLIER = 0.9;

function computeEyeTarget(pointerX, pointerY, rect, eye) {
  const eyeCenterX = rect.left + rect.width * eye.x;
  const eyeCenterY = rect.top + rect.height * eye.y;

  const dx = pointerX - eyeCenterX;
  const dy = pointerY - eyeCenterY;

  const maxOffsetX = rect.width * eye.maxX;
  const maxOffsetY = rect.height * eye.maxY;

  // Normalize cursor vector relative to each eye center so distant cursors
  // smoothly saturate at the eye boundary without snapping or leaving it.
  const responseRadius = Math.max(80, rect.width * RESPONSE_RADIUS_MULTIPLIER);
  const distance = Math.hypot(dx, dy);
  if (distance < 0.001) return { x: 0, y: 0 };

  const factor = Math.min(1, distance / responseRadius);
  const nx = dx / distance;
  const ny = dy / distance;

  return {
    x: nx * maxOffsetX * factor,
    y: ny * maxOffsetY * factor,
  };
}

const AVATAR_CAPABILITIES = {
  hasSeparateHead: false,
  hasSeparateArms: false,
  hasSeparateHands: false,
  hasSeparateEyebrows: true,
  hasSeparateMouth: true,
  hasSeparateEyeWhites: true,
  hasSeparatePupils: true,
  hasClosedEyelidAsset: false,
};

/**
 * HeroAvatar
 *
 * Layered, GSAP-ready illustrated avatar built from the individual transparent
 * PNG exports in `src/assets/animated avatar/`.
 *
 * Layering order (back → front) inside a unified breathing rig so every facial
 * layer stays pixel-locked with the body during breathing & expression tilts:
 * 1. Body (`Animated Aryan@2400x.png`)
 * 2. Mouth shadow (`Mouth Shadow@2400x.png`)
 * 3. Mouth (`Mouth @2400x.png`)
 * 4. Stationary eye whites (`Left eye lid@2400x.png`, `Right eye lid@2400x.png`)
 * 5. Cursor-tracking pupils + highlights (`Left Pupil@2400x.png`, `Right Pupil@2400x.png`)
 * 6. Masked blink shutters (above pupils, pixel-matched to eye whites)
 * 7. Independently controllable eyebrows (`Left Eyebrow@2400x.png`, `Right Eyebrow@2400x.png`)
 *
 * Prepared for future caution-tape interaction via `tapeState` prop:
 * 'idle' | 'reach' | 'grab' | 'pull' | 'release'
 */
const HeroAvatar = forwardRef(function HeroAvatar(
  { isRevealed = false, expression = 'default', tapeState = 'idle', className = '' },
  ref
) {
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const breathRef = useRef(null);
  const bodyRef = useRef(null);
  const mouthShadowRef = useRef(null);
  const mouthRef = useRef(null);
  const leftEyelidRef = useRef(null);
  const rightEyelidRef = useRef(null);
  const leftPupilRef = useRef(null);
  const rightPupilRef = useRef(null);
  const leftBlinkLidRef = useRef(null);
  const rightBlinkLidRef = useRef(null);
  const leftEyebrowRef = useRef(null);
  const rightEyebrowRef = useRef(null);

  useImperativeHandle(ref, () => ({
    root: rootRef.current,
    stage: stageRef.current,
    breath: breathRef.current,
    body: bodyRef.current,
    mouthShadow: mouthShadowRef.current,
    mouth: mouthRef.current,
    leftEyelid: leftEyelidRef.current,
    rightEyelid: rightEyelidRef.current,
    leftPupil: leftPupilRef.current,
    rightPupil: rightPupilRef.current,
    leftBlinkLid: leftBlinkLidRef.current,
    rightBlinkLid: rightBlinkLidRef.current,
    leftEyebrow: leftEyebrowRef.current,
    rightEyebrow: rightEyebrowRef.current,
    metrics: AVATAR_METRICS,
    capabilities: AVATAR_CAPABILITIES,
    // Extension points prepared for future tape-grabbing timelines once arm/hand assets exist:
    tapeHooks: {
      states: ['idle', 'reach', 'grab', 'pull', 'release'],
      currentState: tapeState,
    },
  }));

  // Smooth eye-relative cursor tracking for both pupils (highlights included).
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let reducedMotion = Boolean(mq?.matches);

    const state = {
      left: { x: 0, y: 0, tx: 0, ty: 0 },
      right: { x: 0, y: 0, tx: 0, ty: 0 },
      raf: 0,
    };

    const applyTransforms = () => {
      if (leftPupilRef.current) {
        leftPupilRef.current.style.transform = `translate3d(${state.left.x.toFixed(2)}px, ${state.left.y.toFixed(2)}px, 0)`;
      }
      if (rightPupilRef.current) {
        rightPupilRef.current.style.transform = `translate3d(${state.right.x.toFixed(2)}px, ${state.right.y.toFixed(2)}px, 0)`;
      }
    };

    const resetTargets = () => {
      state.left.tx = 0;
      state.left.ty = 0;
      state.right.tx = 0;
      state.right.ty = 0;
    };

    const step = () => {
      state.raf = 0;

      state.left.x += (state.left.tx - state.left.x) * EYE_EASING;
      state.left.y += (state.left.ty - state.left.y) * EYE_EASING;
      state.right.x += (state.right.tx - state.right.x) * EYE_EASING;
      state.right.y += (state.right.ty - state.right.y) * EYE_EASING;

      applyTransforms();

      const stillMoving =
        Math.abs(state.left.tx - state.left.x) > SETTLE_EPSILON ||
        Math.abs(state.left.ty - state.left.y) > SETTLE_EPSILON ||
        Math.abs(state.right.tx - state.right.x) > SETTLE_EPSILON ||
        Math.abs(state.right.ty - state.right.y) > SETTLE_EPSILON;

      if (stillMoving) {
        state.raf = requestAnimationFrame(step);
      } else {
        state.left.x = state.left.tx;
        state.left.y = state.left.ty;
        state.right.x = state.right.tx;
        state.right.y = state.right.ty;
        applyTransforms();
      }
    };

    const scheduleFrame = () => {
      if (!state.raf) {
        state.raf = requestAnimationFrame(step);
      }
    };

    const onPointerMove = (e) => {
      if (reducedMotion || e.pointerType === 'touch') return;
      const root = rootRef.current;
      if (!root) return;

      const rect = root.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const leftTarget = computeEyeTarget(e.clientX, e.clientY, rect, AVATAR_METRICS.leftEye);
      const rightTarget = computeEyeTarget(e.clientX, e.clientY, rect, AVATAR_METRICS.rightEye);

      state.left.tx = leftTarget.x;
      state.left.ty = leftTarget.y;
      state.right.tx = rightTarget.x;
      state.right.ty = rightTarget.y;

      scheduleFrame();
    };

    const onReset = () => {
      resetTargets();
      if (reducedMotion) {
        state.left.x = 0;
        state.left.y = 0;
        state.right.x = 0;
        state.right.y = 0;
        applyTransforms();
        return;
      }
      scheduleFrame();
    };

    const onMotionChange = (e) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        if (state.raf) {
          cancelAnimationFrame(state.raf);
          state.raf = 0;
        }
        resetTargets();
        state.left.x = 0;
        state.left.y = 0;
        state.right.x = 0;
        state.right.y = 0;
        applyTransforms();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onReset, { passive: true });
    window.addEventListener('blur', onReset);
    mq?.addEventListener?.('change', onMotionChange);

    return () => {
      if (state.raf) cancelAnimationFrame(state.raf);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onReset);
      window.removeEventListener('blur', onReset);
      mq?.removeEventListener?.('change', onMotionChange);
    };
  }, []);

  // Natural randomized blinking (every 3–5s, occasional double blink).
  // Uses a masked skin-tone shutter clipped to the exact original eye-white PNG
  // silhouette so blinking never interferes with pupil cursor tracking.
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let reducedMotion = Boolean(mq?.matches);
    let blinkTimer = null;
    let blinkTimeline = null;
    let cancelled = false;

    const OPEN_CLIP = 'inset(40.7% 0% 59.3% 0%)';
    const CLOSED_CLIP = 'inset(40.7% 0% 56.5% 0%)';

    const getLids = () => [leftBlinkLidRef.current, rightBlinkLidRef.current].filter(Boolean);

    const resetLids = () => {
      const lids = getLids();
      if (lids.length) gsap.set(lids, { clipPath: OPEN_CLIP, webkitClipPath: OPEN_CLIP });
    };

    const scheduleNextBlink = () => {
      if (cancelled || reducedMotion) return;
      const delay = 3000 + Math.random() * 2000; // 3–5 seconds
      blinkTimer = window.setTimeout(runBlink, delay);
    };

    const runBlink = () => {
      if (cancelled || reducedMotion) return;
      const lids = getLids();
      if (!lids.length) return;

      const isDoubleBlink = Math.random() < 0.22;
      const closeDur = 0.055 + Math.random() * 0.025; // ~55–80ms close
      const holdDur = 0.025 + Math.random() * 0.05;   // ~25–45ms closed hold
      const openDur = 0.065 + Math.random() * 0.025;  // ~65–90ms reopen (total ~145–215ms, avg ~160ms)

      blinkTimeline?.kill();
      blinkTimeline = gsap.timeline({
        onComplete: () => {
          resetLids();
          scheduleNextBlink();
        },
      });

      blinkTimeline
        .to(lids, {
          clipPath: CLOSED_CLIP,
          webkitClipPath: CLOSED_CLIP,
          duration: closeDur,
          ease: 'power2.in',
        })
        .to(lids, {
          clipPath: CLOSED_CLIP,
          webkitClipPath: CLOSED_CLIP,
          duration: holdDur,
        })
        .to(lids, {
          clipPath: OPEN_CLIP,
          webkitClipPath: OPEN_CLIP,
          duration: openDur,
          ease: 'power2.out',
        });

      if (isDoubleBlink) {
        blinkTimeline
          .to({}, { duration: 0.09 + Math.random() * 0.05 })
          .to(lids, {
            clipPath: CLOSED_CLIP,
            webkitClipPath: CLOSED_CLIP,
            duration: closeDur * 0.5,
            ease: 'power2.in',
          })
          .to(lids, {
            clipPath: CLOSED_CLIP,
            webkitClipPath: CLOSED_CLIP,
            duration: holdDur * 0.5,
          })
          .to(lids, {
            clipPath: OPEN_CLIP,
            webkitClipPath: OPEN_CLIP,
            duration: openDur * 0.5,
            ease: 'power2.out',
          });
      }
    };

    const onMotionChange = (e) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        if (blinkTimer) window.clearTimeout(blinkTimer);
        blinkTimeline?.kill();
        resetLids();
      } else {
        scheduleNextBlink();
      }
    };

    resetLids();
    if (!reducedMotion) {
      blinkTimer = window.setTimeout(runBlink, 2200 + Math.random() * 1400);
    }
    mq?.addEventListener?.('change', onMotionChange);

    return () => {
      cancelled = true;
      if (blinkTimer) window.clearTimeout(blinkTimer);
      blinkTimeline?.kill();
      resetLids();
      mq?.removeEventListener?.('change', onMotionChange);
    };
  }, []);

  // Smooth GSAP facial expressions driven by `expression` prop.
  // Preserves cursor-following pupils and blinking completely.
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const reducedMotion = Boolean(mq?.matches);
    const preset = EXPRESSION_PRESETS[expression] || EXPRESSION_PRESETS.default;
    const targets = [
      [leftEyebrowRef.current, preset.leftBrow],
      [rightEyebrowRef.current, preset.rightBrow],
      [mouthRef.current, preset.mouth],
      [mouthShadowRef.current, preset.mouthShadow],
      [stageRef.current, preset.stage],
    ].filter(([el]) => Boolean(el));

    if (!targets.length) return undefined;

    if (reducedMotion) {
      targets.forEach(([el, props]) => gsap.set(el, props));
      return undefined;
    }

    const tweens = targets.map(([el, props]) =>
      gsap.to(el, {
        ...props,
        duration: 0.38,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    );

    return () => {
      tweens.forEach((tween) => tween.kill());
    };
  }, [expression]);

  // Subtle unified idle breathing anchored at the shirt bottom behind the tape.
  // Keeping all facial layers inside `breathRef` ensures zero misalignment.
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const breathEl = breathRef.current;
    if (!breathEl) return undefined;

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let reducedMotion = Boolean(mq?.matches);
    let breathTween = null;

    const startBreathing = () => {
      breathTween?.kill();
      breathTween = gsap.to(breathEl, {
        yPercent: -0.65,
        scaleY: 1.008,
        scaleX: 1.003,
        duration: 3.6,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });
    };

    const stopBreathing = () => {
      breathTween?.kill();
      breathTween = null;
      gsap.set(breathEl, { yPercent: 0, scaleX: 1, scaleY: 1 });
    };

    const onMotionChange = (e) => {
      reducedMotion = e.matches;
      if (reducedMotion) stopBreathing();
      else startBreathing();
    };

    if (!reducedMotion) {
      startBreathing();
    } else {
      stopBreathing();
    }

    mq?.addEventListener?.('change', onMotionChange);

    return () => {
      breathTween?.kill();
      gsap.set(breathEl, { yPercent: 0, scaleX: 1, scaleY: 1 });
      mq?.removeEventListener?.('change', onMotionChange);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className={`hero-avatar ${isRevealed ? 'is-revealed' : ''} ${className}`.trim()}
      data-expression={expression}
      data-tape-state={tapeState}
      aria-hidden="true"
    >
      <div ref={stageRef} className="hero-avatar__stage">
        <div ref={breathRef} className="hero-avatar__breath">
        {/* 1. Base character body */}
        <img
          ref={bodyRef}
          src={bodyImg}
          alt=""
          className="hero-avatar__layer hero-avatar__body"
          data-part="body"
          draggable="false"
        />

        {/* 2. Mouth shadow & 3. Mouth */}
        <img
          ref={mouthShadowRef}
          src={mouthShadowImg}
          alt=""
          className="hero-avatar__layer hero-avatar__mouth-shadow"
          data-part="mouth-shadow"
          draggable="false"
        />
        <img
          ref={mouthRef}
          src={mouthImg}
          alt=""
          className="hero-avatar__layer hero-avatar__mouth"
          data-part="mouth"
          draggable="false"
        />

        {/* 4. Stationary eye whites (opaque #FFFFFF fills — below pupils) */}
        <img
          ref={leftEyelidRef}
          src={leftEyelidImg}
          alt=""
          className="hero-avatar__layer hero-avatar__eyelid hero-avatar__eyelid--left"
          data-part="left-eyelid"
          draggable="false"
        />
        <img
          ref={rightEyelidRef}
          src={rightEyelidImg}
          alt=""
          className="hero-avatar__layer hero-avatar__eyelid hero-avatar__eyelid--right"
          data-part="right-eyelid"
          draggable="false"
        />

        {/* 5. Cursor-tracking pupils + highlights (above eye whites) */}
        <img
          ref={leftPupilRef}
          src={leftPupilImg}
          alt=""
          className="hero-avatar__layer hero-avatar__pupil hero-avatar__pupil--left"
          data-part="left-pupil"
          draggable="false"
        />
        <img
          ref={rightPupilRef}
          src={rightPupilImg}
          alt=""
          className="hero-avatar__layer hero-avatar__pupil hero-avatar__pupil--right"
          data-part="right-pupil"
          draggable="false"
        />

        {/* 6. Masked eyelid shutters for natural blinking (above pupils, pixel-matched to eye whites) */}
        <div
          ref={leftBlinkLidRef}
          className="hero-avatar__layer hero-avatar__blink-lid hero-avatar__blink-lid--left"
          data-part="left-blink-lid"
          style={{
            WebkitMaskImage: `url("${leftEyelidImg}")`,
            maskImage: `url("${leftEyelidImg}")`,
          }}
        />
        <div
          ref={rightBlinkLidRef}
          className="hero-avatar__layer hero-avatar__blink-lid hero-avatar__blink-lid--right"
          data-part="right-blink-lid"
          style={{
            WebkitMaskImage: `url("${rightEyelidImg}")`,
            maskImage: `url("${rightEyelidImg}")`,
          }}
        />

        {/* 7. Independently controllable eyebrows (above blink shutters) */}
        <img
          ref={leftEyebrowRef}
          src={leftEyebrowImg}
          alt=""
          className="hero-avatar__layer hero-avatar__eyebrow hero-avatar__eyebrow--left"
          data-part="left-eyebrow"
          draggable="false"
        />
        <img
          ref={rightEyebrowRef}
          src={rightEyebrowImg}
          alt=""
          className="hero-avatar__layer hero-avatar__eyebrow hero-avatar__eyebrow--right"
          data-part="right-eyebrow"
          draggable="false"
        />
        </div>
      </div>
    </div>
  );
});

export default HeroAvatar;
