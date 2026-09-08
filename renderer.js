const watchlistDiv = document.getElementById("watchlist");
const tickerInput = document.getElementById("tickerInput");
const addBtn = document.getElementById("addBtn");
const statusEl = document.getElementById("status");

const watchlist = {};

function setStatus(msg) {
  statusEl.textContent = msg || "";
}

function scoreCompany(filing) {
  const form = filing.form;
  const date = new Date(filing.filingDate);
  const daysAgo = (Date.now() - date.getTime()) / (1000 * 60 * 60 * 24);

  if (form === "10-K") return 3;
  if (form === "10-Q") return 2;
  if (daysAgo <= 90) return 1;
  return 0;
}

async function fetchCompany(ticker) {
  if (!window.secAPI?.lookupCIK || !window.secAPI?.getCompanyData) {
    throw new Error("secAPI bridge missing — restart the app");
  }

  const cik = await window.secAPI.lookupCIK(ticker);
  const data = await window.secAPI.getCompanyData(cik);
  const recentForms = data.filings?.recent?.form;

  if (!recentForms?.length) {
    throw new Error("No recent filings found for this company");
  }

  const recent = {
    form: data.filings.recent.form[0],
    filingDate: data.filings.recent.filingDate[0],
  };

  return {
    ticker,
    ...recent,
    score: scoreCompany(recent),
    companyName: data.name || ticker,
    cik,
  };
}

function renderWatchlist() {
  const entries = Object.values(watchlist).sort((a, b) => b.score - a.score);

  if (!entries.length) {
    watchlistDiv.innerHTML = '<p class="empty">No stocks yet. Add a ticker above.</p>';
    return;
  }

  watchlistDiv.innerHTML = entries
    .map((c) => {
      const scoreClass = c.score >= 2 ? "score" : "score mid";
      return `
      <div class="stock">
        <div><b>${c.ticker}</b> — ${c.companyName}</div>
        <div>Last filing: ${c.form} (${c.filingDate})</div>
        <div class="${scoreClass}">Score: ${c.score}</div>
      </div>`;
    })
    .join("");
}

async function addTicker() {
  const ticker = tickerInput.value.trim().toUpperCase();
  if (!ticker) return;

  if (watchlist[ticker]) {
    setStatus(`${ticker} is already on the watchlist`);
    return;
  }

  const originalText = addBtn.textContent;
  addBtn.textContent = "Loading…";
  addBtn.disabled = true;
  setStatus(`Looking up ${ticker} on EDGAR…`);

  try {
    const company = await fetchCompany(ticker);
    watchlist[ticker] = company;
    renderWatchlist();
    setStatus(`Added ${ticker}`);
    tickerInput.value = "";
  } catch (err) {
    console.error(err);
    setStatus(err.message || String(err));
  } finally {
    addBtn.textContent = originalText;
    addBtn.disabled = false;
  }
}

addBtn.addEventListener("click", addTicker);
tickerInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTicker();
});

renderWatchlist();
