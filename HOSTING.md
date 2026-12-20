# Hosting and beta testing

## Shared hosting

1. Enable HTTPS on your domain or subdomain.
2. Use an empty document root, preferably a separate beta subdomain directory.
3. Upload everything **inside dist/** into that document root, preserving relative filenames.
4. Verify JavaScript, CSS and JSON content types and loading.
5. Test Home, Guitar, the capo map, a progressive session, Body/Breath catalog loading, microphone permissions and browser saving.
6. For private testing, use hosting-level directory password protection, not a JavaScript password box.

The website ZIP contains a public_html folder: upload its **contents** into your chosen document root. Do not blindly overwrite an existing populated website directory.

Browser saves are specific to an origin. Moving to a different domain does not migrate saved data; export a backup first. An import into another origin may require rechecking references and reselecting devices.

## GitHub Pages

Confirm access rules before deploying: a Pages website may be public even when you intend a beta. Deploy the contents of dist/ as the Pages artifact, or copy those contents into docs/ and configure Pages for that folder. Uploading the repository alone does not publish dist/. Assets use relative paths.

## Browser support

Keep the page open while practicing. Screen locks and backgrounding can interrupt sound. Bluetooth can introduce delay. Real Safari, Edge and Chrome devices still need testing.

## Future accounts and payments

Current app data is browser-local. There are no accounts, cloud database, cloud recordings or billing. Secure paid access requires a backend for authentication, authorization and payment verification. Hiding controls in JavaScript is insufficient.
