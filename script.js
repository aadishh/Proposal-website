/**
 * Romantic Date Proposal Engine
 * Premium Interaction Architecture (No Libraries)
 */

// --- STATE ARCHITECTURE ---
const DATE_FLOW_STATE = {
    currentStep: 1,
    noAttempts: 0,
    selections: {
        date: null,
        time: null,
        food: [],
        dessert: null,
        drink: null,
        activity: [],
        music: null,
        message: ""
    },
    audioMuted: false
};

// --- AUDIO SYNTHESIS SYSTEM (Web Audio API Alternative to external audio dependencies) ---
const AudioEngine = {
    ctx: null,
    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    },
    playTone(freq, type, duration, gainStart) {
        if (DATE_FLOW_STATE.audioMuted) return;
        this.init();
        try {
            const osc = this.ctx.createOscillator();
            const gainNode = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            gainNode.gain.setValueAtTime(gainStart, this.ctx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
            osc.connect(gainNode);
            gainNode.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch (e) { console.warn("Audio Context blocked or uninitialized"); }
    },
    hover() { this.playTone(400, 'sine', 0.08, 0.05); },
    select() { this.playTone(600, 'triangle', 0.15, 0.1); },
    success() {
        const now = this.ctx ? this.ctx.currentTime : 0;
        this.playTone(523.25, 'sine', 0.15, 0.15); // C5
        setTimeout(() => this.playTone(659.25, 'sine', 0.15, 0.15), 100); // E5
        setTimeout(() => this.playTone(783.99, 'sine', 0.3, 0.2), 200); // G5
    },
    celebrate() {
        setInterval(() => {
            if(DATE_FLOW_STATE.currentStep === 10 && !DATE_FLOW_STATE.audioMuted) {
                const f = 400 + Math.random() * 600;
                this.playTone(f, 'sine', 0.2, 0.05);
            }
        }, 600);
    }
};

// --- RICH PARTICLE ENGINE (HTML5 Canvas Render pipeline) ---
const CanvasBackground = {
    canvas: null, ctx: null, particles: [], activeCelebration: false,
    init() {
        this.canvas = document.getElementById('particleCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        for (let i = 0; i < 45; i++) {
            this.particles.push(this.createParticle(false));
        }
        this.loop();
    },
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    },
    createParticle(isExplosion = false, x, y) {
        return {
            x: isExplosion ? x : Math.random() * this.canvas.width,
            y: isExplosion ? y : Math.random() * this.canvas.height,
            size: Math.random() * (isExplosion ? 6 : 3) + 1,
            speedX: isExplosion ? (Math.random() - 0.5) * 12 : (Math.random() - 0.5) * 0.8,
            speedY: isExplosion ? (Math.random() - 0.5) * 12 : -0.3 - Math.random() * 0.8,
            alpha: 1,
            isHeart: Math.random() > 0.4,
            hue: Math.random() > 0.5 ? 340 : 270, // Pink or Purple
            decay: Math.random() * 0.015 + 0.005
        };
    },
    triggerExplosion() {
        this.activeCelebration = true;
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        for (let i = 0; i < 120; i++) {
            this.particles.push(this.createParticle(true, centerX, centerY));
        }
    },
    loop() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Spawn Ambient ambient particles
        if (this.particles.length < 50 && !this.activeCelebration) {
            this.particles.push(this.createParticle(false, 0, this.canvas.height));
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.speedX;
            p.y += p.speedY;
            if (this.activeCelebration) p.alpha -= p.decay;

            this.ctx.save();
            this.ctx.globalAlpha = p.alpha;
            this.ctx.fillStyle = `hsla(${p.hue}, 90%, 65%, ${p.alpha})`;

            if (p.isHeart) {
                this.drawHeart(p.x, p.y, p.size);
            } else {
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                this.ctx.fill();
            }
            this.ctx.restore();

            // Boundaries clean pipeline
            if (p.y < -20 || p.alpha <= 0 || p.x < -20 || p.x > this.canvas.width + 20) {
                this.particles.splice(i, 1);
            }
        }
        requestAnimationFrame(() => this.loop());
    },
    drawHeart(x, y, size) {
        this.ctx.beginPath();
        this.ctx.moveTo(x, y + size / 4);
        this.ctx.quadraticCurveTo(x, y, x + size / 2, y);
        this.ctx.quadraticCurveTo(x + size, y, x + size, y + size / 3);
        this.ctx.quadraticCurveTo(x + size, y + size * 2 / 3, x + size / 2, y + size);
        this.ctx.quadraticCurveTo(x, y + size * 2 / 3, x, y + size / 3);
        this.ctx.fill();
    }
};

// --- THE EVASIVE "NO" BUTTON ENGINE ---
const EvasiveNoButton = {
    button: null,
    messages: {
        1: "Nope 😜",
        3: "You almost got me 😂",
        6: "Still trying?",
        10: "I think YES is easier ❤️",
        15: "Destiny cannot be avoided 😌",
        20: "I'll keep running forever 😆"
    },
    init(btnElement) {
        this.button = btnElement;
        
        // Dynamic avoidance trigger map
        ['mouseenter', 'mousemove', 'touchstart'].forEach(evt => {
            this.button.addEventListener(evt, (e) => this.evade(e));
        });
    },
    evade(e) {
        DATE_FLOW_STATE.noAttempts++;
        AudioEngine.hover();
        this.updateMessage();

        const padding = 120; 
        const winW = window.innerWidth;
        const winH = window.innerHeight;

        // Generate dynamic target bounds avoiding boundaries
        let randomX = Math.random() * (winW - padding * 2) + padding;
        let randomY = Math.random() * (winH - padding * 2) + padding;

        // Generate dynamic physics transform variations
        const randomRotation = (Math.random() - 0.5) * 40; 
        const randomScale = 0.85 + Math.random() * 0.3;

        // Break parent constraint model securely
        this.button.style.position = 'fixed';
        this.button.style.left = `0px`;
        this.button.style.top = `0px`;
        this.button.style.transform = `translate3d(${randomX}px, ${randomY}px, 0) rotate(${randomRotation}deg) scale(${randomScale})`;
    },
    updateMessage() {
        const msgContainer = document.getElementById('noMessage');
        const count = DATE_FLOW_STATE.noAttempts;
        if (this.messages[count]) {
            msgContainer.innerText = this.messages[count];
            msgContainer.classList.remove('animate-pulse');
            void msgContainer.offsetWidth; // Force DOM flow reflow
            msgContainer.classList.add('animate-pulse');
        }
    }
};

// --- INTERACTIVE SYSTEM CALENDAR (Vanillajs Engine) ---
const GlassCalendar = {
    currentDate: new Date(),
    selectedDate: null,
    init() {
        document.getElementById('prevMonth').addEventListener('click', () => this.changeMonth(-1));
        document.getElementById('nextMonth').addEventListener('click', () => this.changeMonth(1));
        this.render();
    },
    changeMonth(dir) {
        this.currentDate.setMonth(this.currentDate.getMonth() + dir);
        this.render();
    },
    render() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        document.getElementById('currentMonthYear').innerText = `${monthNames[month]} ${year}`;

        const firstDayIndex = new Date(year, month, 1).getDay();
        const totalDays = new Date(year, month + 1, 0).getDate();
        const today = new Date();
        today.setHours(0,0,0,0);

        const daysContainer = document.getElementById('calendarDays');
        daysContainer.innerHTML = '';

        // Pads empty calendar cells
        for (let i = 0; i < firstDayIndex; i++) {
            const emptyCell = document.createElement('div');
            emptyCell.classList.add('empty');
            daysContainer.appendChild(emptyCell);
        }

        // Populates historical/future day system maps
        for (let day = 1; day <= totalDays; day++) {
            const dayCell = document.createElement('div');
            dayCell.innerText = day;
            dayCell.classList.add('day-num');

            const cellDate = new Date(year, month, day);
            if (cellDate < today) {
                dayCell.classList.add('disabled');
            } else {
                dayCell.addEventListener('click', () => this.selectDate(dayCell, cellDate));
                if (this.selectedDate && cellDate.getTime() === this.selectedDate.getTime()) {
                    dayCell.classList.add('selected');
                }
            }
            daysContainer.appendChild(dayCell);
        }
    },
    selectDate(element, dateObj) {
        AudioEngine.select();
        document.querySelectorAll('.calendar-days .day-num').forEach(el => el.classList.remove('selected'));
        element.classList.add('selected');
        this.selectedDate = dateObj;
        DATE_FLOW_STATE.selections.date = dateObj.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        document.getElementById('toStep3').disabled = false;
    }
};

// --- WORKFLOW NAVIGATION & LOGIC CORES ---
const FlowController = {
    init() {
        this.bindCardSelections();
        this.bindTextareaEngine();
        this.bindActionButtons();
        this.initParallaxAndGlow();
        this.initGlobalControls();
    },
    navigateTo(stepNumber) {
        const currentStepEl = document.querySelector('.step-card.active');
        const nextStepEl = document.getElementById(`step${stepNumber}`);
        
        // Execute smooth fade-out phase on current card state cleanly
        if (currentStepEl) {
            currentStepEl.classList.remove('active');
            // Hide element from view tree stream completely after transition concludes
            setTimeout(() => {
                currentStepEl.style.display = 'none';
                
                // Mount new card state one by one natively
                if (nextStepEl) {
                    nextStepEl.style.display = 'block';
                    // Force display reflow to guarantee sequential transform transition applies cleanly
                    void nextStepEl.offsetWidth;
                    nextStepEl.classList.add('active');
                }
            }, 400); 
        } else {
            if (nextStepEl) {
                nextStepEl.style.display = 'block';
                nextStepEl.classList.add('active');
            }
        }
        
        DATE_FLOW_STATE.currentStep = stepNumber;
        
        // Progress bar synchronization logic
        const progressionPct = ((stepNumber - 1) / 9) * 100;
        const pBar = document.getElementById('progressBar');
        pBar.style.width = `${progressionPct}%`;
        pBar.parentElement.setAttribute('aria-valuenow', Math.round(progressionPct));

        if (stepNumber === 10) {
            this.compileSummaryData();
            this.saveSubmission();
        }
    },
    async saveSubmission() {
        const s = DATE_FLOW_STATE.selections;
        try {
            const res = await fetch('/api/submissions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    date: s.date,
                    time: s.time,
                    food: s.food,
                    dessert: s.dessert,
                    drink: s.drink,
                    activity: s.activity,
                    music: s.music,
                    message: s.message,
                    noAttempts: DATE_FLOW_STATE.noAttempts
                })
            });
            if (!res.ok) throw new Error('Save failed');
        } catch (e) {
            console.warn('Could not save itinerary to database:', e);
        }
    },
    bindCardSelections() {
        document.querySelectorAll('.selection-card').forEach(card => {
            card.addEventListener('click', () => {
                AudioEngine.select();
                const type = card.dataset.type;
                const value = card.dataset.value;
                const isMulti = card.classList.contains('multi');

                if (isMulti) {
                    card.classList.toggle('selected');
                    const arrayRef = DATE_FLOW_STATE.selections[type];
                    if (card.classList.contains('selected')) {
                        arrayRef.push(value);
                    } else {
                        DATE_FLOW_STATE.selections[type] = arrayRef.filter(item => item !== value);
                    }
                    // Evaluate state to pass dynamic validation flags
                    document.getElementById(`toStep${parseInt(card.closest('.step-card').dataset.step) + 1}`).disabled = (DATE_FLOW_STATE.selections[type].length === 0);
                } else {
                    card.closest('.card-grid').querySelectorAll('.selection-card').forEach(el => el.classList.remove('selected'));
                    card.classList.add('selected');
                    DATE_FLOW_STATE.selections[type] = value;
                    document.getElementById(`toStep${parseInt(card.closest('.step-card').dataset.step) + 1}`).disabled = false;
                }
            });
        });
    },
    bindTextareaEngine() {
        const textarea = document.getElementById('loveMessage');
        const counter = document.getElementById('charCount');
        textarea.addEventListener('input', (e) => {
            const currentLen = e.target.value.length;
            counter.innerText = currentLen;
            DATE_FLOW_STATE.selections.message = e.target.value;
        });
    },
    bindActionButtons() {
        // Step 1 Success Sequence Hook
        document.getElementById('yesBtn').addEventListener('click', () => {
            AudioEngine.success();
            CanvasBackground.triggerExplosion();
            
            // Screen Flash Visual Emulation
            const flash = document.createElement('div');
            flash.classList.add('screen-flash');
            document.body.appendChild(flash);
            setTimeout(() => flash.style.opacity = '1', 10);
            setTimeout(() => flash.style.opacity = '0', 400);
            setTimeout(() => flash.remove(), 900);

            setTimeout(() => this.navigateTo(2), 1000);
        });

        // Pipeline progression linear step routing mappings
        for (let s = 2; s <= 9; s++) {
            const nextBtn = document.getElementById(`toStep${s+1}`);
            if(nextBtn) {
                nextBtn.addEventListener('click', () => this.navigateTo(s + 1));
            }
        }

        // Restart configuration engine map
        document.getElementById('restartBtn').addEventListener('click', () => {
            window.location.reload();
        });

        // Print/Screenshot fallback sequence
        document.getElementById('downloadPlan').addEventListener('click', () => {
            window.print();
        });
    },
    compileSummaryData() {
        const s = DATE_FLOW_STATE.selections;
        document.getElementById('summaryDate').innerText = s.date || '-';
        document.getElementById('summaryTime').innerText = s.time || '-';
        document.getElementById('summaryFood').innerText = s.food.join(', ') || '-';
        document.getElementById('summaryDessert').innerText = s.dessert || '-';
        document.getElementById('summaryDrink').innerText = s.drink || '-';
        document.getElementById('summaryActivity').innerText = s.activity.join(', ') || '-';
        document.getElementById('summaryMusic').innerText = s.music || '-';
        document.getElementById('summaryMessage').innerText = s.message.trim() || 'No custom message added.';
        
        // Initialize high frequency loop logic for terminal visual effects
        CanvasBackground.activeCelebration = true;
        setInterval(() => {
            CanvasBackground.particles.push(CanvasBackground.createParticle(true, Math.random() * window.innerWidth, window.innerHeight + 20));
        }, 120);
        AudioEngine.celebrate();
    },
    initParallaxAndGlow() {
        const glow = document.getElementById('cursorGlow');
        window.addEventListener('mousemove', (e) => {
            glow.style.left = `${e.clientX}px`;
            glow.style.top = `${e.clientY}px`;
            
            // Premium Parallax Effect across Active Card Elements
            const activeCard = document.querySelector('.step-card.active .glass-card');
            if (activeCard) {
                const xOffset = (window.innerWidth / 2 - e.clientX) / 45;
                const yOffset = (window.innerHeight / 2 - e.clientY) / 45;
                activeCard.style.transform = `rotateY(${xOffset}deg) rotateX(${-yOffset}deg)`;
            }
        });
    },
    initGlobalControls() {
        document.getElementById('themeToggle').addEventListener('click', () => {
            document.body.classList.toggle('light-theme');
            document.body.classList.toggle('dark-theme');
            AudioEngine.hover();
        });
        document.getElementById('muteToggle').addEventListener('click', (e) => {
            DATE_FLOW_STATE.audioMuted = !DATE_FLOW_STATE.audioMuted;
            e.target.innerText = DATE_FLOW_STATE.audioMuted ? "🔇" : "🔊";
        });
    }
};

// --- ENTRY SYSTEM DEPLOYMENT ---
document.addEventListener('DOMContentLoaded', () => {
    CanvasBackground.init();
    EvasiveNoButton.init(document.getElementById('noBtn'));
    GlassCalendar.init();
    FlowController.init();
    
    // Wire premium micro-interaction sounds across standard button interactions natively
    document.querySelectorAll('button, .selection-card').forEach(elem => {
        elem.addEventListener('mouseenter', () => AudioEngine.hover());
    });
});