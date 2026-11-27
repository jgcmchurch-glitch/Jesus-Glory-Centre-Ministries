// D1 schema for Jesus Glory Center Ministries
export const SCHEMA = `
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS heroes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  image TEXT NOT NULL,
  alt TEXT DEFAULT '',
  heading TEXT DEFAULT '',
  description TEXT DEFAULT '',
  primary_label TEXT DEFAULT 'Plan Your Visit',
  primary_href TEXT DEFAULT '/#services',
  secondary_label TEXT DEFAULT 'Explore Our Ministries',
  secondary_href TEXT DEFAULT '/ministries',
  sort INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS milestones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  year TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  image TEXT DEFAULT '',
  sort INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS ministries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  tagline TEXT DEFAULT '',
  image TEXT DEFAULT '',
  summary TEXT DEFAULT '',
  intro TEXT DEFAULT '',
  vision TEXT DEFAULT '',
  objectives TEXT DEFAULT '',
  activities TEXT DEFAULT '',
  leaders TEXT DEFAULT '',
  schedule TEXT DEFAULT '',
  contact TEXT DEFAULT '',
  sort INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  subtitle TEXT DEFAULT '',
  image TEXT DEFAULT '',
  summary TEXT DEFAULT '',
  description TEXT DEFAULT '',
  day TEXT DEFAULT '',
  time TEXT DEFAULT '',
  venue TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  sort INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT UNIQUE,
  starts_at TEXT NOT NULL,
  ends_at TEXT DEFAULT '',
  image TEXT DEFAULT '',
  description TEXT DEFAULT '',
  venue TEXT DEFAULT '',
  category TEXT DEFAULT 'Church',
  published INTEGER DEFAULT 1,
  sort INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS leaders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  title TEXT DEFAULT '',
  image TEXT DEFAULT '',
  bio TEXT DEFAULT '',
  responsibilities TEXT DEFAULT '',
  sort INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS gallery (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  image TEXT NOT NULL,
  caption TEXT DEFAULT '',
  category TEXT DEFAULT 'Church life',
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS media_log (
  key TEXT PRIMARY KEY,
  original TEXT DEFAULT '',
  size INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT DEFAULT '',
  kind TEXT DEFAULT 'Message',
  ministry TEXT DEFAULT '',
  message TEXT NOT NULL,
  status TEXT DEFAULT 'New',
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS beliefs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  sort INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS values_list (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  sort INTEGER DEFAULT 0
);
`;
