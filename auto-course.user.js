// ==UserScript==
// @name         网课自动刷课助手 - 学习通/雨课堂/智慧树
// @namespace    http://tampermonkey.net/
// @version      2.0.0
// @description  支持学习通、雨课堂、智慧树三大平台。功能：强制倍速(2x~32x)、自动连播、智能答题(题库API+AI+搜索引擎三层兜底)、公式规范输出、自动提交。
// @author       AutoCourse
// @match        *://*.chaoxing.com/*
// @match        *://*.yuketang.cn/*
// @match        *://*.yuketang.com/*
// @match        *://*.zhihuishu.com/*
// @match        *://*.icourse163.org/*
// @match        *://*.xuetangx.com/*
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_xmlhttpRequest
// @grant        GM_registerMenuCommand
// @grant        unsafeWindow
// @connect      *
// @run-at       document-start
// ==/UserScript==

(function() {
    'use strict';

    // ==================== 配置区域 ====================
    const CONFIG = {
        // 题库API配置（支持多个题库源，按优先级尝试）
        questionAPIs: [
            {
                name: '题库A',
                url: 'https://api.example.com/search',
                method: 'GET',
                paramName: 'question',
                responseParser: (res) => res.data?.answer || res.answer
            }
        ],
        // AI答题配置（当题库无结果时调用）
        aiConfig: {
            enabled: true,
            // 使用免费的AI接口，可替换为你自己的API Key
            apiUrl: 'https://apihub.agnes-ai.com/v1/chat/completions',
            apiKey: 'sk-WixLdNtuQ8d989hjiXQRLCiqvcWHUsDQQpUrjXmQGFsRDiKb', // Agnes AI API Key
            model: 'agnes-2.0-flash'
        },
        // 搜索引擎配置（最后一层兜底）
        searchConfig: {
            enabled: true,
            engines: ['https://www.bing.com/search?q=', 'https://www.baidu.com/s?wd=']
        },
        // 倍速配置
        speedLevels: [2, 4, 8, 16, 32],
        defaultSpeed: 16,
        // 答题正确率目标
        targetAccuracy: 0.95,
        // 自动提交延迟（模拟人工思考时间，毫秒）
        submitDelay: { min: 3000, max: 8000 },
        // 大题处理：只写最终答案，不写解析过程
        skipAnalysisForBigQuestions: true,
        // 公式输出规范：手写风格
        formulaStyle: 'handwritten'
    };

    // ==================== 平台检测 ====================
    const Platform = {
        CHAOXING: 'chaoxing',
        YUKETANG: 'yuketang',
        ZHIHUISHU: 'zhihuishu',
        MOOC: 'mooc',
        XUETANG: 'xuetang',
        UNKNOWN: 'unknown'
    };

    function detectPlatform() {
        const host = location.hostname;
        if (host.includes('chaoxing.com')) return Platform.CHAOXING;
        if (host.includes('yuketang.cn') || host.includes('yuketang.com')) return Platform.YUKETANG;
        if (host.includes('zhihuishu.com')) return Platform.ZHIHUISHU;
        if (host.includes('icourse163.org')) return Platform.MOOC;
        if (host.includes('xuetangx.com')) return Platform.XUETANG;
        return Platform.UNKNOWN;
    }

    const currentPlatform = detectPlatform();

    // ==================== 日志工具 ====================
    const Logger = {
        prefix: '[刷课助手]',
        log: (...args) => console.log(`%c${Logger.prefix}`, 'color: #4CAF50; font-weight: bold;', ...args),
        warn: (...args) => console.warn(`%c${Logger.prefix}`, 'color: #FF9800; font-weight: bold;', ...args),
        error: (...args) => console.error(`%c${Logger.prefix}`, 'color: #F44336; font-weight: bold;', ...args),
        info: (...args) => console.info(`%c${Logger.prefix}`, 'color: #2196F3; font-weight: bold;', ...args)
    };

    // ==================== UI控制面板 ====================
    class ControlPanel {
        constructor() {
            this.panel = null;
            this.isVisible = true;
            this.currentSpeed = CONFIG.defaultSpeed;
            this.isRunning = false;
            this.createPanel();
        }

        createPanel() {
            const panel = document.createElement('div');
            panel.id = 'auto-course-panel';
            panel.style.cssText = `
                position: fixed;
                top: 80px;
                right: 20px;
                width: 280px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                border-radius: 16px;
                padding: 20px;
                color: white;
                font-family: 'Microsoft YaHei', sans-serif;
                z-index: 999999;
                box-shadow: 0 10px 40px rgba(0,0,0,0.3);
                transition: transform 0.3s ease;
            `;

            panel.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:15px;">
                    <h3 style="margin:0;font-size:16px;">🎓 刷课助手</h3>
                    <span id="acp-platform" style="font-size:12px;opacity:0.8;background:rgba(255,255,255,0.2);padding:2px 8px;border-radius:10px;">${currentPlatform}</span>
                </div>
                
                <div style="margin-bottom:15px;">
                    <label style="font-size:13px;display:block;margin-bottom:8px;">⚡ 播放倍速</label>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;" id="acp-speed-buttons">
                        ${CONFIG.speedLevels.map(s => `
                            <button data-speed="${s}" style="
                                padding:6px 14px;
                                border:none;
                                border-radius:8px;
                                background:${s === CONFIG.defaultSpeed ? '#FFD700' : 'rgba(255,255,255,0.2)'};
                                color:${s === CONFIG.defaultSpeed ? '#333' : 'white'};
                                cursor:pointer;
                                font-weight:bold;
                                font-size:13px;
                                transition:all 0.2s;
                            ">${s}x</button>
                        `).join('')}
                    </div>
                </div>
                
                <div style="margin-bottom:15px;">
                    <label style="font-size:13px;display:block;margin-bottom:8px;">🎯 功能开关</label>
                    <div style="display:flex;flex-direction:column;gap:8px;">
                        <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;">
                            <input type="checkbox" id="acp-auto-play" checked style="width:16px;height:16px;">
                            <span>自动连播下一集</span>
                        </label>
                        <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;">
                            <input type="checkbox" id="acp-auto-answer" checked style="width:16px;height:16px;">
                            <span>自动答题</span>
                        </label>
                        <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;">
                            <input type="checkbox" id="acp-auto-submit" checked style="width:16px;height:16px;">
                            <span>自动提交</span>
                        </label>
                        <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;">
                            <input type="checkbox" id="acp-skip-analysis" checked style="width:16px;height:16px;">
                            <span>大题只写答案(无解析)</span>
                        </label>
                    </div>
                </div>
                
                <div style="margin-bottom:15px;">
                    <label style="font-size:13px;display:block;margin-bottom:8px;">🤖 AI配置</label>
                    <input type="text" id="acp-ai-key" placeholder="填入AI API Key(可选)" style="
                        width:100%;
                        padding:8px 12px;
                        border:none;
                        border-radius:8px;
                        background:rgba(255,255,255,0.15);
                        color:white;
                        font-size:12px;
                        outline:none;
                        box-sizing:border-box;
                    ">
                </div>
                
                <button id="acp-toggle-btn" style="
                    width:100%;
                    padding:12px;
                    border:none;
                    border-radius:10px;
                    background:#00C853;
                    color:white;
                    font-size:15px;
                    font-weight:bold;
                    cursor:pointer;
                    transition:all 0.3s;
                ">▶ 开始刷课</button>
                
                <div id="acp-status" style="margin-top:12px;font-size:12px;opacity:0.9;text-align:center;">
                    状态: 等待启动
                </div>
                
                <div id="acp-log" style="margin-top:10px;padding:8px;background:rgba(0,0,0,0.2);border-radius:8px;font-size:11px;max-height:80px;overflow-y:auto;word-break:break-all;">
                </div>
            `;

            document.body.appendChild(panel);
            this.panel = panel;
            this.bindEvents();
            this.makeDraggable(panel);
        }

        bindEvents() {
            // 倍速按钮
            this.panel.querySelectorAll('#acp-speed-buttons button').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const speed = parseFloat(e.target.dataset.speed);
                    this.setSpeed(speed);
                });
            });

            // 启动/停止按钮
            const toggleBtn = this.panel.querySelector('#acp-toggle-btn');
            toggleBtn.addEventListener('click', () => {
                if (this.isRunning) {
                    this.stop();
                } else {
                    this.start();
                }
            });

            // AI Key保存
            const aiKeyInput = this.panel.querySelector('#acp-ai-key');
            const savedKey = GM_getValue('ai_api_key', '');
            if (savedKey) aiKeyInput.value = savedKey;
            aiKeyInput.addEventListener('change', (e) => {
                GM_setValue('ai_api_key', e.target.value);
                CONFIG.aiConfig.apiKey = e.target.value;
            });
        }

        makeDraggable(element) {
            let isDragging = false;
            let startX, startY, startLeft, startTop;

            const header = element.querySelector('h3').parentElement;
            header.style.cursor = 'move';

            header.addEventListener('mousedown', (e) => {
                isDragging = true;
                startX = e.clientX;
                startY = e.clientY;
                startLeft = element.offsetLeft;
                startTop = element.offsetTop;
                element.style.transition = 'none';
            });

            document.addEventListener('mousemove', (e) => {
                if (!isDragging) return;
                const dx = e.clientX - startX;
                const dy = e.clientY - startY;
                element.style.left = (startLeft + dx) + 'px';
                element.style.top = (startTop + dy) + 'px';
                element.style.right = 'auto';
            });

            document.addEventListener('mouseup', () => {
                isDragging = false;
                element.style.transition = 'transform 0.3s ease';
            });
        }

        setSpeed(speed) {
            this.currentSpeed = speed;
            this.panel.querySelectorAll('#acp-speed-buttons button').forEach(btn => {
                const btnSpeed = parseFloat(btn.dataset.speed);
                if (btnSpeed === speed) {
                    btn.style.background = '#FFD700';
                    btn.style.color = '#333';
                } else {
                    btn.style.background = 'rgba(255,255,255,0.2)';
                    btn.style.color = 'white';
                }
            });
            Logger.info(`倍速设置为 ${speed}x`);
            this.log(`倍速: ${speed}x`);

            // 立即应用到当前视频
            VideoController.setPlaybackRate(speed);
        }

        start() {
            this.isRunning = true;
            const btn = this.panel.querySelector('#acp-toggle-btn');
            btn.textContent = '⏹ 停止刷课';
            btn.style.background = '#FF5252';
            this.updateStatus('运行中...');
            Logger.log('刷课助手已启动');

            // 启动各模块
            VideoController.init();
            AnswerEngine.init();
        }

        stop() {
            this.isRunning = false;
            const btn = this.panel.querySelector('#acp-toggle-btn');
            btn.textContent = '▶ 开始刷课';
            btn.style.background = '#00C853';
            this.updateStatus('已停止');
            Logger.log('刷课助手已停止');
        }

        updateStatus(text) {
            this.panel.querySelector('#acp-status').textContent = `状态: ${text}`;
        }

        log(text) {
            const logDiv = this.panel.querySelector('#acp-log');
            const time = new Date().toLocaleTimeString();
            logDiv.innerHTML = `<div>[${time}] ${text}</div>` + logDiv.innerHTML;
            // 限制日志行数
            const lines = logDiv.querySelectorAll('div');
            if (lines.length > 20) {
                for (let i = 20; i < lines.length; i++) {
                    lines[i].remove();
                }
            }
        }

        getSettings() {
            return {
                speed: this.currentSpeed,
                autoPlay: this.panel.querySelector('#acp-auto-play').checked,
                autoAnswer: this.panel.querySelector('#acp-auto-answer').checked,
                autoSubmit: this.panel.querySelector('#acp-auto-submit').checked,
                skipAnalysis: this.panel.querySelector('#acp-skip-analysis').checked
            };
        }
    }

    // ==================== 视频控制器 ====================
    class VideoControllerClass {
        constructor() {
            this.video = null;
            this.observer = null;
            this.checkInterval = null;
        }

        init() {
            this.findVideo();
            this.startMonitoring();
        }

        findVideo() {
            // 多平台视频元素选择器
            const selectors = [
                'video',
                '#video',
                'video[ preload ]',
                '.video-js video',
                '.vjs-tech',
                '#player_html5_api',
                '.xt_video_player video',
                // 雨课堂相关选择器
                '.ykt-player video',
                '.rain-player video',
                '.ytk-player video',
                '[class*="player"] video',
                '[class*="video"] video',
                // 通用iframe内的视频
                'iframe video',
                // shadow DOM内的视频
                'video[class*="html5"]'
            ];

            for (const selector of selectors) {
                try {
                    const video = document.querySelector(selector);
                    if (video && video.offsetWidth > 0) {
                        this.video = video;
                        Logger.log(`找到视频元素: ${selector}`);
                        this.setupVideo(video);
                        return;
                    }
                } catch (e) {}
            }

            // 如果没找到，继续监听DOM变化
            if (!this.video) {
                this.observeForVideo();
            }
        }

        observeForVideo() {
            const observer = new MutationObserver(() => {
                const video = document.querySelector('video');
                if (video && video !== this.video && video.offsetWidth > 0) {
                    this.video = video;
                    this.setupVideo(video);
                    observer.disconnect();
                }
            });
            observer.observe(document.body, { childList: true, subtree: true });
        }

        setupVideo(video) {
            // 强制倍速
            const settings = controlPanel.getSettings();
            this.setPlaybackRate(settings.speed);

            // 雨课堂特殊处理：尝试获取播放器实例
            this.setupYuketangPlayer(video);

            // 监听视频结束
            video.addEventListener('ended', () => {
                Logger.log('视频播放结束');
                controlPanel.log('视频结束，准备跳转');
                if (settings.autoPlay) {
                    setTimeout(() => this.nextVideo(), 2000);
                }
            });

            // 监听时间更新，检测是否卡在最后
            video.addEventListener('timeupdate', () => {
                if (video.duration && video.currentTime >= video.duration - 1) {
                    Logger.log('视频即将结束');
                }
            });

            // 自动播放（有些平台会暂停）
            video.addEventListener('pause', () => {
                if (controlPanel.isRunning && !video.ended) {
                    setTimeout(() => video.play().catch(() => {}), 500);
                }
            });

            // 静音（避免打扰）
            video.muted = true;

            // 移除平台倍速限制
            this.removeSpeedLimit(video);
        }

        setPlaybackRate(rate) {
            const video = this.video || document.querySelector('video');
            if (!video) return;

            try {
                // 方法1: 直接设置
                video.playbackRate = rate;
                Logger.log(`直接设置 playbackRate = ${rate}`);

                // 方法2: 通过属性描述符强制设置（对抗平台重置）
                Object.defineProperty(video, 'playbackRate', {
                    get: () => rate,
                    set: (newRate) => {
                        Logger.warn(`平台试图重置倍速: ${newRate} → 强制改为 ${rate}`);
                        return rate;
                    },
                    configurable: true
                });

                // 方法3: 劫持 setAttribute（有些平台用这个设置倍速）
                const originalSetAttr = video.setAttribute.bind(video);
                video.setAttribute = (name, value) => {
                    if (name === 'playbackRate' || name === 'data-playback-rate') {
                        Logger.warn(`拦截 setAttribute: ${name}=${value}`);
                        return originalSetAttr('playbackRate', rate.toString());
                    }
                    return originalSetAttr(name, value);
                };

                // 方法4: 劫持平台的ratechange事件
                video.addEventListener('ratechange', (e) => {
                    if (video.playbackRate !== rate) {
                        video.playbackRate = rate;
                        Logger.log(`ratechange事件强制重置为 ${rate}x`);
                    }
                });

                // 方法5: 定时强制设置（对抗平台脚本，每500ms检查一次）
                if (this.speedInterval) clearInterval(this.speedInterval);
                this.speedInterval = setInterval(() => {
                    if (!controlPanel.isRunning) {
                        clearInterval(this.speedInterval);
                        return;
                    }
                    if (video && !video.paused && video.playbackRate !== rate) {
                        video.playbackRate = rate;
                        Logger.log(`定时强制设置: ${rate}x`);
                    }
                }, 500);

                // 方法6: 雨课堂专用 - 直接调用播放器API（如果有）
                this.applyYuketangRate(video, rate);

                // 方法7: 尝试点击页面上的倍速按钮设置
                this.clickSpeedButton(rate);

                Logger.info(`倍速已设置为 ${rate}x`);
                controlPanel.log(`倍速: ${rate}x`);
            } catch (e) {
                Logger.error('设置倍速失败:', e);
            }
        }

        // 雨课堂专用倍速设置
        setupYuketangPlayer(video) {
            if (currentPlatform !== Platform.YUKETANG) return;

            try {
                // 雨课堂播放器可能在父元素上
                const container = video.closest('[class*="player"], [class*="Player"]');
                if (container) {
                    Logger.log('找到雨课堂播放器容器');

                    // 查找是否有原生倍速控制
                    const speedBtn = container.querySelector('[class*="speed"], [class*="rate"], [class*="Speed"]');
                    if (speedBtn) {
                        speedBtn.addEventListener('click', () => {
                            // 用户点击了倍速按钮，脚本自动恢复
                            setTimeout(() => {
                                const settings = controlPanel.getSettings();
                                this.setPlaybackRate(settings.speed);
                            }, 100);
                        });
                    }
                }

                // 尝试获取window上的播放器实例
                const playerInstances = window.frames;
                for (let i = 0; i < playerInstances.length; i++) {
                    try {
                        const frame = playerInstances[i];
                        if (frame.videoElement || frame.player) {
                            Logger.log(`找到iframe播放器实例: ${i}`);
                        }
                    } catch (e) {}
                }
            } catch (e) {
                Logger.warn('雨课堂播放器适配出错:', e);
            }
        }

        // 应用雨课堂倍速
        applyYuketangRate(video, rate) {
            try {
                // 方法1: 通过 video 对象
                if (video.setPlaybackRate) {
                    video.setPlaybackRate(rate);
                }

                // 方法2: 通过父容器查找播放器实例
                const container = video.parentElement;
                if (container) {
                    // 尝试向上查找
                    for (let i = 0; i < 5; i++) {
                        const parent = container.parentElement;
                        if (!parent) break;

                        // 查找可能的播放器方法
                        const possibleMethods = [
                            'setPlaybackRate', 'setRate', 'setSpeed',
                            'changeRate', 'updateRate', 'applyRate'
                        ];

                        for (const method of possibleMethods) {
                            if (parent[method]) {
                                try {
                                    parent[method](rate);
                                    Logger.log(`通过 ${method} 设置倍速成功`);
                                } catch (e) {}
                            }
                        }

                        // 查找data属性
                        const dataset = parent.dataset || {};
                        if (dataset.playbackRate || dataset.rate || dataset.speed) {
                            parent.dataset.playbackRate = rate;
                            parent.dataset.rate = rate;
                            parent.dataset.speed = rate;
                        }
                    }
                }
            } catch (e) {
                Logger.warn('applyYuketangRate 出错:', e);
            }
        }

        // 点击页面上的倍速按钮
        clickSpeedButton(rate) {
            try {
                // 查找页面上的倍速按钮
                const speedSelectors = [
                    '[class*="speed"]',
                    '[class*="rate"]',
                    '[class*="Speed"]',
                    '[class*="Rate"]',
                    '[title*="倍速"]',
                    '[title*="速度"]',
                    'button[class*="speed"]',
                    '.playbackRate'
                ];

                for (const selector of speedSelectors) {
                    const btn = document.querySelector(selector);
                    if (btn) {
                        // 点击打开倍速菜单
                        btn.click();
                        setTimeout(() => {
                            // 查找对应倍速的选项
                            const rateOptions = document.querySelectorAll('[class*="option"], [class*="menu"], li');
                            for (const opt of rateOptions) {
                                const text = opt.textContent;
                                if (text && text.includes(rate.toString())) {
                                    opt.click();
                                    Logger.log(`点击倍速选项: ${rate}x`);
                                    return;
                                }
                            }
                        }, 100);
                    }
                }
            } catch (e) {}
        }

        removeSpeedLimit(video) {
            // 学习通等平台会限制最大倍速，需要移除限制
            try {
                // 移除video.js等播放器的倍速限制
                if (window.videojs) {
                    const players = window.videojs.getPlayers();
                    Object.values(players).forEach(player => {
                        if (player.tech_) {
                            player.tech_.setPlaybackRate = function(r) {
                                this.el().playbackRate = r;
                            };
                        }
                    });
                }

                // 劫持平台的setPlaybackRate方法
                const originalSetRate = video.setPlaybackRate;
                if (originalSetRate) {
                    video.setPlaybackRate = function(rate) {
                        return originalSetRate.call(this, rate);
                    };
                }
            } catch (e) {
                Logger.warn('移除倍速限制时出错:', e);
            }
        }

        nextVideo() {
            Logger.log('尝试跳转到下一集');
            controlPanel.log('跳转下一集...');

            const platform = currentPlatform;
            let nextBtn = null;

            // 学习通
            if (platform === Platform.CHAOXING) {
                nextBtn = document.querySelector('.next_btn, .nextButton, #nextBtn, [title="下一个"]');
                // 或者通过课程目录找下一节
                if (!nextBtn) {
                    const current = document.querySelector('.currents, .active');
                    if (current) {
                        const next = current.nextElementSibling;
                        if (next) next.click();
                    }
                }
            }
            // 雨课堂
            else if (platform === Platform.YUKETANG) {
                nextBtn = document.querySelector('.next-video, .next-btn, [class*="next"]');
            }
            // 智慧树
            else if (platform === Platform.ZHIHUISHU) {
                nextBtn = document.querySelector('.next_lesson, .nextLesson, #nextLesson');
            }

            if (nextBtn) {
                nextBtn.click();
                Logger.log('已点击下一集按钮');
                controlPanel.log('已跳转下一集');
            } else {
                Logger.warn('未找到下一集按钮');
                controlPanel.log('未找到下一集按钮');
            }
        }

        startMonitoring() {
            // 定期检查视频状态
            this.checkInterval = setInterval(() => {
                if (!controlPanel.isRunning) return;

                const video = document.querySelector('video');
                if (video && video !== this.video) {
                    this.video = video;
                    this.setupVideo(video);
                }

                // 如果视频暂停了且没结束，自动播放
                if (video && video.paused && !video.ended && controlPanel.getSettings().autoPlay) {
                    video.play().catch(() => {});
                }
            }, 3000);
        }
    }

    // ==================== 答题引擎 ====================
    class AnswerEngineClass {
        constructor() {
            this.isAnswering = false;
            this.answerCache = new Map(); // 缓存答案
        }

        init() {
            this.startMonitoring();
        }

        startMonitoring() {
            // 监听页面变化，检测是否有题目出现
            const observer = new MutationObserver(() => {
                if (!controlPanel.isRunning) return;
                if (this.isAnswering) return;

                const questions = this.findQuestions();
                if (questions.length > 0) {
                    this.handleQuestions(questions);
                }
            });

            observer.observe(document.body, { childList: true, subtree: true });

            // 定时检查（有些平台题目是iframe加载的）
            setInterval(() => {
                if (!controlPanel.isRunning) return;
                if (this.isAnswering) return;

                const questions = this.findQuestions();
                if (questions.length > 0) {
                    this.handleQuestions(questions);
                }
            }, 2000);
        }

        findQuestions() {
            const platform = currentPlatform;
            let questions = [];

            // 学习通
            if (platform === Platform.CHAOXING) {
                questions = document.querySelectorAll('.TiMu, .question, .Zy_TItle, .white');
            }
            // 雨课堂
            else if (platform === Platform.YUKETANG) {
                questions = document.querySelectorAll('.problem-item, .question-item, .question-wrapper');
            }
            // 智慧树
            else if (platform === Platform.ZHIHUISHU) {
                questions = document.querySelectorAll('.question, .topic-item, .exam-question');
            }

            return Array.from(questions).filter(q => {
                // 过滤已回答的题目
                return !q.dataset.answered;
            });
        }

        async handleQuestions(questions) {
            if (!controlPanel.getSettings().autoAnswer) return;

            this.isAnswering = true;
            Logger.log(`发现 ${questions.length} 道题目`);
            controlPanel.log(`发现 ${questions.length} 道题`);

            for (const question of questions) {
                await this.answerQuestion(question);
                // 每道题间隔随机时间，模拟人工
                await this.randomDelay(1000, 3000);
            }

            // 自动提交
            if (controlPanel.getSettings().autoSubmit) {
                await this.randomDelay(CONFIG.submitDelay.min, CONFIG.submitDelay.max);
                this.submitAnswers();
            }

            this.isAnswering = false;
        }

        async answerQuestion(questionElement) {
            try {
                // 提取题目信息
                const questionData = this.extractQuestion(questionElement);
                if (!questionData) return;

                Logger.log(`题目: ${questionData.text.substring(0, 50)}...`);
                controlPanel.log(`正在答题: ${questionData.type}`);

                // 检查缓存
                const cacheKey = this.hashQuestion(questionData.text);
                if (this.answerCache.has(cacheKey)) {
                    const cachedAnswer = this.answerCache.get(cacheKey);
                    Logger.log('使用缓存答案');
                    this.fillAnswer(questionElement, questionData, cachedAnswer);
                    return;
                }

                // 三层搜索获取答案
                let answer = null;

                // 第一层：题库API
                answer = await this.queryQuestionAPI(questionData);
                if (answer) {
                    Logger.log('从题库API获取到答案');
                }

                // 第二层：AI生成
                if (!answer && CONFIG.aiConfig.enabled && CONFIG.aiConfig.apiKey) {
                    answer = await this.queryAI(questionData);
                    if (answer) {
                        Logger.log('从AI获取到答案');
                    }
                }

                // 第三层：搜索引擎
                if (!answer && CONFIG.searchConfig.enabled) {
                    answer = await this.querySearchEngine(questionData);
                    if (answer) {
                        Logger.log('从搜索引擎获取到答案');
                    }
                }

                if (answer) {
                    // 缓存答案
                    this.answerCache.set(cacheKey, answer);
                    this.fillAnswer(questionElement, questionData, answer);
                } else {
                    Logger.warn('未找到答案，跳过此题');
                    controlPanel.log('未找到答案');
                }

                questionElement.dataset.answered = 'true';

            } catch (e) {
                Logger.error('答题出错:', e);
            }
        }

        extractQuestion(element) {
            const platform = currentPlatform;
            let text = '';
            let type = 'unknown';
            let options = [];

            try {
                // 学习通
                if (platform === Platform.CHAOXING) {
                    const titleEl = element.querySelector('.Zy_TItle .fl, .TiMu .Zy_TItle, .title');
                    text = titleEl ? titleEl.innerText.trim() : element.innerText.substring(0, 200);

                    // 判断题型
                    if (element.querySelector('.Zy_ulTop')) type = 'single_choice';
                    else if (element.querySelector('.Zy_ulBot')) type = 'multiple_choice';
                    else if (element.querySelector('textarea, .blank')) type = 'fill_blank';
                    else if (element.querySelector('.Py_answer')) type = 'judgment';
                    else type = 'essay'; // 大题

                    // 提取选项
                    const optionEls = element.querySelectorAll('.Zy_ulTop li, .Zy_ulBot li');
                    options = Array.from(optionEls).map(el => el.innerText.trim());
                }
                // 雨课堂
                else if (platform === Platform.YUKETANG) {
                    const titleEl = element.querySelector('.problem-title, .question-title');
                    text = titleEl ? titleEl.innerText.trim() : element.innerText.substring(0, 200);

                    if (element.querySelector('.single-choice')) type = 'single_choice';
                    else if (element.querySelector('.multiple-choice')) type = 'multiple_choice';
                    else if (element.querySelector('.fill-blank')) type = 'fill_blank';
                    else type = 'essay';

                    const optionEls = element.querySelectorAll('.option-item');
                    options = Array.from(optionEls).map(el => el.innerText.trim());
                }
                // 智慧树
                else if (platform === Platform.ZHIHUISHU) {
                    const titleEl = element.querySelector('.topic-title, .question-title');
                    text = titleEl ? titleEl.innerText.trim() : element.innerText.substring(0, 200);

                    if (element.querySelector('.radio')) type = 'single_choice';
                    else if (element.querySelector('.checkbox')) type = 'multiple_choice';
                    else type = 'essay';

                    const optionEls = element.querySelectorAll('.option');
                    options = Array.from(optionEls).map(el => el.innerText.trim());
                }

                // 清理题目文本
                text = this.cleanQuestionText(text);

                return { text, type, options, element };
            } catch (e) {
                Logger.error('提取题目失败:', e);
                return null;
            }
        }

        cleanQuestionText(text) {
            // 去除多余空格、换行，保留关键内容
            return text
                .replace(/\s+/g, ' ')
                .replace(/\[.*?\]/g, '')
                .replace(/\(.*?\)/g, '')
                .trim();
        }

        hashQuestion(text) {
            // 简单的哈希函数用于缓存
            let hash = 0;
            for (let i = 0; i < text.length; i++) {
                const char = text.charCodeAt(i);
                hash = ((hash << 5) - hash) + char;
                hash = hash & hash;
            }
            return hash.toString();
        }

        async queryQuestionAPI(questionData) {
            for (const api of CONFIG.questionAPIs) {
                try {
                    const url = `${api.url}?${api.paramName}=${encodeURIComponent(questionData.text)}`;
                    const response = await this.httpRequest(url, api.method);
                    const answer = api.responseParser(response);
                    if (answer) return answer;
                } catch (e) {
                    Logger.warn(`题库API ${api.name} 请求失败:`, e);
                }
            }
            return null;
        }

        async queryAI(questionData) {
            try {
                const apiKey = CONFIG.aiConfig.apiKey || GM_getValue('ai_api_key', '');
                if (!apiKey) return null;

                const prompt = this.buildAIPrompt(questionData);

                const response = await this.httpRequest(CONFIG.aiConfig.apiUrl, 'POST', {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                }, JSON.stringify({
                    model: CONFIG.aiConfig.model,
                    messages: [
                        {
                            role: 'system',
                            content: '你是一个专业的答题助手。请根据题目直接给出答案，不要解释过程。如果是选择题，只回复选项字母（如A、B、C、D）。如果是填空题，只回复填空内容。如果是大题，只给出最终答案，不要写解析步骤。'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: 0.3,
                    max_tokens: 500
                }));

                const answer = response.choices?.[0]?.message?.content;
                return answer ? this.cleanAIAnswer(answer) : null;
            } catch (e) {
                Logger.warn('AI查询失败:', e);
                return null;
            }
        }

        buildAIPrompt(questionData) {
            let prompt = `题目：${questionData.text}\n`;
            if (questionData.options.length > 0) {
                prompt += '选项：\n';
                questionData.options.forEach((opt, i) => {
                    prompt += `${String.fromCharCode(65 + i)}. ${opt}\n`;
                });
            }
            prompt += `题型：${questionData.type}\n`;
            prompt += '请直接给出答案，不要解释。';
            return prompt;
        }

        cleanAIAnswer(answer) {
            // 清理AI回答，提取关键答案
            return answer
                .replace(/^(答案是|答案为|正确答案是|选|选择)/, '')
                .replace(/[。.]$/, '')
                .trim();
        }

        async querySearchEngine(questionData) {
            try {
                const query = encodeURIComponent(questionData.text.substring(0, 100));
                const searchUrl = CONFIG.searchConfig.engines[0] + query;

                // 通过GM_xmlhttpRequest跨域请求
                const html = await new Promise((resolve, reject) => {
                    GM_xmlhttpRequest({
                        method: 'GET',
                        url: searchUrl,
                        onload: (response) => resolve(response.responseText),
                        onerror: reject
                    });
                });

                // 简单的答案提取逻辑（从搜索结果中提取）
                const answer = this.extractFromSearchResult(html, questionData);
                return answer;
            } catch (e) {
                Logger.warn('搜索引擎查询失败:', e);
                return null;
            }
        }

        extractFromSearchResult(html, questionData) {
            // 从搜索结果HTML中提取可能的答案
            // 这是一个简化版本，实际可能需要更复杂的解析
            const textContent = html.replace(/<[^>]+>/g, ' ');

            if (questionData.type === 'single_choice' || questionData.type === 'multiple_choice') {
                // 尝试匹配选项字母
                for (let i = 0; i < questionData.options.length; i++) {
                    const letter = String.fromCharCode(65 + i);
                    const pattern = new RegExp(`答案[是为]?\\s*[:：]?\\s*${letter}[^a-zA-Z]`, 'i');
                    if (pattern.test(textContent)) {
                        return letter;
                    }
                }
            }

            return null;
        }

        fillAnswer(element, questionData, answer) {
            try {
                const platform = currentPlatform;

                if (questionData.type === 'single_choice') {
                    this.fillSingleChoice(element, answer, questionData.options);
                } else if (questionData.type === 'multiple_choice') {
                    this.fillMultipleChoice(element, answer);
                } else if (questionData.type === 'fill_blank') {
                    this.fillBlank(element, answer);
                } else if (questionData.type === 'judgment') {
                    this.fillJudgment(element, answer);
                } else if (questionData.type === 'essay') {
                    this.fillEssay(element, answer, questionData);
                }

                Logger.log(`已填写答案: ${answer}`);
                controlPanel.log(`已填答案: ${answer.substring(0, 30)}`);

            } catch (e) {
                Logger.error('填写答案失败:', e);
            }
        }

        fillSingleChoice(element, answer, options) {
            // 答案可能是字母或选项文本
            const answerUpper = answer.toUpperCase().trim();
            const index = answerUpper.charCodeAt(0) - 65; // A=0, B=1, ...

            let targetOption = null;

            if (index >= 0 && index < options.length) {
                // 通过索引找选项元素
                const optionEls = element.querySelectorAll('li, .option, .option-item');
                if (optionEls[index]) {
                    targetOption = optionEls[index];
                }
            }

            // 如果没找到，尝试通过文本匹配
            if (!targetOption) {
                const optionEls = element.querySelectorAll('li, .option, .option-item');
                for (const el of optionEls) {
                    if (el.innerText.includes(answer)) {
                        targetOption = el;
                        break;
                    }
                }
            }

            if (targetOption) {
                // 点击选项
                const radio = targetOption.querySelector('input[type="radio"], .radio');
                if (radio) {
                    radio.click();
                    radio.checked = true;
                } else {
                    targetOption.click();
                }
            }
        }

        fillMultipleChoice(element, answer) {
            // 多选答案可能是 "AB"、"A,B"、"A B" 等形式
            const answers = answer.split(/[,，\s]+/);
            const optionEls = element.querySelectorAll('li, .option, .option-item');

            answers.forEach(ans => {
                const index = ans.toUpperCase().charCodeAt(0) - 65;
                if (index >= 0 && index < optionEls.length) {
                    const checkbox = optionEls[index].querySelector('input[type="checkbox"], .checkbox');
                    if (checkbox) {
                        checkbox.click();
                        checkbox.checked = true;
                    } else {
                        optionEls[index].click();
                    }
                }
            });
        }

        fillBlank(element, answer) {
            const inputs = element.querySelectorAll('input[type="text"], textarea, .blank');
            const answers = answer.split(/[,，;；]/);

            inputs.forEach((input, i) => {
                if (answers[i]) {
                    input.value = answers[i].trim();
                    input.dispatchEvent(new Event('input', { bubbles: true }));
                    input.dispatchEvent(new Event('change', { bubbles: true }));
                }
            });
        }

        fillJudgment(element, answer) {
            const isTrue = /^(正确|对|是|√|T|True|Yes)/i.test(answer);
            const options = element.querySelectorAll('li, .option');

            options.forEach(opt => {
                const text = opt.innerText;
                if ((isTrue && /(正确|对|是|√)/.test(text)) ||
                    (!isTrue && /(错误|错|否|×)/.test(text))) {
                    const radio = opt.querySelector('input[type="radio"]');
                    if (radio) {
                        radio.click();
                        radio.checked = true;
                    } else {
                        opt.click();
                    }
                }
            });
        }

        fillEssay(element, answer, questionData) {
            // 大题处理：只写最终答案，不写解析
            const textarea = element.querySelector('textarea, .essay-input, .answer-area');
            if (!textarea) return;

            let finalAnswer = answer;

            // 如果答案包含解析，尝试提取最终答案
            if (CONFIG.skipAnalysisForBigQuestions) {
                // 移除常见的解析标记
                finalAnswer = answer
                    .replace(/解[：:]/g, '')
                    .replace(/解析[：:]/g, '')
                    .replace(/答[：:]/g, '')
                    .replace(/步骤[：:]/g, '')
                    .replace(/过程[：:]/g, '');

                // 取最后一行或最后一段作为最终答案
                const lines = finalAnswer.split('\n').filter(l => l.trim());
                if (lines.length > 1) {
                    // 尝试找到结论性语句
                    const conclusionKeywords = ['综上', '因此', '所以', '答案', '结果为', '得'];
                    for (let i = lines.length - 1; i >= 0; i--) {
                        if (conclusionKeywords.some(kw => lines[i].includes(kw))) {
                            finalAnswer = lines[i];
                            break;
                        }
                    }
                    // 如果没找到关键词，取最后一行
                    if (finalAnswer === answer) {
                        finalAnswer = lines[lines.length - 1];
                    }
                }
            }

            // 公式格式化处理
            finalAnswer = this.formatFormula(finalAnswer);

            textarea.value = finalAnswer;
            textarea.dispatchEvent(new Event('input', { bubbles: true }));
            textarea.dispatchEvent(new Event('change', { bubbles: true }));
        }

        formatFormula(text) {
            // 将LaTeX公式转换为学生手写规范格式
            // 例如: $x^2$ → x², $\frac{a}{b}$ → a/b

            let formatted = text;

            // 处理上下标
            formatted = formatted.replace(/\^\{([^}]+)\}/g, (match, p1) => {
                // 转换为Unicode上标
                const superscripts = {
                    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
                    '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
                    '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
                    'a': 'ᵃ', 'b': 'ᵇ', 'c': 'ᶜ', 'd': 'ᵈ', 'e': 'ᵉ',
                    'f': 'ᶠ', 'g': 'ᵍ', 'h': 'ʰ', 'i': 'ⁱ', 'j': 'ʲ',
                    'k': 'ᵏ', 'l': 'ˡ', 'm': 'ᵐ', 'n': 'ⁿ', 'o': 'ᵒ',
                    'p': 'ᵖ', 'r': 'ʳ', 's': 'ˢ', 't': 'ᵗ', 'u': 'ᵘ',
                    'v': 'ᵛ', 'w': 'ʷ', 'x': 'ˣ', 'y': 'ʸ', 'z': 'ᶻ'
                };
                return p1.split('').map(c => superscripts[c] || c).join('');
            });

            // 处理下标
            formatted = formatted.replace(/_\{([^}]+)\}/g, (match, p1) => {
                const subscripts = {
                    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
                    '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
                    '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎',
                    'a': 'ₐ', 'e': 'ₑ', 'h': 'ₕ', 'i': 'ᵢ', 'j': 'ⱼ',
                    'k': 'ₖ', 'l': 'ₗ', 'm': 'ₘ', 'n': 'ₙ', 'o': 'ₒ',
                    'p': 'ₚ', 'r': 'ᵣ', 's': 'ₛ', 't': 'ₜ', 'u': 'ᵤ',
                    'v': 'ᵥ', 'x': 'ₓ'
                };
                return p1.split('').map(c => subscripts[c] || c).join('');
            });

            // 处理分数
            formatted = formatted.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1/$2');

            // 处理根号
            formatted = formatted.replace(/\\sqrt\{([^}]+)\}/g, '√$1');
            formatted = formatted.replace(/\\sqrt\[(\d+)\]\{([^}]+)\}/g, '$1√$2');

            // 处理希腊字母
            const greekLetters = {
                '\\alpha': 'α', '\\beta': 'β', '\\gamma': 'γ', '\\delta': 'δ',
                '\\epsilon': 'ε', '\\zeta': 'ζ', '\\eta': 'η', '\\theta': 'θ',
                '\\iota': 'ι', '\\kappa': 'κ', '\\lambda': 'λ', '\\mu': 'μ',
                '\\nu': 'ν', '\\xi': 'ξ', '\\pi': 'π', '\\rho': 'ρ',
                '\\sigma': 'σ', '\\tau': 'τ', '\\upsilon': 'υ', '\\phi': 'φ',
                '\\chi': 'χ', '\\psi': 'ψ', '\\omega': 'ω',
                '\\Delta': 'Δ', '\\Sigma': 'Σ', '\\Pi': 'Π', '\\Omega': 'Ω'
            };
            for (const [latex, unicode] of Object.entries(greekLetters)) {
                formatted = formatted.replace(new RegExp(latex, 'g'), unicode);
            }

            // 处理常用数学符号
            const mathSymbols = {
                '\\times': '×', '\\div': '÷', '\\pm': '±', '\\cdot': '·',
                '\\leq': '≤', '\\geq': '≥', '\\neq': '≠', '\\approx': '≈',
                '\\infty': '∞', '\\partial': '∂', '\\int': '∫', '\\sum': 'Σ',
                '\\prod': '∏', '\\rightarrow': '→', '\\leftarrow': '←',
                '\\Rightarrow': '⇒', '\\Leftrightarrow': '⇔',
                '\\in': '∈', '\\notin': '∉', '\\subset': '⊂', '\\supset': '⊃',
                '\\cup': '∪', '\\cap': '∩', '\\emptyset': '∅',
                '\\forall': '∀', '\\exists': '∃', '\\nabla': '∇',
                '\\angle': '∠', '\\perp': '⊥', '\\parallel': '∥',
                '\\sim': '∼', '\\cong': '≅', '\\propto': '∝'
            };
            for (const [latex, unicode] of Object.entries(mathSymbols)) {
                formatted = formatted.replace(new RegExp(latex, 'g'), unicode);
            }

            // 移除剩余的LaTeX标记
            formatted = formatted.replace(/\\/g, '');
            formatted = formatted.replace(/\$\$?/g, '');
            formatted = formatted.replace(/\{([^}]+)\}/g, '$1');

            return formatted;
        }

        submitAnswers() {
            Logger.log('尝试提交答案');
            controlPanel.log('正在提交...');

            const platform = currentPlatform;
            let submitBtn = null;

            // 学习通
            if (platform === Platform.CHAOXING) {
                submitBtn = document.querySelector('.Btn_blue_1, .submitBtn, #submit, [value="提交"]');
            }
            // 雨课堂
            else if (platform === Platform.YUKETANG) {
                submitBtn = document.querySelector('.submit-btn, .submit, [class*="submit"]');
            }
            // 智慧树
            else if (platform === Platform.ZHIHUISHU) {
                submitBtn = document.querySelector('.submit-btn, .save-btn, [class*="submit"]');
            }

            if (submitBtn) {
                submitBtn.click();
                Logger.log('已点击提交按钮');
                controlPanel.log('已提交');
            } else {
                Logger.warn('未找到提交按钮');
                controlPanel.log('未找到提交按钮');
            }
        }

        randomDelay(min, max) {
            const delay = Math.floor(Math.random() * (max - min + 1)) + min;
            return new Promise(resolve => setTimeout(resolve, delay));
        }

        httpRequest(url, method = 'GET', headers = {}, data = null) {
            return new Promise((resolve, reject) => {
                GM_xmlhttpRequest({
                    method: method,
                    url: url,
                    headers: headers,
                    data: data,
                    onload: (response) => {
                        try {
                            const json = JSON.parse(response.responseText);
                            resolve(json);
                        } catch {
                            resolve(response.responseText);
                        }
                    },
                    onerror: reject,
                    ontimeout: reject
                });
            });
        }
    }

    // ==================== 防检测模块 ====================
    class AntiDetection {
        static init() {
            // 隐藏脚本特征
            this.hideTampermonkey();
            // 模拟正常用户行为
            this.simulateHumanBehavior();
        }

        static hideTampermonkey() {
            // 删除或修改可能暴露脚本存在的全局变量
            const keysToHide = ['GM', 'GM_info', 'GM_setValue', 'GM_getValue', 'GM_xmlhttpRequest'];
            keysToHide.forEach(key => {
                try {
                    Object.defineProperty(window, key, {
                        get: () => undefined,
                        configurable: false
                    });
                } catch (e) {}
            });
        }

        static simulateHumanBehavior() {
            // 随机滚动页面
            setInterval(() => {
                if (!controlPanel.isRunning) return;
                if (Math.random() > 0.7) {
                    window.scrollBy(0, Math.random() * 100 - 50);
                }
            }, 10000);

            // 随机鼠标移动（通过事件模拟）
            document.addEventListener('mousemove', () => {
                window.lastMouseMove = Date.now();
            });
        }
    }

    // ==================== 初始化 ====================
    let controlPanel;
    let videoController;
    let answerEngine;

    function init() {
        Logger.log('刷课助手加载中...');
        Logger.log(`检测到平台: ${currentPlatform}`);

        // 等待页面加载完成
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', startApp);
        } else {
            startApp();
        }
    }

    function startApp() {
        controlPanel = new ControlPanel();
        videoController = new VideoControllerClass();
        answerEngine = new AnswerEngineClass();

        AntiDetection.init();

        Logger.log('刷课助手已加载完成');
        controlPanel.log('加载完成，点击开始');
    }

    // 启动
    init();

})();
