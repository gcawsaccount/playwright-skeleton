/**
 * Small, stateless, framework-agnostic helpers.
 * Anything that touches the browser belongs in pages/ or components/, not here.
 */

/** Unique suffix so parallel tests never collide on created data */
function uniqueId(prefix = 'qa') {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1e4)}`;
}

/** Random email for sign-up style tests */
function randomEmail(domain = 'example.com') {
  return `${uniqueId('user')}@${domain}`;
}

module.exports = { uniqueId, randomEmail };
