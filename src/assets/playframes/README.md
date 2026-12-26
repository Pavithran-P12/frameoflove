# Play Frames photos

Every folder here is one sport, and every folder inside it is one event. Add photos, push,
and the Play Frames page (frameoflove.co.in/play-frames) updates itself. No code changes.

    playframes/
      cricket/                    a sport
        sport.json                optional: title, order, tile, tileFocus
        ranji-trophy/             an event
          01.jpg, 02.jpg …        shown in file-name order
          event.json              optional: title, detail, order, alt

- **New event:** add a folder inside the sport, e.g. `cricket/state-finals-2027/`.
- **New sport:** add a folder here, e.g. `kabaddi/finals/`. It gets its own section and menu tile.
- **Photos:** JPEG, about 2000 px on the long edge, quality ~84 (0.2 to 0.6 MB). No borders, logos
  or text added on top. Smaller copies for phones are made automatically.
- Put the strongest photo first. The first photo of the first event opens the section.
- `tile` picks the photo on the sport's tile at the top of the page, e.g. `"ranji-trophy/02.jpg"` (otherwise the
  first photo). `tileFocus` is the part to keep in view, e.g. `"40% 60%"`: left to right, then top to bottom.
- `detail` is the place and year, e.g. `"Mumbai, 2024"`. `alt` describes each photo in a few
  words for people who cannot see it.

Court colours and line markings per sport live in `src/components/CourtLines.astro` and the
"Play Frames" part of `src/styles/global.css`.
