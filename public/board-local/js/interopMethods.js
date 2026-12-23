let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
});

// Our settings used to live under the `flutter.` prefix - the namespace
// shared_preferences_web owns, where every value has to be JSON-encoded. We
// write raw strings (`en`, not `"en"`), so anything reaching for
// SharedPreferences on web threw a FormatException decoding OUR keys. We own
// `vp.` instead now. The same prefix is hardcoded in the inline copies of these
// helpers in index.html (and its functions/index.html twin) - keep all three in
// sync. This file is loaded synchronously ahead of them, so the one-time move
// below has always run by the time anything reads a key.
(function migrateLegacyStoragePrefix() {
    try {
        if (!window.localStorage || window.localStorage.getItem('vp.__prefixMigrated')) { return; }

        // Snapshot the keys before touching storage - we mutate it as we go.
        const legacyKeys = Object.keys(window.localStorage).filter((key) => key.startsWith('flutter.'));

        legacyKeys.forEach((legacyKey) => {
            const key = 'vp.' + legacyKey.slice('flutter.'.length);

            // A value already sitting under the new prefix is the newer one.
            if (window.localStorage.getItem(key) === null) {
                window.localStorage.setItem(key, window.localStorage.getItem(legacyKey));
            }

            window.localStorage.removeItem(legacyKey);
        });

        window.localStorage.setItem('vp.__prefixMigrated', 'true');
    } catch (e) {
        // Storage can be unavailable outright (private mode, blocked cookies).
        // Losing the migration only costs the user their saved settings, so it
        // must never take the page down with it.
    }
})();

window.interopMethods = {
    copyToClipBoard(newClipboardString) {
        navigator.clipboard.writeText(newClipboardString);
    },

    reloadPage() {
        return document.location.reload();
    },

    isPWA() {
        return window.matchMedia('(display-mode: standalone)').matches;
    },

    isWindowsBuild() {
        return document.referrer == 'app-info://platform/microsoft-store';
    },

    getItemOrNull(key) {
        if (!window) { return null; }

        if (
            window.localStorage.getItem('vp.' + key) &&
            window.localStorage.getItem('vp.' + key) != null &&
            window.localStorage.getItem('vp.' + key) != 'null'
        ) {
            var value = window.localStorage.getItem('vp.' + key);

            return value;
        } else {
            return null;
        }
    },

    setItem(key, value) {
        window.localStorage.setItem('vp.' + key, value);
    },

    isTablet() {
        return !!navigator.platform.match(/iPad/) || (/^iP/.test(navigator.platform) ||
            /^Mac/.test(navigator.platform) && navigator.maxTouchPoints > 4);
    },

    getIsVariableSet(key) {
        if (!window) { return false; }

        if (window.localStorage.hasOwnProperty('vp.' + key)) {
            return true;
        }

        return false;
    },

    promptA2HS() {
        if (deferredPrompt != null) {
            deferredPrompt.prompt();
        }
    },

    async startRecording(strategyName, endSequenceStep, setSequenceStep, finishRecording) {
        try {

            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: { mediaSource: "screen" }
            });

            let recordedChunks = [];

            const mediaRecorder = new MediaRecorder(stream);

            mediaRecorder.ondataavailable = function (e) {
                if (e.data.size > 0) {
                    recordedChunks.push(e.data);
                }
            };

            mediaRecorder.onstop = function () {
                function saveFile(strategyName, recordedChunks) {
                    const blob = new Blob(recordedChunks, {
                        type: 'video/webm'
                    });
                    // let filename = window.prompt('Enter file name'),
                    let downloadLink = document.createElement('a');
                    downloadLink.href = URL.createObjectURL(blob);
                    downloadLink.download = `${strategyName}.webm`;

                    document.body.appendChild(downloadLink);
                    downloadLink.click();
                    URL.revokeObjectURL(blob);
                    document.body.removeChild(downloadLink);
                }

                saveFile(strategyName, recordedChunks);
                recordedChunks = [];
            };

            setSequenceStep(0);

            await sleep(500);

            mediaRecorder.start(200);

            await sleep(2000);

            for (let i = 1; i < endSequenceStep + 1; i++) {
                setSequenceStep(i);

                await sleep(1500);
            }

            await sleep(2000);

            mediaRecorder.stop();

            finishRecording();
        } catch (e) {
            console.log('Unable to acquire screen capture: ' + e);
        }
    },

    setSuccessfulInitializationVariable() {
        window.successfulInitializationVariable = true;
    },

    // Shows a full-screen ow-electron "performance" reward ad and resolves true
    // only if the user watched it to completion (reward earned), false if it was
    // closed early, failed to fill, or this isn't an ow-electron runtime (the
    // <owadview> element only does anything inside ow-electron). The Dart caller
    // (WebAppMethods.showRewardedAd) only invokes this in the electron build.
    // https://dev.overwolf.com/ow-electron/monetization/advertising/unique-ad-sizes/performance-ads/#reward-ads
    showRewardedAd() { /*vp-strip:ads-interop-rewarded*/ return Promise.resolve(false);
        return new Promise((resolve) => {
            let settled = false;
            let rewarded = false;
            let safetyTimer = null;
            let adview = null;

            const finish = (result) => {
                if (settled) return;
                settled = true;
                if (safetyTimer) clearTimeout(safetyTimer);
                try { if (adview && adview.parentNode) adview.remove(); } catch (e) { }
                resolve(result);
            };

            try {
                adview = document.createElement('owadview');
                adview.setAttribute('performance', '');
                adview.setAttribute('adstyle', 'background-color: rgba(0, 0, 0, 0.9); background-blur: -1;');
                adview.style.position = 'fixed';
                adview.style.left = '0';
                adview.style.top = '0';
                adview.style.width = '100%';
                adview.style.height = '100%';
                adview.style.zIndex = '2147483647';

                // Video finished playing -> reward earned.
                const onComplete = () => { rewarded = true; };
                adview.addEventListener('complete', onComplete);
                adview.addEventListener('performance_ad_video_complete', onComplete);
                // Ad unit closed -> resolve with whatever we learned.
                adview.addEventListener('shutdown', () => finish(rewarded));
                adview.addEventListener('error', () => finish(false));

                document.body.appendChild(adview);

                // Safety net: if 'shutdown' never fires (e.g. no fill / unknown
                // element in a non-electron runtime), don't hang forever.
                safetyTimer = setTimeout(() => finish(rewarded), 90000);
            } catch (e) {
                finish(false);
            }
        });
    },
}