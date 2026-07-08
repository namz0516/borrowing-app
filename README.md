# The Borrow Board

A campus peer-to-peer borrowing app: browse what classmates have available,
post a "want" for something you need, and manage requests to lend your own
stuff. Styled like a library card catalog / corkboard.

## Run it

```bash
npm install
npm run dev
```

Then open the URL it prints (usually http://localhost:5173).

## Build for production

```bash
npm run build
npm run preview
```

## Notes

- Your own listings, wants, and sent/incoming requests are saved to the
  browser's `localStorage`, so they'll still be there next time you open
  the app in the same browser.
- The classmates and their items (Maya, Jordan, Priya, Sam, Alex) are demo
  seed data so the browse/request/match flow has something to work with.
  Swap `SEED_LISTINGS` in `src/App.jsx` for real data, or wire the app up
  to a backend, to make it multi-user for real.
