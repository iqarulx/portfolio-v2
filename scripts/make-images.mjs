// Image pipeline: turns the originals in /design-sources into optimised files in /public/img.
// Run with: node scripts/make-images.mjs
import sharp from 'sharp'
const A = 'design-sources/', P = 'public/img/'
await sharp(A + 'hero-sketch.webp').resize(1000, 1000).webp({ quality: 82 }).toFile(P + 'hero-portrait.webp')
await sharp(A + 'phone-3d-art.png').trim().resize({ width: 720 }).webp({ quality: 85, alphaQuality: 90 }).toFile(P + 'phone.webp')
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="627">
<text x="70" y="250" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="30" fill="#FFD23F" letter-spacing="4">PORTFOLIO</text>
<text x="70" y="330" font-family="Helvetica, Arial, sans-serif" font-weight="800" font-size="74" fill="#F4EFE6">Arul Murugan</text>
<text x="70" y="392" font-family="Helvetica, Arial, sans-serif" font-weight="500" font-size="33" fill="#F4EFE6">Mobile &amp; Backend Developer</text>
<text x="70" y="440" font-family="Helvetica, Arial, sans-serif" font-weight="500" font-size="26" fill="#A9A397">Flutter · React Native · PHP · Laravel</text>
<text x="70" y="560" font-family="Menlo, monospace" font-weight="700" font-size="28" fill="#FFD23F">iqarul.dev</text></svg>`
await sharp(A + 'share-bento-icons.png').resize(1200, 627, { fit: 'cover' })
  .composite([{ input: Buffer.from(svg) }]).jpeg({ quality: 86, mozjpeg: true }).toFile(P + 'share.jpg')
