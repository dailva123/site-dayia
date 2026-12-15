/* DayIA · Formulário de contato da Mentoria
   Recebe nome e WhatsApp do site e avisa a Day por e-mail. */
var DESTINO = "dayaraujoia@gmail.com";

function doPost(e) {
  var d = {};
  try { d = JSON.parse(e.postData.contents); } catch (x) { d = (e && e.parameter) || {}; }
  if (d.site) return out_({ ok: true });              // armadilha para robôs
  var nome = limpa_(d.nome, 80);
  var tel = String(d.tel || "").replace(/\D/g, "").slice(0, 13);
  var obj = limpa_(d.obj, 400);
  var origem = limpa_(d.origem || "Mentoria", 60);
  if (!nome || tel.length < 10) return out_({ ok: false, erro: "dados" });

  var cache = CacheService.getScriptCache();
  if (cache.get("t" + tel)) return out_({ ok: true });  // evita repetir o mesmo número
  cache.put("t" + tel, "1", 600);
  var n = Number(cache.get("cont") || 0);
  if (n > 40) return out_({ ok: false, erro: "limite" });
  cache.put("cont", String(n + 1), 3600);

  var num = tel.length <= 11 ? "55" + tel : tel;
  var primeiro = nome.split(" ")[0];
  var msg = "Olá, " + primeiro + "! Aqui é a Day, da DayIA. Vi que você deixou o seu contato na página da mentoria. Posso te explicar como funciona?";
  var link = "https://wa.me/" + num + "?text=" + encodeURIComponent(msg);
  var fone = tel.replace(/^(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3");

  var html =
    '<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;background:#FAF8F4;border:1px solid #D8CBB3;border-radius:16px;overflow:hidden">' +
    '<div style="background:#141414;color:#D8B45E;padding:18px 22px;font-size:18px;font-weight:bold">Novo contato pela ' + esc_(origem) + '</div>' +
    '<div style="padding:22px;color:#141414;font-size:16px;line-height:1.6">' +
    '<b>Nome:</b> ' + esc_(nome) + '<br><b>WhatsApp:</b> ' + esc_(fone) +
    (obj ? '<br><b>Quer aprender:</b> ' + esc_(obj) : '') +
    '<br><br><a href="' + link + '" style="display:inline-block;background:#25D366;color:#fff;text-decoration:none;font-weight:bold;padding:14px 22px;border-radius:999px">Chamar no WhatsApp</a>' +
    '<p style="color:#6F6A62;font-size:13px;margin-top:18px">Recebido em ' + Utilities.formatDate(new Date(), "America/Sao_Paulo", "dd/MM/yyyy 'às' HH:mm") + ' pelo site dayia.com.br</p>' +
    '</div></div>';

  MailApp.sendEmail({ to: DESTINO, subject: "Novo contato pela " + origem + ": " + nome, htmlBody: html, name: "Site DayIA" });
  return out_({ ok: true });
}

function doGet() { return out_({ ok: true, servico: "contato DayIA" }); }

function testarEnvio() {
  doPost({ postData: { contents: JSON.stringify({ nome: "Teste DayIA", tel: "19999389118", obj: "Teste do formulário" }) } });
}

function limpa_(s, max) { return String(s || "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max); }
function esc_(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
