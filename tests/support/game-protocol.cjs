const { net, protocol } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

// Electron requires scheme privileges before app readiness and the handler after it.
function registerGameScheme() {
  protocol.registerSchemesAsPrivileged([{ scheme: 'wildgrid', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
}

function serveGameFiles() {
  const dist = path.resolve(__dirname, '../../dist');
  protocol.handle('wildgrid', request => {
    const url = new URL(request.url);
    if (url.hostname !== 'game') return new Response('Not found', { status: 404 });
    const file = path.resolve(dist, `.${decodeURIComponent(url.pathname)}`);
    const relative = path.relative(dist, file);
    if (relative.startsWith('..') || path.isAbsolute(relative)) return new Response('Forbidden', { status: 403 });
    return net.fetch(pathToFileURL(file).toString());
  });
}

module.exports = { registerGameScheme, serveGameFiles };
