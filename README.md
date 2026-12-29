# Blaze

Prototype of a 1v1 card and dice game played on a baby-foot table, on one screen or online.
The interface is in French.

## Commands

```sh
npm install
npm run dev         # start the app locally
npm test            # run the tests
npm run lint        # check code style
npm run build       # type-check and build into dist/
```

## Checks and deployment

- `.github/workflows/sanity.yml` lints, tests, type-checks and builds every push to `main`.
- `.github/workflows/deploy.yml` builds and publishes to GitHub Pages when a tag is pushed:

```sh
git tag v0.1.0
git push origin v0.1.0
```

Set these once in the GitHub repository settings:

1. **Pages > Build and deployment > Source**: choose **GitHub Actions**.
2. **Environments > github-pages > Deployment branches and tags**: if deployments are limited to
   `main`, add a **tag** rule with the pattern `*`. Otherwise GitHub rejects tag deployments.

`dist/` uses relative URLs and hash routes, so it works from any sub-path, including GitHub Pages.

## How it works

- **Cards**: write each card's name, effect and description. The sample cards only have
  a name: you write the rest. Save the set to a JSON file and load it back later or on another computer.
- **Match**: place 11 cards per team, one of them in goal, then start the match. Roll the dice,
  move or activate cards and keep the score.

The app never applies effects or compares the dice with the cards: players decide what happens and
move cards, activate them or change the score by hand.
Dragging a card off the table removes it.
The dice can be rolled at any time, even before the match starts.
The log lists every action, oldest first. Starting a new match empties it, and so does its "Effacer" button.
"Télécharger" saves it as a PDF.
Filling a team at random puts the card named "Gardien" in goal and never on another bar.
Cards, the current match and its log are saved in the browser.

## Playing online

One player creates a room, with a password if they want one, and sends its link or code to the
other. The room code is in the URL (`#/room/<code>`), so refreshing the page returns to the room.

- The room starts with a copy of its creator's cards. Local cards and the local match are not changed.
- The creator's browser is the host: it holds and saves the game. Guests are locked while it is
  away, and reconnect by themselves when it comes back.
- Everyone in a room can change everything, including both teams and the cards.
- Browsers find each other through the free public PeerJS server, then talk directly (WebRTC).

## Card file format

```json
{
  "version": 1,
  "cards": [
    {
      "id": "striker",
      "name": "Striker",
      "effect": "Score 1 goal.",
      "description": "Lives for the sound of the goal."
    }
  ]
}
```

Only `name` is required. Keep the same `id` when editing a card so it stays on the table.

## Code structure

Components follow atomic design in `src/components/`:

- `atoms/`: single controls (button, input, die, card face). Props and events only.
- `molecules/`: small groups of atoms (card button, table slot). Props and events only.
- `organisms/`: whole sections (table, dice, card library). They read and change the stores.
- `templates/`: page layouts made of slots.

`src/pages/` assembles organisms into templates.

## Changing the rules

- Table layout and team size: `src/utils/table.ts`
- Placement and turns: `src/stores/match.ts`
- Dice: `src/utils/dice.ts`
- Log texts: `src/stores/log.ts`, PDF: `src/utils/logPdf.ts`
- Online rooms: connection in `src/composables/useRoom.ts`, shared changes in `src/utils/gameSync.ts`.
  New fields in the match state are shared without extra code.
- Tutorial steps: `src/content/tutorial.ts`. Update them when a feature changes.
- Player silhouettes: poses in `src/utils/poses.ts`, drawing in `src/utils/silhouettes.ts`
