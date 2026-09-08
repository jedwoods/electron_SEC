const { contextBridge } = require("electron");
const fetch = require("node-fetch");

const USER_AGENT = "electron_SEC/1.0 (Jed Woods; jedcwoods@gmail.com)";

async function lookupCIK(ticker) {
  const response = await fetch("https://www.sec.gov/files/company_tickers.json", {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`SEC ticker lookup failed: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  const needle = String(ticker).trim().toUpperCase();

  for (const company of Object.values(data)) {
    if (company.ticker === needle) return company.cik_str;
  }

  throw new Error(`Ticker ${needle} not found in SEC company list`);
}

async function fetchSEC(cik) {
  const paddedCik = String(cik).replace(/^0+/, "").padStart(10, "0");
  const url = `https://data.sec.gov/submissions/CIK${paddedCik}.json`;

  const response = await fetch(url, {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`SEC submissions failed: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

contextBridge.exposeInMainWorld("secAPI", {
  getCompanyData: fetchSEC,
  lookupCIK,
});
