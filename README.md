<img alt="LECS-chat on three phones: the login screen, a chat with valid signatures, and a tampered message marked Invalid signature" src="docs/images/lecs-chat-screens.webp" />


# LECS-chat

A web chat where every message is cryptographically signed in your browser and verified by everyone who reads it.

WHY: 
In my third year, class was assigned to take up a random topic from internet (tech related) and present it. So I took this (LEC Signaturing). That [presentation](https://canva.link/d1kp9g3m89sotcx) went well, but all that knowledge had to be dumped into something. So here we are. 

**Try here:** https://lecs-chat.web.app

## How it works

1. **Sign in with Google** → your browser generates an ECDSA P-256 keypair. The private key stays on-device in IndexedDB and is non-extractable (JS can sign with it but can't read its bytes). The public key is uploaded to Firebase, keyed by `(your uid, a per-device keyId)`.
2. **Send a message** → your browser signs the text and pushes `{ uid, keyId, text, signature, … }` to Realtime Database.
3. **Other browsers** look up your public key at `/publicKeys/<uid>/<keyId>`, verify the signature against the text, and render the chat card with a green "Valid signature" or red "Invalid signature" badge.

Same user signed in on multiple devices = multiple keypairs, all valid side-by-side. Tampering with a message in the database (text or signature) makes it render red on the next refresh.
