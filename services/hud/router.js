// Mergen OS - HUD ek route yonlendiricisi. Yeni ozellik route'lari hud-server.js'i sisirmeden buraya eklenir.
// Secenekler: local=true -> yalnizca bilgisayardaki HUD'den (uzak/Tailscale oturumu reddedilir).
class HudRouter {
  constructor(hud) { this.hud = hud; this.routes = []; }
  add(method, path, handler, opts = {}) { this.routes.push({ method, path, handler, local: !!opts.local }); return this; }
  match(method, pathname) {
    for (const r of this.routes) {
      if (r.method !== method) continue;
      if (typeof r.path === 'string' ? r.path === pathname : r.path.test(pathname)) return r;
    }
    return null;
  }
  async handle(req, res, url) {
    for (const r of this.routes) {
      if (r.method !== req.method) continue;
      if (!(typeof r.path === 'string' ? r.path === url.pathname : r.path.test(url.pathname))) continue;
      if (r.local && req.hudRemote) { this.hud.json(res, 403, { error: 'Bu islem guvenlik geregi yalnizca bilgisayardaki HUD uzerinden yapilabilir.' }); return true; }
      const m = typeof r.path === 'string' ? null : url.pathname.match(r.path);
      const out = await r.handler({ req, res, url, m, hud: this.hud, body: () => this.hud.body(req), json: (code, obj) => this.hud.json(res, code, obj) });
      if (out === false && !res.headersSent) continue;
      return true;
    }
    return false;
  }
}
module.exports = HudRouter;
