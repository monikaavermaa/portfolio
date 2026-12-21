# Monika Verma — portfolio

Static site: `index.html`, `style.css`, `script.js`. No external CDNs; fonts and icons are in `vendor/`.

## Photos (just drop files in with these exact names, no code changes needed)
| Where on the site | File | Best size |
|---|---|---|
| Hero (profile) | `images/main.jpg` | square, ~600x600 |
| Moments slide 1 – Best Content Creator | `images/moments/01-best-content-creator.jpg` | landscape ~1200x800 |
| Moments slide 2 – Tech fest core team | `images/moments/02-tech-fest.jpg` | landscape ~1200x800 |
| Moments slide 3 – Design & editing work | `images/moments/03-design-work.jpg` | landscape ~1200x800 |
| Project – KeySprint screenshot | `images/projects/keysprint.jpg` | ~1200x750 |
| Project – StackUp screenshot | `images/projects/stackup.jpg` | ~1200x750 |

Until a file exists, a placeholder shows. Keep each photo under ~300 KB (squoosh.app works well).

## Other things to fill in
- Contact form: set `CONTACT_EMAIL` at the top of `script.js`. Empty = form hidden.
- Project repo links: in `index.html`, put the repo URL in each `project-link` and delete `hidden`.
- New journey entry: copy the commented template at the end of the timeline.

## Testing locally
Open with a local server (VS Code Live Server, or `python -m http.server`), not by double-clicking:
browsers block fonts on `file://`.
