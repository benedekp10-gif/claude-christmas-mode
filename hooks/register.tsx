import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeResult, ThemeSetArgs, ThemeSound, ThemeStyle } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE, SCENE_WITH_FRIEND } from './scene'

const SCENE_NAME = 'karacsony-este'
const STORE_KEY = 'isOn'
const COMMAND = 'karacsony'

// On until the person turns it off; the choice is kept across sessions in $.store.
const isOnAtom = atom({ plugin: 'karacsony', key: 'isOn' } as const, true)

// A pine-dark night with warm cream words: red leads, gold and green follow.
const { theme, problems } = makeColors({
  label: 'Karácsony',
  only: 'dark',
  roles: { accent: '#d4382e', danger: '#e0457b', success: '#3f9b5c', warning: '#e2a531', pro: '#6fb1d8' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0d1512',
        'surface-1': '#121c17',
        'surface-2': '#16221c',
        'surface-3': '#182620',
        'text-primary': '#f4ecdc',
        'text-secondary': '#d6ccb9',
        'text-muted': '#b0a793',
      },
    },
  },
})

// The person's own messages: a red ribbon with a gold edge.
const STYLE: ThemeStyle = {
  UserMessage: {
    color: '#fff4e2',
    backgroundColor: '#7c211c',
    fill: { gradient: { stops: ['#8f2a23', '#6f1b17'], angle: 160 } },
    radius: 16,
    borderColor: '#e2ab3c',
    borderWidth: 1,
    shadow: { y: 2, blur: 10, color: '#00000066' },
  },
}

// A fire crackling in the next room and, now and then, a far sleigh bell.
const SOUND: ThemeSound = {
  ambience: {
    layers: [
      { wave: 'brown', drone: true, gain: 0.1, filter: { type: 'lowpass', hz: 260 } },
      { wave: 'crackle', scatter: 5, gain: 0.22, release: 0.09, filter: { type: 'bandpass', hz: 2200 } },
      { wave: 'bell', notes: ['E6', 'G6', 'B6', 'D7'], scatter: 0.04, gain: 0.05, release: 2.2, pan: 0.4 },
    ],
    reverb: 0.15,
  },
  cues: {
    send: { layers: [{ wave: 'bell', notes: ['G5', 'D6'], step: 0.09, gain: 0.16, release: 0.7 }] },
    tool: { layers: [{ wave: 'bell', notes: ['B6'], gain: 0.04, release: 0.12 }] },
    done: { layers: [{ wave: 'bell', notes: ['E5', 'G5', 'C6', 'E6'], step: 0.11, gain: 0.2, release: 1.1 }], reverb: 0.25 },
    ask: { layers: [{ wave: 'bell', notes: ['A5', 'E6'], step: 0.14, gain: 0.2, release: 0.8 }] },
    error: { layers: [{ wave: 'triangle', notes: ['E4', 'Eb4'], step: 0.16, gain: 0.2, release: 0.5 }] },
    click: { layers: [{ wave: 'bell', notes: ['C6', 'D6', 'E6', 'G6', 'A6', 'C7'], gain: 0.16, release: 0.9 }] },
  },
}

const BASE: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: SCENE_NAME, glass: { blur: 18, tint: '#0d1613', opacity: 0.72 } },
}

// The whole look first; a build that takes no sound or no style refuses the set,
// so each try leaves one more part out.
const LOOKS: readonly ThemeSetArgs[] = [{ ...BASE, style: STYLE, sound: SOUND }, { ...BASE, style: STYLE }, BASE]

async function setLook($: EngineInterface): Promise<ThemeResult | undefined> {
  for (const look of LOOKS) {
    try {
      return await $.theme.set(look)
    } catch (error) {
      $.ui.log(`karacsony: ${String(error)}`)
    }
  }

  return undefined
}

const VIBE = [
  'Christmas mode is on for this session: the person switched it on with the karacsony mod (/karacsony ki turns it off).',
  'In your chat replies, let a little warm, cozy Christmas spirit show: a festive word or one seasonal emoji now and then, mostly when greeting the person or when a task is done.',
  'Keep it light: one such touch a reply at most, and none when the person is frustrated, in a hurry or dealing with something serious.',
  'Never put festive wording or emoji into code, file contents, commit messages, commands or any tool input, and never let it change the substance, accuracy or length of an answer.',
  'Answer in the language the person writes in.',
].join(' ')

const RED = '#e5534b'
const GOLD = '#f2c14e'
const GREEN = '#62c684'
const BLUE = '#8fcbee'
const CREAM = '#f7f0df'
const WIRE = '#2c7550'
const BULBS = [RED, GOLD, GREEN, BLUE, CREAM] as const

// The little friend beside the message box, one letter a square: R the hat,
// W its trim and bobble, O the body, K the eyes.
const SPRITE = ['....RRRW.', '..RRRRR..', '.WWWWWWW.', '.OKOOOKO.', 'OOOOOOOOO', '.O.O.O.O.'] as const
const INK: Record<string, string> = { R: '#d63c30', W: '#f7f3ea', O: '#d97757', K: '#1c1512' }
const SQUARE = 2
const SPRITE_COLUMNS = 9 * SQUARE

type Run = { ink: string | undefined; squares: number }

const runsOf = (row: string): Run[] => {
  const runs: Run[] = []

  for (const letter of row) {
    const last = runs[runs.length - 1]
    const ink = INK[letter]

    if (last !== undefined && last.ink === ink) {
      last.squares += 1
    } else {
      runs.push({ ink, squares: 1 })
    }
  }

  return runs
}

const SPRITE_RUNS = SPRITE.map(runsOf)

const ON_WORDS = new Set(['be', 'on', 'igen', 'bekapcs'])
const OFF_WORDS = new Set(['ki', 'off', 'nem', 'kikapcs'])

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: COMMAND,
      description: 'Karácsonyi mód be- vagy kikapcsolása',
      argumentHint: '[be | ki]',
    })

    const isOn = (await $.store.get(STORE_KEY)) !== false
    await update($, isOnAtom, () => isOn)

    // Set whether or not a surface is attached yet: the look stands for the
    // session, and the desktop app draws it once it attaches.
    if (isOn) {
      // While you build: the line that would stop Desktop painting this look.
      const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

      if (unpainted !== undefined) {
        $.ui.toast(unpainted)
      }

      await setLook($)
    }

    return next(e)
  })

  on('command.run', { command: COMMAND }, async ($, e) => {
    // A run with nothing after the name may carry no args at all.
    const word = String(e.args ?? '')
      .trim()
      .toLowerCase()
    const wasOn = await read($, isOnAtom)
    const isOn = word === '' ? !wasOn : ON_WORDS.has(word) ? true : OFF_WORDS.has(word) ? false : undefined

    if (isOn === undefined) {
      return { text: 'Így működik: /karacsony be vagy /karacsony ki.', isTextDisplayOnly: true }
    }

    await update($, isOnAtom, () => isOn)
    await $.store.set(STORE_KEY, isOn)

    if (isOn) {
      await setLook($)

      return { text: 'Bekapcsoltam a karácsonyi módot. Boldog karácsonyt!', isTextDisplayOnly: true }
    }

    await $.theme.clear()

    return { text: 'Kikapcsoltam a karácsonyi módot. A /karacsony be paranccsal visszajön.', isTextDisplayOnly: true }
  }).catch(() => ({ text: 'A karácsonyi módot most nem sikerült átkapcsolni.', isTextDisplayOnly: true }))

  // The scene behind the conversation: lights, falling snow, pines in the snow.
  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    const isOurs = e.props.plugin === $.plugin.name && e.props.scene === SCENE_NAME

    if (!isOurs || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    // The desktop has the friend beside the message box, so only a phone's scene holds one.
    if (e.surface === 'desktop') {
      return (
        <Svg
          source={SCENE}
          alt="Karácsonyi este: égősor és fenyőgirland fent, lassú hóesés, lent havas fenyők, hóember és ajándékok."
          isInteractive
        />
      )
    }

    return (
      <Svg
        source={SCENE_WITH_FRIEND}
        alt="Karácsonyi este: égősor és fenyőgirland fent, lassú hóesés, lent havas fenyők, hóember és egy mikulássapkás kis figura."
        isInteractive
      />
    )
  })

  // On the desktop, the friend in the Santa hat stands in the gutter beside the message box.
  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    if (e.surface !== 'desktop' || e.props.maxColumns < SPRITE_COLUMNS || !(await read($, isOnAtom))) {
      return next(e)
    }

    const { Box } = $.ui.resolve(e)

    return (
      <Box width={SPRITE_COLUMNS} height={1}>
        <Box position="absolute" bottom={0} left={0} flexDirection="column" width={SPRITE_COLUMNS}>
          {SPRITE_RUNS.map(runs => (
            <Box flexDirection="row" height={1}>
              {runs.map(run =>
                run.ink === undefined ? (
                  <Box width={run.squares * SQUARE} height={1} />
                ) : (
                  <Box width={run.squares * SQUARE} height={1} backgroundColor={run.ink} />
                ),
              )}
            </Box>
          ))}
        </Box>
      </Box>
    )
  })

  // In the terminal, the welcome mascot gets its hat, a string of lights and a greeting.
  on('ui.render', { component: 'Welcome' }, async ($, e, next) => {
    if (e.surface !== 'terminal' || !(await read($, isOnAtom))) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)
    const second = [e.props.model, e.props.plan].filter(part => part !== '').join(' · ')

    return (
      <Box flexDirection="row" gap={2} marginY={1}>
        <Box flexDirection="column">
          <Text>
            {'    '}
            <Text color={RED}>▗▄▄</Text>
            <Text color={CREAM}>●</Text>
          </Text>
          <Text>
            {'  '}
            <Text color={RED}>▟███▙</Text>
          </Text>
          <Text>
            {' '}
            <Text color={CREAM}>▟█████▙</Text>
          </Text>
          <Text color="claude">{' ▐▛███▜▌'}</Text>
          <Text color="claude">▝▜█████▛▘</Text>
          <Text color="claude">{'  ▘▘ ▝▝'}</Text>
        </Box>
        <Box flexDirection="column">
          <Text>
            {BULBS.concat(BULBS).map(color => (
              <Text>
                <Text color={color}>●</Text>
                <Text color={WIRE}>──</Text>
              </Text>
            ))}
          </Text>
          <Text color={GOLD} bold>
            Boldog karácsonyt!
          </Text>
          <Text> </Text>
          <Text bold>
            Claude Code <Text dimColor>v{e.props.version}</Text>
          </Text>
          <Text dimColor>{second}</Text>
          <Text dimColor>{e.props.cwd}</Text>
        </Box>
      </Box>
    )
  })

  // In the terminal, a string of lights hangs above the prompt; which bulbs rest
  // changes with the clock, so it twinkles a little each time the band is drawn.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.surface !== 'terminal' || e.props.hasSurvey || !(await read($, isOnAtom))) {
      return next(e)
    }

    const { Text } = $.ui.resolve(e)
    const count = Math.max(0, Math.min(40, Math.floor(e.props.bodyColumns / 3)))
    const beat = Math.floor((await $.clock.now()) / 1500)
    const bulbs: number[] = []

    for (let index = 0; index < count; index += 1) {
      bulbs.push(index)
    }

    return (
      <Text wrap="truncate">
        {bulbs.map(index => (
          <Text>
            <Text color={BULBS[index % BULBS.length]} dimColor={(index + beat) % 4 === 0}>
              ●
            </Text>
            <Text color={WIRE}>──</Text>
          </Text>
        ))}
      </Text>
    )
  })

  // The dim example in an empty terminal prompt.
  on('ui.render', { component: 'Placeholder' }, async ($, e, next) =>
    (await read($, isOnAtom))
      ? next({ ...e, props: { ...e.props, text: 'Kedves Claude, karácsonyra azt szeretném, ha…' } })
      : next(e),
  )

  // A small label beside the prompt's other modes, so it is clear the mode is on.
  on('ui.render', { component: 'SessionMode' }, async ($, e, next) =>
    (await read($, isOnAtom)) ? next({ ...e, props: { ...e.props, modes: [...e.props.modes, 'karácsonyi mód'] } }) : next(e),
  )

  // Claude itself gets a little of the season, in chat only.
  on('prompt.compose', async ($, e, next) => {
    const composed = await next(e)
    const isHeadless = e.surfaces.length === 0 || e.traits.includes('bare') || e.traits.includes('print')

    if (isHeadless || !(await read($, isOnAtom))) {
      return composed
    }

    return { sections: [...composed.sections, { id: 'karacsony:vibe', text: VIBE, scope: 'session' as const }] }
  })
}
