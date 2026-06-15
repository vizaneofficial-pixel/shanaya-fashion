/* ============================================================
   SHANAYA FASHION — FAQ Chatbot Widget
   Floating chat bubble with smart FAQ system
   ============================================================ */

(function ShanayaChatbot() {
  'use strict';

  /* ── Brand & FAQ Data (Dynamic) ── */
  let PHONE, WA_NUMBER, LOCATION;
  let FAQS = [];
  let GREETINGS = ['hello', 'hi', 'hey', 'namaste', 'hlo', 'hii', 'good morning', 'good evening'];
  let GREETING_REPLY;
  let FALLBACK;
  let BOT_NAME;
  let BOT_STATUS;
  let BOT_AVATAR;

  function loadConfig() {
    const storeSettings = window.ShanayaStore ? window.ShanayaStore.getDevSettings() : {};
    const chatbot = storeSettings.chatbot || {};

    PHONE = chatbot.phone || storeSettings.phone || '7947146084';
    WA_NUMBER = chatbot.waNumber || '91' + PHONE;
    LOCATION = chatbot.location || 'Khalpara, Siliguri, West Bengal';
    BOT_NAME = chatbot.name || 'Shanaya Fashion';
    BOT_STATUS = chatbot.status || 'Usually replies in minutes';
    BOT_AVATAR = chatbot.avatar || '✦';

    const defaultFaqs = [
      {
        id: 'location',
        tags: ['location', 'where', 'address', 'siliguri', 'shop', 'store', 'find', 'khalpara'],
        question: '📍 Where are you located?',
        answer: `We are based in **${LOCATION}**. We're a boutique brand — you can reach us by phone or WhatsApp to arrange a visit or place an order.`
      },
      {
        id: 'hours',
        tags: ['hours', 'timing', 'open', 'time', 'when', 'working', 'available', 'closed'],
        question: '🕐 What are your working hours?',
        answer: `We're available **Monday – Saturday, 10 AM – 8 PM**. On Sundays we respond to WhatsApp messages. For urgent queries, call us anytime!`
      },
      {
        id: 'order',
        tags: ['order', 'buy', 'purchase', 'how', 'place', 'book', 'confirm'],
        question: '🛍 How do I place an order?',
        answer: `It's simple!\n1️⃣ Browse our collection\n2️⃣ Call us on +91 ${PHONE} or message on WhatsApp\n3️⃣ We'll confirm size, availability & delivery — personally!`
      },
      {
        id: 'delivery',
        tags: ['delivery', 'shipping', 'ship', 'deliver', 'days', 'fast', 'free', 'charge', 'fee'],
        question: '🚚 What are the delivery details?',
        answer: `**Free delivery** on orders above ₹2,000 across India. For orders below ₹2,000, a small shipping fee applies.\nDelivery takes **4–7 business days** depending on your location.`
      },
      {
        id: 'payment',
        tags: ['payment', 'pay', 'cash', 'upi', 'online', 'gpay', 'phonepay', 'cod', 'transfer', 'bank'],
        question: '💳 How do I pay?',
        answer: `We accept **UPI, bank transfer, Google Pay, PhonePe**, and **cash on delivery** for select pincodes. We don't have an online payment gateway — all orders are confirmed personally with our team. Call or WhatsApp to arrange!`
      },
      {
        id: 'returns',
        tags: ['return', 'exchange', 'refund', 'replace', 'wrong', 'damage', 'defect', 'policy'],
        question: '↩ What is your return policy?',
        answer: `We offer a **15-day return/exchange** policy. If your item arrives damaged or is not as described, contact us within 15 days of delivery. Items must be unworn, unwashed, and in original condition. Call or WhatsApp to initiate.`
      },
      {
        id: 'size',
        tags: ['size', 'sizing', 'fit', 'measure', 'small', 'medium', 'large', 'xl', 'chart', 'guide'],
        question: '📏 How do I choose the right size?',
        answer: `Each product listing mentions the available sizes (S, M, L, XL, XXL). For custom fitting or size advice, just call us on +91 ${PHONE} or send your measurements on WhatsApp — we'll guide you personally!`
      },
      {
        id: 'custom',
        tags: ['custom', 'customise', 'customize', 'tailor', 'made', 'stitching', 'stitch', 'alteration'],
        question: '✂️ Do you offer customisation?',
        answer: `Yes! We offer **custom sizing and minor alterations** on most of our pieces. Contact us with your requirements — we'll discuss fabric, fit, and delivery timelines directly.`
      },
      {
        id: 'fabric',
        tags: ['fabric', 'material', 'cotton', 'silk', 'linen', 'quality', 'wash', 'care'],
        question: '🌿 What fabrics do you use?',
        answer: `We use **premium natural fabrics** including Cotton Cambric, Pure Linen, Georgette, and Silk blends. All fabrics are ethically sourced. Care instructions are shared with every order.`
      },
      {
        id: 'contact',
        tags: ['contact', 'call', 'phone', 'number', 'reach', 'whatsapp', 'message', 'talk'],
        question: '📞 How do I contact you?',
        answer: `You can reach us at:\n📞 +91 ${PHONE}\n💬 WhatsApp Us\n📍 ${LOCATION}`
      },
      {
        id: 'wholesale',
        tags: ['wholesale', 'bulk', 'resell', 'reseller', 'distributor', 'business'],
        question: '🤝 Do you sell wholesale?',
        answer: `We do offer **wholesale and bulk orders** for retailers and resellers. Contact us on WhatsApp or call to discuss pricing, minimum order quantities, and terms.`
      }
    ];

    FAQS = chatbot.faqs || defaultFaqs;
    GREETING_REPLY = chatbot.greeting || `Namaste! 🌸 Welcome to **Shanaya Fashion**.\nI'm your style assistant. Ask me anything — or tap a quick question below!`;
    FALLBACK = chatbot.fallback || `I'm not sure about that, but our team will be happy to help!\n📞 Call +91 ${PHONE} | WhatsApp`;
  }

  /* ── Build Widget HTML ── */
  function buildWidget() {
    const wrap = document.createElement('div');
    wrap.id = 'sf-chat-widget';
    wrap.innerHTML = `
      <!-- Floating toggle button -->
      <button id="sf-chat-toggle" aria-label="Open chat" title="Chat with us">
        <span id="sf-chat-icon">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
          </svg>
        </span>
        <span id="sf-chat-close" style="display:none;">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </span>
        <span id="sf-chat-badge" style="display:none;">1</span>
      </button>

      <!-- Chat panel -->
      <div id="sf-chat-panel" aria-label="Shanaya Fashion chat assistant" role="dialog">
        <!-- Header -->
        <div id="sf-chat-header">
          <div id="sf-chat-avatar">${BOT_AVATAR}</div>
          <div id="sf-chat-header-text">
            <div id="sf-chat-name">${BOT_NAME}</div>
            <div id="sf-chat-status">
              <span id="sf-status-dot"></span> ${BOT_STATUS}
            </div>
          </div>
          <button id="sf-chat-minimize" aria-label="Minimize chat">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </button>
        </div>

        <!-- Message area -->
        <div id="sf-chat-messages" aria-live="polite" aria-atomic="false"></div>

        <!-- Quick FAQ pills -->
        <div id="sf-quick-faqs">
          <div id="sf-quick-label">Quick questions</div>
          <div id="sf-quick-pills">
            ${FAQS.slice(0, 6).map(f => `<button class="sf-faq-pill" data-faq="${f.id}">${f.question}</button>`).join('')}
          </div>
        </div>

        <!-- Input bar -->
        <div id="sf-chat-input-wrap">
          <input id="sf-chat-input" type="text" placeholder="Type your question…" autocomplete="off" maxlength="200">
          <button id="sf-chat-send" aria-label="Send message">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </div>

        <!-- Footer links -->
        <div id="sf-chat-footer">
          <a href="tel:${PHONE}" id="sf-footer-call">📞 Call Us</a>
          <a href="https://wa.me/${WA_NUMBER}" target="_blank" rel="noopener" id="sf-footer-wa">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" style="vertical-align:middle;margin-right:3px"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            WhatsApp
          </a>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
  }

  /* ── CSS ── */
  function injectStyles() {
    const style = document.createElement('style');
    style.textContent = `
      /* ── Widget Container ── */
      #sf-chat-widget {
        position: fixed;
        bottom: 24px;
        right: 24px;
        z-index: 9999;
        font-family: 'DM Sans', 'Inter', system-ui, sans-serif;
      }
      @media (max-width: 480px) {
        #sf-chat-widget { bottom: 16px; right: 16px; }
      }

      /* ── Toggle Button ── */
      #sf-chat-toggle {
        width: 58px;
        height: 58px;
        border-radius: 50%;
        background: linear-gradient(135deg, #2a7c6f 0%, #3a9e8f 100%);
        border: none;
        color: white;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 20px rgba(42,124,111,0.45), 0 2px 8px rgba(0,0,0,0.15);
        transition: transform 0.3s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.3s;
        position: relative;
        z-index: 2;
      }
      #sf-chat-toggle:hover {
        transform: scale(1.1);
        box-shadow: 0 6px 28px rgba(42,124,111,0.55), 0 3px 12px rgba(0,0,0,0.2);
      }
      #sf-chat-toggle:active { transform: scale(0.96); }
      #sf-chat-badge {
        position: absolute;
        top: -2px; right: -2px;
        width: 18px; height: 18px;
        background: #e74c3c;
        border-radius: 50%;
        font-size: 10px;
        font-weight: 700;
        display: flex; align-items: center; justify-content: center;
        border: 2px solid white;
        animation: sfBadgePulse 2s ease-in-out infinite;
      }
      @keyframes sfBadgePulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.15); }
      }

      /* ── Chat Panel ── */
      #sf-chat-panel {
        position: absolute;
        bottom: 72px;
        right: 0;
        width: 360px;
        max-height: 560px;
        background: #fff;
        border-radius: 16px 16px 4px 16px;
        box-shadow: 0 8px 40px rgba(0,0,0,0.18), 0 2px 12px rgba(0,0,0,0.08);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        opacity: 0;
        transform: translateY(16px) scale(0.95);
        pointer-events: none;
        transition: opacity 0.3s var(--ease-expo, ease), transform 0.35s cubic-bezier(0.34,1.56,0.64,1);
        transform-origin: bottom right;
      }
      #sf-chat-panel.sf-open {
        opacity: 1;
        transform: translateY(0) scale(1);
        pointer-events: auto;
      }
      @media (max-width: 480px) {
        #sf-chat-panel {
          width: calc(100vw - 32px);
          right: 0;
          bottom: 72px;
          max-height: 70vh;
        }
      }

      /* ── Header ── */
      #sf-chat-header {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 16px 18px;
        background: linear-gradient(135deg, #1c3a34 0%, #2a7c6f 100%);
        color: white;
        flex-shrink: 0;
      }
      #sf-chat-avatar {
        width: 40px; height: 40px;
        background: rgba(201,169,110,0.25);
        border: 1.5px solid rgba(201,169,110,0.5);
        border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        font-size: 16px; color: #c9a96e;
        flex-shrink: 0;
      }
      #sf-chat-name {
        font-family: 'Cormorant Garamond', Georgia, serif;
        font-size: 16px;
        font-weight: 500;
        letter-spacing: 0.05em;
        color: white;
      }
      #sf-chat-status {
        font-size: 11px;
        color: rgba(255,255,255,0.65);
        display: flex; align-items: center; gap: 5px;
        margin-top: 1px;
      }
      #sf-status-dot {
        width: 7px; height: 7px;
        border-radius: 50%;
        background: #4ade80;
        animation: sfStatusPulse 2s ease-in-out infinite;
        flex-shrink: 0;
      }
      @keyframes sfStatusPulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
      }
      #sf-chat-minimize {
        margin-left: auto;
        background: rgba(255,255,255,0.12);
        border: none;
        color: white;
        width: 30px; height: 30px;
        border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer;
        transition: background 0.2s;
        flex-shrink: 0;
      }
      #sf-chat-minimize:hover { background: rgba(255,255,255,0.22); }

      /* ── Messages ── */
      #sf-chat-messages {
        flex: 1;
        overflow-y: auto;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        scroll-behavior: smooth;
        background: var(--ivory, #faf8f4) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Cg fill='none' stroke='%23c9a96e' stroke-width='0.35' opacity='0.18'%3E%3Cpath d='M0 20 L20 0 L40 20 L20 40 Z'/%3E%3C/g%3E%3C/svg%3E");
        background-size: 40px 40px;
      }
      #sf-chat-messages::-webkit-scrollbar { width: 4px; }
      #sf-chat-messages::-webkit-scrollbar-thumb { background: rgba(42,124,111,0.25); border-radius: 4px; }

      .sf-msg {
        max-width: 85%;
        padding: 10px 14px;
        border-radius: 14px;
        font-size: 13.5px;
        line-height: 1.65;
        animation: sfMsgIn 0.25s ease;
      }
      @keyframes sfMsgIn {
        from { opacity: 0; transform: translateY(6px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      .sf-msg-bot {
        background: white;
        color: #2c3e35;
        border: 1px solid #e8e4dc;
        border-radius: 14px 14px 14px 4px;
        align-self: flex-start;
        box-shadow: 0 1px 4px rgba(0,0,0,0.06);
      }
      .sf-msg-user {
        background: linear-gradient(135deg, #2a7c6f, #3a9e8f);
        color: white;
        border-radius: 14px 14px 4px 14px;
        align-self: flex-end;
      }
      .sf-msg a { color: inherit; font-weight: 600; }
      .sf-msg-user a { color: rgba(255,255,255,0.85); }

      /* Typing indicator */
      .sf-typing {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 12px 16px;
        background: white;
        border: 1px solid #e8e4dc;
        border-radius: 14px 14px 14px 4px;
        align-self: flex-start;
        width: 56px;
      }
      .sf-typing span {
        width: 7px; height: 7px;
        background: #2a7c6f;
        border-radius: 50%;
        animation: sfTyping 1.2s ease-in-out infinite;
      }
      .sf-typing span:nth-child(2) { animation-delay: 0.2s; }
      .sf-typing span:nth-child(3) { animation-delay: 0.4s; }
      @keyframes sfTyping {
        0%, 100% { transform: translateY(0); opacity: 0.4; }
        50% { transform: translateY(-5px); opacity: 1; }
      }

      /* ── Quick FAQ Pills ── */
      #sf-quick-faqs {
        padding: 10px 14px 6px;
        background: #f8f7f4;
        border-top: 1px solid #ede9e1;
        flex-shrink: 0;
      }
      #sf-quick-label {
        font-size: 10px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: #a09880;
        margin-bottom: 7px;
      }
      #sf-quick-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .sf-faq-pill {
        font-size: 11.5px;
        padding: 5px 10px;
        background: white;
        border: 1px solid #d8d2c6;
        border-radius: 20px;
        color: #3a5a50;
        cursor: pointer;
        transition: all 0.2s;
        white-space: nowrap;
      }
      .sf-faq-pill:hover {
        background: #2a7c6f;
        border-color: #2a7c6f;
        color: white;
        transform: translateY(-1px);
      }

      /* ── Input Bar ── */
      #sf-chat-input-wrap {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 14px;
        background: white;
        border-top: 1px solid #ede9e1;
        flex-shrink: 0;
      }
      #sf-chat-input {
        flex: 1;
        border: 1.5px solid #e2ddd4;
        border-radius: 24px;
        padding: 9px 16px;
        font-size: 13.5px;
        font-family: inherit;
        color: #2c3e35;
        background: #faf9f6;
        outline: none;
        transition: border-color 0.2s;
      }
      #sf-chat-input:focus { border-color: #2a7c6f; }
      #sf-chat-input::placeholder { color: #b0a99a; }
      #sf-chat-send {
        width: 38px; height: 38px;
        border-radius: 50%;
        background: #2a7c6f;
        border: none;
        color: white;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer;
        flex-shrink: 0;
        transition: background 0.2s, transform 0.15s;
      }
      #sf-chat-send:hover { background: #1c5a4f; transform: scale(1.08); }

      /* ── Footer ── */
      #sf-chat-footer {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 20px;
        padding: 8px 14px 10px;
        background: white;
        border-top: 1px solid #ede9e1;
        flex-shrink: 0;
      }
      #sf-chat-footer a {
        font-size: 12px;
        font-weight: 500;
        letter-spacing: 0.04em;
        text-decoration: none;
        transition: opacity 0.2s;
      }
      #sf-footer-call { color: #2a7c6f; }
      #sf-footer-wa { color: #128C7E; display: flex; align-items: center; gap: 3px; }
      #sf-chat-footer a:hover { opacity: 0.75; }
    `;
    document.head.appendChild(style);
  }

  /* ── Formatting Helpers ── */
  function formatBotReply(text) {
    if (!text) return '';
    let html = text;
    // Format bold: **text** -> <strong>text</strong>
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Format linebreaks: \n -> <br> (only if not already contains <br>)
    if (!html.includes('<br>') && !html.includes('<br/>')) {
      html = html.replace(/\n/g, '<br>');
    }
    
    // Auto-link phone numbers (+91 7947146084 or Call +91 7947146084 or tel:7947146084 etc.)
    // Avoid double wrapping if it's already inside an a href tag
    if (!html.includes('href="tel:')) {
      html = html.replace(/(?:\+91[\s-]?)?(7947146084|[6-9]\d{9})/g, (match) => {
        return `<a href="tel:${PHONE}" style="color:var(--teal);font-weight:600">${match}</a>`;
      });
    }

    // Auto-link WhatsApp (only if not already wrapped in a link)
    if (!html.includes('https://wa.me')) {
      html = html.replace(/WhatsApp/gi, `<a href="https://wa.me/${WA_NUMBER}" target="_blank" style="color:#128C7E;font-weight:600">WhatsApp</a>`);
    }

    return html;
  }

  /* ── Message helpers ── */
  function addMsg(text, type) {
    const msgs = document.getElementById('sf-chat-messages');
    const div = document.createElement('div');
    div.className = `sf-msg sf-msg-${type}`;
    div.innerHTML = (type === 'bot') ? formatBotReply(text) : text;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
    return div;
  }

  function showTyping(cb, delay = 750) {
    const msgs = document.getElementById('sf-chat-messages');
    const typer = document.createElement('div');
    typer.className = 'sf-typing';
    typer.innerHTML = '<span></span><span></span><span></span>';
    msgs.appendChild(typer);
    msgs.scrollTop = msgs.scrollHeight;
    setTimeout(() => {
      typer.remove();
      cb();
      msgs.scrollTop = msgs.scrollHeight;
    }, delay);
  }

  /* ── Match query to FAQ ── */
  function matchFaq(text) {
    const q = text.toLowerCase().trim();

    // Greeting check
    if (GREETINGS.some(g => q === g || q.startsWith(g + ' ') || q.endsWith(' ' + g))) {
      return { answer: GREETING_REPLY };
    }

    // Score each FAQ by tag matches
    let best = null, bestScore = 0;
    for (const faq of FAQS) {
      const score = faq.tags.filter(tag => q.includes(tag)).length;
      if (score > bestScore) { bestScore = score; best = faq; }
    }
    return bestScore > 0 ? best : null;
  }

  /* ── Handle user input ── */
  function handleInput(text) {
    if (!text.trim()) return;
    addMsg(text, 'user');

    const input = document.getElementById('sf-chat-input');
    if (input) input.value = '';

    showTyping(() => {
      const faq = matchFaq(text);
      if (faq) {
        addMsg(faq.answer, 'bot');
      } else {
        addMsg(FALLBACK, 'bot');
      }
    }, 650);
  }

  /* ── Toggle panel ── */
  function togglePanel(open) {
    const panel  = document.getElementById('sf-chat-panel');
    const icon   = document.getElementById('sf-chat-icon');
    const closeI = document.getElementById('sf-chat-close');
    const badge  = document.getElementById('sf-chat-badge');

    if (open) {
      panel.classList.add('sf-open');
      icon.style.display  = 'none';
      closeI.style.display = 'flex';
      badge.style.display  = 'none';
      // Greet on first open
      if (!panel.dataset.greeted) {
        panel.dataset.greeted = '1';
        setTimeout(() => {
          showTyping(() => addMsg(GREETING_REPLY, 'bot'), 400);
        }, 200);
      }
      document.getElementById('sf-chat-input')?.focus();
    } else {
      panel.classList.remove('sf-open');
      icon.style.display  = 'flex';
      closeI.style.display = 'none';
    }
  }

  /* ── Init ── */
  function init() {
    loadConfig();

    // Clear old widget if it exists to avoid duplicates
    const oldWidget = document.getElementById('sf-chat-widget');
    if (oldWidget) oldWidget.remove();

    injectStyles();
    buildWidget();

    let isOpen = false;

    // Toggle on button click
    document.getElementById('sf-chat-toggle').addEventListener('click', () => {
      isOpen = !isOpen;
      togglePanel(isOpen);
    });

    // Minimize
    document.getElementById('sf-chat-minimize').addEventListener('click', () => {
      isOpen = false;
      togglePanel(false);
    });

    // Send button
    document.getElementById('sf-chat-send').addEventListener('click', () => {
      const val = document.getElementById('sf-chat-input').value;
      handleInput(val);
    });

    // Enter key
    document.getElementById('sf-chat-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const val = e.target.value;
        handleInput(val);
      }
    });

    // FAQ pill clicks
    document.getElementById('sf-quick-pills').addEventListener('click', (e) => {
      const pill = e.target.closest('.sf-faq-pill');
      if (!pill) return;
      const id = pill.dataset.faq;
      const faq = FAQS.find(f => f.id === id);
      if (!faq) return;
      addMsg(faq.question, 'user');
      showTyping(() => addMsg(faq.answer, 'bot'), 500);
    });

    // Show badge after 3s to attract attention
    setTimeout(() => {
      const badge = document.getElementById('sf-chat-badge');
      if (badge && !isOpen) badge.style.display = 'flex';
    }, 3000);
  }

  // Handle live customisation updates
  window.addEventListener('shanaya:chatbotupdate', () => {
    init();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
