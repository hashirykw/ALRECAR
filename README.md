# Alrecar — website

Multi-page site for Alrecar Shopping Solutions (shopping carts, baskets, gates, cart service). Static HTML/CSS/JS, deployed on Vercel.

- Pages: `/`, `/range`, `/configurator`, `/service`, `/about`, `/contact`
- 3D: the shopping cart is built procedurally in Three.js (`_src/cart.js`). The home page builds it as you scroll; `/configurator` lets visitors change capacity, colours, coin lock, crate rack and the text on the handle.
- All assets (fonts, images, scripts) are local files in this repo.

## Editing
- Page markup lives in `_src/build.py` (shared nav/footer): `python3 _src/build.py` regenerates the `.html` files.
- 3D/JS lives in `_src/*.js`: `cd _src && npm i && npm run js` rebuilds `/js`.

Website by Nexlyr Solutions.
