/* Local email composition; files remain on the device until the visitor sends them. */
(() => {
  const $ = s => document.querySelector(s);
  if (!$('#inquiry')) return;
  const MAIL = 'aurelien.lucchi@unibas.ch', MAX_BYTES = 20 * 1024 * 1024;
  const INQ = {
    thesis: { label: "Master's thesis", tip: "Attach your short research interests, your transcript of records and your CV.", attach: "Attached: research interests, transcript of records, CV." },
    phd: { label: "PhD position", tip: "Attach one PDF with: a motivation statement (max 150 words), your CV with publication list, scanned bachelor's and master's transcripts, contact information for peers who can recommend you, and your latest thesis or a publication.", attach: "Attached: one PDF with motivation statement, CV, transcripts, recommenders' contacts, thesis or publication." },
    postdoc: { label: "Postdoc position", tip: "Attach one PDF with: a motivation statement (max 150 words), your CV with publication list, contact information for peers who can recommend you, and a publication.", attach: "Attached: one PDF with motivation statement, CV, recommenders' contacts, publication." },
    collab: { label: "Research collaboration", tip: "Tell us what you work on and what you would like to do together.", attach: "" },
    other: { label: "Other", tip: "", attach: "" }
  };

  const files = () => [...$('#i-files').files];
  const total = f => f.reduce((sum, file) => sum + file.size, 0);
  const status = text => { $('#i-status').textContent = text; };
  function message() {
    const type = INQ[$('#i-type').value] || INQ.other;
    const name = $('#i-name').value.trim(), email = $('#i-mail').value.trim(), affiliation = $('#i-aff').value.trim();
    return { subject: `[OMLS] ${type.label}${name ? ' - ' + name : ''}`,
      body: `Dear Professor Lucchi,\n\n${$('#i-msg').value.trim() || '(your message)'}\n\n${type.attach ? type.attach + '\n\n' : ''}Best regards,\n${[name, affiliation, email].filter(Boolean).join('\n')}` };
  }
  function update() {
    const x = message();
    $('#i-tip').textContent = (INQ[$('#i-type').value] || INQ.other).tip;
    $('#i-open').href = `mailto:${MAIL}?subject=${encodeURIComponent(x.subject)}&body=${encodeURIComponent(x.body)}`;
  }
  let preparing = false;
  function updateFiles() {
    const f = files(), bytes = total(f);
    $('#i-flist').textContent = f.length ? `${f.length} file(s), ${(bytes / 1048576).toFixed(1)} MiB${bytes > MAX_BYTES ? ' — remove files to stay within 20 MiB.' : ' — the email app may download a local draft with your attachments.'}` : 'Optional. Maximum total size is 20 MiB. A local email draft may be downloaded with your selected files.';
    $('#i-send').hidden = !f.length;
    $('#i-send').disabled = preparing || bytes > MAX_BYTES;
  }
  const selector = $('#i-type');
  if (!selector.options.length) Object.entries(INQ).forEach(([key, value]) => selector.add(new Option(value.label, key)));
  const selected = new URLSearchParams(location.search).get('type');
  if (Object.hasOwn(INQ, selected)) selector.value = selected;
  $('#inquiry').addEventListener('input', update);
  $('#inquiry').addEventListener('change', update);
  $('#inquiry').addEventListener('submit', e => e.preventDefault());
  $('#i-files').addEventListener('change', updateFiles);
  const base64 = data => {
    const bytes = new Uint8Array(data); let text = '';
    for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(text).replace(/.{76}/g, '$&\r\n');
  };
  const cleanHeader = text => text.replace(/[\r\n"\x00-\x1f\x7f]/g, '');
  $('#i-send').addEventListener('click', async () => {
    const f = files(); if (!f.length) return;
    if (total(f) > MAX_BYTES) { status('Remove files to keep the total within 20 MiB.'); return; }
    const x = message(); preparing = true; updateFiles();
    try {
      try {
        if (navigator.canShare?.({ files: f })) {
          await navigator.share({ files: f, title: x.subject, text: `To: ${MAIL}\n\n${x.body}` });
          status('Choose your email app and add ' + MAIL + ' as recipient.'); return;
        }
      } catch (error) { if (error.name === 'AbortError') return; }
      status('Preparing an email draft on this device. It includes the selected files.');
      const boundary = 'omls' + Date.now(), parts = [];
      for (const file of f) parts.push(`--${boundary}\r\nContent-Type: ${cleanHeader(file.type || 'application/octet-stream')}; name="${cleanHeader(file.name)}"\r\nContent-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename="${cleanHeader(file.name)}"\r\n\r\n${base64(await file.arrayBuffer())}\r\n`);
      const subject = '=?UTF-8?B?' + base64(new TextEncoder().encode(x.subject)).replace(/\r\n/g, '') + '?=';
      const draft = `X-Unsent: 1\r\nTo: ${MAIL}\r\nSubject: ${subject}\r\nMIME-Version: 1.0\r\nContent-Type: multipart/mixed; boundary="${boundary}"\r\n\r\n--${boundary}\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${base64(new TextEncoder().encode(x.body))}\r\n${parts.join('')}--${boundary}--\r\n`;
      const url = URL.createObjectURL(new Blob([draft], { type: 'message/rfc822' }));
      const link = document.createElement('a'); link.href = url; link.download = 'message-to-omls.eml'; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      status('Downloaded message-to-omls.eml with your selected files. Open it in your email app and press Send. Delete the downloaded copy when finished if it contains private documents.');
    } catch (_) { status('The draft could not be prepared. Use “Send us an email” and attach the files in your email app.'); }
    finally { preparing = false; updateFiles(); }
  });
  $('#i-copy').addEventListener('click', async () => {
    const x = message();
    try { await navigator.clipboard.writeText(`To: ${MAIL}\nSubject: ${x.subject}\n\n${x.body}`); status('Message copied. Paste it into an email.'); }
    catch (_) { status('Copy failed. Use “Send us an email” instead.'); }
  });
  $('#load-map')?.addEventListener('click', e => {
    const map = $('iframe.map');
    if (!map?.dataset.src) return;
    map.src = map.dataset.src; map.hidden = false; e.currentTarget.hidden = true;
  });
  update(); updateFiles();
})();
