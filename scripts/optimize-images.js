const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// Generate the portfolio's display sizes separately. Keep the originals for
// full-size viewers and future crops. These run at authoring time, not on Workers.
async function portfolioImages(check = false, capture, onlyCollection = false) {
  const root = path.join(__dirname, '../public');
  const photos = {
    canopy: 920, 'gaza-city-2007': 720, 'jfk-1973': 920, summer: 860,
    jacob: 768, 'youth-board': 800, hike: 1100,
    skiing: 720, biking: 720, 'wash-park': 720, 'turkey-trot': 720, hagen: 960,
  };
  const cards = {
    kenzis: 'preview', 'kent-denver-alerts': 'cover', 'lucky-sparrow': 'preview',
    crestmoor: 'preview', 'safe-online-exam': 'course',
  };
  async function render(source, dest, width, quality, crop) {
    const output = path.join(root, dest);
    if (check) {
      const info = await sharp(output).metadata();
      const original = await sharp(path.join(root, source)).metadata();
      if (info.format !== 'webp' || info.width !== Math.min(original.width, width) ||
          Math.abs(info.height - info.width * (crop?.height ?? original.height) / (crop?.width ?? original.width)) > 1 ||
          info.exif || info.xmp || fs.statSync(output).size > 250 * 1024) {
        throw new Error(`Invalid size, metadata or format for ${dest}`);
      }
      return;
    }
    fs.mkdirSync(path.dirname(output), { recursive: true });
    const input = sharp(path.resolve(root, source));
    if (crop) input.extract(crop);
    const result = await input
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 5 })
      .toFile(output);
    console.log(dest, result.width, result.height, result.size);
  }
  // Screenshots stay outside public until resized and stripped of metadata.
  if (capture) {
    const [source, dest, width = 2000, quality = 88] = capture;
    if (!source || !/^my-work\/[a-z0-9-]+\/[a-z0-9-]+\.webp$/.test(dest)) {
      throw new Error('Use --capture input.png my-work/slug/name.webp [maxWidth] [quality]');
    }
    return render(path.resolve(source), dest, Number(width), Number(quality));
  }
  // All project thumbnails fill the same 8:5 frame. Each preview is a separate
  // rendition. The screenshot viewer always gets the uncropped source file.
  const { collections } = await import('../src/app/my-work/collections.ts');
  const { archive } = await import('../src/app/my-work/archive/archive.ts');
  for (const slug of collections.flatMap(group => group.slugs)) {
    cards[slug] = ['phones', 'young-americans'].includes(slug) ? 'preview' : 'cover';
  }
  for (const item of archive) {
    if (item.preview) cards[item.slug] = item.preview;
  }

  // A pair of iPhone screens shows the lobby and the chase at a readable scale.
  async function phonePair(width, height) {
    const inset = Math.round(width * .04);
    const screenWidth = Math.floor((width - 3 * inset) / 2);
    const screens = await Promise.all(['cover', 'seeker'].map(async (name, i) => ({
      input: await sharp(path.join(root, 'my-work/manhunt-crews', name + '.webp'))
        .resize(screenWidth, height - inset, { position: 'top' }).png().toBuffer(),
      left: inset + i * (inset + screenWidth), top: inset,
    })));
    return sharp({ create: { width, height, channels: 3, background: '#252529' } }).composite(screens);
  }
  for (const [slug, name] of Object.entries(cards)) {
    const source = path.join(root, 'my-work', slug, name + '.webp');
    for (const [dir, width, quality] of [['', 896, 86], ['mobile/', 640, 84], ['small/', 320, 84]]) {
      const height = width * 5 / 8;
      const dest = `my-work/cards/${dir}${slug}.webp`;
      const output = path.join(root, dest);
      if (check) {
        const info = await sharp(output).metadata();
        if (!fs.existsSync(source) || info.format !== 'webp' || info.width !== width || info.height !== height ||
            info.exif || info.xmp || fs.statSync(output).size > 250 * 1024) {
          throw new Error(`Invalid card or missing source for ${dest}`);
        }
        continue;
      }

      let image;
      if (slug === 'manhunt-crews') {
        image = await phonePair(width, height);
      } else {
        image = sharp(source);
        // Keep the three visitor links and statistics together, below the announcement.
        if (slug === 'plentiful') image.extract({ left: 120, top: 348, width: 1200, height: 750 });
        // Keep the ski dial on the left. Most web apps need the navigation bar at the top.
        const position = slug === 'poverlay' ? 'left' : 'top';
        image.resize(width, height, { position });
      }
      fs.mkdirSync(path.dirname(output), { recursive: true });
      const result = await image.webp({ quality, effort: 5 }).toFile(output);
      console.log(dest, result.width, result.height, result.size);
    }
    // Keep detail in the viewer. Small screens only need a 2x inline preview.
    // Use the same width cutoff as ProjectImage. Never crop an article image.
    const folder = `my-work/${slug}`;
    for (const file of fs.readdirSync(path.join(root, folder))) {
      if (!file.endsWith('.webp') || file.endsWith('preview.webp')) continue;
      const source = `${folder}/${file}`;
      const { width, height } = await sharp(path.join(root, source)).metadata();
      if (width >= 960) {
        await render(source, `my-work/mobile/${slug}/${file}`, height >= 2 * width ? 512 : 768, 86);
      }
    }
  }
  if (onlyCollection) return;
  for (const [name, width] of Object.entries(photos)) {
    await render(`photos/${name}.webp`, `photos/display/${name}.webp`, width, 81);
  }
  // Match the phone's 8:5 object-fit crop at 20% without transferring the
  // invisible top and bottom of the tall portrait.
  const { width, height } = await sharp(path.join(root, 'photos/jacob.webp')).metadata();
  const cropHeight = Math.round(width * 5 / 8);
  await render('photos/jacob.webp', 'photos/display/mobile/jacob.webp', 768, 81, {
    width, height: cropHeight, top: Math.round((height - cropHeight) * 0.2), left: 0,
  });
  await render('my-work/crestmoor/cover.webp', 'my-work/crestmoor/directory-preview.webp', 1120, 87);
}

module.exports = portfolioImages;

if (require.main === module) {
  portfolioImages(false, process.argv[2] === '--capture' ? process.argv.slice(3) : undefined, process.argv[2] === '--collection').catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}
