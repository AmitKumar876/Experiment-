# Perkly

Perkly is a small, dependency-free loyalty-card demo for stores and their customers. Stores can create programs and award stamps; customers can join programs and view their digital cards.

## Run locally

Open `index.html` in a browser, or serve this directory with any static file server. Demo programs, memberships, and stamp balances are saved in the browser's local storage.

## Wallet passes

The wallet buttons currently explain that pass issuance is not configured. Creating real Apple Wallet passes requires a signed pass and Apple developer certificates; Google Wallet passes require an issuer account and signed save links. Those credentials and the server-side pass-generation services are not included in this browser-only demo. Do not put wallet signing credentials in client-side code.
