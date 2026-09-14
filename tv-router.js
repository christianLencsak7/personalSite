/**
 * CRT TV SPA Router
 * =================
 * Intercepts internal navigation and swaps only the screen content inside the
 * persistent CRT TV bezel frame. Plays a CRT channel-switch transition on every
 * page swap. Manages browser history so back/forward work correctly.
 *
 * The TV frame (bezel border, viewport container) NEVER reloads or flickers.
 */
(function () {
    'use strict';

    // ======================== CONFIG ========================
    const VIEWPORT_SELECTOR = '.crt-tube-viewport';
    const SCREEN_ID = 'tv-screen-content';
    const HOME_FILES = ['index.html', '', '/'];
    const IGNORED_SCRIPT_SRCS = ['script.js', 'three.min.js', 'tv-router.js', 'fontawesome'];

    // Transition timing (ms)
    const COLLAPSE_DURATION = 200;
    const EXPAND_DURATION = 450;
    const CLEANUP_BUFFER = 100;

    // ======================== STATE ========================
    let isNavigating = false;
    let homeContentCache = null;   // Cached innerHTML of #tv-screen-content (home state)
    let pageStylesEl = null;       // Currently injected page-specific <style> element

    // ======================== HELPERS ========================

    /** Extract filename from a path (e.g., "/projects.html" → "projects.html") */
    function getFilename(path) {
        return (path || '').split('/').pop().split('?')[0].split('#')[0] || 'index.html';
    }

    /** Check if a filename represents the home page */
    function isHomePage(filename) {
        return HOME_FILES.includes(filename);
    }

    /** Extract hash fragment from an href string */
    function getHash(href) {
        try { return new URL(href, location.origin).hash; }
        catch { return ''; }
    }

    /** Play CRT zap sound via the globally exposed function from script.js */
    function playZap() {
        if (window.awgePlaySound) window.awgePlaySound('zap');
    }

    /** Get the swappable screen content element */
    function getScreenEl() {
        return document.getElementById(SCREEN_ID);
    }

    // ======================== CONTENT EXTRACTION ========================

    /**
     * Parse fetched HTML and extract the inner viewport content, page title,
     * page-specific styles, and inline scripts.
     */
    function extractPageContent(html) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');

        const title = doc.querySelector('title')?.textContent || document.title;

        // Find everything inside .crt-tube-viewport (the screen content)
        const viewport = doc.querySelector(VIEWPORT_SELECTOR);
        if (!viewport) return null;

        // Collect page-specific <style> blocks from <head>
        const styles = [];
        doc.querySelectorAll('head style').forEach(function (s) {
            styles.push(s.textContent);
        });

        // Ensure subpage <link rel="stylesheet"> hrefs are loaded in main head
        doc.querySelectorAll('head link[rel="stylesheet"]').forEach(function (l) {
            var href = l.getAttribute('href');
            if (href && !document.querySelector('head link[href="' + href + '"]')) {
                var newLink = document.createElement('link');
                newLink.rel = 'stylesheet';
                newLink.href = href;
                document.head.appendChild(newLink);
            }
        });

        // Collect page-specific inline scripts (skip known library scripts)
        const scripts = [];
        doc.querySelectorAll('body script').forEach(function (s) {
            if (s.src) {
                var src = s.src.toLowerCase();
                if (IGNORED_SCRIPT_SRCS.some(function (ig) { return src.includes(ig); })) return;
            }
            if (!s.src && s.textContent.trim()) {
                scripts.push(s.textContent);
            }
        });

        // Detect if this is a subpage (body has tv-subpage-body class)
        const isSubpage = doc.body.classList.contains('tv-subpage-body');

        return {
            title: title,
            html: viewport.innerHTML,
            styles: styles,
            scripts: scripts,
            isSubpage: isSubpage
        };
    }

    // ======================== DOM MANIPULATION ========================

    /** Inject page-specific styles into <head>, removing any previous ones */
    function injectPageStyles(styles) {
        if (pageStylesEl) {
            pageStylesEl.remove();
            pageStylesEl = null;
        }
        if (styles && styles.length > 0) {
            pageStylesEl = document.createElement('style');
            pageStylesEl.id = 'tv-page-styles';
            pageStylesEl.textContent = styles.join('\n');
            document.head.appendChild(pageStylesEl);
        }
    }

    /** Execute page-specific inline scripts in the global scope */
    function executeScripts(scripts) {
        if (!scripts || scripts.length === 0) return;
        scripts.forEach(function (code) {
            try {
                var fn = new Function(code);
                fn();
            } catch (e) {
                console.warn('[TV Router] Script execution error:', e);
            }
        });
    }

    // ======================== CRT TRANSITION ========================

    /**
     * Apply a CRT channel-switch transition:
     *  1. Collapse current content to a thin bright horizontal line
     *  2. Swap content while collapsed (invisible)
     *  3. Expand new content from the line back to full screen
     */
    function transitionContent(screenEl, swapFn) {
        return new Promise(function (resolve) {
            playZap();

            // Phase 1: CRT Collapse — squeeze to horizontal line + brightness flash
            screenEl.style.transition = 'none';
            screenEl.style.transformOrigin = 'center center';
            void screenEl.offsetHeight; // force reflow

            screenEl.style.transition =
                'transform ' + COLLAPSE_DURATION + 'ms ease-in, ' +
                'filter ' + COLLAPSE_DURATION + 'ms ease-in';
            screenEl.style.transform = 'scaleY(0.005)';
            screenEl.style.filter = 'brightness(8)';

            setTimeout(function () {
                // Phase 2: Swap content (element is visually a thin line, swap is invisible)
                swapFn();

                // Phase 3: CRT Expand — new content materializes from the line
                screenEl.style.transition = 'none';
                void screenEl.offsetHeight; // force reflow to reset transition

                screenEl.style.transition =
                    'transform ' + EXPAND_DURATION + 'ms cubic-bezier(0.16, 1, 0.3, 1), ' +
                    'filter ' + EXPAND_DURATION + 'ms ease-out';
                screenEl.style.transform = 'scaleY(1)';
                screenEl.style.filter = 'brightness(1)';

                setTimeout(function () {
                    // Cleanup inline styles
                    screenEl.style.transition = '';
                    screenEl.style.transform = '';
                    screenEl.style.filter = '';
                    screenEl.style.transformOrigin = '';
                    resolve();
                }, EXPAND_DURATION + CLEANUP_BUFFER);

            }, COLLAPSE_DURATION + 20);
        });
    }

    // ======================== NAVIGATION ========================

    /**
     * Navigate to a page via the SPA router.
     * @param {string} href - Target URL or filename
     * @param {boolean} pushState - Whether to push to browser history
     */
    async function navigateTo(href, pushState) {
        if (pushState === undefined) pushState = true;
        if (isNavigating) return;
        isNavigating = true;

        var screenEl = getScreenEl();
        if (!screenEl) {
            isNavigating = false;
            window.location.href = href;
            return;
        }

        var filename = getFilename(href);
        var hash = getHash(href);
        var isHome = isHomePage(filename);

        try {
            if (isHome) {
                // ---- NAVIGATE TO HOME ----
                if (!homeContentCache) {
                    // No cached home content — fall back to full page load
                    isNavigating = false;
                    window.location.href = href;
                    return;
                }

                await transitionContent(screenEl, function () {
                    // Remove subpage body class
                    document.body.classList.remove('tv-subpage-body');

                    // Clear page-specific styles
                    injectPageStyles([]);

                    // Restore cached home content
                    screenEl.innerHTML = homeContentCache;

                    // Update title
                    document.title = "Christian's Portfolio | AWGE OS";

                    // Re-initialize home page JavaScript (canvases, 3D icons, etc.)
                    if (typeof window.initAwgeMasterExperience === 'function') {
                        window.initAwgeMasterExperience();
                    }
                });

            } else {
                // ---- NAVIGATE TO SUBPAGE ----

                // Cache home content before leaving (if currently on home)
                var currentFile = getFilename(location.pathname);
                if (isHomePage(currentFile) && !homeContentCache) {
                    homeContentCache = screenEl.innerHTML;
                }

                // Fetch the target page
                var response = await fetch(filename);
                if (!response.ok) throw new Error('Fetch failed: ' + response.status);
                var html = await response.text();

                // Extract content from fetched page
                var pageData = extractPageContent(html);
                if (!pageData) throw new Error('Could not extract page content from ' + filename);

                await transitionContent(screenEl, function () {
                    // Add subpage body class for styling
                    document.body.classList.add('tv-subpage-body');

                    // Inject extracted content
                    screenEl.innerHTML = pageData.html;

                    // Inject page-specific styles
                    injectPageStyles(pageData.styles);

                    // Execute page-specific scripts
                    executeScripts(pageData.scripts);

                    // Update document title
                    document.title = pageData.title;

                    // Scroll inner container to top
                    var container = screenEl.querySelector('.tv-subpage-container');
                    if (container) container.scrollTop = 0;
                });
            }

            // Update browser URL
            if (pushState) {
                var newUrl = isHome ? (filename + hash) : filename;
                history.pushState({ tvPath: filename }, document.title, newUrl);
            }

        } catch (err) {
            console.error('[TV Router] Navigation error:', err);
            // Fallback to full page navigation on any error
            window.location.href = href;
            return;
        } finally {
            setTimeout(function () { isNavigating = false; }, EXPAND_DURATION + CLEANUP_BUFFER);
        }
    }

    // ======================== EVENT HANDLERS ========================

    /**
     * Intercept clicks on internal <a> links and route them through the SPA.
     * External links, new-tab links, protocol links, and non-HTML links pass through.
     */
    function handleClick(e) {
        var link = e.target.closest('a');
        if (!link) return;

        var href = link.getAttribute('href');
        if (!href) return;

        // Skip: external links
        if (link.target === '_blank') return;
        if (href.startsWith('http') && !href.startsWith(location.origin)) return;

        // Skip: special protocols
        if (href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) return;

        // Skip: pure hash links
        if (href.startsWith('#')) return;

        // Skip: non-HTML files (PDFs, images, etc.)
        var filename = getFilename(href);
        if (filename && !filename.endsWith('.html') && filename !== '' && filename !== '/') return;

        // Skip: already on this page (unless going home)
        var currentFile = getFilename(location.pathname);
        if (filename === currentFile && !isHomePage(filename)) return;

        e.preventDefault();
        navigateTo(href);
    }

    /** Handle browser back/forward navigation */
    function handlePopState(e) {
        var path = (e.state && e.state.tvPath) ? e.state.tvPath : getFilename(location.pathname);
        navigateTo(path, false);
    }

    // ======================== INITIALIZATION ========================

    function init() {
        var screenEl = getScreenEl();
        if (!screenEl) {
            // Not on the main shell page (e.g., direct subpage access) — router disabled
            return;
        }

        // Set initial history state
        var initialFile = getFilename(location.pathname);
        history.replaceState({ tvPath: initialFile }, document.title, location.href);

        // Listen for link clicks (event delegation on document)
        document.addEventListener('click', handleClick);

        // Listen for back/forward navigation
        window.addEventListener('popstate', handlePopState);

        // Expose navigate function for integration with script.js (desktop icon handlers)
        window.tvRouterNavigate = navigateTo;
    }

    // Start when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
