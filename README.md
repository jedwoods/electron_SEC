# electron_SEC

Desktop Electron app that pulls live filing data from the SEC EDGAR API and scores tickers on a simple watchlist.

Enter a ticker (e.g. `AAPL`, `NVDA`), look up its CIK, fetch recent submissions from `data.sec.gov`, and rank how interesting the latest filing looks (10-K / 10-Q / recency).

## Stack

- Electron (main + preload + renderer)
- SEC public APIs: `company_tickers.json` and `submissions/CIK*.json`
- No API key required (SEC asks for a descriptive `User-Agent`)

## Run locally

```sh
npm install
npm start
```

## How it works

1. `preload.js` exposes a small `secAPI` bridge (`lookupCIK`, `getCompanyData`) with context isolation on.
2. The renderer looks up the ticker → CIK, then loads recent filings.
3. A lightweight score highlights 10-Ks, 10-Qs, and filings from the last 90 days.

## Notes

- SEC rate-limits aggressive scraping; this demo is for personal / educational use.
- Update the `User-Agent` email in `preload.js` if you redistribute the app.
