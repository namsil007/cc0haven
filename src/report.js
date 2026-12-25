(function () {
  const $ = (id) => document.getElementById(id);

  function getLang() {
    const btn = $('btnLang');
    if (btn) {
      const txt = (btn.textContent || '').trim();
      if (txt === 'EN') return 'zh';
      if (txt === '繁中') return 'en';
    }
    return document.documentElement.dataset.defaultLang === 'zh' ? 'zh' : 'en';
  }

  const MSG = {
    zh: {
      submitting: '正在送出回報…',
      successWeb3: '已收到你的回報，感謝協助讓 CC0Haven 更好！',
      copiedFallback: '已將整理好的回報內容複製到剪貼簿；表單收件金鑰設定完成後將支援一鍵直寄站長。',
      errShort: '請至少輸入 5 個字元的問題說明。',
      errUrl: '請輸入正確的網址（需以 http:// 或 https:// 開頭）。',
      errEmail: '請輸入正確的 Email 格式，或保持空白。',
      errSend: '送出失敗，請稍後再試。',
      googleNotice: '目前使用 Google 表單接收回報，點擊上方按鈕即可免登入填寫。',
      fallbackHint: '所有回報皆由站長親自確認處理，不會公開你的 Email。',
      web3Hint: '所有回報將直接寄送給站長信箱，不會公開你的 Email。',
      catLabels: {
        broken_link: '連結失效 / 縮圖異常',
        license_issue: '授權標註勘誤',
        creator_removal: '創作者請求修改 / 下架',
        suggest_source: '推薦新的免費 CC0 來源',
        bug_or_feedback: '網站功能錯誤 / 建議'
      }
    },
    en: {
      submitting: 'Submitting report…',
      successWeb3: 'Thank you! Your report has been sent to the CC0Haven maintainer.',
      copiedFallback: 'Your formatted report has been copied to the clipboard. Direct inbox delivery will activate as soon as the form key is connected.',
      errShort: 'Please write at least 5 characters describing the issue.',
      errUrl: 'Please enter a valid URL starting with http:// or https://.',
      errEmail: 'Please enter a valid email address or leave it blank.',
      errSend: 'Failed to send report. Please try again later.',
      googleNotice: 'Reports are currently collected via Google Form — click the button above (no sign-in required).',
      fallbackHint: 'All reports are reviewed directly by the site maintainer; your email is never shown publicly.',
      web3Hint: 'Reports go straight to the maintainer’s inbox; your email is never shown publicly.',
      catLabels: {
        broken_link: 'Broken Link / Thumbnail',
        license_issue: 'License Correction',
        creator_removal: 'Creator Update / Removal Request',
        suggest_source: 'Suggest a Free CC0 Source',
        bug_or_feedback: 'Bug / General Feedback'
      }
    }
  };

  function setStatus(type, text) {
    const box = $('repStatus');
    if (!box) return;
    box.className = `form-alert ${type}`;
    box.textContent = text;
    box.classList.remove('hidden');
  }

  function updateHint(reportCfg) {
    const hint = $('repModeHint');
    if (!hint) return;
    const t = MSG[getLang()];
    if (reportCfg.googleFormUrl) hint.textContent = t.googleNotice;
    else if (reportCfg.web3formsAccessKey) hint.textContent = t.web3Hint;
    else hint.textContent = t.fallbackHint;
  }

  function updateCharCount() {
    const ta = $('repMessage');
    const out = $('repCharCount');
    if (!ta || !out) return;
    out.textContent = `${ta.value.length} / 2000`;
  }

  function prefillFromUrl() {
    const sp = new URLSearchParams(window.location.search);
    const cat = sp.get('category');
    const asset = sp.get('asset');
    const url = sp.get('url');

    const sel = $('repCategory');
    if (sel && cat && [...sel.options].some((o) => o.value === cat)) {
      sel.value = cat;
    }
    if ($('repAsset') && asset) $('repAsset').value = asset.slice(0, 120);
    if ($('repUrl') && url && /^https?:\/\//i.test(url)) $('repUrl').value = url.slice(0, 500);

    const refBox = $('googleFormAssetRef');
    const refText = $('googleFormAssetRefText');
    if (refBox && refText && (asset || url)) {
      refText.textContent = [asset ? `Asset: ${asset}` : '', url ? `URL: ${url}` : ''].filter(Boolean).join(' · ');
      refBox.classList.remove('hidden');
    }
  }

  function isValidHttpUrl(val) {
    if (!val) return true;
    try {
      const u = new URL(val);
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch {
      return false;
    }
  }

  function isValidEmail(val) {
    if (!val) return true;
    return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(val);
  }

  function formatReportSummary(data) {
    const catLabel = MSG.en.catLabels[data.category] || data.category;
    return [
      `Category: ${catLabel}`,
      data.assetId ? `Asset ID / Name: ${data.assetId}` : null,
      data.assetUrl ? `URL: ${data.assetUrl}` : null,
      `Details: ${data.message}`,
      data.email ? `Contact Email: ${data.email}` : null
    ].filter(Boolean).join('\n');
  }

  async function init() {
    const form = $('reportForm');
    if (!form) return;

    const basePrefix = document.documentElement.dataset.basePrefix || '../';
    let reportCfg = {
      web3formsAccessKey: '',
      googleFormUrl: ''
    };

    try {
      const res = await fetch(`${basePrefix}data/site.json`);
      if (res.ok) {
        const site = await res.json();
        if (site && site.report) {
          reportCfg = { ...reportCfg, ...site.report };
        }
      }
    } catch (_) {}

    prefillFromUrl();
    updateCharCount();

    const gUrl = String(reportCfg.googleFormUrl || '').trim();
    const wKey = String(reportCfg.web3formsAccessKey || '').trim();

    if (gUrl && /^https?:\/\//i.test(gUrl)) {
      const gCard = $('googleFormCard');
      const gBtn = $('googleFormBtn');
      if (gCard && gBtn) {
        gBtn.href = gUrl;
        gCard.classList.remove('hidden');
      }
      form.classList.add('hidden');
    }

    updateHint({ ...reportCfg, googleFormUrl: gUrl, web3formsAccessKey: wKey });

    $('btnLang')?.addEventListener('click', () => {
      setTimeout(() => updateHint({ ...reportCfg, googleFormUrl: gUrl, web3formsAccessKey: wKey }), 0);
    });
    $('repMessage')?.addEventListener('input', updateCharCount);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const t = MSG[getLang()];
      const botcheck = ($('repBotcheck')?.value || '').trim();
      if (botcheck) {
        setStatus('success', t.successWeb3);
        form.reset();
        updateCharCount();
        return;
      }

      const data = {
        category: $('repCategory')?.value || 'bug_or_feedback',
        assetId: ($('repAsset')?.value || '').trim().slice(0, 120),
        assetUrl: ($('repUrl')?.value || '').trim().slice(0, 500),
        message: ($('repMessage')?.value || '').trim().slice(0, 2000),
        email: ($('repEmail')?.value || '').trim().slice(0, 254)
      };

      if (data.message.length < 5) {
        setStatus('error', t.errShort);
        $('repMessage')?.focus();
        return;
      }
      if (!isValidHttpUrl(data.assetUrl)) {
        setStatus('error', t.errUrl);
        $('repUrl')?.focus();
        return;
      }
      if (!isValidEmail(data.email)) {
        setStatus('error', t.errEmail);
        $('repEmail')?.focus();
        return;
      }

      if (!wKey) {
        try {
          await navigator.clipboard?.writeText(formatReportSummary(data));
        } catch (_) {}
        setStatus('info', t.copiedFallback);
        return;
      }

      const submitBtn = $('repSubmitBtn');
      const prevText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = t.submitting;
      }

      try {
        const payload = {
          access_key: wKey,
          subject: `[CC0Haven Report] ${data.category}${data.assetId ? ` — ${data.assetId}` : ''}`,
          from_name: 'CC0Haven Report Form',
          botcheck: false,
          category: data.category,
          message: data.message
        };
        if (data.assetId) payload.asset_id = data.assetId;
        if (data.assetUrl) payload.asset_url = data.assetUrl;
        if (data.email) {
          payload.email = data.email;
          payload.replyto = data.email;
        }
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify(payload)
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json.success === false) {
          throw new Error(json.message || `HTTP ${res.status}`);
        }
        setStatus('success', t.successWeb3);
        form.reset();
        updateCharCount();
      } catch (err) {
        console.error('[report] Submit error:', err);
        setStatus('error', t.errSend);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = prevText;
        }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
