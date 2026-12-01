<script>
  import { onMount, tick } from 'svelte';
  import ChatMarkdown from './ChatMarkdown.svelte';
  import RobotOwl from './RobotOwl.svelte';
  import { extractPageContext } from '../lib/siteContext.js';
  import { workbenchOverview, workbenchItems } from '../lib/workbenchContent.js';
  import { talks } from '../lib/talks.js';
  import { wins } from '../lib/wins.js';
  import { skillCategories, skillFocus } from '../lib/skills.js';
  import { getMinervaBackend, createChromeBackend } from '../lib/minervaChrome.js';

  let backend = 'download';
  let modelFailed = false;

  let isDesktop = false;
  let isOpen = false;
  let userInput = '';
  let messages = [];
  let isTyping = false;
  let isLoading = false;
  let loadingProgress = '';
  let downloadPercent = 0;
  let chatMessagesEl;
  let worker = null;
  let modelLoaded = false;
  let usingCPU = false;
  let unloadTimeout = null;
  const UNLOAD_DELAY = 2 * 60 * 1000; // 2 minutes of inactivity
  let currentResponse = '';
  let currentThinking = '';
  let decodingText = '';
  let decodingDisplay = '';
  let isCurrentlyThinking = false;
  let currentStats = null;
  let decodeTimeout = null;
  let decodeInterval = null;

  // Speech recognition
  let isListening = false;
  let speechRecognition = null;
  let speechSupported = false;
  let audioContext = null;
  let analyser = null;
  let audioStream = null;
  let audioLevels = [0, 0, 0, 0, 0];
  let animationFrameId = null;

  // Speech synthesis
  let speechSynthesis = null;
  let speechSynthSupported = false;
  let femaleVoice = null;
  let speakingMessageIndex = -1;
  let isSpeaking = false;

  // Thought bubble
  let showThoughtBubble = false;
  let thoughtBubbleTimeout = null;

  const scrambleChars = '0123456789ABCDEFabcdef!@#$%^&*<>[]{}';

  function scrambleText(text) {
    return text.split('').map(() =>
      scrambleChars[Math.floor(Math.random() * scrambleChars.length)]
    ).join('');
  }

  const greetings = [
    "Hoo hoo! I'm Minerva, Kevin's wise owl assistant. How can I help you today?",
    "Welcome! I'm Minerva. Ask me anything about Kevin's work and experience!",
    "Hoo! Minerva here. I'd love to tell you about Kevin's projects and skills!"
  ];

  onMount(() => {
    backend = getMinervaBackend(navigator);
    if (backend === 'disabled') return () => {};

    // Check if desktop environment (screen width >= 1024px and no touch)
    const checkDesktop = () => {
      const minWidth = window.innerWidth >= 1024;
      const noTouch = !('ontouchstart' in window) && !navigator.maxTouchPoints;
      return minWidth || noTouch;
    };

    isDesktop = checkDesktop();

    // Don't initialize on mobile/tablet
    if (!isDesktop) {
      return () => {};
    }

    if (backend === 'chrome') {
      worker = createChromeBackend(window.LanguageModel, handleWorkerMessage, extractPageContext);
    } else {
      worker = new Worker(
        new URL('../lib/minervaWorker.js', import.meta.url),
        { type: 'module' }
      );
      worker.addEventListener('message', handleWorkerMessage);
      worker.addEventListener('error', () => handleWorkerMessage({
        data: { type: 'error', error: 'The downloaded model could not start. Basic portfolio answers are still available.' }
      }));
    }

    // Initialize speech recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      speechSupported = true;
      speechRecognition = new SpeechRecognition();
      speechRecognition.continuous = false;
      speechRecognition.interimResults = true;
      speechRecognition.lang = 'en-US';

      speechRecognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(result => result[0].transcript)
          .join('');
        userInput = transcript;

        // Auto-send when final result
        if (event.results[event.results.length - 1].isFinal) {
          isListening = false;
          stopAudioVisualization();
          if (userInput.trim()) {
            sendMessage();
          }
        }
      };

      speechRecognition.onend = () => {
        isListening = false;
        stopAudioVisualization();
      };

      speechRecognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        isListening = false;
        stopAudioVisualization();
      };
    }

    // Initialize speech synthesis
    if ('speechSynthesis' in window) {
      speechSynthesis = window.speechSynthesis;
      speechSynthSupported = true;

      // Load voices (may be async)
      const loadVoices = () => {
        const voices = speechSynthesis.getVoices();
        // Find a female English voice
        femaleVoice = voices.find(v =>
          v.lang.startsWith('en') &&
          (v.name.toLowerCase().includes('female') ||
           v.name.toLowerCase().includes('samantha') ||
           v.name.toLowerCase().includes('victoria') ||
           v.name.toLowerCase().includes('karen') ||
           v.name.toLowerCase().includes('moira') ||
           v.name.toLowerCase().includes('tessa') ||
           v.name.toLowerCase().includes('fiona') ||
           v.name.toLowerCase().includes('veena') ||
           v.name.includes('Google UK English Female') ||
           v.name.includes('Google US English'))
        ) || voices.find(v => v.lang.startsWith('en')) || voices[0];
      };

      loadVoices();
      speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      if (worker) {
        worker.terminate();
      }
      if (speechRecognition) {
        speechRecognition.abort();
      }
      if (speechSynthesis) {
        speechSynthesis.cancel();
      }
      if (unloadTimeout) {
        clearTimeout(unloadTimeout);
      }
      if (thoughtBubbleTimeout) {
        clearTimeout(thoughtBubbleTimeout);
      }
      stopAudioVisualization();
    };
  });

  function scheduleUnload() {
    if (unloadTimeout) {
      clearTimeout(unloadTimeout);
    }
    unloadTimeout = setTimeout(() => {
      if (modelLoaded && !isTyping) {
        console.log("Unloading model due to inactivity...");
        worker.postMessage({ type: 'unload' });
      }
    }, UNLOAD_DELAY);
  }

  function cancelUnload() {
    if (unloadTimeout) {
      clearTimeout(unloadTimeout);
      unloadTimeout = null;
    }
  }

  function handleWorkerMessage(event) {
    const { type, token, progress, error } = event.data;

    switch (type) {
      case 'progress':
        if (progress.status === 'progress' && progress.progress) {
          const percent = Math.round(progress.progress);
          loadingProgress = `Downloading... ${percent}%`;
        } else if (progress.status === 'done') {
          loadingProgress = 'Processing...';
        }
        break;

      case 'status':
        loadingProgress = event.data.status || 'Loading...';
        downloadPercent = 0;
        break;

      case 'download_progress':
        downloadPercent = event.data.progress;
        if (event.data.chrome) {
          loadingProgress = 'Loading neural network...';
          break;
        }
        const mb = (event.data.received / (1024 * 1024)).toFixed(1);
        const totalMb = (event.data.total / (1024 * 1024)).toFixed(0);
        loadingProgress = `Downloading... ${mb}/${totalMb} MB`;
        break;

      case 'loaded':
        modelLoaded = true;
        isLoading = false;
        loadingProgress = '';
        usingCPU = backend !== 'chrome' && !event.data.webgpu;
        modelFailed = false;
        scheduleUnload();

        // Show thought bubble for 4 seconds
        showThoughtBubble = true;
        if (thoughtBubbleTimeout) clearTimeout(thoughtBubbleTimeout);
        thoughtBubbleTimeout = setTimeout(() => {
          showThoughtBubble = false;
        }, 4000);
        break;

      case 'unloaded':
        modelLoaded = false;
        console.log("Model unloaded from memory");
        break;

      case 'thinking_start':
        isCurrentlyThinking = true;
        currentThinking = '';
        updateLastMessage();
        break;

      case 'thinking_token':
        currentThinking += token;
        decodingText = token;

        // Scramble animation - cycle through random characters
        if (decodeInterval) clearInterval(decodeInterval);
        if (decodeTimeout) clearTimeout(decodeTimeout);

        let iterations = 0;
        const maxIterations = 4;
        decodingDisplay = scrambleText(token);
        updateLastMessage();
        tick().then(scrollToBottom);

        decodeInterval = setInterval(() => {
          iterations++;
          if (iterations < maxIterations) {
            decodingDisplay = scrambleText(token);
          } else {
            decodingDisplay = token;
          }
          updateLastMessage();
        }, 40);

        decodeTimeout = setTimeout(() => {
          if (decodeInterval) clearInterval(decodeInterval);
          decodingText = '';
          decodingDisplay = '';
          updateLastMessage();
        }, 200);
        break;

      case 'thinking_end':
        isCurrentlyThinking = false;
        if (decodeInterval) clearInterval(decodeInterval);
        if (decodeTimeout) clearTimeout(decodeTimeout);
        decodingText = '';
        decodingDisplay = '';
        updateLastMessage();
        break;

      case 'token':
        currentResponse += token;
        updateLastMessage();
        tick().then(scrollToBottom);
        break;

      case 'stats':
        currentStats = event.data;
        // Update live stats on message
        if (messages.length > 0 && messages[messages.length - 1].role === 'assistant') {
          messages[messages.length - 1].liveStats = currentStats;
          messages = [...messages];
        }
        break;

      case 'complete':
        isTyping = false;
        // Show full response and stats
        if (messages.length > 0 && messages[messages.length - 1].role === 'assistant') {
          messages[messages.length - 1].content = (event.data.response || currentResponse).trim();
          messages[messages.length - 1].stats = event.data.stats;
          messages[messages.length - 1].isGenerating = false;
          messages[messages.length - 1].thinking = currentThinking.trim() || null;
          messages = [...messages];
        }
        currentResponse = '';
        currentThinking = '';
        decodingText = '';
        decodingDisplay = '';
        isCurrentlyThinking = false;
        currentStats = null;
        if (decodeInterval) clearInterval(decodeInterval);
        if (decodeTimeout) clearTimeout(decodeTimeout);
        tick().then(scrollToBottom);
        scheduleUnload();
        break;

      case 'error':
        console.error('Worker error:', error);
        isTyping = false;
        isLoading = false;
        modelLoaded = false;
        modelFailed = true;
        if (messages.length > 0 && messages[messages.length - 1].role === 'assistant' && !messages[messages.length - 1].content) {
          messages = messages.slice(0, -1);
        }
        messages = [...messages, {
          role: 'assistant',
          content: backend === 'chrome' ? error : "My downloaded model couldn't start. Basic portfolio answers are still available. Ask me about Kevin's skills, projects, or contact details.",
          thinking: null
        }];
        break;
    }
  }

  function updateLastMessage() {
    if (messages.length > 0 && messages[messages.length - 1].role === 'assistant') {
      const thinkingContent = currentThinking.trim() || null;
      messages[messages.length - 1].thinking = thinkingContent;
      messages[messages.length - 1].decodingText = decodingText;
      messages[messages.length - 1].decodingDisplay = decodingDisplay;
      messages[messages.length - 1].content = currentResponse.trim();
      messages[messages.length - 1].isThinking = isCurrentlyThinking;
      messages[messages.length - 1].liveStats = currentStats;
      messages = [...messages];
    }
  }

  async function handleClick() {
    isOpen = !isOpen;
    if (isOpen && messages.length === 0) {
      const greeting = greetings[Math.floor(Math.random() * greetings.length)];
      messages = [{ role: 'assistant', content: greeting, thinking: null }];

      if (!modelLoaded && !isLoading && !modelFailed) {
        isLoading = true;
        loadingProgress = 'Initializing...';
        worker.postMessage({ type: 'load' });
      }
    }
  }

  function getFallbackResponse(input) {
    const lowerInput = input.toLowerCase();
    if (/\b(wins?|won|awards?|hackathons?|leonardo|sketchbot)\b|physical ai/.test(lowerInput)) {
      return wins.map(win => `**${win.title}** won **${win.result}** at ${win.event}, with a ${win.prize} as the prize. ${win.description}\n\n${win.resources.map(resource => `[${resource.label}](${resource.href})`).join(' · ')}`).join('\n\n') +
        '\n\nSee the [Wins section](#wins) for build notes and photos.';
    }
    if (/\b(talks?|meetups?|conferences?|presentations?|slides?|sampling|summit|bangpypers)\b|speech pipeline/.test(lowerInput)) {
      return 'Kevin shares his work at conferences and community meetups:\n\n' +
        talks.map(talk => `- **${talk.title}** at ${talk.event} (${talk.dateLabel}). ${talk.description}\n  ${talk.resources.map(resource => `[${resource.label}](${resource.href})`).join(' · ')}`).join('\n\n') +
        '\n\nExplore the [Talks & Community section](#talks) for more.';
    }
    if (/robot|workbench|bench|reachy|so[- ]?101|electronics|solder/.test(lowerInput)) {
      return workbenchOverview + '\n\n' +
        workbenchItems.map(item => `- **${item.name}:** ${item.description}`).join('\n') +
        '\n\nYou can drag the 3D scene to rotate it and select each item to explore it.';
    }

    if (lowerInput.includes('skill') || lowerInput.includes('tech') || lowerInput.includes('stack')) {
      return `Kevin's current focus is ${skillFocus}.\n\n` +
        skillCategories.map(category => `- **${category.title}:** ${category.skills.join(', ')}`).join('\n');
    }
    if (lowerInput.includes('experience') || lowerInput.includes('work') || lowerInput.includes('job')) {
      return "Kevin has experience in software engineering, AI/ML development, and building web applications. Check out the Experience section!";
    }
    if (lowerInput.includes('project') || lowerInput.includes('built')) {
      return "Kevin has worked on various projects including AI applications and web development. Visit the Projects section to see them!";
    }
    if (lowerInput.includes('contact') || lowerInput.includes('reach') || lowerInput.includes('hire')) {
      return "You can reach Kevin through LinkedIn at linkedin.com/in/kevin-rohan-vaz or check out his GitHub at github.com/kevinrvaz";
    }
    if (lowerInput.includes('goal') || lowerInput.includes('2026')) {
      return "Kevin's 2026 goals include contributing more to Open Source projects and building a compiler for an esoteric programming language!";
    }
    if (lowerInput.includes('github')) {
      return "Kevin's GitHub is github.com/kevinrvaz - lots of interesting projects there!";
    }
    if (lowerInput.includes('linkedin')) {
      return "Connect with Kevin on LinkedIn: linkedin.com/in/kevin-rohan-vaz";
    }
    if (lowerInput.includes('hello') || lowerInput.includes('hi') || lowerInput.includes('hey')) {
      return "Hoo hoo! Hello there! What would you like to know about Kevin?";
    }

    return "Hoo! I can tell you about Kevin's skills, projects, experience, or how to contact him. What interests you?";
  }

  async function sendMessage() {
    if (!userInput.trim() || isTyping || isLoading) return;

    // Cancel any pending unload
    cancelUnload();

    const userMessage = userInput.trim();
    userInput = '';

    messages = [...messages, { role: 'user', content: userMessage }];

    await tick();
    scrollToBottom();

    // If model was unloaded, reload it first
    if (!modelLoaded && !isLoading && !modelFailed) {
      isLoading = true;
      loadingProgress = 'Reloading neural network...';
      worker.postMessage({ type: 'load' });

      // Wait for model to load, then send message
      const waitForLoad = () => {
        return new Promise((resolve) => {
          const checkLoaded = () => {
            if (modelLoaded) {
              resolve();
            } else if (!isLoading) {
              resolve(); // Loading failed
            } else {
              setTimeout(checkLoaded, 100);
            }
          };
          checkLoaded();
        });
      };

      await waitForLoad();
    }

    isTyping = true;
    currentResponse = '';
    currentThinking = '';

    if (modelLoaded) {
      messages = [...messages, { role: 'assistant', content: '', thinking: null, isThinking: false, isGenerating: true }];

      const chatHistory = messages
        .filter(m => m.role === 'user' || (m.role === 'assistant' && m.content))
        .map(m => ({ role: m.role, content: m.content }));

      // Extract page context for the model
      const pageContext = extractPageContext();

      worker.postMessage({ type: 'generate', messages: chatHistory, pageContext });
    } else {
      setTimeout(async () => {
        const response = getFallbackResponse(userMessage);
        isTyping = false;
        messages = [...messages, { role: 'assistant', content: response, thinking: null }];
        await tick();
        scrollToBottom();
      }, 600 + Math.random() * 400);
    }
  }

  function scrollToBottom() {
    if (chatMessagesEl) {
      chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
    }
  }

  function handleKeydown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  async function startAudioVisualization() {
    try {
      audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      analyser = audioContext.createAnalyser();
      analyser.fftSize = 32;

      const source = audioContext.createMediaStreamSource(audioStream);
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      function updateLevels() {
        if (!isListening) return;

        analyser.getByteFrequencyData(dataArray);

        // Get 5 frequency bands for visualization
        const bandSize = Math.floor(bufferLength / 5);
        audioLevels = Array.from({ length: 5 }, (_, i) => {
          const start = i * bandSize;
          const end = start + bandSize;
          const avg = dataArray.slice(start, end).reduce((a, b) => a + b, 0) / bandSize;
          return Math.min(100, (avg / 255) * 100);
        });

        animationFrameId = requestAnimationFrame(updateLevels);
      }

      updateLevels();
    } catch (e) {
      console.error('Audio visualization error:', e);
    }
  }

  function stopAudioVisualization() {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
    if (audioStream) {
      audioStream.getTracks().forEach(track => track.stop());
      audioStream = null;
    }
    if (audioContext) {
      audioContext.close();
      audioContext = null;
    }
    audioLevels = [0, 0, 0, 0, 0];
  }

  function toggleSpeechRecognition() {
    if (!speechSupported || !speechRecognition) return;

    if (isListening) {
      speechRecognition.stop();
      stopAudioVisualization();
      isListening = false;
    } else {
      try {
        speechRecognition.start();
        isListening = true;
        startAudioVisualization();
      } catch (e) {
        console.error('Speech recognition start error:', e);
      }
    }
  }

  function toggleThinking(index) {
    messages[index].showThinking = !messages[index].showThinking;
    messages = [...messages];
  }

  function speakMessage(index) {
    if (!speechSynthSupported || !speechSynthesis) return;

    const message = messages[index];
    if (!message || !message.content) return;

    // If already speaking this message, stop it
    if (isSpeaking && speakingMessageIndex === index) {
      stopSpeaking();
      return;
    }

    // Stop any current speech
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(message.content);

    if (femaleVoice) {
      utterance.voice = femaleVoice;
    }

    utterance.rate = 1.0;
    utterance.pitch = 1.1;
    utterance.volume = 1.0;

    utterance.onstart = () => {
      isSpeaking = true;
      speakingMessageIndex = index;
    };

    utterance.onend = () => {
      isSpeaking = false;
      speakingMessageIndex = -1;
    };

    utterance.onerror = () => {
      isSpeaking = false;
      speakingMessageIndex = -1;
    };

    speechSynthesis.speak(utterance);
  }

  function stopSpeaking() {
    if (speechSynthesis) {
      speechSynthesis.cancel();
    }
    isSpeaking = false;
    speakingMessageIndex = -1;
  }


</script>

{#if isDesktop}
<div class="owl-chat-container">
  <button
    class="owl-button"
    class:open={isOpen}
    class:with-nest={!isOpen}
    on:click={handleClick}
    aria-label="Chat with Minerva"
  >
    {#if isOpen}
      <svg viewBox="0 0 24 24" class="close-icon">
        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" fill="currentColor"/>
      </svg>
    {:else}
      <RobotOwl />
    {/if}
  </button>

  {#if isOpen}
    <div class="chat-window">
      <div class="chat-header">
        <div class="header-owl">
          {#if showThoughtBubble}
            <div class="thought-bubble">
              <span>Oh I'm alive!</span>
              <div class="thought-dots">
                <span class="thought-dot"></span>
                <span class="thought-dot"></span>
                <span class="thought-dot"></span>
              </div>
            </div>
          {/if}
          <RobotOwl compact />
        </div>
        <div class="header-info">
          <span class="header-name">Minerva</span>
          <span class="header-status">
            {#if isLoading}
              Loading neural network...
            {:else if modelLoaded}
              AI Powered {backend === 'chrome' ? '' : usingCPU ? '(CPU)' : '(GPU)'}
            {:else}
              {modelFailed ? 'Basic portfolio answers' : 'Online'}
            {/if}
          </span>
        </div>
        {#if modelLoaded}
          <div class="ai-badge" class:cpu={usingCPU}>{backend === 'chrome' ? 'AI' : usingCPU ? 'CPU' : 'GPU'}</div>
        {/if}
      </div>

      {#if usingCPU && modelLoaded}
        <div class="cpu-disclaimer">
          Running on CPU mode for best compatibility.
        </div>
      {/if}

      {#if isLoading}
        <div class="loading-overlay">
          <div class="loading-spinner"></div>
          <p class="loading-text">{loadingProgress}</p>
          {#if downloadPercent > 0}
            <div class="progress-bar-container">
              <div class="progress-bar" style="width: {downloadPercent}%"></div>
            </div>
            <p class="loading-subtext">{downloadPercent}%</p>
          {:else}
            <p class="loading-subtext">First load may take a moment</p>
          {/if}
        </div>
      {/if}

      <div class="chat-messages" bind:this={chatMessagesEl}>
        {#each messages as message, index}
          <div class="message {message.role}">
            {#if message.role === 'assistant' && message.thinking}
              <div class="thinking-section">
                <button class="thinking-toggle" on:click={() => toggleThinking(index)}>
                  <span class="thinking-icon">{message.showThinking ? '▼' : '▶'}</span>
                  <span>{#if message.isGenerating}Thinking{#if message.isThinking}<span class="thinking-dots"></span>{/if}{:else}Thoughts{/if}</span>
                </button>
                {#if message.showThinking}
                  <div class="thinking-content">{#if message.decodingText && message.thinking}{message.thinking.slice(0, -message.decodingText.length)}<span class="decoding-text">{message.decodingDisplay || message.decodingText}</span>{:else}{message.thinking}{/if}</div>
                {/if}
              </div>
            {:else if message.role === 'assistant' && message.isThinking && !message.thinking}
              <div class="thinking-section active">
                <span class="thinking-label">Thinking<span class="thinking-dots"></span></span>
              </div>
            {/if}
            <div class="message-content">
              {#if message.role === 'assistant' && message.isGenerating}
                {#if message.content}
                  <ChatMarkdown content={message.content} />
                {:else}
                  <div class="generating-dots">
                    <span class="dot"></span>
                    <span class="dot"></span>
                    <span class="dot"></span>
                  </div>
                {/if}
              {:else if message.content}
                {#if message.role === 'assistant'}
                  <ChatMarkdown content={message.content} />
                {:else}
                  {message.content}
                {/if}
              {:else if message.role === 'assistant' && !message.isThinking}
                <span class="cursor-blink"></span>
              {/if}
            </div>
            {#if message.role === 'assistant' && (message.liveStats || message.stats)}
              <div class="message-stats">
                {#if message.stats}
                  <span class="stat">{message.stats.tokens} tokens</span>
                  <span class="stat-divider">·</span>
                  <span class="stat">{message.stats.tokensPerSec} tok/s</span>
                  <span class="stat-divider">·</span>
                  <span class="stat">{message.stats.totalTime}s</span>
                {:else if message.liveStats}
                  <span class="stat live">{message.liveStats.tokens} tokens</span>
                  <span class="stat-divider">·</span>
                  <span class="stat live">{message.liveStats.tokensPerSec} tok/s</span>
                {/if}
              </div>
            {/if}
            {#if message.role === 'assistant' && message.content && !message.isGenerating && speechSynthSupported}
              <button
                class="speak-button"
                class:speaking={isSpeaking && speakingMessageIndex === index}
                on:click={() => speakMessage(index)}
                aria-label={isSpeaking && speakingMessageIndex === index ? "Stop speaking" : "Read aloud"}
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  {#if isSpeaking && speakingMessageIndex === index}
                    <rect x="6" y="5" width="4" height="14" rx="1" />
                    <rect x="14" y="5" width="4" height="14" rx="1" />
                  {:else}
                    <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
                  {/if}
                </svg>
                <span>{isSpeaking && speakingMessageIndex === index ? 'Stop' : 'Speak'}</span>
              </button>
            {/if}
          </div>
        {/each}
      </div>

      <div class="chat-input-container">
        {#if isListening}
          <div class="audio-wave-container">
            <div class="audio-wave">
              {#each audioLevels as level, i}
                <div
                  class="wave-bar"
                  style="height: {Math.max(4, level * 0.8)}px; animation-delay: {i * 0.1}s"
                ></div>
              {/each}
            </div>
            <span class="listening-text">{userInput || "Listening..."}</span>
          </div>
        {:else}
          <input
            type="text"
            class="chat-input"
            placeholder="Ask Minerva something..."
            bind:value={userInput}
            on:keydown={handleKeydown}
            disabled={isTyping}
          />
        {/if}
        {#if speechSupported}
          <button
            class="mic-button"
            class:listening={isListening}
            on:click={toggleSpeechRecognition}
            disabled={isTyping}
            aria-label={isListening ? "Stop listening" : "Start voice input"}
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              {#if isListening}
                <rect x="6" y="6" width="12" height="12" rx="2" />
              {:else}
                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm-1-9c0-.55.45-1 1-1s1 .45 1 1v6c0 .55-.45 1-1 1s-1-.45-1-1V5zm6 6c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
              {/if}
            </svg>
          </button>
        {/if}
        <button class="send-button" on:click={sendMessage} disabled={!userInput.trim() || isTyping}>
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
          </svg>
        </button>
      </div>
    </div>
  {/if}
</div>
{/if}

<style>
  .owl-chat-container {
    --chat-success: #a9d6bd;
    --chat-warm: #dfc28e;
    --chat-danger: #e2a0ad;
    position: fixed;
    bottom: 30px;
    right: 30px;
    z-index: 1000;
  }

  /* Thought bubble - positioned on mini owl in header */
  .header-owl {
    position: relative;
  }

  .thought-bubble {
    position: absolute;
    top: -32px;
    left: 50%;
    transform: translateX(-50%);
    background: #101d29f5;
    border: 2px solid var(--accent);
    border-radius: 50% 50% 50% 50% / 40% 40% 60% 60%;
    padding: 6px 10px;
    font-family: var(--font-sans);
    font-size: 9px;
    color: var(--accent);
    white-space: nowrap;
    animation: bubble-appear 0.4s ease-out, bubble-float 2s ease-in-out infinite;
    box-shadow: 0 0 10px color-mix(in srgb, var(--accent) 40%, transparent);
    z-index: 10;
  }

  .thought-bubble span {
    display: block;
  }

  /* Trailing thought dots */
  .thought-dots {
    position: absolute;
    bottom: -16px;
    left: 8px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
  }

  .thought-dot {
    background: #101d29f5;
    border: 1.5px solid var(--accent);
    border-radius: 50%;
    box-shadow: 0 0 4px color-mix(in srgb, var(--accent) 40%, transparent);
    animation: dot-appear 0.3s ease-out backwards;
  }

  .thought-dot:nth-child(1) {
    width: 8px;
    height: 8px;
    animation-delay: 0.1s;
  }

  .thought-dot:nth-child(2) {
    width: 6px;
    height: 6px;
    margin-left: 3px;
    animation-delay: 0.2s;
  }

  .thought-dot:nth-child(3) {
    width: 4px;
    height: 4px;
    margin-left: 5px;
    animation-delay: 0.3s;
  }

  @keyframes dot-appear {
    0% {
      opacity: 0;
      transform: scale(0);
    }
    100% {
      opacity: 1;
      transform: scale(1);
    }
  }

  @keyframes bubble-appear {
    0% {
      opacity: 0;
      transform: translateX(-50%) scale(0.5);
    }
    100% {
      opacity: 1;
      transform: translateX(-50%) scale(1);
    }
  }

  @keyframes bubble-float {
    0%, 100% {
      transform: translateX(-50%) translateY(0);
    }
    50% {
      transform: translateX(-50%) translateY(-2px);
    }
  }

  .owl-button {
    width: 76px;
    height: 76px;
    border: 1px solid var(--accent);
    border-radius: 50%;
    background: #101d29f5;
    cursor: pointer;
    padding: 8px;
    box-shadow: 0 8px 28px #0006;
    transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    overflow: visible;
  }

  .owl-button:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 30px #0007, 0 0 18px #78e4f41a;
    border-color: var(--accent-blue);
  }

  .owl-button.open {
    border-color: var(--accent-blue);
    box-shadow: 0 8px 28px #0006, 0 0 16px #d4b0ff1a;
  }

  .close-icon {
    width: 28px;
    height: 28px;
    color: var(--accent);
    transition: all 0.3s ease;
  }

  .owl-button:hover .close-icon {
    color: var(--accent-blue);
    transform: rotate(90deg);
  }

  .owl-button.with-nest {
    padding-bottom: 12px;
  }

  .chat-window {
    position: absolute;
    bottom: 85px;
    right: 0;
    width: 380px;
    height: 520px;
    background: #0d1824fa;
    border: 1px solid var(--border-muted);
    border-radius: 18px;
    box-shadow: 0 24px 70px #0008;
    display: flex;
    flex-direction: column;
    animation: chat-appear 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    backdrop-filter: blur(15px);
  }

  @keyframes chat-appear {
    0% {
      opacity: 0;
      transform: translateY(20px) scale(0.95);
    }
    100% {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  .chat-header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 16px;
    background: linear-gradient(135deg, color-mix(in srgb, var(--accent-secondary) 15%, transparent), color-mix(in srgb, var(--accent) 15%, transparent));
    border-bottom: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
    border-radius: 18px 18px 0 0;
  }

  .header-owl {
    width: 40px;
    height: 40px;
  }

  .header-info {
    display: flex;
    flex-direction: column;
    flex: 1;
  }

  .header-name {
    font-family: var(--font-sans);
    font-size: 16px;
    font-weight: 700;
    color: var(--text-primary);
    text-shadow: none;
  }

  .header-status {
    font-family: var(--font-sans);
    font-size: 11px;
    color: var(--chat-success);
    display: flex;
    align-items: center;
    gap: 5px;
  }

  .header-status::before {
    content: '';
    width: 6px;
    height: 6px;
    background: var(--chat-success);
    border-radius: 50%;
    animation: pulse 2s ease-in-out infinite;
  }

  .ai-badge {
    border-radius: 5px;
    background: linear-gradient(135deg, var(--accent-secondary), var(--accent));
    color: var(--text-on-accent);
    font-family: var(--font-sans);
    font-size: 10px;
    font-weight: 700;
    padding: 4px 8px;
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  .ai-badge.cpu {
    background: linear-gradient(135deg, var(--chat-warm), var(--accent-blue));
  }

  .cpu-disclaimer {
    background: color-mix(in srgb, var(--chat-warm) 15%, transparent);
    border: 1px solid color-mix(in srgb, var(--chat-warm) 40%, transparent);
    border-left: 3px solid var(--chat-warm);
    padding: 8px 12px;
    margin: 0;
    font-family: var(--font-sans);
    font-size: 11px;
    color: var(--chat-warm);
    line-height: 1.4;
  }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }

  .loading-overlay {
    position: absolute;
    top: 64px;
    left: 0;
    right: 0;
    bottom: 66px;
    background: #101d29f5;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    z-index: 10;
  }

  .loading-spinner {
    width: 50px;
    height: 50px;
    border: 3px solid color-mix(in srgb, var(--accent) 20%, transparent);
    border-top-color: var(--accent);
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .loading-text {
    font-family: var(--font-sans);
    font-size: 13px;
    color: var(--accent);
    margin-top: 15px;
    text-align: center;
  }

  .loading-subtext {
    font-family: var(--font-sans);
    font-size: 11px;
    color: var(--text-muted);
    margin-top: 5px;
  }

  .progress-bar-container {
    width: 80%;
    height: 6px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 8px;
    margin-top: 15px;
    overflow: hidden;
  }

  .progress-bar {
    height: 100%;
    background: linear-gradient(90deg, var(--accent-secondary), var(--accent));
    border-radius: 8px;
    transition: width 0.3s ease;
  }

  .chat-messages {
    flex: 1;
    overflow-y: auto;
    padding: 15px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .chat-messages::-webkit-scrollbar {
    width: 6px;
  }

  .chat-messages::-webkit-scrollbar-track {
    background: rgba(0, 0, 0, 0.3);
  }

  .chat-messages::-webkit-scrollbar-thumb {
    background: var(--accent-secondary);
    border-radius: 8px;
  }

  .message {
    max-width: 85%;
    animation: message-appear 0.3s ease;
  }

  @keyframes message-appear {
    0% {
      opacity: 0;
      transform: translateY(10px);
    }
    100% {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .message.user {
    align-self: flex-end;
  }

  .message.assistant {
    align-self: flex-start;
  }

  .message-content {
    padding: 10px 14px;
    font-family: var(--font-sans);
    font-size: 13px;
    line-height: 1.5;
    border-radius: 7px;
    white-space: pre-wrap;
    word-break: break-word;
  }

  .message.user .message-content {
    background: #203b49;
    color: var(--text-primary);
    border: 1px solid #385a69;
    font-weight: 500;
  }

  .message.assistant .message-content {
    background: var(--surface-raised);
    color: var(--text-primary);
    border: 1px solid color-mix(in srgb, var(--accent) 20%, transparent);
    border-left: 3px solid var(--accent);
  }

  .message-stats {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 6px;
    padding: 4px 8px;
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-muted);
    background: rgba(0, 0, 0, 0.2);
    border-radius: 7px;
  }

  .stat {
    color: color-mix(in srgb, var(--accent) 60%, transparent);
  }

  .stat.live {
    animation: stat-pulse 1s ease-in-out infinite;
  }

  @keyframes stat-pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }

  .stat-divider {
    color: rgba(255, 255, 255, 0.2);
  }

  /* Speak button styles */
  .speak-button {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 8px;
    padding: 6px 12px;
    background: color-mix(in srgb, var(--chat-success) 10%, transparent);
    border: 1px solid color-mix(in srgb, var(--chat-success) 30%, transparent);
    border-radius: 8px;
    color: var(--chat-success);
    font-family: var(--font-sans);
    font-size: 11px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .speak-button:hover {
    background: color-mix(in srgb, var(--chat-success) 20%, transparent);
    border-color: var(--chat-success);
    transform: translateX(2px);
  }

  .speak-button svg {
    width: 16px;
    height: 16px;
  }

  .speak-button.speaking {
    background: color-mix(in srgb, var(--chat-danger) 15%, transparent);
    border-color: var(--chat-danger);
    color: var(--chat-danger);
    animation: speaking-pulse 1s ease-in-out infinite;
  }

  .speak-button.speaking:hover {
    background: color-mix(in srgb, var(--chat-danger) 25%, transparent);
  }

  @keyframes speaking-pulse {
    0%, 100% {
      box-shadow: 0 0 0 0 color-mix(in srgb, var(--chat-danger) 30%, transparent);
    }
    50% {
      box-shadow: 0 0 0 4px color-mix(in srgb, var(--chat-danger) 0%, transparent);
    }
  }

  /* Thinking section styles */
  .thinking-section {
    margin-bottom: 8px;
    font-family: var(--font-sans);
    font-size: 11px;
  }

  .thinking-section.active {
    padding: 8px 12px;
    background: color-mix(in srgb, var(--accent-secondary) 10%, transparent);
    border: 1px solid color-mix(in srgb, var(--accent-secondary) 30%, transparent);
    border-radius: 7px;
  }

  .thinking-label {
    color: var(--accent-secondary);
    font-style: italic;
    animation: thinking-pulse 1.5s ease-in-out infinite;
  }

  @keyframes thinking-pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }

  .thinking-toggle {
    display: flex;
    align-items: center;
    gap: 6px;
    background: color-mix(in srgb, var(--accent-secondary) 15%, transparent);
    border: 1px solid color-mix(in srgb, var(--accent-secondary) 30%, transparent);
    color: var(--accent-secondary);
    padding: 4px 10px;
    cursor: pointer;
    font-family: var(--font-sans);
    font-size: 11px;
    transition: all 0.2s ease;
  }

  .thinking-toggle:hover {
    background: color-mix(in srgb, var(--accent-secondary) 25%, transparent);
  }

  .thinking-icon {
    font-size: 8px;
  }

  .thinking-content {
    margin-top: 8px;
    padding: 10px 12px;
    background: color-mix(in srgb, var(--accent-secondary) 5%, transparent);
    border-left: 2px solid var(--accent-secondary);
    color: var(--text-secondary);
    font-family: var(--font-sans);
    font-size: 11px;
    line-height: 1.5;
    white-space: pre-wrap;
    max-height: 150px;
    overflow-y: auto;
  }

  .thinking-content::-webkit-scrollbar,
  .listening-text::-webkit-scrollbar {
    width: 4px;
  }

  .thinking-content::-webkit-scrollbar-thumb {
    background: var(--accent-secondary);
    border-radius: 7px;
  }

  .decoding-text {
    color: var(--accent);
    font-family: var(--font-mono);
    animation: decode-flicker 0.15s steps(3) forwards;
    text-shadow: 0 0 8px var(--accent);
  }

  @keyframes decode-flicker {
    0% {
      opacity: 0.4;
      filter: blur(2px);
      color: var(--accent-secondary);
    }
    33% {
      opacity: 0.7;
      filter: blur(1px);
      color: var(--accent-blue);
    }
    66% {
      opacity: 0.9;
      filter: blur(0.5px);
      color: var(--accent);
    }
    100% {
      opacity: 1;
      filter: blur(0);
      color: var(--text-secondary);
      text-shadow: none;
    }
  }

  .cursor-blink {
    display: inline-block;
    width: 8px;
    height: 16px;
    background: var(--accent);
    animation: blink 1s step-end infinite;
  }

  @keyframes blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0; }
  }

  .thinking-dots::after {
    content: '';
    animation: thinking-dots 1.5s steps(4, end) infinite;
  }

  @keyframes thinking-dots {
    0% { content: ''; }
    25% { content: '.'; }
    50% { content: '..'; }
    75% { content: '...'; }
    100% { content: ''; }
  }

  .generating-dots {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 0;
  }

  .generating-dots .dot {
    width: 8px;
    height: 8px;
    background: linear-gradient(135deg, var(--accent-secondary), var(--accent));
    border-radius: 50%;
    animation: generating-pulse 1.4s ease-in-out infinite;
  }

  .generating-dots .dot:nth-child(2) {
    animation-delay: 0.2s;
  }

  .generating-dots .dot:nth-child(3) {
    animation-delay: 0.4s;
  }

  @keyframes generating-pulse {
    0%, 100% {
      opacity: 0.3;
      transform: scale(0.8);
    }
    50% {
      opacity: 1;
      transform: scale(1);
    }
  }

  .chat-input-container {
    display: flex;
    gap: 10px;
    padding: 14px;
    border-top: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
    background: rgba(0, 0, 0, 0.4);
    border-radius: 0 0 18px 18px;
  }

  .chat-input {
    min-width: 0;
    flex: 1;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid color-mix(in srgb, var(--accent) 25%, transparent);
    border-radius: 8px;
    padding: 12px 14px;
    font-family: var(--font-sans);
    font-size: 13px;
    color: var(--text-primary);
    outline: none;
    transition: all 0.2s ease;
  }

  .chat-input::placeholder {
    color: var(--text-muted);
  }

  .chat-input:focus {
    border-color: var(--accent);
    box-shadow: 0 0 10px color-mix(in srgb, var(--accent) 30%, transparent);
  }

  .chat-input:disabled {
    opacity: 0.6;
  }

  .audio-wave-container {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 12px;
    background: color-mix(in srgb, var(--chat-danger) 10%, transparent);
    border: 1px solid color-mix(in srgb, var(--chat-danger) 40%, transparent);
    border-radius: 8px;
    padding: 8px 14px;
    min-height: 42px;
    max-height: 80px;
    min-width: 0;
    overflow: hidden;
  }

  .audio-wave {
    display: flex;
    align-items: center;
    gap: 3px;
    height: 30px;
  }

  .wave-bar {
    width: 4px;
    background: linear-gradient(to top, var(--chat-danger), var(--accent-secondary));
    border-radius: 7px;
    transition: height 0.05s ease;
    animation: wave-idle 0.8s ease-in-out infinite;
  }

  @keyframes wave-idle {
    0%, 100% { opacity: 0.6; }
    50% { opacity: 1; }
  }

  .listening-text {
    flex: 1;
    font-family: var(--font-sans);
    font-size: 13px;
    color: var(--chat-danger);
    min-width: 0;
    max-height: 60px;
    overflow-y: auto;
    overflow-x: hidden;
    word-wrap: break-word;
    white-space: pre-wrap;
  }

  .listening-text::-webkit-scrollbar-thumb {
    background: var(--chat-danger);
    border-radius: 7px;
  }

  .mic-button {
    border-radius: 8px;
    width: 42px;
    height: 42px;
    background: rgba(255, 255, 255, 0.1);
    border: 2px solid color-mix(in srgb, var(--accent) 50%, transparent);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s ease;
  }

  .mic-button svg {
    width: 20px;
    height: 20px;
    color: var(--accent);
    transition: all 0.3s ease;
  }

  .mic-button:hover:not(:disabled) {
    background: color-mix(in srgb, var(--accent) 20%, transparent);
    border-color: var(--accent);
  }

  .mic-button:hover:not(:disabled) svg {
    color: var(--text-primary);
  }

  .mic-button.listening {
    background: color-mix(in srgb, var(--chat-danger) 30%, transparent);
    border-color: var(--chat-danger);
    animation: mic-pulse 1s ease-in-out infinite;
  }

  .mic-button.listening svg {
    color: var(--chat-danger);
  }

  @keyframes mic-pulse {
    0%, 100% {
      box-shadow: 0 0 0 0 color-mix(in srgb, var(--chat-danger) 40%, transparent);
    }
    50% {
      box-shadow: 0 0 0 8px color-mix(in srgb, var(--chat-danger) 0%, transparent);
    }
  }

  .mic-button:disabled,
  .send-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .send-button {
    border-radius: 8px;
    width: 42px;
    height: 42px;
    background: linear-gradient(135deg, var(--accent-secondary), var(--accent));
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .send-button:hover:not(:disabled) {
    transform: translate(-2px, -2px);
    box-shadow: 0 4px 14px #78e4f426;
  }

  .send-button svg {
    width: 20px;
    height: 20px;
    color: var(--text-on-accent);
  }

  @media (max-width: 768px) {
    .owl-chat-container {
      bottom: 20px;
      right: 20px;
    }

    .owl-button {
      width: 60px;
      height: 60px;
    }

    .owl-svg {
      width: 38px;
      height: 38px;
    }

    .chat-window {
      width: calc(100vw - 40px);
      height: 420px;
      right: -10px;
    }
  }
</style>
