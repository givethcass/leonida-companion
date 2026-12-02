# Art

The app's region scenes and community photos are paintings rendered by code: `engine.js` is a small canvas
toolkit (noise clouds and fog, ridges, palms, cypress, skylines, neon, mirrored water, glints, bloom, grain),
`scenes.js` composes each picture. All of it is original; nothing comes from the game's art or from photos.

```sh
node tools/art/render.cjs apps/mobile/assets/art            # all scenes
node tools/art/render.cjs /tmp/out photo-gator,sunset        # some, elsewhere
```

Open `tools/art/index.html` in a browser to look at them while editing.
