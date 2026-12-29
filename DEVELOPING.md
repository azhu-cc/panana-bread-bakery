# Panana's notes

These are my own notes for keeping the bakery going. I'm the only one who adds recipes. To get the cookbook, see the [README](README.md).

It's plain HTML, CSS and JavaScript with no server. The whole website is the `site` folder, and there's nothing to install for it.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer.

1. Open this folder in VS Code.
2. Open the terminal: **Terminal > New Terminal**.
3. Type `npx serve site` and press Enter. The first time, it asks to install `serve`, so say yes.
4. Hold Ctrl (Cmd on a Mac) and click the link it prints. Refresh the page to see your changes.

Opening `index.html` directly won't load the recipes.

`node build.js` checks every recipe at several sizes and tells you what's wrong if something is.

## Add a recipe

1. Make `site/recipes/banana-bread.json`. The file name becomes the link: `/#banana-bread`.
2. Add `"banana-bread"` to `site/recipes/index.json`. That list is the order on the shelf.
3. Run `node build.js`. It tells you what's wrong if something is.
4. Push.

The short way to write one:

```json
{
  "title": "Banana bread",
  "note": "One line for the shelf.",
  "yield": "8 slices",
  "tags": ["Bread", "Sweet"],
  "groups": [
    { "name": "Batter", "items": [
      "190 g / 1 1/2 cups flour",
      "2 eggs",
      "3 ripe bananas, mashed",
      "Salt, to taste"
    ] }
  ],
  "steps": [
    { "title": "Mix", "time": "5 min", "text": "Whisk {flour} with 2 eggs." },
    { "title": "Bake", "time": "50 min", "text": "175°C / 350°F, until a skewer comes out clean." }
  ],
  "tips": ["**Use black bananas.** They're sweeter."]
}
```

- **`tags`** are the tabs on the right side of the card. Use the same word on several recipes and clicking it shows them together. Up to five each, and new words just work.
- **Amounts in steps scale by themselves.** Temperatures, times and sizes in cm or inches don't.
- **`{flour}`** prints the amount and name from the ingredient list, so changing the list changes the step.
- **`[28 g]`** in square brackets never scales. Use it for "28 g each".

`cheesy-garlic-rolls.json` is the long way, with pan sets, whole eggs, per-pan amounts and a world.

## Give a recipe its own world

Add `"world": "some-name"` to the recipe and create `site/worlds/some-name.js`. Copy `paper-garden.js` to start: it holds the page's own styles, drawings and layout, and gets its numbers from the same recipe file. Without a world, a recipe opens in the cookbook style.

## The "Coming soon" tile

It's the `SOON` line near the top of `site/js/app.js`. Change `next` to whatever you're working on and `draw` to `roll`, `cookie`, `square`, `loaf` or `plate`. When a recipe is ready, add its file and change `next`. An empty `next` shows an empty pan.

## Link your other sites

Paste your portfolio and photobooth addresses into the `SITES` line in `site/js/app.js`. Each link shows at the bottom of the page once it has an address.

## Change the email address

"Send me a recipe" opens an email to you. The address and the starter text are the first lines of `site/js/app.js`. The address also shows at the bottom of the home page, for anyone whose computer has no email app set up.

## Other things to change

| What | Where |
|---|---|
| Colors and layout | `site/style.css` |
| The garlic rolls page | `site/worlds/paper-garden.js` |
| The colored pencil drawings | `site/js/pencil.js` |
| The cross-stitch lettering | `site/js/stitch.js` |
| How amounts are rounded and scaled | `site/js/recipe.js` |
| Page title and description | `site/index.html` |
| Link preview picture and tab icon | `site/img/share.png`, `site/img/icon.svg` |

## Put it online

[CLOUDFLARE.md](CLOUDFLARE.md) has the steps. After that, every push to `main` updates the site.

**Another host:** run `node build.js` and upload the `site` folder. For link previews, set `SITE_URL` to the site's address before you build. That writes the address into `site/index.html`.

## Make the desktop app

See [desktop/README.md](desktop/README.md).
