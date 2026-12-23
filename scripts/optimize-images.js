const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// Generate the portfolio's display sizes separately. Keep the originals for
// full-size viewers and future crops. These run at authoring time, not on Workers.
async function portfolioImages(check = false) {
  const root = path.join(__dirname, '../public');
  const photos = {
    snow: 1200, station: 960, dusk: 960, train: 1120,
    canopy: 920, 'gaza-city-2007': 720, 'jfk-1973': 920, summer: 860,
    jacob: 768, 'youth-board': 800, hike: 1600,
    skiing: 720, biking: 720, 'wash-park': 720, 'turkey-trot': 720,
  };
  const cards = {
    kenzis: 'preview', 'kent-denver-alerts': 'cover', 'lucky-sparrow': 'preview',
    crestmoor: 'preview', 'safe-online-exam': 'cover',
  };
  async function render(source, dest, width, quality) {
    const output = path.join(root, dest);
    if (check) {
      const info = await sharp(output).metadata();
      const original = await sharp(path.join(root, source)).metadata();
      if (info.format !== 'webp' || info.width !== Math.min(original.width, width) ||
          Math.abs(info.height - info.width * original.height / original.width) > 1 ||
          info.exif || info.xmp || fs.statSync(output).size > 250 * 1024) {
        throw new Error(`Invalid size, metadata or format for ${dest}`);
      }
      return;
    }
    fs.mkdirSync(path.dirname(output), { recursive: true });
    const result = await sharp(path.join(root, source))
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 5 })
      .toFile(output);
    console.log(dest, result.width, result.height, result.size);
  }
  for (const [name, width] of Object.entries(photos)) {
    await render(`photos/${name}.webp`, `photos/display/${name}.webp`, width, name === 'snow' ? 74 : 81);
  }
  for (const [slug, name] of Object.entries(cards)) {
    await render(`projects/${slug}/${name}.webp`, `projects/cards/${slug}.webp`, 896, 86);
  }
  await render('projects/crestmoor/cover.webp', 'projects/crestmoor/directory-preview.webp', 1120, 87);
}

module.exports = portfolioImages;

if (require.main === module) {
  portfolioImages().catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}
