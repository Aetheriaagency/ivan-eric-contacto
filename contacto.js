/* The downloadable contact is created from the confirmed business-card fields.
   This fallback also supports preview before the static VCF is packaged. */
(() => {
  'use strict';
  const link = document.querySelector('#save-contact');
  const hint = document.querySelector('#save-hint');
  const fold = line => {
    const result = []; let part = ''; let bytes = 0;
    for (const char of line) {
      const n = new TextEncoder().encode(char).length;
      if (bytes + n > 75) { result.push(part); part = ' '; bytes = 1; }
      part += char; bytes += n;
    }
    result.push(part); return result.join('\r\n');
  };
  async function buildContact() {
    const img = new Image();
    img.src = 'assets/tarjeta-original.jpeg';
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = Math.round(512 * img.naturalHeight / (img.naturalWidth / 2));
    // The supplied layout contains the contact face on the left and cover on the right.
    canvas.getContext('2d').drawImage(img, img.naturalWidth / 2, 0, img.naturalWidth / 2, img.naturalHeight, 0, 0, canvas.width, canvas.height);
    const photo = canvas.toDataURL('image/jpeg', .86).split(',')[1];
    const fields = ['BEGIN:VCARD','VERSION:3.0','N:Vázquez;Iván Eric;;;','FN:Iván Eric Vázquez','ORG:Iván Eric Representaciones','TITLE:Agente Comercial Colegiado','TEL;TYPE=CELL,VOICE:+34626582318','EMAIL;TYPE=INTERNET,WORK:repres_ivaneric@hotmail.com','ADR;TYPE=WORK:;;Matías López 50 Ent. A;Sarria;Lugo;27600;España','PHOTO;ENCODING=b;TYPE=JPEG:' + photo,'END:VCARD'];
    const text = fields.map(fold).join('\r\n') + '\r\n';
    const blob = new Blob([text], {type:'text/vcard;charset=utf-8'});
    return URL.createObjectURL(blob);
  }
  // Use the packaged file when available so the contact remains usable without JS.
  if (location.protocol !== 'file:') fetch('contacto.vcf', {method:'HEAD'}).then(async response => {
    if (!response.ok) link.href = await buildContact();
  }).catch(async () => {
    try { link.href = await buildContact(); }
    catch { hint.textContent = 'No se ha podido cargar el contacto. Puedes llamar o escribir con los enlaces de abajo.'; }
  });
  link.addEventListener('click', () => {
    hint.textContent = 'Abre el contacto descargado y confirma que quieres guardarlo.';
  });
})();
