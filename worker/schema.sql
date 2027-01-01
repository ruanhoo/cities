CREATE TABLE IF NOT EXISTS visits (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  ts        TEXT NOT NULL,            -- UTC ISO timestamp, set by the server
  ip        TEXT,
  country   TEXT,
  region    TEXT,
  city      TEXT,
  timezone  TEXT,                     -- from the IP
  asn_org   TEXT,                     -- network / ISP
  device    TEXT,                     -- mobile | tablet | desktop | bot
  os        TEXT,
  browser   TEXT,
  ua        TEXT,
  page      TEXT,                     -- path on the site, e.g. /cities/tokyo/living/
  query     TEXT,
  referrer  TEXT,
  lang      TEXT,
  screen    TEXT,                     -- e.g. 390x844@3
  client_tz TEXT,                     -- browser time zone
  visitor   TEXT                      -- random id kept in localStorage, to tell repeat visits apart
);
CREATE INDEX IF NOT EXISTS visits_ts ON visits (ts);
