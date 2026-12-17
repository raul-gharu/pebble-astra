export interface Actions {
  x: number;
  y: number;
  jump: boolean;
  pressJump: boolean;
  releaseJump: boolean;
  slide: boolean;
  pressSlide: boolean;
  releaseSlide: boolean;
}
export const idle: Readonly<Actions> = Object.freeze({
  x: 0,
  y: 0,
  jump: false,
  pressJump: false,
  releaseJump: false,
  slide: false,
  pressSlide: false,
  releaseSlide: false,
});
export function actions(
  x = 0,
  y = 0,
  jump = false,
  slide = false,
  previous: Actions = idle,
): Actions {
  return {
    x,
    y,
    jump,
    slide,
    pressJump: jump && !previous.jump,
    releaseJump: !jump && previous.jump,
    pressSlide: slide && !previous.slide,
    releaseSlide: !slide && previous.slide,
  };
}
