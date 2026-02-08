# Store Screens

A simple client-side tool to crop app screenshots for Apple App Store and Google Play Store submissions. Upload multiple screenshots, position crop guides for each store preset, and export everything as a ZIP.

## Requirements

- [Node.js](https://nodejs.org/) 18+
- npm (comes with Node.js)

## Getting Started

```bash
git clone https://github.com/luizhbesper/appstore-screenshots.git
cd appstore-screenshots
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

To build for production:

```bash
npm run build
npm run preview
```

The `dist/` folder can be deployed to any static hosting (Vercel, Netlify, GitHub Pages, etc.).

## How to Use

1. **Upload** one or more screenshots (drag & drop or click to browse)
2. **Add more** screenshots using the `+` button in the thumbnail strip
3. **Select presets** from the sidebar — toggle which store sizes you need
4. **Position the crop** for each preset by clicking its name and dragging the crop guide
5. **Export** — downloads a ZIP with all screenshots organized in folders

## Supported Presets

| Store | Preset | Dimensions |
|-------|--------|------------|
| Apple | iPhone 6.9" | 1320 x 2868 |
| Apple | iPhone 6.7" | 1290 x 2796 |
| Apple | iPhone 6.5" | 1242 x 2688 |
| Apple | iPhone 5.5" | 1242 x 2208 |
| Apple | iPad 13" | 2064 x 2752 |
| Apple | iPad 12.9" | 2048 x 2732 |
| Google | Phone | 1080 x 1920 |
| Google | Tablet 10" | 1200 x 1920 |

## Output

Files are exported as PNG inside a ZIP, organized by screenshot:
```
screenshots.zip
├── screen1/
│   ├── screen1_apple69.png
│   ├── screen1_google_phone.png
│   └── ...
├── screen2/
│   ├── screen2_apple69.png
│   └── ...
```

## License

MIT
