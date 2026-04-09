/**
 * VRK Chat UI — chat.js
 * CampusPe Gen AI Assignment
 * Handles all chat interactions using jQuery + vanilla JS
 */

$(document).ready(function () {

  /* =============================================
     STATE
     ============================================= */
  let isWaiting = false;    // true while AI is "typing"
  let isDarkMode = false;   // dark mode flag
  let messageCount = 0;     // total messages sent

  /* =============================================
     MOCK AI RESPONSES  (Task 3.3)
     ============================================= */
  const aiResponses = [
    "That's a great question! Let me break it down for you step by step. The concept you're asking about has several interesting dimensions worth exploring.",
    "Here's what I know about that topic:\n\n**Key points:**\n- First, it's important to understand the foundational concepts\n- Second, consider how the parts interact with each other\n- Third, look at real-world applications\n\nDoes that help clarify things?",
    "Interesting! Based on what you've shared, I'd suggest approaching this from a few angles. Start with the basics, then progressively build toward the more complex aspects.",
    "Great question! Here's a quick code example:\n\n```python\ndef greet(name):\n    return f\"Hello, {name}!\"\n\nprint(greet(\"World\"))\n```\n\nThis demonstrates the concept clearly. Let me know if you need more detail.",
    "I can help with that! The short answer is: it depends on your specific use case. Generally speaking, you want to balance *performance* and *readability* when making this kind of decision.",
    "Sure! Here's a concise summary:\n\n**Overview:** The topic covers several interconnected ideas.\n**Why it matters:** Understanding this can improve how you approach similar problems.\n**Next steps:** Try applying the concept in a small project to solidify your learning.",
    "That's a fascinating area! Research in this field has advanced rapidly. The key takeaway is that the underlying principles are simpler than they first appear — once you see the pattern, everything clicks.",
    "Absolutely! Let me walk you through it:\n\n1. **Step one** — Identify the core problem\n2. **Step two** — Break it into smaller pieces\n3. **Step three** — Solve each piece individually\n4. **Step four** — Combine the solutions\n\nThis divide-and-conquer approach works for most challenges.",
    "Good thinking! One thing to keep in mind is that *context always matters*. What works in one situation might not apply in another. I'd recommend testing your assumptions before committing to a solution.",
    "Of course! To put it simply: the idea is about finding the most efficient path from A to B, while accounting for real-world constraints like time, resources, and uncertainty."
  ];

  /* =============================================
     UTILITY — Get current time string
     ============================================= */
  function getCurrentTime() {
    const now = new Date();
    let h = now.getHours();
    let m = now.getMinutes();
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    m = m < 10 ? '0' + m : m;
    return `${h}:${m} ${ampm}`;
  }

  /* =============================================
     FORMAT MESSAGE TEXT  (Bonus: code + bold + italic)
     ============================================= */
  function formatMessage(text) {
    // Escape HTML first
    let safe = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Code blocks (```...```)
    safe = safe.replace(/```([\w]*)\n?([\s\S]*?)```/g, function (_, lang, code) {
      return `<pre><code>${code.trim()}</code></pre>`;
    });

    // Inline code (`...`)
    safe = safe.replace(/`([^`]+)`/g, '<code>$1</code>');

    // Bold (**...**)
    safe = safe.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

    // Italic (*...*)
    safe = safe.replace(/\*(.+?)\*/g, '<em>$1</em>');

    // Numbered list
    safe = safe.replace(/^\d+\.\s+(.+)$/gm, '<li>$1</li>');
    safe = safe.replace(/(<li>.*<\/li>)/s, '<ol>$1</ol>');

    // Bullet list
    safe = safe.replace(/^[-•]\s+(.+)$/gm, '<li>$1</li>');

    // Line breaks
    safe = safe.replace(/\n/g, '<br>');

    return safe;
  }

  /* =============================================
     ADD MESSAGE  (Task 3.1)
     Accepts: text {string}, sender {'user'|'ai'}
     ============================================= */
  function addMessage(text, sender) {
    const isUser = sender === 'user';
    const time = getCurrentTime();
    const avatarClass = isUser ? 'user-avatar-msg' : 'ai-avatar';
    const avatarContent = isUser
      ? '<span>S</span>'
      : '<i class="fa-solid fa-atom"></i>';
    const senderName = isUser ? 'You' : 'NovaMind';
    const bubbleClass = isUser ? 'user-bubble' : 'ai-bubble';
    const rowClass = isUser ? 'user-row' : '';
    const formattedText = isUser
      ? $('<div>').text(text).html().replace(/\n/g, '<br>')  // user text: safe, no markdown
      : formatMessage(text);  // AI text: markdown

    const msgId = `msg-${++messageCount}`;

    const $row = $(`
      <div class="message-row ${rowClass}" id="${msgId}">
        <div class="msg-avatar ${avatarClass}">${avatarContent}</div>
        <div class="message-content">
          <div class="message-header">
            <span class="sender-name">${senderName}</span>
            <span class="message-time">${time}</span>
          </div>
          <div class="message-bubble ${bubbleClass}"></div>
        </div>
      </div>
    `);

    // Set html safely for AI (markdown), text for user
    $row.find('.message-bubble').html(formattedText);
    $('#messagesWrapper').append($row);
    scrollToBottom();
    return msgId;
  }

  /* =============================================
     ADD MESSAGE WITH TYPEWRITER EFFECT  (Bonus)
     ============================================= */
  function addMessageTyped(text, sender) {
    // Create the bubble first (empty)
    const isUser = sender === 'user';
    const time = getCurrentTime();
    const avatarClass = isUser ? 'user-avatar-msg' : 'ai-avatar';
    const avatarContent = isUser
      ? '<span>S</span>'
      : '<i class="fa-solid fa-atom"></i>';
    const senderName = isUser ? 'You' : 'NovaMind';
    const bubbleClass = isUser ? 'user-bubble' : 'ai-bubble';
    const rowClass = isUser ? 'user-row' : '';

    const $row = $(`
      <div class="message-row ${rowClass}">
        <div class="msg-avatar ${avatarClass}">${avatarContent}</div>
        <div class="message-content">
          <div class="message-header">
            <span class="sender-name">${senderName}</span>
            <span class="message-time">${time}</span>
          </div>
          <div class="message-bubble ${bubbleClass} typing-text"></div>
        </div>
      </div>
    `);

    $('#messagesWrapper').append($row);

    const $bubble = $row.find('.message-bubble');
    let i = 0;
    const speed = 18; // ms per character

    function typeChar() {
      if (i < text.length) {
        // Append char-by-char; format at end
        $bubble.text($bubble.text() + text[i]);
        i++;
        scrollToBottom();
        setTimeout(typeChar, speed);
      } else {
        // Done typing — render markdown
        $bubble.removeClass('typing-text');
        $bubble.html(formatMessage(text));
        scrollToBottom();
      }
    }

    typeChar();
  }

  /* =============================================
     SCROLL TO BOTTOM  (Task 3.1)
     ============================================= */
  function scrollToBottom() {
    const section = document.getElementById('messagesSection');
    section.scrollTop = section.scrollHeight;
  }

  /* =============================================
     SHOW / HIDE TYPING INDICATOR  (Task 3.3)
     ============================================= */
  function showTyping() {
    $('#typingIndicatorWrap').show();
    scrollToBottom();
  }

  function hideTyping() {
    $('#typingIndicatorWrap').hide();
  }

  /* =============================================
     PICK RANDOM AI RESPONSE  (Task 3.3)
     ============================================= */
  function getAIResponse() {
    return aiResponses[Math.floor(Math.random() * aiResponses.length)];
  }

  /* =============================================
     SEND MESSAGE  (Task 3.3)
     ============================================= */
  function sendMessage(text) {
    if (!text.trim() || isWaiting) return;

    // Hide welcome screen after first message
    if ($('#welcomeScreen').is(':visible')) {
      $('#welcomeScreen').fadeOut(250);
    }

    // Add user message
    addMessage(text, 'user');

    // Clear + disable input
    $('#chatInput').val('').trigger('input');
    $('#btnSend').prop('disabled', true);

    isWaiting = true;
    showTyping();

    // Simulate 1–2 second AI delay
    const delay = 1000 + Math.random() * 1000;

    setTimeout(function () {
      hideTyping();
      const response = getAIResponse();
      addMessageTyped(response, 'ai');  // typewriter effect (Bonus)
      isWaiting = false;

      // Add to sidebar history
      addHistoryItem(text);
    }, delay);
  }

  /* =============================================
     ADD ITEM TO SIDEBAR HISTORY  (Task 4.1)
     ============================================= */
  function addHistoryItem(text) {
    const truncated = text.length > 38 ? text.substring(0, 38) + '…' : text;
    const $item = $(`
      <div class="history-item">
        <i class="fa-regular fa-message"></i>
        <span>${$('<div>').text(truncated).html()}</span>
      </div>
    `);
    // Remove active from others
    $('.history-item').removeClass('active');
    $item.addClass('active');
    // Prepend after the first placeholder item
    $('#chatHistory').prepend($item);
  }

  /* =============================================
     INPUT HANDLING  (Task 3.2)
     ============================================= */

  // Enable / disable send button based on input
  $('#chatInput').on('input', function () {
    const val = $(this).val().trim();
    $('#btnSend').prop('disabled', val === '' || isWaiting);

    // Auto-resize textarea
    this.style.height = 'auto';
    this.style.height = Math.min(this.scrollHeight, 180) + 'px';
  });

  // Enter = send, Shift+Enter = new line
  $('#chatInput').on('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!$(this).val().trim() || isWaiting) return;
      sendMessage($(this).val());
    }
  });

  // Send button click
  $('#btnSend').on('click', function () {
    const text = $('#chatInput').val();
    sendMessage(text);
  });

  // Suggestion card click
  $(document).on('click', '.suggestion-card', function () {
    const prompt = $(this).data('prompt');
    $('#chatInput').val(prompt).trigger('input').focus();
  });

  /* =============================================
     NEW CHAT  (Task 4.1)
     ============================================= */
  $('#btnNewChat').on('click', function () {
    $('#messagesWrapper').empty();
    $('#welcomeScreen').fadeIn(300);
    $('#chatInput').val('').trigger('input').focus();
    hideTyping();
    isWaiting = false;
    messageCount = 0;
    // Close sidebar on mobile
    closeSidebar();
  });

  /* =============================================
     SIDEBAR TOGGLE  (Task 4.2 — mobile)
     ============================================= */
  function openSidebar() {
    $('#sidebar').addClass('open');
    $('#sidebarOverlay').addClass('visible');
  }

  function closeSidebar() {
    $('#sidebar').removeClass('open');
    $('#sidebarOverlay').removeClass('visible');
  }

  $('#btnHamburger').on('click', openSidebar);
  $('#sidebarOverlay').on('click', closeSidebar);

  /* =============================================
     DARK MODE TOGGLE  (Bonus)
     ============================================= */
  $('#btnThemeToggle').on('click', function () {
    isDarkMode = !isDarkMode;
    $('body').attr('data-theme', isDarkMode ? 'dark' : 'light');
    $('#themeIcon').toggleClass('fa-moon fa-sun');
    $('#themeLabel').text(isDarkMode ? 'Light Mode' : 'Dark Mode');
  });

  /* =============================================
     EXPORT CHAT  (Bonus — Blob API)
     ============================================= */
  $('#btnExport').on('click', function () {
    const rows = $('#messagesWrapper .message-row');
    if (rows.length === 0) {
      alert('No messages to export yet!');
      return;
    }

    let chatText = 'NovaMind Chat Export\n';
    chatText += '='.repeat(40) + '\n';
    chatText += `Exported: ${new Date().toLocaleString()}\n\n`;

    rows.each(function () {
      const isUser = $(this).hasClass('user-row');
      const sender = isUser ? 'You' : 'NovaMind';
      const time = $(this).find('.message-time').text();
      const text = $(this).find('.message-bubble').text();
      chatText += `[${time}] ${sender}:\n${text}\n\n`;
    });

    // Create Blob and trigger download
    const blob = new Blob([chatText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'novamind_chat_' + Date.now() + '.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  /* =============================================
     HISTORY ITEM CLICK
     ============================================= */
  $(document).on('click', '.history-item', function () {
    $('.history-item').removeClass('active');
    $(this).addClass('active');
    closeSidebar();
  });

  /* =============================================
     INITIAL FOCUS
     ============================================= */
  $('#chatInput').focus();

});
