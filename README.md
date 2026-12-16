# cloudBV

Instagram carousels, short videos and social media handling for individuals and businesses.

**Contact:** [WhatsApp](https://wa.me/6281290537162) · [yosefsetiawan2001@gmail.com](mailto:yosefsetiawan2001@gmail.com)

## Selected work

### BK Teknik (laundry equipment shop, Denpasar)
The business wanted daily posts on TikTok and Instagram. I handled it end to end: creating the accounts, filming, making the videos and running the pages.

Videos in this portfolio:
- Opening a laundry from zero
- Old dryer, like new
- Store tour
- Worried about buying second-hand?

### Instagram carousels (individual creator)
- Childcare in New Zealand (10 slides)
- Money in NZ: 5 years later (9 slides)
- Money in NZ: 6 months of saving (8 slides)
- The interview without an offer (7 slides)

---

## Site guide

Plain HTML, CSS and JavaScript. No installation or build step.

| File or folder | What it holds |
|---|---|
| `index.html` | Page text and case study summaries |
| `style.css` | Colours, layout and fonts |
| `script.js` | Contact details and the project list |
| `assets/slides/` | One folder per carousel: `1.jpg`, `2.jpg`, ... |
| `assets/videos/` | MP4 files |
| `assets/posters/` | Video cover images |

### Preview on your computer
Open `index.html` in a browser.

### Publish with GitHub Pages
1. Create a public repository named `yourusername.github.io`.
2. Clone it with GitHub Desktop.
3. Copy everything in this folder into it, keeping the folder structure.
4. Commit, then push.
5. On GitHub: Settings > Pages > Deploy from a branch > `main`, `/ (root)`.

### Add a carousel
1. Create `assets/slides/my-project/` with slides named `1.jpg`, `2.jpg`, ... (4:5, 1080 x 1350).
2. In `script.js`, add a comma after the last entry in `carousels`, then add:
   `{id:"my-project", slides:8, title:"Title", en:"Short description", idn:"Deskripsi singkat"}`

### Add a video
1. Add `assets/videos/my-video.mp4` and a cover at `assets/posters/my-video.jpg`.
2. Add to `videos` in `script.js`:
   `{id:"my-video", title:"Title", en:"Short description", idn:"Deskripsi singkat"}`

Keep each video under 100 MB, GitHub's per-file limit.
