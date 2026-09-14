document.addEventListener('DOMContentLoaded', () => {
    initAwgeMasterExperience();
});
window.initAwgeMasterExperience = initAwgeMasterExperience;

/* ==========================================================================
   AWGE RETRO CRT TV & DESKTOP OS LOGIC (ASAP ROCKY / AWGE AESTHETIC)
   ========================================================================== */

function initAwgeMasterExperience() {
    // DOM Elements
    const landingScreen = document.getElementById('landing-screen');
    const desktopScreen = document.getElementById('desktop-screen');
    const landingStaticCanvas = document.getElementById('tv-static-canvas');
    const desktopStaticCanvas = document.getElementById('desktop-static-canvas');
    const halftoneCanvas = document.getElementById('halftone-logo-canvas');
    const startButton = document.getElementById('landing-start-button');
    const standbyBtn = document.getElementById('awge-standby-btn');

    let landingStaticAnimId = null;
    let desktopStaticAnimId = null;
    let isDesktopActive = false;
    let threeIconsInitialized = false;

    // 1. Audio Synthesizer (Retro CRT Zaps & Chimes)
    const playSound = (type = 'zap') => {
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            const ctx = new AudioCtx();
            const now = ctx.currentTime;

            if (type === 'zap') {
                // CRT Channel Switch / Degauss zap
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(820, now);
                osc.frequency.exponentialRampToValueAtTime(50, now + 0.4);

                gain.gain.setValueAtTime(0.2, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.42);

                // Sub thump
                const sub = ctx.createOscillator();
                const subGain = ctx.createGain();
                sub.type = 'sine';
                sub.frequency.setValueAtTime(120, now);
                sub.frequency.exponentialRampToValueAtTime(25, now + 0.28);
                subGain.gain.setValueAtTime(0.35, now);
                subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
                sub.connect(subGain);
                subGain.connect(ctx.destination);
                sub.start(now);
                sub.stop(now + 0.3);
            } else if (type === 'select') {
                // Retro arcade menu select beep
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'square';
                osc.frequency.setValueAtTime(520, now);
                osc.frequency.setValueAtTime(880, now + 0.06);
                gain.gain.setValueAtTime(0.12, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.17);
            } else if (type === 'close') {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(380, now);
                osc.frequency.exponentialRampToValueAtTime(140, now + 0.12);
                gain.gain.setValueAtTime(0.15, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.13);
            }
        } catch (e) {
            console.debug('Audio note:', e);
        }
    };
    window.awgePlaySound = playSound;

    // 2. Halftone Logo Canvas Renderer ("CHRISTIAN'S PORTFOLIO")
    const renderHalftoneLogo = () => {
        if (!halftoneCanvas) return;
        const ctx = halftoneCanvas.getContext('2d');
        if (!ctx) return;

        const isMobile = window.innerWidth < 640;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const width = isMobile ? 420 : 960;
        const height = isMobile ? 220 : 280;

        halftoneCanvas.width = width * dpr;
        halftoneCanvas.height = height * dpr;
        halftoneCanvas.style.width = `${width}px`;
        halftoneCanvas.style.height = `${height}px`;

        ctx.scale(dpr, dpr);

        const offCanvas = document.createElement('canvas');
        offCanvas.width = width;
        offCanvas.height = height;
        const offCtx = offCanvas.getContext('2d');
        if (!offCtx) return;

        offCtx.fillStyle = '#ffffff';
        offCtx.fillRect(0, 0, width, height);

        offCtx.fillStyle = '#000000';
        offCtx.textAlign = 'center';
        offCtx.textBaseline = 'middle';

        const fontSizeTop = isMobile ? 44 : 88;
        const fontSizeBtm = isMobile ? 38 : 76;

        try {
            offCtx.letterSpacing = '8px';
        } catch (e) {}

        offCtx.font = `900 ${fontSizeTop}px "Chakra Petch", "Rubik Mono One", "Impact", sans-serif`;
        offCtx.fillText("CHRISTIAN'S", width / 2, height * 0.35);

        offCtx.font = `900 ${fontSizeBtm}px "Chakra Petch", "Rubik Mono One", "Impact", sans-serif`;
        offCtx.fillText("PORTFOLIO", width / 2, height * 0.74);

        const imgData = offCtx.getImageData(0, 0, width, height);
        const data = imgData.data;

        ctx.clearRect(0, 0, width, height);

        const step = isMobile ? 5 : 6;
        const maxRadius = (step / 2) * 1.35;

        for (let y = 0; y < height; y += step) {
            for (let x = 0; x < width; x += step) {
                let brightnessSum = 0;
                let samples = 0;

                for (let dy = 0; dy < step && (y + dy) < height; dy += 2) {
                    for (let dx = 0; dx < step && (x + dx) < width; dx += 2) {
                        const idx = ((y + dy) * width + (x + dx)) * 4;
                        brightnessSum += data[idx];
                        samples++;
                    }
                }

                const darkness = 1 - ((samples > 0 ? brightnessSum / samples : 255) / 255);

                if (darkness > 0.04) {
                    const centerX = x + step / 2;
                    const centerY = y + step / 2;

                    ctx.fillStyle = '#060608';

                    if (darkness > 0.82) {
                        ctx.fillRect(x, y, step + 0.2, step + 0.2);
                    } else {
                        const r = maxRadius * Math.pow(darkness, 0.8);
                        ctx.beginPath();
                        ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
            }
        }

        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
        for (let y = 0; y < height; y += 2.5) {
            ctx.fillRect(0, y, width, 1);
        }
        ctx.globalCompositeOperation = 'source-over';
    };

    if (document.fonts) {
        document.fonts.ready.then(renderHalftoneLogo);
    } else {
        setTimeout(renderHalftoneLogo, 300);
    }

    // 3. Screen 1: Soft White Analog TV Grain Canvas
    const setupLandingStatic = () => {
        if (!landingStaticCanvas) return;
        const ctx = landingStaticCanvas.getContext('2d');
        if (!ctx) return;

        const noiseW = 320;
        const noiseH = 240;
        const noiseCanvas = document.createElement('canvas');
        noiseCanvas.width = noiseW;
        noiseCanvas.height = noiseH;
        const noiseCtx = noiseCanvas.getContext('2d');
        if (!noiseCtx) return;

        const imgData = noiseCtx.createImageData(noiseW, noiseH);
        const buffer = new Uint32Array(imgData.data.buffer);
        const len = buffer.length;

        const renderLandingNoise = () => {
            if (isDesktopActive) return;

            for (let i = 0; i < len; i++) {
                const val = (Math.random() * 45 + 210) | 0;
                buffer[i] = (255 << 24) | (val << 16) | (val << 8) | val;
            }

            noiseCtx.putImageData(imgData, 0, 0);
            ctx.drawImage(noiseCanvas, 0, 0, landingStaticCanvas.width, landingStaticCanvas.height);
            landingStaticAnimId = requestAnimationFrame(renderLandingNoise);
        };

        const resizeLanding = () => {
            landingStaticCanvas.width = window.innerWidth;
            landingStaticCanvas.height = window.innerHeight;
        };

        window.addEventListener('resize', () => {
            resizeLanding();
            renderHalftoneLogo();
        });

        resizeLanding();
        renderLandingNoise();
    };

    setupLandingStatic();

    // 4. Screen 2: Heavier Buzzing Analog Static Canvas (Behind the Desktop Window)
    const setupHeavyDesktopStatic = () => {
        if (!desktopStaticCanvas) return;
        const ctx = desktopStaticCanvas.getContext('2d');
        if (!ctx) return;

        const noiseW = 320;
        const noiseH = 240;
        const noiseCanvas = document.createElement('canvas');
        noiseCanvas.width = noiseW;
        noiseCanvas.height = noiseH;
        const noiseCtx = noiseCanvas.getContext('2d');
        if (!noiseCtx) return;

        const imgData = noiseCtx.createImageData(noiseW, noiseH);
        const buffer = new Uint32Array(imgData.data.buffer);
        const len = buffer.length;
        let frame = 0;

        const renderHeavyNoise = () => {
            if (!isDesktopActive) return;
            frame++;

            // Darker, high-contrast, buzzing TV snow
            for (let i = 0; i < len; i++) {
                const val = (Math.random() * 215 + 30) | 0;
                buffer[i] = (255 << 24) | (val << 16) | (val << 8) | val;
            }

            // Sync tracking glitch bars
            if (frame % 38 < 8) {
                const barY = ((frame * 6) % (noiseH - 16)) | 0;
                for (let y = barY; y < barY + 8; y++) {
                    for (let x = 0; x < noiseW; x++) {
                        const idx = y * noiseW + x;
                        const glitchVal = Math.random() > 0.5 ? 240 : 15;
                        buffer[idx] = (255 << 24) | (glitchVal << 16) | (glitchVal << 8) | glitchVal;
                    }
                }
            }

            noiseCtx.putImageData(imgData, 0, 0);
            ctx.drawImage(noiseCanvas, 0, 0, desktopStaticCanvas.width, desktopStaticCanvas.height);
            desktopStaticAnimId = requestAnimationFrame(renderHeavyNoise);
        };

        const resizeDesktop = () => {
            desktopStaticCanvas.width = window.innerWidth;
            desktopStaticCanvas.height = window.innerHeight;
        };

        window.addEventListener('resize', resizeDesktop);
        resizeDesktop();
        renderHeavyNoise();
    };

    // 5. Procedural 3D Spinning App Icons via Three.js (PS3 / PS1 Retro Aesthetic)
    const init3DIcons = () => {
        if (threeIconsInitialized || typeof THREE === 'undefined') return;
        threeIconsInitialized = true;

        const iconConfigs = [
            { id: 'icon-resume-canvas', type: 'resume', wrapperId: 'btn-resume' },
            { id: 'icon-projects-canvas', type: 'projects', wrapperId: 'btn-projects' },
            { id: 'icon-internships-canvas', type: 'internships', wrapperId: 'btn-internships' },
            { id: 'icon-about-canvas', type: 'about', wrapperId: 'btn-about' },
            { id: 'icon-contact-canvas', type: 'contact', wrapperId: 'btn-contact' }
        ];

        iconConfigs.forEach(cfg => {
            const canvas = document.getElementById(cfg.id);
            if (!canvas) return;

            const width = canvas.clientWidth || 100;
            const height = canvas.clientHeight || 85;

            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
            camera.position.z = 4.2;

            const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
            renderer.setSize(width, height, false);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

            // Lighting (Classic retro flat/lambert shading)
            const ambient = new THREE.AmbientLight(0xffffff, 0.75);
            scene.add(ambient);

            const dirLight = new THREE.DirectionalLight(0xffffff, 0.95);
            dirLight.position.set(3, 4, 5);
            scene.add(dirLight);

            const backLight = new THREE.DirectionalLight(0x7799cc, 0.5);
            backLight.position.set(-3, -2, -3);
            scene.add(backLight);

            // Construct 3D Models
            const group = new THREE.Group();

            if (cfg.type === 'resume') {
                // 3D Paper Sheet with text stripes & gold seal
                const paperMat = new THREE.MeshLambertMaterial({ color: 0xf6f7f9 });
                const paperGeo = new THREE.BoxGeometry(1.6, 2.2, 0.05);
                const paper = new THREE.Mesh(paperGeo, paperMat);
                group.add(paper);

                // Text stripes
                const textMat = new THREE.MeshLambertMaterial({ color: 0x3182ce });
                for (let i = 0; i < 4; i++) {
                    const lineGeo = new THREE.BoxGeometry(1.1, 0.09, 0.07);
                    const line = new THREE.Mesh(lineGeo, textMat);
                    line.position.set(0, 0.65 - i * 0.32, 0.01);
                    group.add(line);
                }

                // Wax Seal
                const sealMat = new THREE.MeshLambertMaterial({ color: 0xd69e02 });
                const sealGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.08, 12);
                const seal = new THREE.Mesh(sealGeo, sealMat);
                seal.rotation.x = Math.PI / 2;
                seal.position.set(0.35, -0.65, 0.02);
                group.add(seal);

                group.rotation.x = 0.2;
            } else if (cfg.type === 'projects') {
                // 3D Retro CRT Computer Monitor + Keyboard
                const caseMat = new THREE.MeshLambertMaterial({ color: 0xd8d4cc });
                const screenMat = new THREE.MeshLambertMaterial({ color: 0x00ccaa, emissive: 0x004433 });

                // Monitor box
                const monitorGeo = new THREE.BoxGeometry(1.9, 1.45, 1.3);
                const monitor = new THREE.Mesh(monitorGeo, caseMat);
                group.add(monitor);

                // Screen face
                const screenGeo = new THREE.BoxGeometry(1.5, 1.1, 0.08);
                const screen = new THREE.Mesh(screenGeo, screenMat);
                screen.position.set(0, 0.05, 0.64);
                group.add(screen);

                // Stand
                const neckGeo = new THREE.CylinderGeometry(0.3, 0.4, 0.3, 10);
                const neck = new THREE.Mesh(neckGeo, caseMat);
                neck.position.set(0, -0.85, 0);
                group.add(neck);

                const baseGeo = new THREE.BoxGeometry(1.4, 0.1, 1.2);
                const base = new THREE.Mesh(baseGeo, caseMat);
                base.position.set(0, -1.02, 0);
                group.add(base);

                group.rotation.x = 0.25;
            } else if (cfg.type === 'about') {
                // 3D Orange Low-Poly "Dude" Avatar (Matching AWGE Reference)
                const orangeMat = new THREE.MeshLambertMaterial({ color: 0xe65c00 });

                // Head
                const headGeo = new THREE.SphereGeometry(0.52, 14, 14);
                const head = new THREE.Mesh(headGeo, orangeMat);
                head.position.set(0, 0.75, 0);
                group.add(head);

                // Torso / Body Pawn
                const bodyGeo = new THREE.CylinderGeometry(0.35, 0.72, 1.3, 14);
                const body = new THREE.Mesh(bodyGeo, orangeMat);
                body.position.set(0, -0.15, 0);
                group.add(body);

                // Base ring
                const ringGeo = new THREE.CylinderGeometry(0.85, 0.85, 0.2, 14);
                const ring = new THREE.Mesh(ringGeo, orangeMat);
                ring.position.set(0, -0.85, 0);
                group.add(ring);

                group.rotation.x = 0.15;
            } else if (cfg.type === 'internships') {
                // 3D Executive Leather Briefcase
                const caseMat = new THREE.MeshLambertMaterial({ color: 0x3d2714 });
                const brassMat = new THREE.MeshLambertMaterial({ color: 0xd4af37 });

                // Briefcase Body
                const caseGeo = new THREE.BoxGeometry(2.1, 1.45, 0.6);
                const caseMesh = new THREE.Mesh(caseGeo, caseMat);
                group.add(caseMesh);

                // Brass Corner Locks
                const lockGeo = new THREE.BoxGeometry(0.18, 0.14, 0.65);
                const lockL = new THREE.Mesh(lockGeo, brassMat);
                lockL.position.set(-0.6, 0.68, 0);
                group.add(lockL);

                const lockR = new THREE.Mesh(lockGeo, brassMat);
                lockR.position.set(0.6, 0.68, 0);
                group.add(lockR);

                // Handle
                const handleGeo = new THREE.TorusGeometry(0.32, 0.07, 8, 14, Math.PI);
                const handle = new THREE.Mesh(handleGeo, brassMat);
                handle.position.set(0, 0.75, 0);
                group.add(handle);

                group.rotation.x = 0.2;
            } else if (cfg.type === 'contact') {
                // 3D 90s Pager / Beeper
                const bodyMat = new THREE.MeshLambertMaterial({ color: 0x1f2024 });
                const lcdMat = new THREE.MeshLambertMaterial({ color: 0x39ff14, emissive: 0x105505 });
                const clipMat = new THREE.MeshLambertMaterial({ color: 0x4a4d55 });

                const bodyGeo = new THREE.BoxGeometry(1.85, 1.25, 0.55);
                const body = new THREE.Mesh(bodyGeo, bodyMat);
                group.add(body);

                // LCD Screen
                const lcdGeo = new THREE.BoxGeometry(1.25, 0.45, 0.05);
                const lcd = new THREE.Mesh(lcdGeo, lcdMat);
                lcd.position.set(0, 0.15, 0.29);
                group.add(lcd);

                // Clip on top
                const clipGeo = new THREE.BoxGeometry(0.4, 0.15, 0.65);
                const clip = new THREE.Mesh(clipGeo, clipMat);
                clip.position.set(-0.55, 0.65, 0);
                group.add(clip);

                group.rotation.x = 0.25;
            }

            scene.add(group);

            let rotSpeed = 0.018;
            let targetSpeed = 0.018;

            const animateIcon = () => {
                rotSpeed += (targetSpeed - rotSpeed) * 0.1;
                group.rotation.y += rotSpeed;
                renderer.render(scene, camera);
                requestAnimationFrame(animateIcon);
            };

            animateIcon();

            // Hover speedup
            const wrapper = document.getElementById(cfg.wrapperId);
            if (wrapper) {
                wrapper.addEventListener('mouseenter', () => {
                    targetSpeed = 0.06;
                });
                wrapper.addEventListener('mouseleave', () => {
                    targetSpeed = 0.018;
                });
            }
        });
    };

    // 6. App Navigation Click Handlers (Audio feedback + Page Links)
    document.querySelectorAll('.awge-app-icon').forEach(icon => {
        icon.addEventListener('click', (e) => {
            playSound('select');
            if (icon.getAttribute('target') === '_blank') return;
            const href = icon.getAttribute('href');
            if (href && !href.startsWith('#')) {
                e.preventDefault();
                if (window.tvRouterNavigate) {
                    window.tvRouterNavigate(href);
                } else {
                    setTimeout(() => {
                        window.location.href = href;
                    }, 130);
                }
            }
        });
    });

    // 7. Start Sequence (CRT Beam Collapse -> AWGE Desktop OS Boot)
    const pressStart = (instant = false) => {
        if (isDesktopActive) return;
        isDesktopActive = true;
        sessionStorage.setItem('awge_booted', 'true');

        if (instant) {
            landingScreen.classList.add('hidden');
            desktopScreen.classList.remove('hidden');
            if (landingStaticAnimId) {
                cancelAnimationFrame(landingStaticAnimId);
                landingStaticAnimId = null;
            }
            setupHeavyDesktopStatic();
            init3DIcons();
            return;
        }

        playSound('zap');
        landingScreen.classList.add('turn-off-anim');

        setTimeout(() => {
            landingScreen.classList.add('hidden');
            landingScreen.classList.remove('turn-off-anim');
            desktopScreen.classList.remove('hidden');
            desktopScreen.classList.add('channel-boot');

            if (landingStaticAnimId) {
                cancelAnimationFrame(landingStaticAnimId);
                landingStaticAnimId = null;
            }

            setupHeavyDesktopStatic();
            init3DIcons();
        }, 520);
    };

    // Check for #desktop or previous session boot
    if (window.location.hash === '#desktop' || sessionStorage.getItem('awge_booted') === 'true') {
        pressStart(true);
    }

    // 8. Standby Button (Return to Landing Screen)
    if (standbyBtn) {
        standbyBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            playSound('zap');

            isDesktopActive = false;
            sessionStorage.removeItem('awge_booted');
            if (window.location.hash) {
                history.replaceState(null, null, ' ');
            }

            desktopScreen.classList.add('hidden');
            desktopScreen.classList.remove('channel-boot');
            landingScreen.classList.remove('hidden');

            if (desktopStaticAnimId) {
                cancelAnimationFrame(desktopStaticAnimId);
                desktopStaticAnimId = null;
            }

            setupLandingStatic();
            renderHalftoneLogo();
        });
    }

    // Event listeners to start
    if (startButton) {
        startButton.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            pressStart();
        });
    }

    landingScreen.addEventListener('click', (e) => {
        e.preventDefault();
        pressStart();
    });

    window.addEventListener('keydown', (e) => {
        if (!isDesktopActive && (e.key === 'Enter' || e.code === 'Space')) {
            e.preventDefault();
            pressStart();
        }
    });
}
