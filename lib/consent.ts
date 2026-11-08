/**
 * Google Consent Mode, shared by the root layout and the cookie bar.
 *
 * The visitor's choice is stored in localStorage under this key, as
 * `{"analytics":"granted"|"denied","marketing":"granted"|"denied"}`.
 */
export const CONSENT_STORAGE_KEY = 'cookie-consent'

/**
 * Inline script for <head>, which runs before Google Tag Manager loads. It sets
 * the consent default from the stored choice, so a returning visitor who
 * accepted is measured from the first hit on the page. Without a stored choice
 * (or without access to localStorage) everything starts as "denied".
 */
export const CONSENT_DEFAULT_SCRIPT = [
  'window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)};',
  '(function(){var c={};',
  `try{c=JSON.parse(localStorage.getItem(${JSON.stringify(CONSENT_STORAGE_KEY)}))||{}}catch(e){}`,
  "var a=c.analytics==='granted'?'granted':'denied',m=c.marketing==='granted'?'granted':'denied';",
  "gtag('consent','default',{analytics_storage:a,ad_storage:m,ad_user_data:m,ad_personalization:m})})();",
].join('')
