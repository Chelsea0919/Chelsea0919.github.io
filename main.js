
    (() => {
      const home = document.getElementById('home');
      const scene = document.getElementById('scene');
      const book3d = document.getElementById('book3d');
      const introBook = document.getElementById('introBook');
      const spreads = [...document.querySelectorAll('.spread')];
      const spreadIndexById = new Map(spreads.map((spread, index) => [spread.dataset.spread, index]));
      const physicalTabs = [...document.querySelectorAll('.physical-tab')];
      const flipLeaf = document.getElementById('flipLeaf');
      const flipFront = document.getElementById('flipFront');
      const flipBack = document.getElementById('flipBack');
      const spreadTitle = document.getElementById('spreadTitle');
      const spreadCount = document.getElementById('spreadCount');
      const prevSpread = document.getElementById('prevSpread');
      const nextSpread = document.getElementById('nextSpread');
      const pencil = document.getElementById('pencil');
      const eraser = document.getElementById('eraser');
      const projectView = document.getElementById('projectView');
      const projectArticles = [...document.querySelectorAll('.project-detail')];
      const detailName = document.getElementById('detailName');
      const titles = ['封面 / 目录 · COVER / INDEX', '关于唐倩茜 / ABOUT', '01 / 海洋奇遇 · OCEANADVENTURES', '02 / 澳门八景纸雕灯 · SPARKLE', '03 / 感知广东 · SENSING—GUANGDONG', '04 / 我们都是收藏家 · WE’RE ALL COLLECTORS', '作品之外 / Beyond the Portfolio'];
      const projectOrder = ['ocean', 'sparkle', 'sensing', 'collectors'];
      const projectTitles = { ocean: '01 / 海洋奇遇 · OceanAdventures', sparkle: '02 / 澳门八景纸雕灯 · SPARKLE', sensing: '03 / 感知广东 · Sensing—Guangdong', collectors: '04 / 我们都是收藏家 · We’re All Collectors' };
      const mobile = window.matchMedia('(max-width: 760px)');
      let currentSpread = 0;
      let currentProject = null;
      let turning = false;
      let bookOpen = false;
      let coverAnimating = false;
      let lightboxItems = [];
      let lightboxIndex = 0;
      let lastFocused = null;
      let writingTool = null;
      let writingPreviousView = null;
      let drawingBook = {};
      let drawingCanvases = [];
      let drawingEditorAdapter = null;
      let activeStroke = null;
      let floatingInkBook = [];
      let floatingInkLayer = null;
      let floatingEditorAdapter = null;
      let activeInkExtraction = null;
      let selectedFloatingId = null;

      // Build the bilingual edition before the editor captures its portable template.
      function applyBilingualCopy() {
        const makeBilingual = (element, chinese) => {
          if (!element || element.classList.contains('bi')) return;
          const english = element.innerHTML;
          element.classList.add('bi');
          element.innerHTML = `<span class="zh">${chinese}</span><span class="en">${english}</span>`;
        };
        const group = (selector, chinese) => {
          const elements = [...document.querySelectorAll(selector)].filter(element => !element.closest('#flipLeaf'));
          elements.forEach((element, index) => makeBilingual(element, Array.isArray(chinese) ? chinese[index] : chinese));
        };
        group('.identity-copy', '唐倩茜');
        group('.desk-note', '收集问题、纸张<br>与日常里的小发现');
        group('.intro-right-page .kicker', '内页 / 精选作品');
        group('.intro-right-page h2', '四个章节，<br>一本视觉日记。');
        group('.intro-right-page p:not(.kicker)', '公益推广、文化物件、混合媒介装置与出版物——以观察、提问和材料实验串联。');
        group('.intro-right-page .inside-note', '慢慢打开，<br>里面藏着故事。');
        group('.cover-open-hint', '点击打开 ↗');
        group('.cover-inside .kicker', '这本小册子属于');
        group('.cover-inside .inside-title', '唐倩茜');
        group('[data-spread="0"] .kicker', ['精选作品 · 第 01 卷', '作品目录 · 04 个项目']);
        group('.cover-name', '唐倩茜');
        group('.cover-disciplines', '视觉传达 · 交互设计<br>混合媒介 · 编辑与物件');
        group('.cover-question', '四个项目，关于关怀、记忆、感知与收藏。');
        group('[data-spread="0"] .page-right .page-number', '点击图片，取下一段故事');
        group('.cover-left .page-number', '田野手账 · 2026');
        group('.index-item .name', ['海洋奇遇', '澳门八景 · 纸雕灯', '感知广东', '我们都是收藏家']);
        group('.index-item .kind', ['公益推广', '品牌 · 物件', '混合媒介', '出版物']);
        group('.about-spread .page-left .kicker', '关于我 / 纸页背后的人');
        group('.about-title', '你好，我是倩茜。');
        group('.about-role', '视觉设计师 · 跨媒介文创设计');
        group('.about-spread .page-left .page-number', '个人手记');
        group('.about-spread .page-right .kicker', '实践经历 / 精选经验');
        group('.about-spread .page-right .page-number', '观察 · 收集 · 转化 · 创作');

        const projects = [
          {
            spread: 2, slug: 'ocean', number: '项目 01 / 生态科普', title: '海洋奇遇', kind: '公益推广 · 网站 · 装置',
            description: '针对公众因赶海知识不足而造成的海洋生态破坏，项目以科普网站与户外互动装置连接线上和线下触点。网站整合交流论坛、潮汐表、定位推荐、正确步骤与装备指引；互动装置提供生物信息查询、回收物识别与积分激励，让赶海成为一场关心海洋生物多样性的学习体验。',
            note: '如何让一次海边出游，成为学习关怀的机会？', label: '从海岸出发，温柔相待 ↗', pages: ['调研 → 网站 → 装置', '项目 01 · 海洋奇遇'],
            detail: '本项目关注公众因赶海知识不足而造成的海洋生态破坏，通过科普网站与户外互动装置设计面向公众的活动。网站包含交流论坛、潮汐表、定位推荐，以及正确步骤和装备指引；户外装置支持生物信息查询、回收物识别与积分激励。线上与线下触点共同把赶海转化为教育场景，鼓励人们关心海洋生物多样性。',
            question: '把一次海边出游，变成一个小小的生态关怀行动。', heading: '项目内页 · 05 张过程稿',
            captions: ['背景 · 调研 · 概念', '交互 · 信息架构', '网站设计', '装置成果', '网站实际应用'], next: '下一章：用纸与光记住一座城市。'
          },
          {
            spread: 3, slug: 'sparkle', number: '项目 02 / 文化设计', title: '澳门八景 · 纸雕灯', kind: '品牌 · 产品 · 空间记忆',
            description: '以澳门空间记忆为核心的文创品牌。选取五处代表性建筑，转化为插画、海报与便携式纸雕灯，让光、影与纸张承载本地历史及多元文化记忆。',
            note: '一件物件，能否承载一座城市的记忆？', label: '让记忆发光 ↗', pages: ['插画 → 标识 → 物件', '项目 02 · SPARKLE'],
            detail: 'SPARKLE 探索中西文化交汇之地澳门的空间记忆如何进行视觉转译。项目选取五处象征性建筑进行视觉重构，并转化为纸雕灯与文创品牌。物件作为可携带的文化载体，在访客与城市之间建立情感连接，让地方记忆离开原有场域后继续流动，同时重新思考多元文化共生的价值。',
            question: '让记忆发光。', heading: '项目内页 · 05 张过程稿',
            captions: ['灵感 · 访谈 · 空间记忆', '插画 · 标识 · 包装', '纸雕灯 · 结构图', '海报系列', '最终成果'], next: '下一章：把记忆放进味道与动作里。'
          },
          {
            spread: 4, slug: 'sensing', number: '项目 03 / 混合媒介', title: '感知广东', kind: '建模 · 影像 · 装置',
            description: '以广东凉茶为中心的混合媒介装置。平板与投影中的虚拟人物连接反复饮茶、制茶动作和个人访谈，探索味觉与气味如何承载海外华人的家乡记忆。',
            note: '味道，是一条回家的路。', label: '记忆的味道 ↗', pages: ['观察 → 建模 → 拍摄', '项目 03 · 感知广东'],
            detail: '《感知广东》是一件以广东凉茶为核心的混合媒介装置。平板与投影中的影像和虚拟人物，唤起海外华人对家乡的记忆与感受。观众看到数字身体不断饮用凉茶，同时看到制茶过程。在简单安静的体验中，凉茶成为连接广东与远方的桥梁。',
            question: '味觉与嗅觉，是身体、记忆和地方之间无形的回响。', heading: '项目内页 · 04 张过程稿',
            captions: ['背景 · 调研 · 分析', '观察 · 访谈 · 构思', '建模 · 拍摄', '装置成果'], next: '下一章：一本关于“无法放下”的出版物。'
          },
          {
            spread: 5, slug: 'collectors', number: '项目 04 / 出版物', title: '我们都是收藏家', kind: '编辑 · 调研 · 出版物',
            description: '从收藏者视角讲述老年囤积行为的出版物。第一人称故事与三段式编辑结构呈现长者和物件之间的情感关系，邀请读者理解而非污名化。',
            note: '物件，替我们保存故事。', label: '“收藏者”究竟在囤积什么？ ↗', pages: ['问卷 → 故事 → 书籍', '项目 04 · 我们都是收藏家'],
            detail: '本项目从收藏者视角探索老年囤积行为，呈现长者与物件之间独特的关系，并分析背后的成因。通过第一人称故事与三段式编辑结构，帮助年轻人理解囤积行为的背景、减少误解，为有囤积困扰的长者带来更多理解、尊重与帮助。',
            question: '收藏、依恋，与普通物件的情感生命。', heading: '项目内页 · 04 张过程稿',
            captions: ['背景 · 问卷', '编辑概念 · 书籍结构', '出版物细节', '出版物场景'], next: '四个故事已收好。要回到起点吗？'
          }
        ];
        projects.forEach(project => {
          group(`[data-spread="${project.spread}"] .project-number`, project.number);
          group(`[data-spread="${project.spread}"] .project-title`, project.title);
          group(`[data-spread="${project.spread}"] .project-kind`, project.kind);
          group(`[data-spread="${project.spread}"] .project-description`, project.description);
          group(`[data-spread="${project.spread}"] .project-note`, project.note);
          group(`[data-spread="${project.spread}"] .photo-label`, project.label);
          group(`[data-spread="${project.spread}"] .page-left .page-number`, project.pages[1]);
          group(`[data-spread="${project.spread}"] .page-right .page-number`, project.pages[0]);
          const article = `.project-detail[data-project="${project.slug}"]`;
          group(`${article} .detail-number`, project.number);
          group(`${article} .detail-title`, project.title);
          group(`${article} .detail-kind`, project.kind);
          group(`${article} .detail-description`, project.detail);
          group(`${article} .detail-question`, project.question);
          group(`${article} .detail-cover figcaption`, '01 / 项目总览 — 点击放大');
          group(`${article} .gallery-heading`, project.heading);
          group(`${article} .gallery-item figcaption`, project.captions);
          group(`${article} .project-end .hand`, project.next);
        });
        group('.detail-topbar > div:first-child', '田野手账 / 精选作品');

        const buttonTranslations = new Map([
          ['Open the journal', '打开手账'], ['Start with project 01', '从项目 01 开始'],
          ['Explore the project', '探索项目'], ['Visit original website', '访问原始网站'],
          ['Download CV', '下载简历'], ['BACK TO BOOK ↗', '返回手账 ↗'],
          ['Next project · SPARKLE', '下一个项目 · SPARKLE'],
          ['Next project · Sensing—Guangdong', '下一个项目 · 感知广东'],
          ['Next project · We’re All Collectors', '下一个项目 · 我们都是收藏家'],
          ['Back to project 01 · OceanAdventures', '返回项目 01 · 海洋奇遇']
        ]);
        document.querySelectorAll('button.text-link, a.text-link, .next-project, .back-button').forEach(button => {
          const nodes = [...button.childNodes].filter(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
          if (!nodes.length) return;
          const english = nodes.map(node => node.textContent.trim()).join(' ');
          const chinese = buttonTranslations.get(english);
          if (!chinese) return;
          const label = document.createElement('span');
          label.className = 'editable-button-label bi';
          label.innerHTML = `<span class="zh">${chinese}</span><span class="en">${english}</span>`;
          nodes[0].before(label);
          nodes.forEach(node => node.remove());
        });
      }

      function createSwipeTracker() {
        const fingerJoints = [[8, 6], [12, 10], [16, 14], [20, 18]];
        const palmJoints = [0, 5, 9, 13, 17];
        const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
        let samples = [];
        let releaseStart = null;
        let locked = false;

        function reset() {
          samples = [];
          releaseStart = null;
          locked = false;
        }

        function read(hand, time) {
          const wrist = hand?.[0];
          const open = hand?.length === 21 && distance(wrist, hand[9]) >= .055
            && fingerJoints.filter(([tip, joint]) => distance(hand[tip], wrist) > distance(hand[joint], wrist) * 1.15).length >= 3;
          if (!open) {
            samples = [];
            releaseStart ??= time;
            if (time - releaseStart >= 210) locked = false;
            return { state: locked ? 'release' : 'waiting' };
          }
          releaseStart = null;
          if (locked) return { state: 'release' };

          const x = 1 - palmJoints.reduce((sum, joint) => sum + hand[joint].x, 0) / palmJoints.length;
          const y = palmJoints.reduce((sum, joint) => sum + hand[joint].y, 0) / palmJoints.length;
          const previous = samples.at(-1);
          if (previous && (time - previous.time > 360 || Math.hypot(previous.x - x, previous.y - y) > .25)) samples = [];
          samples.push({ x, y, time });
          samples = samples.filter(sample => time - sample.time <= 720);
          if (samples.length < 3) return { state: 'tracking' };

          const first = samples[0];
          const dx = x - first.x, dy = y - first.y;
          const elapsed = time - first.time;
          if (elapsed >= 145 && Math.abs(dx) >= .155 && Math.abs(dy) <= Math.min(.13, Math.abs(dx) * .55)) {
            locked = true;
            samples = [];
            return { state: 'release', direction: dx < 0 ? 'next' : 'prev' };
          }
          return { state: 'tracking' };
        }

        return { reset, read };
      }

      let stopJournalVoice = () => {};

      function initJournalVoice() {
        const toggle = document.getElementById('journalVoiceToggle');
        const status = document.getElementById('journalVoiceStatus');
        const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        let session = null;

        function report(message) {
          status.textContent = message;
          status.hidden = !message;
        }

        function stop(message = '') {
          const previous = session;
          session = null;
          if (previous) {
            clearTimeout(previous.restartTimer);
            previous.recognition.abort();
          }
          toggle.setAttribute('aria-pressed', 'false');
          report(message);
        }
        stopJournalVoice = () => { if (session) stop(); };

        function start() {
          if (!Recognition) {
            report('此浏览器无法使用语音识别。可试试最新版 Chrome。');
            return;
          }
          const recognition = new Recognition();
          const active = { recognition, restartTimer: null, failures: 0, startedAt: 0 };
          session = active;
          recognition.lang = 'zh-CN';
          recognition.continuous = true;
          recognition.interimResults = false;
          toggle.setAttribute('aria-pressed', 'true');
          report('等待麦克风授权…');

          function listen() {
            if (session !== active) return;
            active.startedAt = performance.now();
            try { recognition.start(); }
            catch { stop('语音识别暂时无法启动，请稍后重试。'); }
          }

          recognition.onstart = () => {
            if (session === active) report('正在听，说「好」翻页。');
          };
          recognition.onresult = event => {
            if (session !== active || document.hidden || currentProject || writingTool || document.body.classList.contains('is-editing')) return;
            for (let index = event.resultIndex; index < event.results.length; index++) {
              const result = event.results[index];
              if (!result.isFinal || result[0].transcript.trim().replace(/[。！？!?.,，]+$/u, '').trim() !== '好') continue;
              if (coverAnimating || turning) return;
              if (!bookOpen) openRealBook();
              else if (nextSpread.disabled) report('已经到最后一页。');
              else nextSpread.click();
              return;
            }
          };
          recognition.onerror = event => {
            if (session !== active || event.error === 'no-speech') return;
            const messages = {
              'not-allowed': '请在浏览器设置中允许此网站使用麦克风。',
              'service-not-allowed': '此浏览器无法提供语音识别服务。',
              'audio-capture': '找不到可用的麦克风。',
              'network': '语音识别服务连接失败，请检查网络后重试。'
            };
            stop(messages[event.error] || '语音识别已中断，请重新开启。');
          };
          recognition.onend = () => {
            if (session !== active) return;
            active.failures = performance.now() - active.startedAt < 1200 ? active.failures + 1 : 0;
            if (active.failures >= 3) {
              stop('语音识别已暂停，请重新开启。');
              return;
            }
            active.restartTimer = setTimeout(listen, 350);
          };
          listen();
        }

        toggle.addEventListener('click', () => {
          if (session) { stop(); return; }
          if (currentProject || writingTool || document.body.classList.contains('is-editing')) {
            report('回到手账浏览模式后，再开启语音翻页。');
            return;
          }
          start();
        });
        window.addEventListener('pagehide', stopJournalVoice);
        document.addEventListener('visibilitychange', () => {
          if (document.hidden) stopJournalVoice();
        });
      }

      let stopJournalGestures = () => {};

      function initJournalGestures() {
        const toggle = document.getElementById('journalGestureToggle');
        const label = document.getElementById('journalGestureLabel');
        const cameraStart = document.getElementById('journalGestureStart');
        const panel = document.getElementById('journalGesturePanel');
        const video = document.getElementById('journalGesturePreview');
        const status = document.getElementById('journalGestureStatus');
        const tracker = createSwipeTracker();
        let active = null;
        let lastGesture = -Infinity;

        function report(message) {
          if (status.textContent !== message) status.textContent = message;
        }

        function setActive(value) {
          toggle.setAttribute('aria-pressed', String(value));
          label.textContent = value ? '关闭手势' : '手势翻页';
          cameraStart.hidden = value;
        }

        function stop(message = '') {
          const session = active;
          active = null;
          if (session) {
            cancelAnimationFrame(session.animation);
            clearTimeout(session.timeout);
            session.worker?.terminate();
            session.stream?.getTracks().forEach(track => track.stop());
          }
          video.pause();
          video.srcObject = null;
          video.hidden = true;
          tracker.reset();
          setActive(false);
          panel.hidden = !message;
          report(message);
        }
        stopJournalGestures = () => { if (active) stop(); };

        function handleGesture(hand, time) {
          if (coverAnimating || turning || writingTool || document.body.classList.contains('is-editing')) {
            tracker.reset();
            report('手账调整中，等一下再挥手。');
            return;
          }
          const result = tracker.read(hand, time);
          if (result.direction && time - lastGesture >= 1100) {
            const next = result.direction === 'next';
            let message;
            if (!bookOpen) {
              if (next) openRealBook();
              message = next ? '已打开手账，放下手再继续。' : '手账已合上，向左挥可以打开。';
            } else if (!next && currentSpread === 0) {
              closeRealBook();
              message = '已合上手账，放下手再继续。';
            } else if (next && currentSpread === spreads.length - 1) {
              message = '已经是最后一页。';
            } else {
              goToSpread(currentSpread + (next ? 1 : -1), result.direction);
              message = next ? '已翻到下一页，放下手再继续。' : '已翻到上一页，放下手再继续。';
            }
            lastGesture = time;
            report(message);
            return;
          }
          if (time - lastGesture < 1000) return;
          if (result.state === 'release') report('先放下手，或收拢手掌，再挥一次。');
          else if (result.state === 'tracking') report('看到手掌了，向左或向右挥动。');
          else report('请把张开的手掌放进取景框。');
        }

        function capture(session, time) {
          if (active !== session) return;
          session.animation = requestAnimationFrame(now => capture(session, now));
          if (session.busy || video.readyState < 2 || time - session.lastSample < 72 || video.currentTime === session.lastFrame) return;
          session.busy = true;
          session.lastSample = time;
          session.lastFrame = video.currentTime;
          const scale = Math.min(1, 360 / video.videoWidth);
          createImageBitmap(video, {
            resizeWidth: Math.round(video.videoWidth * scale),
            resizeHeight: Math.round(video.videoHeight * scale)
          }).then(frame => {
            if (active !== session) { frame.close(); return; }
            session.worker.postMessage({ type: 'frame', frame, time }, [frame]);
          }).catch(() => {
            if (active === session) stop('无法读取摄像头画面，请重新开启。');
          });
        }

        async function start() {
          if (active) return;
          const policy = document.permissionsPolicy || document.featurePolicy;
          if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || (window.top !== window && policy?.allowsFeature('camera') === false)) {
            panel.hidden = false;
            report('当前预览无法申请摄像头权限。请下载 HTML，再用 Chrome 或 Edge 直接打开。');
            return;
          }
          if (!window.Worker || !window.OffscreenCanvas || !window.createImageBitmap) {
            panel.hidden = false;
            report('当前浏览器无法运行手部识别，请使用新版 Chrome 或 Edge。');
            return;
          }
          const session = { lastFrame: -1, lastSample: -Infinity, busy: false };
          active = session;
          lastGesture = -Infinity;
          panel.hidden = false;
          setActive(true);
          report('请在浏览器提示中允许使用摄像头。');

          try {
            const stream = await navigator.mediaDevices.getUserMedia({
              audio: false,
              video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 360 } }
            });
            if (active !== session) { stream.getTracks().forEach(track => track.stop()); return; }
            session.stream = stream;
            stream.getVideoTracks().forEach(track => track.addEventListener('ended', () => {
              if (active === session) stop('摄像头已中断，可以重新开启。');
            }));
            video.srcObject = stream;
            video.hidden = false;
            await video.play();
            if (active !== session) return;
          } catch (error) {
            if (active !== session) return;
            const messages = {
              NotAllowedError: '摄像头权限未开启。请在 Chrome 或 Edge 中打开下载的文件，并在浏览器或系统设置里允许使用摄像头后重试。',
              NotFoundError: '没有找到摄像头，请连接摄像头后重试。',
              NotReadableError: '摄像头暂时不可用，请检查是否被其他应用占用。'
            };
            stop(messages[error?.name] || '启动摄像头失败，请检查系统的摄像头权限。');
            return;
          }

          report('正在加载手部识别模型…');
          try {
            const script = document.getElementById('embeddedGestureWorker').textContent;
            const url = URL.createObjectURL(new Blob([script], { type: 'text/javascript' }));
            try { session.worker = new Worker(url); }
            finally { URL.revokeObjectURL(url); }
            const recognitionFailed = () => {
              if (active === session) stop('手部识别未能启动。请检查网络，或用最新版 Chrome / Edge 重试。');
            };
            session.worker.onerror = recognitionFailed;
            session.worker.onmessage = ({ data }) => {
              if (active !== session) return;
              if (data.type === 'error') {
                console.warn('Hand tracking:', data.detail);
                recognitionFailed();
              } else if (data.type === 'ready') {
                clearTimeout(session.timeout);
                report('请把张开的手掌放进取景框。');
                session.animation = requestAnimationFrame(time => capture(session, time));
              } else if (data.type === 'sample') {
                session.busy = false;
                handleGesture(data.hand, data.time);
              }
            };
            session.timeout = setTimeout(recognitionFailed, 25000);
            session.worker.postMessage({ type: 'start' });
          } catch (error) {
            stop('手部识别未能启动，请使用新版 Chrome 或 Edge 重试。');
          }
        }

        toggle.addEventListener('click', () => {
          if (active) { stop(); return; }
          panel.hidden = !panel.hidden;
          if (!panel.hidden) cameraStart.focus();
        });
        cameraStart.addEventListener('click', () => {
          if (currentProject || writingTool || document.body.classList.contains('is-editing')) {
            panel.hidden = false;
            report('回到手账的浏览模式后，再开启手势翻页。');
            return;
          }
          start();
        });
        window.addEventListener('pagehide', stopJournalGestures);
        document.addEventListener('visibilitychange', () => {
          if (document.hidden) stopJournalGestures();
        });
      }

      let playPaperSound = () => {};

      function initJournalAudio() {
        const audio = document.getElementById('journalMusicAudio');
        const settings = document.getElementById('journalMusicSettings');
        const panel = document.getElementById('journalMusicPanel');
        const volume = document.getElementById('journalMusicVolume');
        const paperEffects = document.getElementById('journalPaperSound');
        const status = document.getElementById('journalMusicStatus');
        const AudioEngine = window.AudioContext || window.webkitAudioContext;
        const preferencesKey = 'field-notes-audio-preferences';
        let soundContext;
        let soundBuffer;

        function setPanel(open) {
          panel.hidden = !open;
          settings.setAttribute('aria-expanded', String(open));
        }
        settings.addEventListener('click', () => setPanel(panel.hidden));
        document.addEventListener('pointerdown', event => {
          if (!panel.hidden && !event.target.closest('.journal-audio')) setPanel(false);
        }, true);
        document.querySelector('.journal-audio').addEventListener('keydown', event => {
          if (event.key !== 'Escape' || panel.hidden) return;
          event.stopPropagation();
          setPanel(false);
          settings.focus();
        });
        try {
          const prefs = JSON.parse(localStorage.getItem(preferencesKey) || '{}');
          if (Number.isFinite(prefs.musicVolume)) volume.value = Math.max(0, Math.min(100, prefs.musicVolume));
          else if (Number.isFinite(prefs.volume)) volume.value = Math.max(0, Math.min(15, prefs.volume));
          if (typeof prefs.effects === 'boolean') paperEffects.checked = prefs.effects;
        } catch (error) { /* Defaults work when browser storage is unavailable. */ }
        function savePreferences() {
          const preferences = { musicVolume: Number(volume.value), effects: paperEffects.checked };
          try { localStorage.setItem(preferencesKey, JSON.stringify(preferences)); }
          catch (error) { /* Audio controls also work for the current session. */ }
        }
        const setVolume = () => { audio.volume = Number(volume.value) / 100; };
        setVolume();
        volume.addEventListener('input', () => { setVolume(); savePreferences(); });
        if (!AudioEngine) document.getElementById('journalPaperSoundOption').hidden = true;
        paperEffects.addEventListener('change', () => {
          savePreferences();
          if (paperEffects.checked) playPaperSound('page');
        });

        playPaperSound = kind => {
          if (!AudioEngine || !paperEffects.checked || document.hidden) return;
          try {
            soundContext ||= new AudioEngine();
            if (!soundBuffer) {
              soundBuffer = soundContext.createBuffer(1, Math.ceil(soundContext.sampleRate * .45), soundContext.sampleRate);
              const samples = soundBuffer.getChannelData(0);
              for (let index = 0; index < samples.length; index++) samples[index] = (Math.random() * 2) - 1;
            }
            const playCue = () => {
              if (!paperEffects.checked || soundContext.state !== 'running') return;
              const time = soundContext.currentTime;
              const sound = soundContext.createBufferSource();
              const filter = soundContext.createBiquadFilter();
              const envelope = soundContext.createGain();
              const duration = kind === 'page' ? .29 : kind === 'peel' ? .18 : .34;
              const strength = kind === 'peel' ? .049 : .055;
              sound.buffer = soundBuffer;
              filter.type = 'bandpass';
              filter.frequency.setValueAtTime(kind === 'peel' ? 3100 : kind === 'page' ? 2300 : 1100, time);
              filter.frequency.exponentialRampToValueAtTime(kind === 'cover' ? 450 : 950, time + duration);
              filter.Q.value = .65;
              envelope.gain.setValueAtTime(.001, time);
              envelope.gain.linearRampToValueAtTime(strength, time + .028);
              envelope.gain.exponentialRampToValueAtTime(strength * .22, time + duration * .42);
              envelope.gain.linearRampToValueAtTime(strength * (kind === 'cover' ? .92 : .68), time + duration * .66);
              envelope.gain.exponentialRampToValueAtTime(.001, time + duration);
              sound.connect(filter).connect(envelope).connect(soundContext.destination);
              sound.start(time, Math.random() * .075, duration);
            };
            if (soundContext.state === 'running') playCue();
            else soundContext.resume().then(playCue).catch(() => {});
          } catch (error) { /* Paper sounds never interrupt reading. */ }
        };

        audio.src = JSON.parse(document.getElementById('embeddedJournalMusic').textContent);
        const retryEvents = ['click', 'keydown'];
        function stopRetrying() {
          retryEvents.forEach(type => document.removeEventListener(type, startMusic, true));
        }
        async function startMusic() {
          try {
            await audio.play();
            stopRetrying();
            status.textContent = '';
          } catch (error) {
            if (error.name === 'NotAllowedError' || error.name === 'AbortError') return;
            stopRetrying();
            status.textContent = '暂时无法播放背景音乐。';
          }
        }
        retryEvents.forEach(type => document.addEventListener(type, startMusic, true));
        startMusic();
      }

      // Real hardcover opening and closing
      let imagesWarmed = false;
      function prewarmSpreadImages() {
        if (imagesWarmed) return;
        imagesWarmed = true;
        const warm = () => spreads.forEach(spread => spread.querySelectorAll('img').forEach(image => {
          image.loading = 'eager';
          if (image.decode) image.decode().catch(() => {});
        }));
        if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 1200 }); else setTimeout(warm, 120);
      }
      function openRealBook(index = 0) {
        if (bookOpen || coverAnimating || currentProject) return;
        coverAnimating = true;
        updateSpreadUI();
        introBook.hidden = false;
        introBook.inert = false;
        const introPage = introBook.querySelector('.intro-right-page');
        introPage.querySelector('.hobby-display')?.remove();
        const hobbyDisplay = spreads[index].querySelector('.hobby-display');
        introPage.classList.toggle('is-hobby-preview', Boolean(hobbyDisplay));
        if (hobbyDisplay) {
          const preview = hobbyDisplay.cloneNode(true);
          preview.inert = true;
          introPage.append(preview);
        }
        home.classList.remove('is-closing', 'is-opening');
        void introBook.offsetWidth;
        home.classList.add('is-opening');
        playPaperSound('cover');
        const pad = document.getElementById('stickyPad');
        if (!pad.contains(document.activeElement)) pad.open = false;
        home.classList.remove('is-closed');
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.setTimeout(() => {
          bookOpen = true;
          currentSpread = index;
          spreads[index].scrollTop = 0;
          prewarmSpreadImages();
          home.classList.add('is-open');
          book3d.inert = false;
          book3d.removeAttribute('aria-hidden');
          updateSpreadUI();
        }, reduced ? 0 : 930);
        window.setTimeout(() => {
          introBook.hidden = true;
          introBook.inert = true;
          home.classList.remove('is-opening');
          coverAnimating = false;
          updateSpreadUI();
        }, reduced ? 20 : 1500);
      }
      function closeRealBook() {
        if (!bookOpen || coverAnimating || currentProject) return;
        if (writingTool) setWritingTool(null);
        coverAnimating = true;
        bookOpen = false;
        currentSpread = 0;
        updateSpreadUI();
        book3d.inert = true;
        book3d.setAttribute('aria-hidden', 'true');
        introBook.hidden = false;
        introBook.inert = false;
        home.classList.remove('is-open', 'is-opening');
        home.classList.add('is-closing');
        playPaperSound('cover');
        void introBook.offsetWidth;
        requestAnimationFrame(() => home.classList.add('is-closed'));
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.setTimeout(() => {
          home.classList.remove('is-closing');
          coverAnimating = false;
          updateSpreadUI();
        }, reduced ? 20 : 1500);
      }
      document.getElementById('openBookButton').addEventListener('click', () => openRealBook());
      document.getElementById('closeBook').addEventListener('click', closeRealBook);

      // Journal spread navigation
      function updateSpreadUI() {
        spreads.forEach((spread, i) => spread.classList.toggle('is-current', i === currentSpread));
        spreadTitle.textContent = titles[spreads[currentSpread].dataset.spread];
        spreadCount.textContent = `跨页 SPREAD ${String(currentSpread).padStart(2, '0')} / ${String(spreads.length - 1).padStart(2, '0')}`;
        document.querySelector('.journal-controls').hidden = !bookOpen;
        prevSpread.disabled = coverAnimating || !bookOpen;
        prevSpread.setAttribute('aria-label', currentSpread === 0 ? '合上手账 / Close the book' : '上一跨页 / Previous spread');
        nextSpread.disabled = coverAnimating || !bookOpen || currentSpread === spreads.length - 1;
        physicalTabs.forEach(tab => {
          const onCover = Boolean(tab.closest('#introBook'));
          const isCurrent = bookOpen && !onCover && currentSpread === spreadIndexById.get(tab.dataset.go);
          tab.classList.toggle('is-current', isCurrent);
          tab.setAttribute('aria-current', isCurrent ? 'page' : 'false');
          tab.disabled = coverAnimating || (onCover ? bookOpen : !bookOpen);
        });
        const editorPage = document.getElementById('editorPage');
        if (editorPage && !currentProject) editorPage.value = `spread:${spreads[currentSpread].dataset.spread}`;
        const editorOpen = document.getElementById('editorOpenBook');
        if (editorOpen) editorOpen.textContent = bookOpen ? '合上手账 Close' : '打开手账 Open';
        if (drawingCanvases.length) requestAnimationFrame(resizeVisibleCanvases);
      }

      function goToSpread(index, direction) {
        index = Math.max(0, Math.min(spreads.length - 1, Number(index)));
        if (!bookOpen || turning || coverAnimating || index === currentSpread) return;
        playPaperSound('page');
        const dir = direction || (index > currentSpread ? 'next' : 'prev');
        if (mobile.matches || writingTool || document.body.classList.contains('is-editing') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          currentSpread = index;
          spreads[currentSpread].scrollTop = 0;
          updateSpreadUI();
          return;
        }
        turning = true;
        const fromSpread = spreads[currentSpread];
        const toSpread = spreads[index];
        const frontPage = fromSpread.querySelector(dir === 'next' ? '.page-right' : '.page-left');
        const backPage = toSpread.querySelector(dir === 'next' ? '.page-left' : '.page-right');
        backPage.querySelectorAll('img').forEach(image => { image.loading = 'eager'; });
        const frontClone = frontPage.cloneNode(true);
        const backClone = backPage.cloneNode(true);
        copyDrawingCanvas(frontPage, frontClone);
        copyDrawingCanvas(backPage, backClone);
        flipFront.replaceChildren(frontClone);
        flipBack.replaceChildren(backClone);
        fromSpread.classList.add('is-turn-from', `turn-${dir}`);
        toSpread.classList.add('is-turn-to', `turn-${dir}`);
        const finishTurn = event => {
          if (event && (event.target !== flipLeaf || event.animationName !== (dir === 'next' ? 'flipNext' : 'flipPrev'))) return;
          clearTimeout(turnTimeout);
          flipLeaf.onanimationend = null;
          flipLeaf.onanimationcancel = null;
          currentSpread = index;
          fromSpread.classList.remove('is-turn-from', `turn-${dir}`);
          toSpread.classList.remove('is-turn-to', `turn-${dir}`);
          updateSpreadUI();
          flipLeaf.className = 'flip-leaf';
          flipFront.replaceChildren();
          flipBack.replaceChildren();
          turning = false;
        };
        const turnTimeout = setTimeout(finishTurn, 1000);
        flipLeaf.onanimationend = finishTurn;
        flipLeaf.onanimationcancel = finishTurn;
        void flipLeaf.offsetWidth;
        flipLeaf.className = `flip-leaf ${dir}`;
      }

      document.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click', () => {
        const page = spreadIndexById.get(button.dataset.go);
        if (button.closest('.intro-side-tabs')) openRealBook(page);
        else goToSpread(page);
      }));
      prevSpread.addEventListener('click', () => {
        if (currentSpread === 0) closeRealBook();
        else goToSpread(currentSpread - 1, 'prev');
      });
      nextSpread.addEventListener('click', () => goToSpread(currentSpread + 1, 'next'));
      // Hash routes for project pages
      function openProject(slug) {
        if (!projectOrder.includes(slug)) return;
        const spreadIndex = spreadIndexById.get(String(projectOrder.indexOf(slug) + 2));
        if (currentSpread !== spreadIndex) {
          currentSpread = spreadIndex;
          updateSpreadUI();
        }
        location.hash = `#/project/${slug}`;
      }

      function showProject(slug) {
        stopJournalGestures();
        stopJournalVoice();
        if (writingTool) setWritingTool(null);
        currentProject = slug;
        home.hidden = true;
        projectView.hidden = false;
        projectArticles.forEach(article => article.hidden = article.dataset.project !== slug);
        const article = projectArticles.find(item => item.dataset.project === slug);
        const cleanTitle = projectTitles[slug];
        detailName.textContent = cleanTitle;
        document.title = `${cleanTitle} — 唐倩茜 Tang Qianqian`;
        const editorPage = document.getElementById('editorPage');
        if (editorPage) editorPage.value = `detail:${slug}`;
        projectView.scrollTop = 0;
        collectLightboxItems();
      }

      function showHome() {
        currentProject = null;
        closeLightbox(false);
        projectView.hidden = true;
        home.hidden = false;
        document.title = '唐倩茜 Tang Qianqian — 田野手账 Field Notes';
        const editorPage = document.getElementById('editorPage');
        if (editorPage) editorPage.value = `spread:${spreads[currentSpread].dataset.spread}`;
      }

      function route() {
        const match = location.hash.match(/^#\/project\/(ocean|sparkle|sensing|collectors)$/);
        if (match) showProject(match[1]);
        else showHome();
      }

      document.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', event => {
        event.stopPropagation();
        openProject(button.dataset.open);
      }));
      document.querySelectorAll('[data-next]').forEach(button => button.addEventListener('click', () => openProject(button.dataset.next)));
      document.getElementById('backToDesk').addEventListener('click', () => { location.hash = '#/'; });
      document.getElementById('downloadResume').addEventListener('click', () => {
        const base64 = document.getElementById('embeddedResume').textContent.trim();
        if (!base64) return;
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
        const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = '唐倩茜_简历_Tang-Qianqian-CV.pdf';
        document.body.appendChild(anchor); anchor.click(); anchor.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
      });
      window.addEventListener('hashchange', route);

      // Real pencil and eraser tools; the book flattens while writing for accurate ink alignment.
      let pencilHeld = false;
      function movePencil(event) {
        if (writingTool !== 'pencil' || mobile.matches) return;
        pencil.style.left = `${event.clientX - 204}px`;
        pencil.style.top = `${event.clientY - 18}px`;
        pencil.style.bottom = 'auto';
      }
      function moveEraser(event) {
        if (writingTool !== 'eraser' || mobile.matches) return;
        eraser.style.left = `${event.clientX}px`;
        eraser.style.top = `${event.clientY}px`;
        eraser.style.bottom = 'auto';
      }
      function resetToolPositions() {
        [pencil, eraser].forEach(tool => { tool.style.left = ''; tool.style.top = ''; tool.style.bottom = ''; });
      }
      function setWritingTool(tool) {
        if (tool && !bookOpen) {
          if (!coverAnimating && !currentProject) {
            openRealBook();
            const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            window.setTimeout(() => setWritingTool(tool), reduced ? 40 : 1550);
          }
          return;
        }
        if (tool && currentProject) return;
        if (tool) {
          stopJournalGestures();
          stopJournalVoice();
        }
        if (tool && tool === writingTool) tool = null;
        if (!writingTool && tool) writingPreviousView = { ...view };
        writingTool = tool;
        resetToolPositions();
        pencilHeld = tool === 'pencil';
        document.body.classList.toggle('is-writing', Boolean(tool));
        document.body.classList.toggle('is-erasing', tool === 'eraser');
        pencil.classList.toggle('is-held', tool === 'pencil');
        eraser.classList.toggle('is-held', tool === 'eraser');
        pencil.setAttribute('aria-pressed', String(tool === 'pencil'));
        eraser.setAttribute('aria-pressed', String(tool === 'eraser'));
        pencil.setAttribute('aria-label', tool === 'pencil' ? 'Pencil active; draw on the paper' : 'Pick up the pencil');
        eraser.setAttribute('aria-label', tool === 'eraser' ? 'Eraser active; drag over ink to erase' : 'Pick up the eraser');
        document.getElementById('mobilePencil').setAttribute('aria-pressed', String(tool === 'pencil'));
        document.getElementById('mobileEraser').setAttribute('aria-pressed', String(tool === 'eraser'));
        document.getElementById('writingToolbar').hidden = !tool;
        if (tool) {

          stopZoomAnimation();
          view.rx = 0; view.rz = 0; view.scale = Math.min(1, view.scale); view.panX = 0; view.panY = 0; applyView();
        } else {
          activeStroke = null;
          if (writingPreviousView) { view.rx = writingPreviousView.rx; view.rz = writingPreviousView.rz; view.scale = writingPreviousView.scale; view.panX = writingPreviousView.panX; view.panY = writingPreviousView.panY; applyView(); }
          writingPreviousView = null;
          resetToolPositions();
        }
        requestAnimationFrame(resizeVisibleCanvases);
      }
      pencil.addEventListener('click', event => {
        event.stopPropagation();
        setWritingTool('pencil');
        if (writingTool === 'pencil') movePencil(event);
      });
      eraser.addEventListener('click', event => {
        event.stopPropagation();
        setWritingTool('eraser');
        if (writingTool === 'eraser') moveEraser(event);
      });
      document.getElementById('mobilePencil').addEventListener('click', () => setWritingTool('pencil'));
      document.getElementById('mobileEraser').addEventListener('click', () => setWritingTool('eraser'));
      document.getElementById('putDownWriting').addEventListener('click', () => setWritingTool(null));
      document.addEventListener('pointermove', event => { movePencil(event); moveEraser(event); }, true);

      // 3D desk rotation and smooth pointer-centred zoom
      const view = { rx: 18, rz: -2, scale: 1, panX: 0, panY: 0 };
      let zoomTarget = null, zoomFrame = null, gestureScale = null;
      function applyView() {
        [book3d, introBook].forEach(book => {
          book.style.setProperty('--rx', `${view.rx}deg`);
          book.style.setProperty('--rz', `${view.rz}deg`);
          book.style.setProperty('--scale', view.scale.toFixed(3));
          book.style.setProperty('--pan-x', `${view.panX.toFixed(1)}px`);
          book.style.setProperty('--pan-y', `${view.panY.toFixed(1)}px`);
        });
      }
      function stopZoomAnimation() {
        zoomTarget = null;
        if (zoomFrame) cancelAnimationFrame(zoomFrame);
        zoomFrame = null;
        document.body.classList.remove('is-zooming');
      }
      function animateZoom() {
        if (!zoomTarget) { zoomFrame = null; return; }
        document.body.classList.add('is-zooming');
        view.scale += (zoomTarget.scale - view.scale) * .24;
        view.panX += (zoomTarget.panX - view.panX) * .24;
        view.panY += (zoomTarget.panY - view.panY) * .24;
        const settled = Math.abs(zoomTarget.scale - view.scale) < .001 && Math.hypot(zoomTarget.panX - view.panX, zoomTarget.panY - view.panY) < .15;
        if (settled) {
          view.scale = zoomTarget.scale; view.panX = zoomTarget.panX; view.panY = zoomTarget.panY;
          applyView(); stopZoomAnimation(); return;
        }
        applyView();
        zoomFrame = requestAnimationFrame(animateZoom);
      }
      function zoomBy(factor, clientX = window.innerWidth / 2, clientY = window.innerHeight / 2) {
        if (mobile.matches || writingTool || !Number.isFinite(factor) || factor <= 0) return;
        const target = zoomTarget || { scale: view.scale, panX: view.panX, panY: view.panY };
        const nextScale = Math.max(.55, Math.min(1.85, target.scale * factor));
        const actualFactor = nextScale / target.scale;
        if (Math.abs(actualFactor - 1) < .0001) return;
        const rect = (bookOpen ? book3d : introBook).getBoundingClientRect();
        const centerX = rect.left + rect.width / 2 + target.panX - view.panX;
        const centerY = rect.top + rect.height / 2 + target.panY - view.panY;
        target.panX = Math.max(-window.innerWidth * .8, Math.min(window.innerWidth * .8, target.panX + (1 - actualFactor) * (clientX - centerX)));
        target.panY = Math.max(-window.innerHeight * .8, Math.min(window.innerHeight * .8, target.panY + (1 - actualFactor) * (clientY - centerY)));
        target.scale = nextScale;
        zoomTarget = target;
        if (!zoomFrame) zoomFrame = requestAnimationFrame(animateZoom);
      }
      function resetView() {
        stopZoomAnimation();
        view.rx = 18; view.rz = -2; view.scale = 1; view.panX = 0; view.panY = 0; applyView();
      }
      document.getElementById('topView').addEventListener('click', () => {
        stopZoomAnimation(); view.rx = 0; view.rz = 0; view.scale = .94; view.panX = 0; view.panY = 0; applyView();
      });
      document.getElementById('resetView').addEventListener('click', resetView);
      document.getElementById('zoomIn').addEventListener('click', () => zoomBy(1.13));
      document.getElementById('zoomOut').addEventListener('click', () => zoomBy(1 / 1.13));

      let drag = null;
      scene.addEventListener('pointerdown', event => {
        if (mobile.matches || writingTool || document.body.classList.contains('is-editing') || coverAnimating || event.button !== 0 || event.target.closest('button, a')) return;
        drag = { x: event.clientX, y: event.clientY, rx: view.rx, rz: view.rz, pointerId: event.pointerId, moved: false };
      });
      scene.addEventListener('pointermove', event => {
        if (!drag) return;
        const distance = Math.hypot(event.clientX - drag.x, event.clientY - drag.y);
        if (!drag.moved && distance < 4) return;
        if (!drag.moved) {
          drag.moved = true;
          scene.classList.add('is-dragging');
          try { scene.setPointerCapture(drag.pointerId); } catch (error) { /* Window-level movement can continue without capture. */ }
        }
        view.rx = Math.max(6, Math.min(58, drag.rx + (event.clientY - drag.y) * .075));
        view.rz = Math.max(-13, Math.min(13, drag.rz + (event.clientX - drag.x) * .026));
        applyView();
      });
      function endDrag() {
        drag = null;
        scene.classList.remove('is-dragging');
      }
      scene.addEventListener('pointerup', endDrag);
      scene.addEventListener('pointercancel', endDrag);
      scene.addEventListener('wheel', event => {
        if (mobile.matches || writingTool) return;
        event.preventDefault();
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
        const delta = Math.max(-180, Math.min(180, event.deltaY * unit));
        const sensitivity = event.ctrlKey || event.metaKey ? .006 : .0016;
        zoomBy(Math.exp(-delta * sensitivity), event.clientX, event.clientY);
      }, { passive: false });
      scene.addEventListener('gesturestart', event => {
        if (mobile.matches || writingTool) return;
        event.preventDefault(); gestureScale = 1;
      });
      scene.addEventListener('gesturechange', event => {
        if (mobile.matches || writingTool || !gestureScale) return;
        event.preventDefault();
        zoomBy(event.scale / gestureScale, event.clientX, event.clientY);
        gestureScale = event.scale;
      });
      scene.addEventListener('gestureend', () => { gestureScale = null; });

      // Lightbox uses only the src attributes already present in the document
      function collectLightboxItems() {
        lightboxItems = currentProject ? [...document.querySelector(`.project-detail[data-project="${currentProject}"]`).querySelectorAll('.zoomable')] : [];
      }
      function renderLightbox() {
        const item = lightboxItems[lightboxIndex];
        if (!item) return;
        const image = item.querySelector('img');
        const lightboxImage = document.getElementById('lightboxImage');
        lightboxImage.src = image.src;
        lightboxImage.alt = image.alt;
        document.getElementById('lightboxCaption').textContent = `${String(lightboxIndex + 1).padStart(2, '0')} / ${String(lightboxItems.length).padStart(2, '0')} · ${item.dataset.caption || image.alt}`;
      }
      function openLightbox(item) {
        lastFocused = document.activeElement;
        lightboxIndex = lightboxItems.indexOf(item);
        document.getElementById('lightbox').hidden = false;
        renderLightbox();
        document.getElementById('lightboxClose').focus();
      }
      function closeLightbox(restoreFocus = true) {
        const box = document.getElementById('lightbox');
        if (box.hidden) return;
        box.hidden = true;
        if (restoreFocus && lastFocused) lastFocused.focus();
      }
      function moveLightbox(delta) {
        if (!lightboxItems.length) return;
        lightboxIndex = (lightboxIndex + delta + lightboxItems.length) % lightboxItems.length;
        renderLightbox();
      }
      document.querySelectorAll('.zoomable').forEach(item => {
        item.setAttribute('tabindex', '0');
        item.setAttribute('role', 'button');
        item.addEventListener('click', () => openLightbox(item));
        item.addEventListener('keydown', event => {
          if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openLightbox(item); }
        });
      });
      document.getElementById('lightboxClose').addEventListener('click', () => closeLightbox());
      document.getElementById('lightboxPrev').addEventListener('click', event => { event.stopPropagation(); moveLightbox(-1); });
      document.getElementById('lightboxNext').addEventListener('click', event => { event.stopPropagation(); moveLightbox(1); });
      document.getElementById('lightbox').addEventListener('click', event => {
        if (event.target.id === 'lightbox' || event.target.id === 'lightboxImage') closeLightbox();
      });

      document.addEventListener('keydown', event => {
        const lightboxOpen = !document.getElementById('lightbox').hidden;
        if (event.key === 'Escape') {
          if (lightboxOpen) closeLightbox();
          else if (writingTool) setWritingTool(null);
          else if (currentProject) location.hash = '#/';
          return;
        }
        if (lightboxOpen) {
          if (event.key === 'ArrowLeft') moveLightbox(-1);
          if (event.key === 'ArrowRight') moveLightbox(1);
          return;
        }
        if (!currentProject && !event.target.closest('input, textarea, select, [contenteditable="true"]')) {
          if (!bookOpen) {
            if (event.key === 'ArrowRight') openRealBook();
            return;
          }
          if (event.key === 'ArrowLeft') goToSpread(currentSpread - 1, 'prev');
          if (event.key === 'ArrowRight') goToSpread(currentSpread + 1, 'next');
        }
      });

      // Paper-local vector drawings: responsive, undoable, erasable and included in editor exports.
      function normalizeFloatingInks(raw) {
        if (!Array.isArray(raw)) return [];
        return raw.slice(0, 60).map((item, index) => {
          if (!item || typeof item !== 'object') return null;
          const image = String(item.image || '');
          if (!/^data:image\/png;base64,/.test(image) && !/^https:\/\//.test(image)) return null;
          const ratio = Number(item.ratio);
          return {
            id: String(item.id || `ink-${Date.now()}-${index}`),
            image,
            x: Math.max(-1, Math.min(2, Number(item.x) || 0)),
            y: Math.max(-1, Math.min(2, Number(item.y) || 0)),
            w: Math.max(.03, Math.min(.85, Number(item.w) || .2)),
            ratio: Math.max(.04, Math.min(6, Number.isFinite(ratio) ? ratio : .5)),
            rotation: Math.max(-180, Math.min(180, Number(item.rotation) || 0)),
            scale: Math.max(.4, Math.min(2.5, Number(item.scale) || 1)),
            z: Math.max(1, Math.min(999, Number(item.z) || index + 1))
          };
        }).filter(Boolean);
      }
      let floatingPointerDrag = null;
      function floatingItemById(id) { return floatingInkBook.find(item => item.id === id); }
      function saveFloatingInks() {
        if (floatingEditorAdapter) floatingEditorAdapter.save(floatingInkBook, true);
      }
      function selectFloatingInk(id) {
        selectedFloatingId = id || null;
        floatingInkLayer?.querySelectorAll('.floating-ink').forEach(el => {
          el.classList.toggle('is-selected', el.dataset.floatId === selectedFloatingId);
        });
      }
      function positionFloatingElement(el, item) {
        el.style.left = `${item.x * window.innerWidth}px`;
        el.style.top = `${item.y * window.innerHeight}px`;
        el.style.width = `${Math.max(34, item.w * window.innerWidth)}px`;
        el.style.aspectRatio = `1 / ${item.ratio}`;
        el.style.transform = `rotate(${item.rotation}deg) scale(${item.scale})`;
        el.style.zIndex = item.z;
      }
      function createFloatingElement(item) {
        const el = document.createElement('div');
        el.className = 'floating-ink is-desk';
        el.dataset.floatId = item.id;
        el.setAttribute('role', 'group');
        el.setAttribute('aria-label', '悬浮笔迹，可拖动 / Floating ink, draggable');
        const card = document.createElement('div');
        card.className = 'floating-ink-card';
        const img = document.createElement('img');
        img.src = item.image; img.alt = '提取的手写笔迹 / Extracted handwriting'; img.draggable = false;
        card.appendChild(img);
        const controls = document.createElement('div');
        controls.className = 'floating-ink-controls';
        controls.innerHTML = `
          <button type="button" data-float-action="rotate" title="旋转 / Rotate" aria-label="旋转 / Rotate">↻</button>
          <button type="button" data-float-action="larger" title="放大 / Enlarge" aria-label="放大 / Enlarge">＋</button>
          <button type="button" data-float-action="smaller" title="缩小 / Reduce" aria-label="缩小 / Reduce">−</button>
          <button type="button" class="float-delete" data-float-action="delete" title="删除纸片 / Delete note" aria-label="删除纸片 / Delete note">×</button>`;
        el.append(card, controls);
        positionFloatingElement(el, item);
        el.addEventListener('pointerdown', event => {
          if (event.button !== 0 || event.target.closest('button') || activeInkExtraction) return;
          event.preventDefault(); event.stopPropagation();
          const current = floatingItemById(item.id);
          if (!current) return;
          selectFloatingInk(item.id);
          current.z = Math.max(0, ...floatingInkBook.map(entry => entry.z)) + 1;
          positionFloatingElement(el, current);
          floatingPointerDrag = {
            id: item.id, pointerId: event.pointerId,
            startX: event.clientX, startY: event.clientY,
            originX: current.x * window.innerWidth,
            originY: current.y * window.innerHeight
          };
          el.classList.add('is-extracting');
          try { el.setPointerCapture(event.pointerId); } catch {}
        });
        el.addEventListener('pointermove', event => {
          if (!floatingPointerDrag || floatingPointerDrag.id !== item.id || floatingPointerDrag.pointerId !== event.pointerId) return;
          event.preventDefault(); event.stopPropagation();
          const current = floatingItemById(item.id);
          if (!current) return;
          const left = Math.max(-current.w * window.innerWidth * .55, Math.min(window.innerWidth - current.w * window.innerWidth * .35, floatingPointerDrag.originX + event.clientX - floatingPointerDrag.startX));
          const height = current.w * window.innerWidth * current.ratio;
          const top = Math.max(-height * .45, Math.min(window.innerHeight - height * .35, floatingPointerDrag.originY + event.clientY - floatingPointerDrag.startY));
          current.x = left / window.innerWidth; current.y = top / window.innerHeight;
          positionFloatingElement(el, current);
        });
        const finishDrag = event => {
          if (!floatingPointerDrag || floatingPointerDrag.id !== item.id || floatingPointerDrag.pointerId !== event.pointerId) return;
          event.preventDefault(); event.stopPropagation();
          floatingPointerDrag = null;
          el.classList.remove('is-extracting');
          saveFloatingInks();
        };
        el.addEventListener('pointerup', finishDrag);
        el.addEventListener('pointercancel', finishDrag);
        controls.addEventListener('click', event => {
          const button = event.target.closest('button[data-float-action]');
          if (!button) return;
          event.preventDefault(); event.stopPropagation();
          const current = floatingItemById(item.id);
          if (!current) return;
          const action = button.dataset.floatAction;
          if (action === 'delete') {
            floatingInkBook = floatingInkBook.filter(entry => entry.id !== item.id);
            el.remove();
            if (selectedFloatingId === item.id) selectedFloatingId = null;
          } else {
            if (action === 'rotate') current.rotation = ((current.rotation + 195) % 360) - 180;
            if (action === 'larger') current.scale = Math.min(2.5, current.scale + .12);
            if (action === 'smaller') current.scale = Math.max(.4, current.scale - .12);
            positionFloatingElement(el, current);
          }
          saveFloatingInks();
        });
        return el;
      }
      function renderFloatingInks() {
        if (!floatingInkLayer) return;
        floatingInkLayer.replaceChildren();
        floatingInkBook.forEach(item => floatingInkLayer.appendChild(createFloatingElement(item)));
        selectFloatingInk(floatingItemById(selectedFloatingId) ? selectedFloatingId : null);
      }
      function refreshFloatingInks(raw) {
        floatingInkBook = normalizeFloatingInks(raw);
        renderFloatingInks();
      }
      function initFloatingInks() {
        floatingInkLayer = document.getElementById('floatingInkLayer');
        refreshFloatingInks(floatingEditorAdapter ? floatingEditorAdapter.read() : []);
        window.addEventListener('resize', () => {
          floatingInkBook.forEach(item => {
            const el = floatingInkLayer.querySelector(`[data-float-id="${CSS.escape(item.id)}"]`);
            if (el) positionFloatingElement(el, item);
          });
        });
        document.addEventListener('keydown', event => {
          if (!selectedFloatingId || event.key !== 'Delete' || activeInkExtraction || activeStroke || event.target.isContentEditable || /INPUT|TEXTAREA/.test(event.target.tagName)) return;
          const current = floatingItemById(selectedFloatingId);
          if (!current) return;
          floatingInkBook = floatingInkBook.filter(item => item.id !== selectedFloatingId);
          selectedFloatingId = null;
          renderFloatingInks(); saveFloatingInks();
        });
      }
      function hitCanvasInk(event, canvas) {
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height || !canvas.width || !canvas.height) return false;
        const px = (event.clientX - rect.left) * canvas.width / rect.width;
        const py = (event.clientY - rect.top) * canvas.height / rect.height;
        const radius = Math.max(5, 9 * canvas.width / rect.width);
        const left = Math.max(0, Math.floor(px - radius));
        const top = Math.max(0, Math.floor(py - radius));
        const right = Math.min(canvas.width, Math.ceil(px + radius));
        const bottom = Math.min(canvas.height, Math.ceil(py + radius));
        if (right <= left || bottom <= top) return false;
        const pixels = canvas.getContext('2d').getImageData(left, top, right - left, bottom - top).data;
        for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 20) return true;
        return false;
      }
      function trimCanvasInk(canvas) {
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let minX = canvas.width, minY = canvas.height, maxX = -1, maxY = -1;
        for (let y = 0; y < canvas.height; y++) {
          for (let x = 0; x < canvas.width; x++) {
            if (pixels[(y * canvas.width + x) * 4 + 3] > 10) {
              minX = Math.min(minX, x); minY = Math.min(minY, y);
              maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
            }
          }
        }
        if (maxX < minX || maxY < minY) return null;
        const pad = 12;
        minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
        maxX = Math.min(canvas.width - 1, maxX + pad); maxY = Math.min(canvas.height - 1, maxY + pad);
        const output = document.createElement('canvas');
        output.width = maxX - minX + 1; output.height = maxY - minY + 1;
        output.getContext('2d').drawImage(canvas, minX, minY, output.width, output.height, 0, 0, output.width, output.height);
        return { canvas: output, x: minX, y: minY, width: output.width, height: output.height };
      }
      function updateExtractedPosition(extraction) {
        if (!extraction.item || !extraction.el) return;
        const width = extraction.el.offsetWidth || extraction.item.w * window.innerWidth;
        const height = extraction.el.offsetHeight || width * extraction.item.ratio;
        const left = Math.max(8, Math.min(window.innerWidth - width - 8, extraction.lastX - extraction.grabX));
        const top = Math.max(44, Math.min(window.innerHeight - height - 12, extraction.lastY - extraction.grabY));
        extraction.item.x = left / window.innerWidth;
        extraction.item.y = top / window.innerHeight;
        positionFloatingElement(extraction.el, extraction.item);
      }
      function finishInkDrop(extraction) {
        if (!extraction || !extraction.item) { activeInkExtraction = null; return; }
        updateExtractedPosition(extraction);
        extraction.el.classList.remove('is-extracting', 'is-lifting');
        extraction.el.classList.add('is-desk');
        activeInkExtraction = null;
        saveFloatingInks();

      }
      function startInkLift(extraction) {
        const trimmed = trimCanvasInk(extraction.canvas);
        if (!trimmed) { activeInkExtraction = null; return; }
        const rect = extraction.canvas.getBoundingClientRect();
        const cssLeft = rect.left + trimmed.x / extraction.canvas.width * rect.width;
        const cssTop = rect.top + trimmed.y / extraction.canvas.height * rect.height;
        const cssWidth = trimmed.width / extraction.canvas.width * rect.width;
        const item = {
          id: `floating-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          image: trimmed.canvas.toDataURL('image/png'),
          x: cssLeft / window.innerWidth, y: cssTop / window.innerHeight,
          w: cssWidth / window.innerWidth, ratio: trimmed.height / trimmed.width,
          rotation: 0, scale: 1,
          z: Math.max(0, ...floatingInkBook.map(entry => entry.z)) + 1
        };
        floatingInkBook.push(item);
        const el = createFloatingElement(item);
        el.classList.remove('is-desk');
        el.classList.add('is-extracting', 'is-lifting');
        floatingInkLayer.appendChild(el);
        extraction.item = item; extraction.el = el;
        extraction.grabX = Math.max(0, Math.min(el.offsetWidth || cssWidth, extraction.startX - cssLeft));
        extraction.grabY = Math.max(0, Math.min(el.offsetHeight || cssWidth * item.ratio, extraction.startY - cssTop));
        selectFloatingInk(item.id);
        drawingBook[extraction.key] = [];
        redrawCanvas(extraction.canvas);
        saveDrawings(true);
        saveFloatingInks();

        window.setTimeout(() => {
          el.classList.remove('is-lifting');
          if (activeInkExtraction !== extraction) {
            el.classList.remove('is-extracting'); el.classList.add('is-desk'); return;
          }
          extraction.lifted = true;
          if (extraction.dropped) finishInkDrop(extraction);
          else {
            updateExtractedPosition(extraction);

          }
        }, 200);
      }
      function beginInkExtraction(event, canvas) {
        if (writingTool !== 'pencil' || !(drawingBook[canvas.dataset.drawingPage] || []).some(stroke => stroke.tool === 'pencil')) return false;
        if (!hitCanvasInk(event, canvas)) return false;
        activeInkExtraction = {
          pointerId: event.pointerId, canvas, key: canvas.dataset.drawingPage,
          startX: event.clientX, startY: event.clientY,
          lastX: event.clientX, lastY: event.clientY,
          item: null, el: null, lifted: false, dropped: false, grabX: 0, grabY: 0
        };
        try { canvas.setPointerCapture(event.pointerId); } catch {}

        return true;
      }
      document.addEventListener('pointermove', event => {
        const extraction = activeInkExtraction;
        if (!extraction || extraction.pointerId !== event.pointerId) return;
        extraction.lastX = event.clientX; extraction.lastY = event.clientY;
        if (!extraction.item) {
          const rect = extraction.canvas.getBoundingClientRect();
          const outside = event.clientX < rect.left - 4 || event.clientX > rect.right + 4 || event.clientY < rect.top - 4 || event.clientY > rect.bottom + 4;
          if (!outside) return;
          startInkLift(extraction);
          if (activeInkExtraction !== extraction) return;
        }
        if (extraction.lifted) updateExtractedPosition(extraction);
        event.preventDefault(); event.stopPropagation();
      }, true);
      document.addEventListener('pointerup', event => {
        const extraction = activeInkExtraction;
        if (!extraction || extraction.pointerId !== event.pointerId) return;
        event.preventDefault(); event.stopPropagation();
        extraction.lastX = event.clientX; extraction.lastY = event.clientY;
        if (!extraction.item) {
          activeInkExtraction = null; return;
        }
        extraction.dropped = true;
        if (extraction.lifted) finishInkDrop(extraction);
      }, true);
      document.addEventListener('pointercancel', event => {
        const extraction = activeInkExtraction;
        if (!extraction || extraction.pointerId !== event.pointerId) return;
        extraction.dropped = true;
        if (extraction.lifted) finishInkDrop(extraction);
      }, true);
      function normalizeDrawingBook(raw) {
        const clean = {};
        if (!raw || typeof raw !== 'object') return clean;
        Object.entries(raw).slice(0, 40).forEach(([page, strokes]) => {
          if (!/^spread-\d+-(left|right)$/.test(page) || !Array.isArray(strokes)) return;
          clean[page] = strokes.slice(0, 1000).map(stroke => {
            if (!stroke || !['pencil', 'eraser'].includes(stroke.tool) || !Array.isArray(stroke.points)) return null;
            const points = stroke.points.slice(0, 10000).map(point => ({
              x: Math.max(0, Math.min(1, Number(point.x) || 0)),
              y: Math.max(0, Math.min(1, Number(point.y) || 0))
            })).filter(point => Number.isFinite(point.x) && Number.isFinite(point.y));
            if (!points.length) return null;
            return {
              id: String(stroke.id || `${Date.now()}-${Math.random()}`),
              tool: stroke.tool,
              size: Math.max(.5, Math.min(80, Number(stroke.size) || (stroke.tool === 'eraser' ? 26 : 1.7))),
              color: /^#[0-9a-f]{6}$/i.test(stroke.color || '') ? stroke.color : '#393730',
              time: Number(stroke.time) || 0,
              points
            };
          }).filter(Boolean);
        });
        return clean;
      }
      function refreshDrawingsFromState(drawings) {
        drawingBook = normalizeDrawingBook(drawings);
        drawingCanvases.forEach(redrawCanvas);
      }
      function saveDrawings(immediate = true) {
        if (drawingEditorAdapter) drawingEditorAdapter.save(drawingBook, immediate);
      }
      function drawStroke(context, stroke, width, height) {
        const points = stroke.points;
        if (!points.length) return;
        context.save();
        context.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
        context.globalAlpha = stroke.tool === 'pencil' ? .8 : 1;
        context.strokeStyle = stroke.color;
        context.fillStyle = stroke.color;
        context.lineWidth = stroke.size;
        context.lineCap = 'round';
        context.lineJoin = 'round';
        if (points.length === 1) {
          context.beginPath();
          context.arc(points[0].x * width, points[0].y * height, stroke.size / 2, 0, Math.PI * 2);
          context.fill();
        } else {
          context.beginPath();
          context.moveTo(points[0].x * width, points[0].y * height);
          for (let i = 1; i < points.length - 1; i++) {
            const point = points[i], next = points[i + 1];
            context.quadraticCurveTo(point.x * width, point.y * height, (point.x + next.x) * width / 2, (point.y + next.y) * height / 2);
          }
          const last = points[points.length - 1];
          context.lineTo(last.x * width, last.y * height);
          context.stroke();
          if (stroke.tool === 'pencil') {
            context.globalAlpha = .13;
            context.lineWidth = Math.max(.45, stroke.size * .42);
            context.stroke();
          }
        }
        context.restore();
      }
      function redrawCanvas(canvas) {
        if (!canvas || !canvas.clientWidth || !canvas.clientHeight) return;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        const ratio = Number(canvas.dataset.dpr) || 1;
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        const strokes = drawingBook[canvas.dataset.drawingPage] || [];
        strokes.forEach(stroke => drawStroke(context, stroke, canvas.clientWidth, canvas.clientHeight));
      }
      function resizeCanvas(canvas) {
        const width = canvas.clientWidth, height = canvas.clientHeight;
        if (!width || !height) return;
        const ratio = Math.min(2, window.devicePixelRatio || 1);
        const pixelWidth = Math.round(width * ratio), pixelHeight = Math.round(height * ratio);
        if (canvas.width !== pixelWidth || canvas.height !== pixelHeight || canvas.dataset.dpr !== String(ratio)) {
          canvas.width = pixelWidth; canvas.height = pixelHeight;
          canvas.dataset.dpr = String(ratio);
        }
        redrawCanvas(canvas);
      }
      function resizeVisibleCanvases() {
        drawingCanvases.forEach(canvas => { if (canvas.clientWidth && canvas.clientHeight) resizeCanvas(canvas); });
      }
      function copyDrawingCanvas(sourcePage, clonedPage) {
        const source = sourcePage.querySelector('.drawing-canvas');
        const target = clonedPage.querySelector('.drawing-canvas');
        if (!source || !target || !source.width || !source.height) return;
        target.width = source.width; target.height = source.height;
        target.dataset.dpr = source.dataset.dpr || '1';
        target.getContext('2d', { willReadFrequently: true }).drawImage(source, 0, 0);
      }
      function canvasPoint(event, canvas) {
        const rect = canvas.getBoundingClientRect();
        return {
          x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
          y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height))
        };
      }
      function initDrawingTools() {
        const pages = [...document.querySelectorAll('.spread .page')];
        pages.forEach(page => {
          const spread = page.closest('.spread').dataset.spread;
          const side = page.classList.contains('page-left') ? 'left' : 'right';
          const key = `spread-${spread}-${side}`;
          page.dataset.drawingPage = key;
          const canvas = document.createElement('canvas');
          canvas.className = 'drawing-canvas';
          canvas.dataset.drawingPage = key;
          canvas.setAttribute('aria-label', `第 ${spread} 跨页${side === 'left' ? '左' : '右'}页手写图层 / Handwriting layer, spread ${spread}, ${side}`);
          page.appendChild(canvas);
          drawingCanvases.push(canvas);
          canvas.addEventListener('pointerdown', event => {
            if (!writingTool || activeStroke || activeInkExtraction || event.button !== 0 || !canvas.closest('.spread').classList.contains('is-current')) return;
            if (writingTool === 'pencil' && beginInkExtraction(event, canvas)) {
              event.preventDefault(); event.stopPropagation(); return;
            }
            event.preventDefault(); event.stopPropagation();
            const stroke = {
              id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
              tool: writingTool,
              size: writingTool === 'eraser' ? 27 : 1.75,
              color: '#393730',
              time: Date.now(),
              points: [canvasPoint(event, canvas)]
            };
            if (!drawingBook[key]) drawingBook[key] = [];
            drawingBook[key].push(stroke);
            activeStroke = { canvas, key, stroke, pointerId: event.pointerId };
            canvas.setPointerCapture(event.pointerId);
            redrawCanvas(canvas);
          });
          canvas.addEventListener('pointermove', event => {
            if (!activeStroke || activeStroke.canvas !== canvas || activeStroke.pointerId !== event.pointerId) return;
            event.preventDefault(); event.stopPropagation();
            const events = event.getCoalescedEvents ? event.getCoalescedEvents() : [event];
            events.forEach(part => {
              const point = canvasPoint(part, canvas);
              const previous = activeStroke.stroke.points[activeStroke.stroke.points.length - 1];
              if (Math.hypot(point.x - previous.x, point.y - previous.y) > .00035) activeStroke.stroke.points.push(point);
            });
            redrawCanvas(canvas);
          });
          const finishStroke = event => {
            if (!activeStroke || activeStroke.canvas !== canvas || activeStroke.pointerId !== event.pointerId) return;
            event.preventDefault(); event.stopPropagation();
            activeStroke = null;
            redrawCanvas(canvas);
            saveDrawings(true);
          };
          canvas.addEventListener('pointerup', finishStroke);
          canvas.addEventListener('pointercancel', finishStroke);
          canvas.addEventListener('contextmenu', event => { if (writingTool) event.preventDefault(); });
          if (window.ResizeObserver) new ResizeObserver(() => resizeCanvas(canvas)).observe(page);
        });
        if (drawingEditorAdapter) refreshDrawingsFromState(drawingEditorAdapter.get());
        requestAnimationFrame(resizeVisibleCanvases);
        window.addEventListener('resize', resizeVisibleCanvases);

        document.getElementById('undoWriting').addEventListener('click', () => {
          const pages = [...spreads[currentSpread].querySelectorAll('.page')].map(page => page.dataset.drawingPage);
          let latest = null;
          pages.forEach(page => (drawingBook[page] || []).forEach(stroke => {
            if (!latest || stroke.time > latest.stroke.time) latest = { page, stroke };
          }));
          if (!latest) return;
          drawingBook[latest.page] = drawingBook[latest.page].filter(stroke => stroke.id !== latest.stroke.id);
          drawingCanvases.filter(canvas => pages.includes(canvas.dataset.drawingPage)).forEach(redrawCanvas);
          saveDrawings(true);
        });
        document.getElementById('clearWriting').addEventListener('click', () => {
          if (!window.confirm('确定清除当前跨页两面的全部笔迹吗？其他页面的笔迹会保留。')) return;
          const pages = [...spreads[currentSpread].querySelectorAll('.page')].map(page => page.dataset.drawingPage);
          pages.forEach(page => { delete drawingBook[page]; });
          drawingCanvases.filter(canvas => pages.includes(canvas.dataset.drawingPage)).forEach(redrawCanvas);
          saveDrawings(true);
        });
      }

      // Visual editor: all portfolio copy, artwork, links and collage positions
      function initEditor() {
        const toggle = document.getElementById('editToggle');
        const bar = document.getElementById('editorBar');
        const saveStatus = document.getElementById('editorSaveStatus');
        const pageSelect = document.getElementById('editorPage');
        const openButton = document.getElementById('editorOpenBook');
        const linkButton = document.getElementById('editorEditLink');
        const imagePicker = document.getElementById('editorImagePicker');
        const statePicker = document.getElementById('editorStatePicker');
        const META_KEY = 'field-notes-editor-meta-v1';
        const DB_NAME = 'field-notes-portfolio-editor';
        const DB_STORE = 'content';
        const textSelector = [
          '.identity-mark', '.identity-copy', '.header-center', '.header-count', '.desk-note',
          '.cover-edition', '.cover-main-title', '.cover-subtitle', '.cover-owner', '.cover-open-hint', '.cover-spine-label',
          '.intro-right-page .kicker', '.intro-right-page h2', '.intro-right-page p:not(.kicker)', '.intro-right-page .inside-note',
          '.cover-inside .kicker', '.cover-inside .inside-title', '.cover-inside .inside-copy', '.cover-inside .inside-stamp',
          '.spread .kicker', '.cover-title', '.cover-name', '.cover-disciplines', '.cover-question',
          '.about-title', '.about-role', '.about-hand', '.about-monogram', '.about-card strong', '.about-card small',
          '.about-values li > div', '.about-tags span', '.project-number', '.project-title', '.project-kind',
          '.project-description', '.project-note', '.photo-label', '.index-item .num', '.index-item .name', '.index-item .kind',
          '.spread .page-number', '.detail-topbar > div:first-child', '.detail-number', '.detail-title', '.detail-kind',
          '.detail-description', '.detail-question', '.detail-cover figcaption', '.gallery-heading',
          '.gallery-item figcaption', '.project-end .hand', '.editable-button-label',
          '.resume-section h3', '.resume-item-head strong', '.resume-item time', '.resume-item .resume-en',
          '.resume-desc', '.about-award', '.resume-contact-link'
        ].join(',');
        const moveSelector = [
          '.desk-note', '.cover-edition', '.cover-main-title', '.cover-subtitle', '.cover-owner', '.cover-open-hint', '.cover-spine-label', '.cover-photo-slot',
          '.cover-inside .inside-stamp', '.intro-right-page .inside-note',
          '.book-tape', '.book-clip', '.book-ribbon', '.index-photo', '.hero-photo', '.mini-photo',
          '.color-tab', '.page-doodle', '.about-card', '.about-tags', '.detail-cover', '.detail-cover .tape'
        ].join(',');

        // Keep arrow icons separate so even button and link labels can be edited safely.
        document.querySelectorAll('button.text-link, a.text-link, .next-project, .back-button').forEach(button => {
          const nodes = [...button.childNodes].filter(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
          if (!nodes.length) return;
          const label = document.createElement('span');
          label.className = 'editable-button-label';
          label.textContent = nodes.map(node => node.textContent.trim()).join(' ');
          nodes[0].before(label);
          nodes.forEach(node => node.remove());
        });

        // Capture a clean template before any editing attributes or restored content are applied.
        const originalHTML = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
        const textElements = [...document.querySelectorAll(textSelector)].filter(el => !el.closest('#flipLeaf'));
        textElements.push(document.querySelector('.hobby-notes'));
        const moveElements = [...document.querySelectorAll(moveSelector)].filter(el => !el.closest('#flipLeaf'));
        const imageElements = [...document.querySelectorAll('#home img, #projectView img')].filter(el => !el.closest('#flipLeaf'));
        const coverPhotoSlots = [...document.querySelectorAll('[data-cover-photo-slot]')];
        const additionalMovers = textElements.filter(el => !moveElements.includes(el) && !el.matches('.desk-note'));
        moveElements.push(...additionalMovers);
        const linkElements = [...document.querySelectorAll('#projectView a[href], #home a[href]')];
        const hash = value => {
          let result = 2166136261;
          for (let i = 0; i < value.length; i++) { result ^= value.charCodeAt(i); result = Math.imul(result, 16777619); }
          return (result >>> 0).toString(36);
        };
        textElements.forEach((el, index) => { el.dataset.editKey = `text-${index}`; });
        moveElements.forEach((el, index) => { el.dataset.moveKey = `move-${index}`; });
        imageElements.forEach(img => { img.dataset.imageKey = `image-${hash(img.dataset.portfolioSrc || img.getAttribute('src') || img.alt)}`; });
        coverPhotoSlots.forEach(slot => {
          const img = slot.querySelector('img');
          if (img) img.dataset.imageKey = `image-coverphoto${slot.dataset.coverPhotoSlot}`;
        });
        linkElements.forEach((link, index) => { link.dataset.linkKey = `link-${index}`; });

        const blankState = () => ({ version: 1, updatedAt: 0, text: {}, images: {}, positions: {}, links: {}, drawings: {}, floatingInks: [], coverPhotoMeta: {}, fontSizes: {}, stickyDraft: '', stickyNotes: [] });
        function normalizeState(raw) {
          const clean = blankState();
          if (!raw || typeof raw !== 'object') return clean;
          clean.updatedAt = Number(raw.updatedAt) || 0;
          if (raw.text && typeof raw.text === 'object') Object.entries(raw.text).forEach(([key, value]) => {
            if (/^text-\d+$/.test(key) && typeof value === 'string') clean.text[key] = value;
          });
          if (raw.images && typeof raw.images === 'object') Object.entries(raw.images).forEach(([key, value]) => {
            if (/^image-[a-z0-9]+$/.test(key) && typeof value === 'string' && /^(data:image\/|https:\/\/)/i.test(value)) clean.images[key] = value;
          });
          if (raw.positions && typeof raw.positions === 'object') Object.entries(raw.positions).forEach(([key, value]) => {
            if (/^move-\d+$/.test(key) && value && Number.isFinite(Number(value.x)) && Number.isFinite(Number(value.y))) {
              clean.positions[key] = { x: Math.max(-2000, Math.min(2000, Number(value.x))), y: Math.max(-2000, Math.min(2000, Number(value.y))) };
            }
          });
          if (raw.links && typeof raw.links === 'object') Object.entries(raw.links).forEach(([key, value]) => {
            if (/^link-\d+$/.test(key) && typeof value === 'string' && /^(https?:\/\/|mailto:)/i.test(value)) clean.links[key] = value;
          });
          if (raw.coverPhotoMeta && typeof raw.coverPhotoMeta === 'object') Object.entries(raw.coverPhotoMeta).forEach(([key, value]) => {
            if (!['0', '1'].includes(key) || !value || typeof value !== 'object') return;
            const ratio = Number(value.ratio);
            clean.coverPhotoMeta[key] = {
              deleted: value.deleted === true,
              ratio: Number.isFinite(ratio) && ratio > 0 ? Math.max(.05, Math.min(20, ratio)) : null
            };
          });
          if (raw.fontSizes && typeof raw.fontSizes === 'object') Object.entries(raw.fontSizes).forEach(([key, value]) => {
            if (/^text-\d+$/.test(key) && Number.isFinite(value)) clean.fontSizes[key] = Math.min(120, Math.max(6, value));
          });
          clean.stickyDraft = typeof raw.stickyDraft === 'string' ? raw.stickyDraft.slice(0, 500) : '';
          if (Array.isArray(raw.stickyNotes)) {
            const seen = new Set();
            clean.stickyNotes = raw.stickyNotes.slice(0, 50).filter(note => {
              if (!note || !/^[a-z0-9]{1,40}$/.test(note.id) || seen.has(note.id) || typeof note.text !== 'string' || !note.text.trim()) return false;
              seen.add(note.id);
              return true;
            }).map(note => ({
              id: note.id, text: note.text.slice(0, 500),
              x: Math.min(1, Math.max(0, Number(note.x) || 0)),
              y: Math.min(1, Math.max(0, Number(note.y) || 0))
            }));
          }
          clean.drawings = normalizeDrawingBook(raw.drawings);
          clean.floatingInks = normalizeFloatingInks(raw.floatingInks);
          return clean;
        }
        function mergeState(base, incoming) {
          const a = normalizeState(base), b = normalizeState(incoming);
          return {
            version: 1,
            updatedAt: Math.max(a.updatedAt, b.updatedAt),
            text: { ...a.text, ...b.text }, images: { ...a.images, ...b.images },
            positions: { ...a.positions, ...b.positions }, links: { ...a.links, ...b.links },
            drawings: b.updatedAt >= a.updatedAt ? b.drawings : a.drawings,
            floatingInks: b.updatedAt >= a.updatedAt ? b.floatingInks : a.floatingInks,
            coverPhotoMeta: { ...a.coverPhotoMeta, ...b.coverPhotoMeta },
            fontSizes: b.updatedAt >= a.updatedAt ? b.fontSizes : a.fontSizes,
            stickyDraft: b.updatedAt >= a.updatedAt ? b.stickyDraft : a.stickyDraft,
            stickyNotes: b.updatedAt >= a.updatedAt ? b.stickyNotes : a.stickyNotes
          };
        }
        function sanitizeHTML(html) {
          const template = document.createElement('template');
          template.innerHTML = html;
          const allowed = new Set(['BR', 'EM', 'STRONG', 'B', 'I', 'SPAN', 'SMALL', 'DIV', 'P']);
          [...template.content.querySelectorAll('*')].forEach(el => {
            if (!allowed.has(el.tagName)) { el.replaceWith(...el.childNodes); return; }
            [...el.attributes].forEach(attribute => { if (attribute.name !== 'class') el.removeAttribute(attribute.name); });
          });
          return template.innerHTML;
        }

        let state = blankState();
        try {
          const embedded = JSON.parse(document.getElementById('embeddedPortfolioState').textContent || '{}');
          state = mergeState(state, embedded);
        } catch (error) { /* An empty embedded state is expected in the source version. */ }
        try {
          const local = JSON.parse(localStorage.getItem(META_KEY) || '{}');
          if (local.updatedAt >= state.updatedAt && local.updatedAt) state = mergeState(state, local);
        } catch (error) { /* Storage can be disabled for local files. */ }

        function layoutCoverPhoto(slot, rawRatio) {
          const ratio = Math.max(.05, Math.min(20, Number(rawRatio) || Number(slot.dataset.defaultRatio) || 1.3333));
          const cover = slot.closest('.cover-front');
          const coverWidth = cover?.clientWidth || 520;
          const coverHeight = cover?.clientHeight || 700;
          const maxWidth = coverWidth * (mobile.matches ? .39 : .36);
          const maxHeight = coverHeight * (mobile.matches ? .16 : .18);
          const base = Math.max(76, Math.min(148, coverWidth * .29));
          let width = base * Math.sqrt(ratio);
          let height = width / ratio;
          const fit = Math.min(1, maxWidth / width, maxHeight / height);
          width *= fit; height *= fit;
          slot.style.width = `${Math.max(30, width).toFixed(1)}px`;
          slot.style.setProperty('--photo-ratio', String(ratio));
        }
        function renderCoverPhotos() {
          coverPhotoSlots.forEach(slot => {
            const index = slot.dataset.coverPhotoSlot;
            const meta = state.coverPhotoMeta[index] || {};
            const source = state.images[`image-coverphoto${index}`] || '';
            const deleted = meta.deleted === true;
            const img = slot.querySelector('img');
            slot.classList.toggle('is-deleted', deleted);
            slot.classList.toggle('has-image', Boolean(source) && !deleted);
            slot.setAttribute('aria-hidden', String(deleted));
            if (img) {
              if (source && img.getAttribute('src') !== source) img.src = source;
              if (!source) img.removeAttribute('src');
            }
            layoutCoverPhoto(slot, meta.ratio || slot.dataset.defaultRatio);
          });
        }
        function measureImage(source) {
          return new Promise((resolve, reject) => {
            const probe = new Image();
            probe.onload = () => resolve({ width: probe.naturalWidth, height: probe.naturalHeight });
            probe.onerror = () => reject(new Error('无法读取照片尺寸 / Cannot read photo dimensions'));
            probe.src = source;
          });
        }
        coverPhotoSlots.forEach(slot => {
          const img = slot.querySelector('img');
          img?.addEventListener('load', () => {
            if (img.naturalWidth && img.naturalHeight) layoutCoverPhoto(slot, img.naturalWidth / img.naturalHeight);
          });
        });
        window.addEventListener('resize', renderCoverPhotos);
        function applyState() {
          textElements.forEach(el => {
            if (Object.prototype.hasOwnProperty.call(state.text, el.dataset.editKey)) el.innerHTML = sanitizeHTML(state.text[el.dataset.editKey]);
          });
          imageElements.forEach(img => {
            const source = state.images[img.dataset.imageKey];
            if (source) { img.src = source; img.removeAttribute('srcset'); }
          });
          moveElements.forEach(el => {
            const position = state.positions[el.dataset.moveKey];
            el.style.translate = position ? `${position.x}px ${position.y}px` : '';
          });
          linkElements.forEach(link => {
            const href = state.links[link.dataset.linkKey];
            if (href) link.href = href;
          });
          renderCoverPhotos();
          refreshDrawingsFromState(state.drawings);
          refreshFloatingInks(state.floatingInks);
          refreshTextSizes();
          renderNotes();
        }
        function openDB() {
          return new Promise((resolve, reject) => {
            if (!window.indexedDB) return reject(new Error('IndexedDB unavailable'));
            const request = indexedDB.open(DB_NAME, 1);
            request.onupgradeneeded = () => request.result.createObjectStore(DB_STORE);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
          });
        }
        async function readDatabaseState() {
          const db = await openDB();
          return new Promise((resolve, reject) => {
            const request = db.transaction(DB_STORE, 'readonly').objectStore(DB_STORE).get('portfolio');
            request.onsuccess = () => { resolve(request.result || null); db.close(); };
            request.onerror = () => { reject(request.error); db.close(); };
          });
        }
        async function writeDatabaseState(value) {
          const db = await openDB();
          return new Promise((resolve, reject) => {
            const transaction = db.transaction(DB_STORE, 'readwrite');
            transaction.objectStore(DB_STORE).put(value, 'portfolio');
            transaction.oncomplete = () => { db.close(); resolve(); };
            transaction.onerror = () => { db.close(); reject(transaction.error); };
          });
        }
        readDatabaseState().then(saved => {
          if (!saved || userHasChangedState) return;
          state = Number(saved.updatedAt) >= state.updatedAt ? mergeState(state, saved) : mergeState(saved, state);
          applyState();
          updateSpreadUI();
          if (currentProject) showProject(currentProject);
          saveStatus.textContent = '已恢复此浏览器保存的修改 / Restored edits saved in this browser';
        }).catch(() => { /* Local metadata and HTML export still work without IndexedDB. */ });

        let editing = false;
        let userHasChangedState = false;
        let saveTimer = null;
        let selectedImageKey = null;
        let selectedLink = null;
        let moveDrag = null;
        let suppressClickUntil = 0;
        function localSnapshot() { return { ...state, images: {} }; }
        async function saveNow() {
          userHasChangedState = true;
          clearTimeout(saveTimer);
          saveTimer = null;
          state.updatedAt = Date.now();
          try { localStorage.setItem(META_KEY, JSON.stringify(localSnapshot())); }
          catch (error) { saveStatus.textContent = '浏览器存储受限，请及时导出备份 / Storage is limited; export a backup'; }
          try { await writeDatabaseState(state); saveStatus.textContent = '已自动保存到此浏览器 / Saved in this browser'; }
          catch (error) { saveStatus.textContent = '文字已保存；图片与纸片请导出网页或备份 / Text saved; export images and ink notes'; }
        }
        function queueSave() {
          userHasChangedState = true;
          saveStatus.textContent = '正在保存… Saving…';
          clearTimeout(saveTimer);
          saveTimer = setTimeout(saveNow, 420);
        }
        drawingEditorAdapter = {
          get: () => state.drawings,
          save: (drawings, immediate = true) => {
            state.drawings = normalizeDrawingBook(drawings);
            drawingBook = state.drawings;
            if (immediate) saveNow(); else queueSave();
          }
        };
        floatingEditorAdapter = {
          read: () => state.floatingInks,
          save: (inks, immediate = true) => {
            state.floatingInks = inks;
            if (immediate) saveNow(); else queueSave();
          }
        };
        const notePad = document.getElementById('stickyPad');
        const noteForm = document.getElementById('stickyForm');
        const noteDraft = document.getElementById('stickyDraft');
        const notePeel = document.getElementById('stickyPeel');
        const noteLayer = document.getElementById('stickyLayer');
        const noteStatus = document.getElementById('stickyStatus');

        let peelingNoteId = null;
        async function animatePeeling(start, target, text) {
          const { origin, width, height, draftTop } = start;
          if (!width || !height || !target.width || !target.height || !Element.prototype.animate) return;
          const left = origin.left + (origin.width - width) / 2;
          const top = origin.top + (origin.height - height) / 2;
          const dx = target.left - left, dy = target.top - top;
          const angle = mobile.matches ? 0 : 4;
          const flight = document.createElement('div');
          flight.className = 'sticky-peel-flight';
          flight.setAttribute('aria-hidden', 'true');
          Object.assign(flight.style, {left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px`});
          flight.style.setProperty('--draft-top', `${draftTop}px`);
          const paper = document.createElement('div');
          paper.className = 'sticky-peel-paper';
          const copy = document.createElement('p');
          copy.className = 'sticky-peel-copy';
          copy.textContent = text;
          const fold = document.createElement('span');
          fold.className = 'sticky-peel-fold';
          paper.append(copy, fold);
          flight.append(paper);
          document.body.append(flight);
          const duration = 840;
          try {
            await Promise.all([
              flight.animate([
                { transform: `rotate(${angle}deg)` },
                { offset: .32, transform: `rotate(${angle}deg)` },
                { offset: .5, transform: `translate(${dx * .18}px, ${dy * .18 - 14}px) rotate(9deg)` },
                { offset: .77, transform: `translate(${dx * .86}px, ${dy * .86 - 21}px) rotate(-5deg) scale(.98)` },
                { offset: .95, transform: `translate(${dx}px, ${dy}px) rotate(.8deg) scale(${target.width / width}, ${target.height / height})` },
                { transform: `translate(${dx}px, ${dy}px) scale(${target.width / width}, ${target.height / height})` }
              ], {duration, easing: 'ease-in-out', fill: 'forwards'}).finished,
              paper.animate([
                { transform: 'rotateX(0)', boxShadow: '0 2px 3px #694e2520', clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' },
                { offset: .16, transform: 'rotateX(19deg) skewX(-2deg)', boxShadow: '4px 12px 12px #694e2550', clipPath: 'polygon(0 0, 100% 0, 100% 83%, 84% 100%, 0 100%)' },
                { offset: .34, transform: 'rotateX(56deg) skewX(-5deg)', boxShadow: '9px 26px 21px #694e2560', clipPath: 'polygon(0 0, 100% 0, 100% 88%, 87% 100%, 0 100%)' },
                { offset: .70, transform: 'rotateX(17deg)', boxShadow: '9px 24px 23px #694e2550', clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' },
                { transform: 'rotateX(0)', boxShadow: '2px 7px 13px #47311c45', clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' }
              ], {duration, fill: 'forwards'}).finished,
              fold.animate([
                { opacity: 0, transform: 'scale(.1)' },
                { offset: .18, opacity: 1, transform: 'scale(.9)' },
                { offset: .39, opacity: .8, transform: 'scale(.8)' },
                { offset: .7, opacity: 0, transform: 'scale(.1)' },
                { opacity: 0 }
              ], {duration, fill: 'forwards'}).finished
            ]);
          } catch { /* The placed note is still available if the animation is interrupted. */ }
          finally { flight.remove(); }
        }

        function positionNote(sheet, note) {
          const maxX = Math.max(0, noteLayer.clientWidth - sheet.offsetWidth - 16);
          const maxY = Math.max(0, noteLayer.clientHeight - sheet.offsetHeight - 62);
          sheet.style.left = `${8 + note.x * maxX}px`;
          sheet.style.top = `${54 + note.y * maxY}px`;
          return { maxX, maxY };
        }
        function renderNotes() {
          noteDraft.value = state.stickyDraft;
          notePeel.disabled = Boolean(peelingNoteId) || !state.stickyDraft.trim() || state.stickyNotes.length >= 50;
          const fragment = document.createDocumentFragment();
          for (const note of state.stickyNotes) {
            const sheet = document.createElement('article');
            sheet.className = 'sticky-sheet';
            sheet.dataset.noteId = note.id;
            sheet.classList.toggle('is-being-placed', note.id === peelingNoteId);
            sheet.setAttribute('aria-label', '桌面便签 / Desk note');
            const grip = document.createElement('button');
            grip.type = 'button';
            grip.className = 'sticky-grip';
            grip.textContent = '⠿';
            grip.title = '拖动或按方向键移动便签 / Drag or use arrow keys';
            grip.setAttribute('aria-label', grip.title);
            const remove = document.createElement('button');
            remove.type = 'button';
            remove.className = 'sticky-remove';
            remove.textContent = '×';
            remove.setAttribute('aria-label', '移除便签 / Remove note');
            const content = document.createElement('p');
            content.textContent = note.text;
            sheet.append(grip, remove, content);
            fragment.append(sheet);

            let activeDrag;
            const moveNote = (left, top) => {
              const { maxX, maxY } = positionNote(sheet, note);
              note.x = maxX ? Math.min(1, Math.max(0, (left - 8) / maxX)) : 0;
              note.y = maxY ? Math.min(1, Math.max(0, (top - 54) / maxY)) : 0;
              positionNote(sheet, note);
            };
            grip.addEventListener('pointerdown', event => {
              if (event.button !== 0 || activeDrag) return;
              activeDrag = { id: event.pointerId, x: event.clientX - sheet.offsetLeft, y: event.clientY - sheet.offsetTop };
              noteLayer.append(sheet);
              grip.setPointerCapture(event.pointerId);
              sheet.classList.add('is-dragged');
            });
            grip.addEventListener('pointermove', event => {
              if (event.pointerId !== activeDrag?.id) return;
              moveNote(event.clientX - activeDrag.x, event.clientY - activeDrag.y);
            });
            grip.addEventListener('lostpointercapture', () => {
              activeDrag = null;
              sheet.classList.remove('is-dragged');
              saveNow();
            });
            grip.addEventListener('keydown', event => {
              const directions = { ArrowUp: [0, -10], ArrowDown: [0, 10], ArrowLeft: [-10, 0], ArrowRight: [10, 0] };
              const direction = directions[event.key];
              if (!direction) return;
              event.preventDefault();
              event.stopPropagation();
              moveNote(sheet.offsetLeft + direction[0], sheet.offsetTop + direction[1]);
              queueSave();
            });
            remove.addEventListener('click', () => {
              state.stickyNotes = state.stickyNotes.filter(item => item !== note);
              sheet.remove();
              notePeel.disabled = Boolean(peelingNoteId) || !state.stickyDraft.trim();
              notePad.querySelector('summary').focus();
              noteStatus.textContent = '已移除便签 / Note removed';
              saveNow();
            });
          }
          noteLayer.replaceChildren(fragment);
          refreshNotePositions();
        }
        function refreshNotePositions() {
          if (!noteLayer.clientWidth) return;
          const notes = new Map(state.stickyNotes.map(note => [note.id, note]));
          noteLayer.querySelectorAll('.sticky-sheet').forEach(sheet => {
            positionNote(sheet, notes.get(sheet.dataset.noteId));
          });
        }
        new ResizeObserver(refreshNotePositions).observe(noteLayer);
        noteDraft.addEventListener('input', () => {
          state.stickyDraft = noteDraft.value;
          notePeel.disabled = Boolean(peelingNoteId) || !state.stickyDraft.trim() || state.stickyNotes.length >= 50;
          queueSave();
        });
        noteForm.addEventListener('submit', async event => {
          event.preventDefault();
          const text = noteDraft.value.trim();
          if (!text || peelingNoteId || state.stickyNotes.length >= 50) return;
          const count = state.stickyNotes.length;
          const origin = notePad.getBoundingClientRect();
          const width = notePad.offsetWidth, height = notePad.offsetHeight;
          const draftTop = noteDraft.offsetTop;
          const card = {
            id: Date.now().toString(36) + Math.random().toString(36).slice(2),
            text,
            x: mobile.matches ? (count % 2) * .94 : .045 + (count % 3) * .042,
            y: (mobile.matches ? .16 : .21) + (count % 5) * .11
          };
          const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
          if (!reduceMotion) peelingNoteId = card.id;
          state.stickyNotes.push(card);
          state.stickyDraft = '';
          renderNotes();
          const destination = noteLayer.lastElementChild.getBoundingClientRect();
          if (mobile.matches) notePad.open = false;
          saveNow();
          playPaperSound('peel');
          try {
            if (peelingNoteId) await animatePeeling({ origin, width, height, draftTop }, destination, text);
          } finally {
            peelingNoteId = null;
            const sheet = noteLayer.querySelector(`[data-note-id="${card.id}"]`);
            sheet?.classList.remove('is-being-placed');
            if (document.activeElement === document.body) sheet?.querySelector('.sticky-grip').focus({ preventScroll: true });
            noteStatus.textContent = '已贴到桌面 / Note placed on desk';
            notePeel.disabled = !state.stickyDraft.trim() || state.stickyNotes.length >= 50;
          }
        });
        notePad.open = !mobile.matches;

        const fontInput = document.getElementById('editorFontSize');
        const moveHandle = document.getElementById('textMoveHandle');
        let selectedText = null;
        function textSizes(element) {
          return [element, ...element.querySelectorAll(':scope > .zh, :scope > .en')];
        }
        function applyFontSize(element) {
          const nodes = textSizes(element);
          nodes.forEach(node => node.style.removeProperty('font-size'));
          const value = state.fontSizes[element.dataset.editKey];
          if (!value || !element.getClientRects().length) return;
          const base = parseFloat(getComputedStyle(nodes[1] || element).fontSize);
          const sizes = nodes.map(node => parseFloat(getComputedStyle(node).fontSize));
          nodes.forEach((node, index) => { node.style.fontSize = `${(sizes[index] * value / base).toFixed(2)}px`; });
        }
        function updateMoveHandle() {
          const rect = selectedText?.getBoundingClientRect();
          const visible = Boolean(editing && rect?.width && rect.height && getComputedStyle(selectedText).visibility === "visible"
            && rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth);
          moveHandle.hidden = !visible;
          if (!visible) return;
          const x = rect.left >= 39 ? rect.left - 37 : rect.right + 5;
          moveHandle.style.left = `${Math.max(4, Math.min(innerWidth - 36, x))}px`;
          moveHandle.style.top = `${Math.max(4, Math.min(innerHeight - 36, rect.top))}px`;
        }
        function selectText(element) {
          selectedText?.classList.remove('text-is-selected');
          selectedText = element;
          selectedText?.classList.add('text-is-selected');
          fontInput.disabled = !element;
          const first = element && (element.querySelector(':scope > .zh') || element);
          fontInput.value = first ? Math.round(parseFloat(getComputedStyle(first).fontSize)) : '';
          updateMoveHandle();
        }
        function refreshTextSizes() {
          textElements.forEach(element => {
            if (state.fontSizes[element.dataset.editKey]) applyFontSize(element);
          });
          updateMoveHandle();
        }
        const pageObserver = new MutationObserver(refreshTextSizes);
        pageObserver.observe(home, { attributes: true, attributeFilter: ['class', 'hidden'] });
        pageObserver.observe(projectView, { attributes: true, attributeFilter: ['hidden'] });
        projectArticles.forEach(article => pageObserver.observe(article, { attributes: true, attributeFilter: ['hidden'] }));
        spreads.forEach(spread => pageObserver.observe(spread, { attributes: true, attributeFilter: ['class'] }));
        window.addEventListener('resize', refreshTextSizes);
        window.addEventListener('scroll', updateMoveHandle, true);
        function setFontSize(commit = false) {
          if (!selectedText) return;
          const size = fontInput.valueAsNumber;
          const key = selectedText.dataset.editKey;
          if (Number.isFinite(size) && (commit || (size >= 6 && size <= 120))) {
            state.fontSizes[key] = Math.min(120, Math.max(6, Math.round(size)));
          } else if (commit && fontInput.value === '') {
            delete state.fontSizes[key];
          } else {
            return;
          }
          applyFontSize(selectedText);
          if (commit) {
            const first = selectedText.querySelector(':scope > .zh') || selectedText;
            fontInput.value = Math.round(parseFloat(getComputedStyle(first).fontSize));
          }
          updateMoveHandle();
          if (commit) saveNow(); else queueSave();
        }
        fontInput.addEventListener('input', () => setFontSize());
        fontInput.addEventListener('change', () => setFontSize(true));
        fontInput.addEventListener('keydown', event => {
          if (event.key === 'Enter') {
            event.preventDefault();
            setFontSize(true);
            fontInput.blur();
          }
        });
        function textDragDelta(element, dx, dy) {
          if (mobile.matches || !element.closest('#introBook, #book3d')) return { x: dx, y: dy };
          const radians = view.rz * Math.PI / 180;
          const cosine = Math.cos(radians), sine = Math.sin(radians);
          const tilt = Math.cos(view.rx * Math.PI / 180);
          return { x: (dx * cosine + dy * sine / tilt) / view.scale, y: (-dx * sine + dy * cosine / tilt) / view.scale };
        }
        function setMovePosition(element, x, y) {
          const position = { x: Math.max(-2000, Math.min(2000, x)), y: Math.max(-2000, Math.min(2000, y)) };
          element.style.translate = `${position.x}px ${position.y}px`;
          state.positions[element.dataset.moveKey] = position;
        }
        moveHandle.addEventListener('keydown', event => {
          const directions = { ArrowUp: [0, -5], ArrowDown: [0, 5], ArrowLeft: [-5, 0], ArrowRight: [5, 0] };
          const direction = directions[event.key];
          if (!selectedText || !direction) return;
          event.preventDefault();
          event.stopPropagation();
          const base = state.positions[selectedText.dataset.moveKey] || { x: 0, y: 0 };
          setMovePosition(selectedText, base.x + direction[0], base.y + direction[1]);
          updateMoveHandle();
          saveNow();
        });

        const portfolioImages = JSON.parse(document.getElementById('embeddedPortfolioImages').textContent);
        document.querySelectorAll('img[data-portfolio-src]').forEach(image => {
          image.src = portfolioImages[image.dataset.portfolioSrc.split('/').at(-1)];
        });
        applyState();

        function setEditing(value) {
          if (value) {
            stopJournalGestures();
            stopJournalVoice();
          }
          if (!value && document.activeElement?.matches('[data-edit-text]')) document.activeElement.blur();
          if (!value) selectText(null);
          if (value && writingTool) setWritingTool(null);
          editing = value;
          document.body.classList.toggle('is-editing', value);
          bar.hidden = !value;
          toggle.setAttribute('aria-pressed', String(value));
          toggle.textContent = value ? '退出 Exit' : '编辑 Edit';
          textElements.forEach(el => {
            if (value) { el.contentEditable = 'true'; el.spellcheck = true; el.tabIndex = 0; }
            else { el.removeAttribute('contenteditable'); el.removeAttribute('tabindex'); }
          });
          if (!value) {
            selectedLink = null;
            linkButton.disabled = true;
            saveNow();
          } else {
            saveStatus.textContent = state.updatedAt ? '已恢复保存的内容 / Restored saved content' : '修改会自动保存在此浏览器 / Changes save automatically in this browser';
            pageSelect.value = currentProject ? `detail:${currentProject}` : `spread:${spreads[currentSpread].dataset.spread}`;
          }
        }
        toggle.addEventListener('click', () => setEditing(!editing));
        document.getElementById('editorDone').addEventListener('click', () => setEditing(false));

        textElements.forEach(el => {
          el.addEventListener('input', () => {
            if (!editing) return;
            state.text[el.dataset.editKey] = el.innerHTML;
            queueSave();
          });
          el.addEventListener('blur', () => {
            if (!editing) return;
            const clean = sanitizeHTML(el.innerHTML);
            if (el.innerHTML !== clean) el.innerHTML = clean;
            applyFontSize(el);
            state.text[el.dataset.editKey] = clean;
            queueSave();
          });
          el.addEventListener('paste', event => {
            if (!editing) return;
            event.preventDefault();
            const text = event.clipboardData.getData('text/plain');
            document.execCommand('insertText', false, text);
          });
          el.addEventListener('focus', () => {
            selectText(el);
            selectedLink = el.closest('a[href]');
            linkButton.disabled = !selectedLink;
          });
        });

        // In edit mode, normal portfolio actions yield to text, image and layout editing.
        document.addEventListener('click', event => {
          if (event.target.closest('.editor-ui')) return;
          if (editing && Date.now() < suppressClickUntil) { event.preventDefault(); event.stopPropagation(); return; }
          const coverSlot = event.target.closest('[data-cover-photo-slot]');
          if (coverSlot) {
            const index = coverSlot.dataset.coverPhotoSlot;
            const key = `image-coverphoto${index}`;
            if (event.target.closest('.cover-photo-delete')) {
              if (!editing) return;
              event.preventDefault(); event.stopPropagation();
              state.coverPhotoMeta[index] = { ...state.coverPhotoMeta[index], deleted: true };
              delete state.images[key];
              renderCoverPhotos();
              saveStatus.textContent = '照片位已删除，可从工具栏恢复 / Photo slot deleted; restore it from the toolbar';
              saveNow();
              return;
            }
            if (!editing && coverSlot.classList.contains('has-image')) return;
            event.preventDefault(); event.stopPropagation();
            if (!editing) setEditing(true);
            selectedImageKey = key;
            imagePicker.value = '';
            imagePicker.click();
            return;
          }
          const hobbyPhoto = event.target.closest('[data-hobby-photo]');
          if (!editing && !hobbyPhoto) return;
          const image = hobbyPhoto?.querySelector('img') || event.target.closest('img[data-image-key]');
          if (image) {
            event.preventDefault(); event.stopPropagation();
            selectedImageKey = image.dataset.imageKey;
            imagePicker.value = '';
            imagePicker.click();
            return;
          }
          const link = event.target.closest('a[href]');
          if (link) { selectedLink = link; linkButton.disabled = false; }
          const action = event.target.closest('[data-open], [data-go], [data-next], #openBookButton, #closeBook, .zoomable, a');
          if (action) { event.preventDefault(); event.stopPropagation(); }
        }, true);

        // Photos and paper elements can be dragged without destroying their original rotation.
        document.addEventListener('pointerdown', event => {
          if (!editing || event.button !== 0 || event.target.closest('.editor-ui, .cover-photo-delete')) return;
          const text = event.target.closest('[data-edit-text]');
          if (text) { selectText(text); return; }
          const el = event.target.closest('[data-move-key]');
          if (!el) { selectText(null); return; }
          const saved = state.positions[el.dataset.moveKey] || { x: 0, y: 0 };
          moveDrag = { el, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, baseX: saved.x, baseY: saved.y, moved: false };
        }, true);
        moveHandle.addEventListener('pointerdown', event => {
          if (!selectedText || event.button !== 0 || moveDrag) return;
          const saved = state.positions[selectedText.dataset.moveKey] || { x: 0, y: 0 };
          moveDrag = { el: selectedText, capture: moveHandle, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, baseX: saved.x, baseY: saved.y, moved: false };
        });
        document.addEventListener('pointermove', event => {
          if (!editing || !moveDrag || event.pointerId !== moveDrag.pointerId) return;
          const dx = event.clientX - moveDrag.startX, dy = event.clientY - moveDrag.startY;
          if (!moveDrag.moved && Math.hypot(dx, dy) < 7) return;
          if (!moveDrag.moved) {
            moveDrag.moved = true;
            document.body.classList.add('is-moving');
            try { (moveDrag.capture || moveDrag.el).setPointerCapture(event.pointerId); } catch (error) { /* Document listeners still track the pointer. */ }
          }
          event.preventDefault(); event.stopPropagation();
          const delta = textDragDelta(moveDrag.el, dx, dy);
          setMovePosition(moveDrag.el, moveDrag.baseX + delta.x, moveDrag.baseY + delta.y);
          updateMoveHandle();
          queueSave();
        }, true);
        function endMove(event) {
          if (!moveDrag || (event.pointerId !== undefined && event.pointerId !== moveDrag.pointerId)) return;
          if (moveDrag.moved) { suppressClickUntil = Date.now() + 100; saveNow(); }
          moveDrag = null;
          document.body.classList.remove('is-moving');
        }
        document.addEventListener('pointerup', endMove, true);
        document.addEventListener('pointercancel', endMove, true);

        function readFile(file) {
          return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(file);
          });
        }
        async function prepareImage(file) {
          if (!file.type.startsWith('image/')) throw new Error('请选择图片文件');
          if (file.size > 30 * 1024 * 1024) throw new Error('图片不能超过 30MB');
          const source = await readFile(file);
          const image = await new Promise((resolve, reject) => {
            const probe = new Image();
            probe.onload = () => resolve(probe);
            probe.onerror = () => reject(new Error('无法读取这张图片'));
            probe.src = source;
          });
          const maxSide = 1800;
          const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
          const context = canvas.getContext('2d');
          const keepPNG = file.type === 'image/png' && file.size < 1500000;
          if (!keepPNG) { context.fillStyle = '#fff'; context.fillRect(0, 0, canvas.width, canvas.height); }
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          return canvas.toDataURL(keepPNG ? 'image/png' : 'image/jpeg', .87);
        }
        imagePicker.addEventListener('change', async () => {
          const file = imagePicker.files[0];
          if (!file || !selectedImageKey) return;
          const targetImageKey = selectedImageKey;
          saveStatus.textContent = '正在处理图片… Processing image…';
          try {
            const source = await prepareImage(file);
            const coverMatch = /^image-coverphoto([01])$/.exec(targetImageKey);
            if (coverMatch) {
              const dimensions = await measureImage(source);
              state.coverPhotoMeta[coverMatch[1]] = { deleted: false, ratio: dimensions.width / dimensions.height };
            }
            state.images[targetImageKey] = source;
            imageElements.filter(img => img.dataset.imageKey === targetImageKey).forEach(img => { img.src = source; });
            renderCoverPhotos();
            await saveNow();
          } catch (error) { saveStatus.textContent = error.message || '图片替换失败，请重试 / Image replacement failed'; }
        });

        document.getElementById('editorRestoreCoverPhotos').addEventListener('click', () => {
          ['0', '1'].forEach(index => {
            state.coverPhotoMeta[index] = { ...state.coverPhotoMeta[index], deleted: false };
          });
          renderCoverPhotos();
          saveStatus.textContent = '两个封面照片位已显示，点击空白位上传 / Both cover photo slots are visible; click an empty slot to upload';
          saveNow();
        });

        linkButton.addEventListener('click', () => {
          if (!selectedLink) return;
          const value = window.prompt('输入完整链接（https://… 或 mailto:…）', state.links[selectedLink.dataset.linkKey] || selectedLink.href);
          if (value === null) return;
          const href = value.trim();
          if (!/^(https?:\/\/|mailto:)/i.test(href)) { saveStatus.textContent = '链接需以 https://、http:// 或 mailto: 开头 / Link must start with https://, http:// or mailto:'; return; }
          state.links[selectedLink.dataset.linkKey] = href;
          selectedLink.href = href;
          queueSave();
        });

        function revealSpread(index) {
          if (currentProject) { location.hash = '#/'; showHome(); }
          if (!bookOpen) {
            bookOpen = true; coverAnimating = false;
            introBook.hidden = true; introBook.inert = true;
            home.classList.remove('is-closed', 'is-opening', 'is-closing');
            home.classList.add('is-open');
            book3d.inert = false; book3d.removeAttribute('aria-hidden');
          }
          currentSpread = index;
          spreads[index].scrollTop = 0;
          updateSpreadUI();
        }
        pageSelect.addEventListener('change', () => {
          selectText(null);
          const [type, value] = pageSelect.value.split(':');
          if (type === 'detail') {
            if (currentProject === value) showProject(value); else openProject(value);
          } else revealSpread(spreadIndexById.get(value));
        });
        openButton.addEventListener('click', () => {
          if (currentProject) { location.hash = '#/'; showHome(); }
          if (bookOpen) closeRealBook(); else openRealBook();
          setTimeout(() => { openButton.textContent = bookOpen ? '合上手账 Close' : '打开手账 Open'; }, 1550);
        });

        function download(content, type, filename) {
          const url = URL.createObjectURL(new Blob([content], { type }));
          const anchor = document.createElement('a');
          anchor.className = 'editor-ui';
          anchor.href = url; anchor.download = filename;
          document.body.appendChild(anchor); anchor.click(); anchor.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1500);
        }
        document.getElementById('editorExportHTML').addEventListener('click', async () => {
          const json = JSON.stringify(state).replace(/</g, '\\u003c');
          const pattern = /(<script id="embeddedPortfolioState"[^>]*>)[\s\S]*?(<\/script>)/;
          if (!pattern.test(originalHTML)) { saveStatus.textContent = '导出失败，请使用备份功能 / Export failed; please use Backup'; return; }
          let output = originalHTML.replace(pattern, (match, start, end) => start + json + end);
          // The modular VS Code version must re-inline its CSS and JS for standalone export.
          try {
            if (/<link\b[^>]*data-source-style[^>]*>/i.test(output) && /<script\b[^>]*data-source-script[^>]*>\s*<\/script>/i.test(output)) {
              const files = await Promise.all([fetch('styles.css'), fetch('main.js')]);
              if (files.some(response => !response.ok)) throw new Error('Source file unavailable');
              const [css, script] = await Promise.all(files.map(response => response.text()));
              output = output.replace(/<link\b[^>]*data-source-style[^>]*>/i, () => '<style>' + css + '</style>');
              output = output.replace(/<script\b[^>]*data-source-script[^>]*>\s*<\/script>/i, () => '<script>' + script + '<' + '/script>');
            }
          } catch (error) {
            saveStatus.textContent = '请通过 Live Server 打开网页后再导出 / Open via a local server to export';
            return;
          }
          download(output, 'text/html;charset=utf-8', 'Tang-Qianqian-Portfolio-edited.html');
          saveStatus.textContent = '已导出独立网页 / Exported a standalone page';
        });
        document.getElementById('editorBackup').addEventListener('click', () => {
          download(JSON.stringify(state, null, 2), 'application/json;charset=utf-8', 'field-notes-content-backup.json');
          saveStatus.textContent = '内容备份已导出 / Content backup exported';
        });
        document.getElementById('editorImport').addEventListener('click', () => { statePicker.value = ''; statePicker.click(); });
        statePicker.addEventListener('change', async () => {
          const file = statePicker.files[0];
          if (!file) return;
          try {
            const imported = normalizeState(JSON.parse(await file.text()));
            if (!window.confirm('导入会替换当前浏览器中的编辑内容，是否继续？')) return;
            state = imported;
            await saveNow();
            location.reload();
          } catch (error) { saveStatus.textContent = '备份文件无法读取，请选择本网页导出的 JSON 文件 / Cannot read backup; choose a JSON file exported by this page'; }
        });
        document.getElementById('editorReset').addEventListener('click', async () => {
          if (!window.confirm('确定清除此浏览器中的全部修改，恢复作品集原始内容吗？建议先导出备份。')) return;
          state = blankState();
          try { localStorage.removeItem(META_KEY); } catch (error) { /* Ignore unavailable storage. */ }
          await saveNow();
          location.reload();
        });
        window.addEventListener('beforeunload', () => {
          if (saveTimer === null) return;
          try { state.updatedAt = Date.now(); localStorage.setItem(META_KEY, JSON.stringify(localSnapshot())); } catch (error) { /* Best-effort local save. */ }
        });
      }

      applyBilingualCopy();
      initEditor();
      initJournalAudio();
      initJournalGestures();
      initJournalVoice();
      initDrawingTools();
      initFloatingInks();
      updateSpreadUI();
      applyView();
      route();
    })();
  