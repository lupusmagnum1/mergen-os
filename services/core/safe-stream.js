// Dosya akisini HTTP yanitina guvenle baglar. Gerekce (yeni dosya): fs.createReadStream(...).pipe(res) kaliplarinda ReadStream 'error'
// dinleyicisi yoktu; dosya silinir/kilitlenirse uncaughtException -> app.js sureci kontrollu kapatiyordu. Istemci kopunca da dosya
// tanimlayicisi kapanmiyordu. pipeline her iki ucu kapatir ve hatayi yutar (basliklar gonderilmisse yanit yarida kesilir).
'use strict';
const { pipeline } = require('stream');
function pipe(file, res) {
  pipeline(file, res, err => { if (err && !res.headersSent && !res.writableEnded) { try { res.writeHead(500); res.end(); } catch (e) { /* kapali */ } } });
  return res;
}
module.exports = { pipe };
