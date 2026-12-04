export interface PlayerInputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  sprint: boolean;
  jump: boolean;
  joyX: number;
  joyY: number;
  lookDeltaX: number;
  lookDeltaY: number;
}

export const sharedPlayerInput: PlayerInputState = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  sprint: false,
  jump: false,
  joyX: 0,
  joyY: 0,
  lookDeltaX: 0,
  lookDeltaY: 0,
};
