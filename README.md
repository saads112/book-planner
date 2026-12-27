# Book Planner

A Windows desktop app for planning and writing a fantasy novel. It works offline, and your books stay on your computer.

![Home page in the manuscript look](docs/manuscript.png)
![Storyboard timeline](docs/timeline.png)
![Map in the star atlas look](docs/star-atlas.png)
![Home page in the woodcut look](docs/woodcut.png)

## What it does

- **Home:** pick up where you left off, see your progress, and get suggested next steps
- **Outline and Write:** acts, chapters and scenes, with a Word file of the written chapters kept up to date automatically
- **Writing goal:** daily target, streaks and badges
- **Characters:** motivations, arcs and relationships, plus a view of who is in which chapter
- **Family tree** that draws itself
- **Map:** draw your world and place characters on it, chapter by chapter
- **Timeline:** a storyboard split by act
- **Magic:** soft to hard systems, with your own sections and rules
- **Names:** people, places, magic, spells, and items and actions
- **Check for slips:** points out likely slips, such as eye color or ages that change
- **Looks:** illuminated manuscript, star atlas, storybook woodcut, and classic light or dark

## Install

Download `Book Planner Setup.exe` from the Releases page and open it. The app is not signed, so Windows may warn you. Choose "More info", then "Run anyway".

Books are saved in `Documents\Book Planner`, with automatic backups. Updating or uninstalling does not touch that folder.

## Run from source

Needs [Node.js](https://nodejs.org) 22 or newer.

```
npm install
npm start
```

To build the installer on Windows, run `npm run dist`. It appears in the `dist` folder.

`installer.nsi` is an alternative installer script for building on Linux. Run `npx electron-builder --win dir --x64` first, then `makensis installer.nsi`.

## Credits

Built with [Electron](https://www.electronjs.org) and [docx](https://docx.js.org). The Alegreya, Alegreya Sans, Grenze Gotisch, Marcellus, Spectral and Caprasimo fonts are used under the SIL Open Font License, included in `src/fonts`.

## License

Made by SAADS. You are free to use, change and share this code, but not to sell it. It uses the MIT License with the Commons Clause, see [LICENSE.txt](LICENSE.txt). Anything you write with Book Planner is entirely yours, including to sell.
