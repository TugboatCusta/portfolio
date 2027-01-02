# Koh Wei Zhi portfolio
Plain HTML, CSS and JavaScript with no build step. Open `index.html`, or upload this folder to Vercel, Netlify or GitHub Pages.

- `index.html`: both pages. The main page is `#home` and the projects page is `#projects`; each big project has its own link, such as `#fotgenie`. Colours are at the top of the style block
- The FotGenie, Meerkat and honeypots stories are their own pages, `#fotgenie-story`, `#meerkat-story` and `#honeypots-story`, near the end of `index.html`
- `content.js`: team project list and skills
- `field.js`: the dot scenes
- `Koh-Wei-Zhi-Resume.pdf`: the résumé behind the download links. To update it, replace the file and keep the name
- `page.js`: scrolling, reveals and hover effects

To add a picture to any project, put the file in `images/` and add a line under that project's id in `PICTURES`, near the top of `content.js`. The ids are in `PROJECTS` and `MORE` in the same file.

To add a SmartRobo or Meerkat video, add a line to `VIDEOS` in `content.js`. The video must be public or unlisted on YouTube.

YouTube videos do not play when `index.html` is opened by double-clicking it. To watch them on your own computer, run `python -m http.server` in this folder and open http://localhost:8000. They play normally once the site is online.
- `meerkat.js` plays the recording in `clips/` on the Meerkat story
- The pause button on the drawings stops all background motion and is remembered on that device. People who ask their device for less motion get still drawings by themselves
