# Home profile

Home profile is the public identity on `/`: name, short bio, Meta and Meta Glasses links, and the contact row. The same path returns Markdown for agents.

## Sub-features

- `home-heading` shows the profile name as the page heading.
- `home-intro` states current work (Senior Software Engineer at Instagram), then earlier work at Meta.
- `home-links` exposes Meta and Meta Glasses as real hrefs.
- `home-contact` lists GitHub, Email, X, LinkedIn, and Claude.
- `home-markdown` returns the same identity under `Accept: text/markdown`.

## How to get to it (user POV)

- Open `/` in a browser.
- Request `/` with `Accept: text/markdown`, or fetch `/index.md`.

## Driving it with control-ui

Preconditions:

- Doctor reports ok for `$VERIFY_BASE_URL`.
- Viewport is at least 640px if you need to read the desktop card grid later; the intro does not depend on that.

- **Open home.** Navigate to `$VERIFY_BASE_URL/`. The heading is `Dylan Fernandez de Lara`.
- **Read intro.** The intro says `Senior Software Engineer at Instagram`, then `Previously, I did post-training at Meta`. Screenshot those paragraphs.
- **Confirm hrefs.** Meta is `https://ai.meta.com` (key `meta`); Meta Glasses is `https://www.meta.com/ai-glasses/` (key `aiGlasses`). Parse the hrefs, or click one and screenshot the destination. Do not film the navigation.
- **Contact row.** The links `GitHub`, `Email`, `X`, `LinkedIn`, and `Claude` are present. `Cursor` is absent. `Email` href is `mailto:fernandezdelaradylan@gmail.com`.
- **Markdown twin.** Run `.cursor/skills/verify-dylanfdl/bin/http.sh GET / --accept text/markdown --out "$VERIFY_EVIDENCE_DIR/home-profile.md"`. Status `200`, `Content-Type` includes `text/markdown`, body starts with `# Dylan Fernandez de Lara` and contains `I am an optimist.`
- **Proof.** Save `home-profile.png` of the heading + intro and `home-profile.aria.txt` showing the heading and contact link names. A copy/href claim does not need video.

## Gotchas

- The word after "I am an" is an animated `optimist.` control (`optimist. — press to animate` once hydrated). Identity proof is the heading and intro, not the rainbow animation.
- Intro copy can change. If this file lags the page, trust `HOME_INTRO_LINKS` in `lib/site.ts` and the copy in `src/app/page.tsx`, and update this file. The Muse links in `lib/site.ts` feed `llms.txt`; they are not on the homepage.
- `curl` without `Accept: text/markdown` gets HTML. Use the helper flag.
- Live/preview omit draft notes; that does not affect the intro.
