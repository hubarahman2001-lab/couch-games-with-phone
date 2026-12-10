**Live:** https://phone-party.pages.dev

# Phone Party

Party games for the big screen, with phones as the controllers. Open the game on a TV or laptop, and everyone scans the QR code with their phone. No app, no sign-up, nothing to install.

## The games

- **Turbo Track**: a race of 3 laps with 4 toy cars (CPU cars fill the empty seats). Tilt the phone to steer, hold GO, and shake the phone to fill your turbo. Turn on **Workout race** and the car only moves while you run on the spot.
- **Kitchen Rush**: a co-op cooking game. Chop lettuce and tomatoes, fry burgers and make tomato soup, then plate the food and serve it before the orders run out.
- **Sumo Island**: bump everyone into the sea before the island shrinks. Last one standing wins.
- **Paint Wars**: run around painting the ground your colour. Most ground after one minute wins.
- **Doodle Guess** (2+ phones): one phone gets a secret word and draws it with a finger. The drawing appears live on the big screen and everyone else types guesses on their phones. Faster guesses score more.
- **Dragon Boat** (workout): paddle in time with the drum. Swing your phone like an oar on every beat, or tap PADDLE. Strokes on the beat push the boat much further.
- **Crane Tower**: take turns tapping DROP to release a floor from a swinging crane. Stack them straight; a lean too far and the tower topples. 3 misses and it's over.
- **Animal Garden**: a co-op farm. Take seeds, plant them, water them with a can you fill at the pond, pick the crops, and feed each animal the food it asks for before sunset.

## How to play

1. Open `index.html` on the big screen. The GitHub Pages link works.
2. On each phone, scan the QR code, or open `phone.html` and type the 5-letter code.
3. The first phone to join picks the game and presses Start.

The phone controls:
- **Racing**: the wheel follows your tilt. If the steering feels backwards, tap "Flip tilt". "Centre" resets straight ahead, and "Use buttons" switches to Left and Right buttons.
- **Kitchen and Garden**: drag anywhere on the left side to walk. A grabs, drops and uses things. B chops in the kitchen, pets animals in the garden, or dashes.

## How it works

- Plain HTML, CSS and JavaScript, with no build step, so it runs straight from GitHub Pages.
- The 3D graphics use [three.js](https://threejs.org) from a free CDN. Everything is drawn in code: low-poly cars, chefs, farmers and animals, with soft shadows.
- The phones talk to the big screen directly over WebRTC, using [PeerJS](https://peerjs.com) and its free matchmaking server. Nothing is stored, and there are no accounts.
- Files:
  - `index.html` + `host.js`: the big screen
  - `phone.html`: the controller
  - `kit.js`: shared 3D models, effects and sound
  - `games/`: one file per game
  - `net.js`: the connection code

For local testing, add `?peerhost=127.0.0.1:9000` to both pages to use your own PeerServer.

## Copyright

© 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell.

This is not open source. See [LICENSE](LICENSE).

## Design resources used
Checked on 10 Dec 2026 against the free design skills saved in the tool book, read in full: Emil Kowalski's animation review rules (strong ease-out curves, no animation from scale 0, no ease-in on UI, press scale 0.97, reduced motion respected) and Charles' design-principles floors (44px touch targets, 12px minimum text, 16px inputs, hover effects only on real pointers, visible focus, pinch-zoom never locked). Plus the house rules in RULEBOOK.md: drawn SVG icons instead of emoji, self-hosted fonts, its own look.
