'use strict';
const common = require('../common');
const assert = require('assert');
const http = require('http');

// Like on other writable streams, uncork() without a matching cork() must have
// no effect. It used to leave the message corked, so that data written later
// was not sent until end().

const server = http.createServer(common.mustCall((req, res) => {
  res.uncork();
  assert.strictEqual(res.writableCorked, 0);

  res.cork();
  res.write('a');
  res.uncork();
  res.uncork();
  assert.strictEqual(res.writableCorked, 0);

  setImmediate(common.mustCall(() => res.write('b')));
}));

server.listen(0, common.mustCall(() => {
  http.get({ port: server.address().port }, common.mustCall((res) => {
    let body = '';
    res.setEncoding('utf8');
    res.on('data', common.mustCallAtLeast((chunk) => {
      body += chunk;
      // The response is not ended: both chunks have to arrive before that.
      if (body === 'ab') {
        res.destroy();
        server.close();
      }
    }));
    res.on('error', () => {});
  }));
}));
