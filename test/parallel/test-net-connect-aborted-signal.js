'use strict';
const common = require('../common');
const assert = require('assert');
const net = require('net');

// A socket whose signal is already aborted must be destroyed without opening
// a connection.

const server = net.createServer(common.mustNotCall('connection was opened'));

function check(socket) {
  return new Promise((resolve) => {
    socket.on('connect', common.mustNotCall());
    socket.on('error', common.mustCall((err) => {
      assert.strictEqual(err.name, 'AbortError');
    }));
    socket.on('close', common.mustCall(() => {
      assert.strictEqual(socket.destroyed, true);
      assert.strictEqual(socket.connecting, false);
      // Leave time for a connection that should not have been started.
      setTimeout(resolve, common.platformTimeout(50));
    }));
  });
}

server.listen(0, '127.0.0.1', common.mustCall(async () => {
  const { port, address: host } = server.address();
  const signal = AbortSignal.abort();

  await check(net.connect({ port, host, signal }));
  await check(new net.Socket({ signal }).connect(port, host));
  await check(new net.Socket({ signal }));

  server.close();
}));
