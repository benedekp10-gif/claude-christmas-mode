// What the mod keeps for the session: whether the Christmas mode is on.
export type IsOn = boolean

declare module 'claude-code' {
  interface PluginState {
    karacsony: { isOn: IsOn }
  }
}
