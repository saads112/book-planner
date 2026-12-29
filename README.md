# Book Planner

![Book Planner](docs/cover.png)

A Windows desktop app for planning and writing a fantasy novel, with a mode for running Dungeons & Dragons campaigns. It works offline, and your books stay on your computer.

## What it does

- **Home:** pick up where you left off, see your progress, and get suggested next steps
- **Outline and Write:** acts, chapters and scenes, with a Word file of the written chapters kept up to date automatically
- **Writing goal:** daily target, streaks and badges
- **Characters:** motivations, arcs and relationships, plus a view of who is in which chapter
- **Interactions:** a color-coded tree for each character that shows who they like, hate, are indifferent to or have not met, with feelings and colors of your own
- **Family tree** that draws itself
- **Map:** draw your world and place characters on it, chapter by chapter. Or upload a picture of your own map and draw on it, paint things out, or trace over it
- **Pop out any tab** into its own window, for a second monitor. Edit in any window and the others keep up
- **Map icons** in a hand-inked, medieval style: mountains, forests, castles and ruins, plus temples, standing stones, battlefields, ships, sea serpents and dragons, at any size
- **Religion:** beliefs, gods, rules and followers for each faith. Click a landmass on the map to show who believes what there
- **Timeline:** a storyboard split by act
- **Hero's journey:** twelve stages to fill in, rename or leave out, for as many heroes as you like
- **Magic:** big systems with smaller ones inside them, each with its own powers, rules and people who use it
- **Names:** people, places, magic, spells, and items and actions
- **Check for slips:** points out likely slips, such as eye color or ages that change
- **Quick search** in every long list and menu
- **D&D mode:** a switch in Settings turns the app into a Dungeon Master's planner, with sessions, quests, party, encounters with difficulty, a fight tracker, dice, and a library of monsters, spells, magic items and conditions. Campaigns are kept apart from books
- **Several books:** start, switch, rename or delete them. Deleting a book keeps its Word file
- **Looks:** illuminated manuscript, star atlas, storybook woodcut, and classic light or dark

## Screenshots

**Home:** your latest chapter, the contents page and good next steps
![Home page](docs/home.png)

**Magic:** a big system, and the smaller ones inside it
![A magic system with three smaller systems](docs/magic.png)

Each smaller system has its own powers, rules and people
![A smaller magic system with its powers and rules](docs/magic-smaller-system.png)

**Write:** with the chapter's plan beside you
![Writing a chapter](docs/write.png)

**Timeline:** a storyboard, act by act
![Storyboard timeline](docs/timeline.png)

**Hero's journey:** the stages around a wheel, filled in as you go
![Hero's journey](docs/heros-journey.png)

**Interactions:** how one character feels about everyone else
![Interactions tree](docs/interactions.png)

**Characters:** where they start, where they are now and where they end up
![A character's arc](docs/character.png)

**Family tree**
![Family tree](docs/family-tree.png)

**Map:** draw your world and see where everyone is in each chapter
![Map with characters on it](docs/map.png)

**Popped-out tabs:** write on one screen with the map open on the other
![Writing in one window with the map in another](docs/pop-out.png)

**Religion:** click a landmass to give it a faith. Stripes show where two overlap
![Religions laid over the map](docs/religion-map.png)

Each religion has its own page
![A religion's page](docs/religion.png)

**Your own map:** upload a picture and draw on top of it
![An uploaded map being edited](docs/own-map.png)

| Star atlas look | Woodcut look |
| --- | --- |
| ![Star atlas look](docs/star-atlas.png) | ![Woodcut look](docs/woodcut.png) |

## Install

Download `Book Planner Setup.exe` from the Releases page and open it. The app is not signed, so Windows may warn you. Choose "More info", then "Run anyway".

Books are saved in `Documents\Book Planner`, in a local SQLite database (`books.db`) with automatic backups. Books from versions before 2.0 are moved into it the first time you open the app, and the old file is kept as a backup. Updating or uninstalling does not touch that folder.

## Run from source

Needs [Node.js](https://nodejs.org) 22 or newer.

```
npm install
npm start
```

To build the installer on Windows, run `npm run dist`. It appears in the `dist` folder.

`installer.nsi` is an alternative installer script for building on Linux. Run `npx electron-builder --win dir --x64` first, then `makensis installer.nsi`.

## Credits

Built with [Electron](https://www.electronjs.org) and [docx](https://docx.js.org). The Alegreya, Alegreya Sans, Grenze Gotisch, Marcellus, Spectral, Caprasimo, Fondamento and Patrick Hand fonts are used under the SIL Open Font License, included in `src/fonts`.

### Dungeons & Dragons rules

This work includes material taken from the System Reference Document 5.1 (“SRD 5.1”) by Wizards of the Coast LLC and available at https://dnd.wizards.com/resources/systems-reference-document. The SRD 5.1 is licensed under the Creative Commons Attribution 4.0 International License available at https://creativecommons.org/licenses/by/4.0/legalcode.

That material is in `src/srd.js`, reformatted from the data in [5e-database](https://github.com/5e-bits/5e-database). It stays under its own license, not the one below. Book Planner is not made, sponsored or endorsed by Wizards of the Coast.

## License

Made by SAADS. You are free to use, change and share this code, but not to sell it. It uses the MIT License with the Commons Clause, see [LICENSE.txt](LICENSE.txt). Anything you write with Book Planner is entirely yours, including to sell.
