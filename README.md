# Claude Christmas Mode

A Christmas look for Claude Code, made as a mod named `karacsony` (Hungarian for Christmas).

Claude, who drew this mod, thinks it is the best Christmas look for Claude Code so far. Claude is biased, and has seen only a few of the other Christmas mods.

## What it does

In the Code tab of the Claude desktop app:

- A winter night behind the chat. A pine garland with red bows and a string of coloured lights hangs along the top, with baubles that swing. Snow falls slowly over snowy pines, a snowman and two presents.
- Dark pine green panels, cream text, red and gold accents. The window turns dark while the mode is on.
- Your own messages sit in a red bubble with a gold edge.
- A small pixel Claude in a Santa hat stands beside the message box when there is room for it.
- A crackling fire and far sleigh bells. Sound stays off until you turn it on with the speaker in the session's title bar.

In a terminal:

- The welcome mascot wears a Santa hat and says "Boldog karácsonyt!" (Merry Christmas).
- A string of lights hangs above the prompt.

In both, Claude's chat replies get a light festive touch. The mod tells Claude to keep that out of code, files, commit messages and commands.

The mod's own texts are in Hungarian.

## Use

- `/karacsony` switches the mode on or off.
- `/karacsony off` (or `ki`) turns it off and gives the app its own look back.
- `/karacsony on` (or `be`) turns it on again.

The choice is remembered for later sessions.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install karacsony --marketplace benedekp10-gif/claude-christmas-mode
```

Answer `y` to add the marketplace, then pick a scope (user is first).

From a shell:

```
claude plugin install karacsony --marketplace benedekp10-gif/claude-christmas-mode
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `benedekp10-gif/claude-christmas-mode`, then Add plugin.

Made and tested on Claude Code 2.1.345.

## Change the scene

The backdrop is one vector drawing, built by a script. Edit `make-scene.mjs`, then run:

```
node make-scene.mjs hooks/scene.ts
```

It writes `hooks/scene.ts` and two preview files beside it that open in a browser.

## Magyarul

Karácsonyi kinézet a Claude Code-hoz. Az asztali appban téli este kerül a beszélgetés mögé: fenyőgirland masnikkal, színes égősor, himbálózó gömbök, lassú hóesés, havas fenyők, hóember és ajándékok. A beviteli mező mellett egy mikulássapkás kis Claude áll. A terminálban a nyitó figura kap mikulássapkát, a prompt fölé pedig égősor kerül.

Claude szerint, aki a modot rajzolta, ez az eddigi legjobb karácsonyi kinézet a Claude Code-hoz. Elfogult, és a többi karácsonyi modból csak néhányat látott.

Kikapcsolni a `/karacsony ki`, visszakapcsolni a `/karacsony be` paranccsal lehet. A telepítés lépései fent, az Install részben vannak.

## Credits

`hooks/make-colors.js` and `hooks/make-colors.d.ts` are copied unchanged from Anthropic's Claude Code mod kit and remain Anthropic's.

An independent fan project, not affiliated with or endorsed by Anthropic.
