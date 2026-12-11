import { expect, mock, test } from 'claude-code/testing'

const BACKDROP = {
  plugin: 'karacsony',
  component: 'Backdrop',
  props: {
    scene: 'karacsony-este',
    plugin: 'karacsony',
    glass: { blur: 18, tint: '#0d1613', opacity: 0.72 },
  },
} as const

const BESIDE = {
  plugin: 'karacsony',
  component: 'BesidePrompt',
  props: { maxColumns: 30, floatRows: 12, floatColumns: 120, isWorking: false, view: {} },
} as const

const WELCOME = {
  plugin: 'karacsony',
  component: 'Welcome',
  requestId: 'site:welcome',
  props: { version: '2.1.345', model: 'Fable 5.2', plan: 'Max', cwd: '~/proba', agent: null, isLive: true },
} as const

const BAND = {
  plugin: 'karacsony',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 60,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const

// A slash command as the person's Enter raises it.
const typed = (args: string) =>
  ({
    command: 'karacsony',
    args,
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 100 },
  }) as const

test('the backdrop draws the scene on the desktop and on a phone', async $ => {
  for (const surface of ['desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BACKDROP, surface })
    const svg = await ui.find({ type: 'Svg' })

    expect(svg).toBeDefined()
    expect(String(svg?.props.source)).toMatch(/^<svg /)
    // The friend stands in the scene on a phone alone: the desktop has one beside the message box.
    expect(String(svg?.props.source).includes('translate(1830 ')).toBe(surface === 'mobile')
    await ui.unmount()
  }
})

test('the friend in the Santa hat stands beside the desktop prompt', async $ => {
  const ui = await $.ui.mount({ ...BESIDE, surface: 'desktop' })
  const inks = (await ui.findAll({ type: 'Box' })).map(box => box.props.backgroundColor)

  expect(inks).toContain('#d63c30')
  expect(inks).toContain('#f7f3ea')
  expect(inks).toContain('#d97757')
  await ui.unmount()
})

test('a gutter too narrow for the friend is left to the engine', async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })

  const ui = await $.ui.mount({ ...BESIDE, props: { ...BESIDE.props, maxColumns: 6 }, surface: 'desktop' })

  expect((await ui.find({ type: 'Text', text: /engine/ }))?.text).toBe('engine')
  await ui.unmount()
})

test('the terminal welcome wears the hat and says hello', async $ => {
  const ui = await $.ui.mount({ ...WELCOME, surface: 'terminal' })

  expect(await ui.find({ type: 'Text', text: /Boldog karácsonyt!/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /2\.1\.345/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /Fable 5\.2 · Max/ })).toBeDefined()
  await ui.unmount()
})

test('the terminal band is a string of lights', async ($, on) => {
  mock.clock(on)

  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  const bulbs = (await ui.findAll({ type: 'Text' })).filter(text => text.text === '●')

  expect(bulbs).toHaveLength(20)
  await ui.unmount()
})

test('/karacsony ki clears the look, hides the friend and is remembered', async ($, on) => {
  mock.store(on)

  let sets = 0
  let clears = 0

  on('command.register', () => ({ value: { command: 'karacsony' } }))
  on('theme.set', () => {
    sets += 1

    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  on('theme.clear', () => {
    clears += 1

    return { value: { isDrawn: false, reason: 'cleared' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(sets).toBe(1)

  const off = await $.command.run(typed('ki'))

  expect(off.text).toMatch(/Kikapcsoltam/)
  expect(clears).toBe(1)

  const ui = await $.ui.mount({ ...BESIDE, surface: 'desktop' })

  expect((await ui.find({ type: 'Text', text: /engine/ }))?.text).toBe('engine')
  await ui.unmount()

  const back = await $.command.run(typed(''))

  expect(back.text).toMatch(/Bekapcsoltam/)
  expect(sets).toBe(2)
})
