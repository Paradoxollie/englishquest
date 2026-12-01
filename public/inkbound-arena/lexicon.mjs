import enableWords from "./enable2k-2-8.mjs";
import yawlWords from "./yawl-extra-2-8.mjs";

// Small, explicit supplement to the millennium edition: familiar short words,
// technology vocabulary and everyday school terms pupils can form on the rack.
// These are house additions, independent of any licensed tournament list.
const extra = `
  AI BIKE BLOG BLOGS BLOGGED BLOGGER BLOGGERS BLOGGING BRUV BRUVS
  CHATBOT CHATBOTS CHILLAX COSPLAY COSPLAYS 
  EBOOK EBOOKS EMO EMOS EMOJI EMOJIS
  FANDOM FANDOMS FANFIC FANFICS FOODIE FOODIES GEOCACHE 
  GIF GIFS HASHTAG HASHTAGS HOMEWARE HOMEWORK HOODIE HOODIES
  INBOX INBOXES INTERNET MEME MEMES MEMED MEMING
  OK OKAY OKAYS OKAYED OKAYING ONESIE ONESIES OUTBOX OUTBOXES
  PARKOUR PODCAST PODCASTS POSTCODE PREQUEL PREQUELS
  REBLOG REBLOGS REBOOT REBOOTS RETWEET RETWEETS SATNAV SATNAVS SELFIE SELFIES
  SITCOM SITCOMS SOCIALS SPORK SPORKS STREAMED STREAMER 
  TEXTED TEXTER TEXTERS TEXTING TWEETER TWEETERS TWEETING
  UPGRADE UPGRADES UPCYCLE UPCYCLES UPCYCLED USERNAME VEGAN VEGANS
  VLOG VLOGS VLOGGED VLOGGER VLOGGERS VLOGGING WEBCAST WEBCASTS WEBPAGE
  WEBPAGES WEBSITE WEBSITES WEBINAR WEBINARS WEBCAM WEBCAMS WIFI WIFIS
  ZEN ZENS
`;

// Strict whitelist of real, meaningful 2-letter English words (no obscure
// tournament-Scrabble tokens like AA, EE, GU, KY, QI, XU, ZA, ZO or noises).
export const VALID_TWO_LETTER_WORDS = Object.freeze(new Set([
  "AD", "AI", "AM", "AN", "AS", "AT", "AX", "BE", "BY", "DO",
  "EX", "GO", "HE", "HI", "IF", "IN", "IS", "IT", "ME", "MY",
  "NO", "OF", "OK", "ON", "OR", "OX", "SO", "TO", "UP", "US", "WE",
]));

// Use only A–Z rack entries. Preserve repeated letters and refuse punctuation,
// abbreviations requiring punctuation, and accidentally pasted non-ASCII text.
const schoolAdditions = extra.trim().split(/\s+/u);
const allWords = new Set([...enableWords.split(/\s+/), ...yawlWords.split(/\s+/), ...schoolAdditions]);
export const WORDS = Object.freeze(
  [...allWords]
    .filter(w => /^[A-Z]{2,8}$/.test(w) && (w.length >= 3 || VALID_TWO_LETTER_WORDS.has(w)))
    .sort()
);
export const WORD_COUNT = WORDS.length;
export const LEXICON_NAME = "YAWL + ENABLE2K + English Quest";
const entries = new Set(WORDS);

export function isWord(raw) {
  if (typeof raw !== "string") return false;
  const word = raw.trim();
  return /^[A-Za-z]{2,8}$/.test(word) && entries.has(word.toUpperCase());
}
