# ChefPro — lablab.ai submission package

Upload these files to the hackathon portal. Copy form text from [`LABLAB-SUBMISSION.md`](LABLAB-SUBMISSION.md).

| File                                       | Use                                                          |
| ------------------------------------------ | ------------------------------------------------------------ |
| [`cover.png`](cover.png)                   | Cover image (16:9)                                           |
| [`ChefPro-Slides.pdf`](ChefPro-Slides.pdf) | Slide deck                                                   |
| [`demo.mp4`](demo.mp4)                     | Video presentation (~30s screen capture)                     |
| [`VIDEO-SCRIPT.md`](VIDEO-SCRIPT.md)       | Optional: re-record with voiceover for stronger presentation |

## Regenerate assets

```bash
# Refresh app screenshots (dev server + demo login required)
node submission/capture-screenshots.mjs

node submission/generate-cover.mjs
node submission/generate-pdf.mjs

# Full demo video with ElevenLabs voiceover (add keys to .env first):
node submission/build-demo.mjs

# Re-mux only (narration + existing silent video):
node submission/build-demo.mjs --skip-record
```

**ElevenLabs `.env` vars:** `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID` (optional `ELEVENLABS_MODEL_ID`).

Dev server must be running for localhost recording (`npm run dev`).

## Portal checklist

- [ ] Paste title, descriptions, tags from `LABLAB-SUBMISSION.md`
- [ ] Upload `cover.png`
- [ ] Upload `ChefPro-Slides.pdf`
- [ ] Upload `demo.mp4` (or re-record per `VIDEO-SCRIPT.md`)
- [ ] GitHub: https://github.com/CuevaLabsDev/chef-pro
- [ ] App URL: https://chefproai.vercel.app
