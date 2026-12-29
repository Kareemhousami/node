'use strict';
const common = require('../common');
const assert = require('assert');
const { duplexPair } = require('stream');

// With decodeStrings: false the other side receives strings and has to decode
// them with the encoding that was passed to write().

const [a, b] = duplexPair({ decodeStrings: false });
const chunks = [];
b.on('data', (chunk) => chunks.push(chunk));
b.on('end', common.mustCall(() => {
  assert.strictEqual(Buffer.concat(chunks).toString(), 'hihi\u00e9');
}));
a.write('aGk=', 'base64');
a.write('6869', 'hex');
a.end('\u00e9');
