// One TED client for both projects: re-export what Re-tender Radar needs from the EU Tenders (Jira) app.
// Vendored from ArvtekEarn eu-tenders (src/vendor/ted.js).
export {
  pickLang, pickLangList, splitTitle, COUNTRY_NAMES, noticeUrl, tedSearch, Budget, TED_SEARCH, formatMoney,
} from './vendor/ted.js';
