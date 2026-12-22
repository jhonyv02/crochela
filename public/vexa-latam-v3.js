/* VexaTrack SDK — vendored from verified source; LATAM mobile transport */
(function(){
'use strict';
const DEFAULT_SESSION_TIMEOUT_MS = 30 * 60 * 1000;
const DEDUP_WINDOW_MS = 2500;
const MAX_QUEUE_SIZE = 50;
const MAX_BATCH_COUNT = 10;
const MAX_BATCH_BYTES = 48_000;
const MAX_RETRY_ATTEMPTS = 4;
const UTM_KEYS = [
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_content',
    'utm_term',
    'utm_id',
    'campaign_id',
    'adset_id',
    'ad_id',
    'placement',
    'site_source_name',
    'fbclid'
];
const DEFAULT_ALLOWED_PROPERTIES = new Set([
    'quiz_id',
    'step_number',
    'offer_id',
    'gift_id',
    'lang',
    'region',
    'value',
    'currency',
    'content_type',
    'content_ids',
    'content_name',
    'contents',
    'num_items',
    'path',
    'spa_navigation',
    'video_id',
    'video_percent',
    'button_id',
    'scroll_depth'
]);
const DEFAULT_BROWSER_META_EVENTS = new Set([
    'PageView',
    'ViewContent',
    'Lead',
    'AddToCart',
    'InitiateCheckout',
    'AddPaymentInfo',
    'CompleteRegistration'
]);
const STANDARD_META_EVENTS = new Set([
    'PageView',
    'ViewContent',
    'Lead',
    'AddToCart',
    'InitiateCheckout',
    'AddPaymentInfo',
    'CompleteRegistration',
    'Search',
    'Contact',
    'Subscribe',
    'StartTrial'
]);
const SENSITIVE_URL_PARAMS = [
    'email',
    'e-mail',
    'mail',
    'phone',
    'tel',
    'whatsapp',
    'cpf',
    'cnpj',
    'ssn',
    'document',
    'password',
    'passwd',
    'token',
    'access_token',
    'secret',
    'answer',
    'answers',
    'quiz_answer',
    'health',
    'medical',
    'diagnosis'
];
function shortNamespace(projectKey) {
    let h = 2166136261;
    for(let i = 0; i < projectKey.length; i++){
        h ^= projectKey.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36).padStart(6, '0').slice(0, 8);
}
function randomHex(byteLen) {
    const bytes = new Uint8Array(byteLen);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
        crypto.getRandomValues(bytes);
    } else {
        for(let i = 0; i < byteLen; i++)bytes[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(bytes).map((b)=>b.toString(16).padStart(2, '0')).join('');
}
function readCookie(name) {
    if (typeof document === 'undefined' || !document.cookie) return null;
    const parts = document.cookie.split(';');
    for (const part of parts){
        const idx = part.indexOf('=');
        if (idx === -1) continue;
        if (part.slice(0, idx).trim() === name) {
            return decodeURIComponent(part.slice(idx + 1).trim());
        }
    }
    return null;
}
function writeFirstPartyCookie(name, value, maxAgeDays) {
    if (typeof document === 'undefined') return;
    const maxAge = maxAgeDays * 86400;
    const secure = typeof location !== 'undefined' && location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax${secure}`;
}
function deleteCookie(name) {
    if (typeof document === 'undefined') return;
    document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
    if (typeof location !== 'undefined' && location.protocol === 'https:') {
        document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax; Secure`;
    }
}
function detectDeviceType() {
    if (typeof navigator === 'undefined') return 'unknown';
    const ua = (navigator.userAgent || '').toLowerCase();
    const hints = navigator.userAgentData;
    const platform = (hints?.platform || navigator.platform || '').toLowerCase();
    const touches = navigator.maxTouchPoints || 0;
    if (/ipad|tablet|kindle|silk|playbook/.test(ua) || /macintosh|macintel|macos/.test(ua + ' ' + platform) && touches > 1) return 'tablet';
    if (hints?.mobile === true || /iphone|ipod|windows phone|mobi|opera mini|iemobile/.test(ua)) return 'mobile';
    const screenWidth = typeof screen !== 'undefined' ? Math.min(screen.width, screen.height) : 0;
    const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    if (touches > 0 && coarse && screenWidth > 0 && screenWidth <= 600) return 'mobile';
    if (/android/.test(ua + ' ' + platform)) return 'tablet';
    return ua || platform ? 'desktop' : 'unknown';
}
function sanitizeUrlForTracking(rawUrl, marketing = true) {
    if (!rawUrl) return undefined;
    try {
        const parsed = new URL(rawUrl);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return undefined;
        for (const key of Array.from(parsed.searchParams.keys())){
            const lk = key.toLowerCase();
            const val = parsed.searchParams.get(key) ?? '';
            if ((!marketing && lk === 'fbclid') || SENSITIVE_URL_PARAMS.some((p)=>lk.includes(p)) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())) {
                parsed.searchParams.delete(key);
            }
        }
        return parsed.toString().slice(0, 1000);
    } catch  {
        return undefined;
    }
}
function isValidCollectorEndpoint(endpoint) {
    try {
        const parsed = new URL(endpoint);
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
        if (parsed.pathname === '/' || parsed.pathname === '') return false;
        return true;
    } catch  {
        return false;
    }
}
function stableStringify(obj) {
    const keys = Object.keys(obj).sort();
    const sorted = {};
    for (const k of keys)sorted[k] = obj[k];
    return JSON.stringify(sorted);
}
function sanitizeEventPropsWithAllowlist(props, extraAllowed) {
    if (!props || typeof props !== 'object' || Array.isArray(props)) return {};
    const allowed = new Set([
        ...DEFAULT_ALLOWED_PROPERTIES,
        ...(extraAllowed ?? []).map((k)=>k.toLowerCase())
    ]);
    const clean = {};
    for (const [k, v] of Object.entries(props)){
        if (!allowed.has(k.toLowerCase())) continue;
        if (typeof v === 'string') {
            if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || /^\d{13,19}$/.test(v.replace(/[\s-]/g, ''))) {
                continue;
            }
            clean[k] = v.slice(0, 250);
        } else if (typeof v === 'number' && Number.isFinite(v)) {
            clean[k] = v;
        } else if (typeof v === 'boolean') {
            clean[k] = v;
        } else if (Array.isArray(v)) {
            clean[k] = v.slice(0, 20);
        }
    }
    return clean;
}
class VexaTrackerRuntime {
    config = null;
    initialized = false;
    ns = 'default';
    consent = {
        analytics: false,
        marketing: false
    };
    visitorKey = '';
    sessionKey = '';
    trackingToken = '';
    lastTrackedUrl = '';
    memorySessionUtms = {};
    lastSessionActivity = 0;
    recentFires = new Map();
    queue = [];
    flushTimer = null;
    isFlushing = false;
    spaPatched = false;
    clickListenerAttached = false;
    key(name) {
        return `vx_${this.ns}_${name}`;
    }
    init(options) {
        if (!options.projectKey || !options.projectKey.trim()) {
            throw new Error('[VexaTrack] projectKey obrigatório.');
        }
        if (!options.endpoint || !isValidCollectorEndpoint(options.endpoint)) {
            throw new Error('[VexaTrack] endpoint explícito e válido é obrigatório (ex: https://<PROJETO>.supabase.co/functions/v1/api-events).');
        }
        const pixelMode = options.pixelMode ?? 'capi_only';
        this.ns = shortNamespace(options.projectKey.trim());
        this.config = {
            projectKey: options.projectKey.trim(),
            endpoint: options.endpoint.trim(),
            country: typeof options.country === 'string' && /^[A-Z]{2}$/.test(options.country) ? options.country : undefined,
            consentMode: options.consentMode ?? 'opt_in',
            pixelMode,
            metaPixelId: options.metaPixelId?.trim() || undefined,
            allowedBrowserEvents: options.allowedBrowserEvents,
            allowedProperties: options.allowedProperties,
            autoPageView: options.autoPageView ?? true,
            autoDecorateCheckoutLinks: options.autoDecorateCheckoutLinks ?? true,
            checkoutDomains: options.checkoutDomains ?? [
                'pay.hotmart.com',
                'pay.cakto.com.br'
            ],
            originParamStrategy: options.originParamStrategy ?? 'preserve',
            sessionTimeoutMs: options.sessionTimeoutMs ?? DEFAULT_SESSION_TIMEOUT_MS,
            debug: options.debug ?? false
        };
        this.consent = this.resolveInitialConsent(this.config.consentMode);
        this.restoreOrCreateIdentity();
        this.captureUrlAttribution();
        this.loadPersistedQueue();
        this.patchSpaNavigation();
        this.attachCheckoutClickHandler();
        this.initialized = true;
        if (this.config.autoDecorateCheckoutLinks) {
            this.decorateDocumentCheckoutLinks();
        }
        if (this.config.autoPageView && this.consent.analytics) {
            this.track('PageView', {
                path: typeof location !== 'undefined' ? location.pathname : '/'
            });
        }
        if (this.queue.length > 0 && this.consent.analytics) {
            this.scheduleFlush(100);
        }
    }
    isInitialized() {
        return this.initialized;
    }
    hasConsent() {
        return this.consent.analytics;
    }
    getConsentPreferences() {
        return {
            ...this.consent
        };
    }
    setConsent(granted) {
        const prefs = typeof granted === 'boolean' ? {
            analytics: granted,
            marketing: granted
        } : {
            analytics: Boolean(granted.analytics),
            marketing: Boolean(granted.marketing)
        };
        if (!prefs.analytics && !prefs.marketing) {
            this.revokeConsent();
            return;
        }
        this.consent = prefs;
        this.safeSetStorage(this.key('consent'), JSON.stringify(prefs));
        this.restoreOrCreateIdentity();
        this.captureUrlAttribution();
        this.sendConsentUpdate('granted', prefs);
        if (this.queue.length > 0) this.scheduleFlush(100);
    }
    revokeConsent() {
        const previousVisitorKey = this.visitorKey;
        this.consent = {
            analytics: false,
            marketing: false
        };
        this.queue = [];
        this.memorySessionUtms = {};
        this.lastSessionActivity = 0;
        this.visitorKey = ''; this.sessionKey = ''; this.trackingToken = '';
        this.recentFires.clear();
        if (this.flushTimer) {
            clearTimeout(this.flushTimer);
            this.flushTimer = null;
        }
        for (const suffix of [
            'vid',
            'sid',
            'sts',
            'tok',
            'ft',
            'lt',
            'sutm',
            'q'
        ]){
            try {
                localStorage.removeItem(this.key(suffix));
            } catch  {}
        }
        this.safeSetStorage(this.key('consent'), JSON.stringify({
            analytics: false,
            marketing: false,
            revoked: true
        }));
        deleteCookie(this.key('vid'));
        deleteCookie(this.key('tok'));
        if (previousVisitorKey) {
            this.sendConsentUpdate('revoked', {
                analytics: false,
                marketing: false
            }, previousVisitorKey);
        }
    }
    getTrackingToken() {
        return this.consent.analytics ? this.trackingToken : '';
    }
    getAttribution() {
        if (!this.consent.analytics) {
            return {
                firstTouch: null,
                lastTouch: null,
                trackingToken: ''
            };
        }
        return {
            firstTouch: this.readJsonStorage(this.key('ft')),
            lastTouch: this.readJsonStorage(this.key('lt')),
            trackingToken: this.trackingToken
        };
    }
    decorateUrl(rawUrl, strategy) {
        if (!this.consent.analytics || !this.trackingToken) return rawUrl;
        const mode = strategy ?? this.config?.originParamStrategy ?? 'preserve';
        try {
            const url = new URL(rawUrl, typeof location !== 'undefined' ? location.href : 'https://example.com');
            for (const param of [
                'sck',
                'xcod'
            ]){
                const existing = url.searchParams.get(param);
                if (!existing) {
                    url.searchParams.set(param, this.trackingToken);
                } else if (existing.includes(this.trackingToken)) {
                    continue;
                } else if (mode === 'overwrite') {
                    url.searchParams.set(param, this.trackingToken);
                } else if (mode === 'append') {
                    url.searchParams.set(param, `${existing}|${this.trackingToken}`);
                }
            }
            return url.toString();
        } catch  {
            return rawUrl;
        }
    }
    navigateToCheckout(checkoutUrl, props) {
        if (props) {
            this.track('CheckoutClick', props);
        }
        const decorated = this.decorateUrl(checkoutUrl);
        this.sendBeaconFlush();
        return decorated;
    }
    track(eventName, properties, options) {
        if (!this.initialized || !this.config) return null;
        if (!this.consent.analytics) return null;
        if (eventName === 'Purchase') {
            if (this.config.debug) {
                console.warn('[VexaTrack] Purchase via navegador bloqueado por política de integridade. Utilize webhooks autenticados.');
            }
            return null;
        }
        const sanitizedProps = sanitizeEventPropsWithAllowlist(properties, this.config.allowedProperties);
        const currentHref = typeof location !== 'undefined' ? sanitizeUrlForTracking(location.href, this.consent.marketing) ?? '' : '';
        const dedupSignature = `${eventName}:${currentHref}:${stableStringify(sanitizedProps)}`;
        const now = Date.now();
        const lastFired = this.recentFires.get(dedupSignature);
        if (lastFired && now - lastFired < DEDUP_WINDOW_MS) {
            return null;
        }
        this.recentFires.set(dedupSignature, now);
        this.pruneRecentFires(now);
        this.touchSession();
        const eventId = options?.eventId && options.eventId.trim().length >= 4 ? options.eventId.trim() : `${eventName.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14)}_${now.toString(36)}_${randomHex(6)}`;
        const utms = this.getActiveUtms();
        const fbp = this.consent.marketing ? readCookie('_fbp') : null;
        const fbc = this.consent.marketing ? this.resolveRealFbc(utms.fbclid) : null;
        const payload = {
            project_key: this.config.projectKey,
            event_name: eventName,
            event_id: eventId,
            event_time: Math.floor(now / 1000),
            action_source: 'website',
            event_source_url: currentHref || undefined,
            referrer: typeof document !== 'undefined' ? sanitizeUrlForTracking(document.referrer, this.consent.marketing) : undefined,
            visitor_key: this.visitorKey,
            session_key: this.sessionKey,
            tracking_token: this.trackingToken,
            consent_granted: this.consent.analytics,
            marketing_consent_granted: this.consent.marketing,
            target_pixel_id: this.config.metaPixelId,
            pixel_mode: this.config.pixelMode,
            utms,
            fbp: fbp ?? undefined,
            fbc: fbc ?? undefined,
            device_type: detectDeviceType(),
            country: this.config.country,
            custom_data: sanitizedProps
        };
        if (this.consent.marketing && this.config.pixelMode !== 'capi_only') {
            this.forwardToTargetPixel(eventName, sanitizedProps, eventId);
        }
        this.enqueue(eventId, payload);
        this.scheduleFlush(50);
        return eventId;
    }
    getQueueLength() {
        return this.queue.length;
    }
    async flush() {
        if (!this.config || !this.consent.analytics || this.queue.length === 0 || this.isFlushing) return;
        const now = Date.now();
        const due = this.queue.filter((item)=>item.nextAttemptAt <= now);
        if (due.length === 0) {
            const nextDue = Math.min(...this.queue.map((q)=>q.nextAttemptAt));
            this.scheduleFlush(Math.max(100, nextDue - now));
            return;
        }
        const batch = [];
        let batchBytes = 0;
        for (const item of due){
            if (batch.length >= MAX_BATCH_COUNT) break;
            const itemSize = JSON.stringify(item.payload).length;
            if (batch.length > 0 && batchBytes + itemSize > MAX_BATCH_BYTES) break;
            batch.push(item);
            batchBytes += itemSize;
        }
        const batchPayloads = batch.map((b)=>b.payload);
        const endpoint = batchPayloads.length > 1 ? `${this.config.endpoint.replace(/\/$/, '')}/batch` : this.config.endpoint;
        const body = batchPayloads.length > 1 ? JSON.stringify({
            project_key: this.config.projectKey,
            events: batchPayloads
        }) : JSON.stringify(batchPayloads[0]);
        this.isFlushing = true;
        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'text/plain;charset=UTF-8',
                    Accept: 'application/json'
                },
                body,
                keepalive: true
            });
            if (!this.consent.analytics) {
                this.queue = [];
                return;
            }
            const contentType = response.headers.get('content-type') || '';
            if (!response.ok || !contentType.includes('application/json')) {
                this.handleItemsFailure(batch);
                return;
            }
            const json = await response.json().catch(()=>null);
            if (!json || !Array.isArray(json.results)) {
                this.handleItemsFailure(batch);
                return;
            }
            const resultByEventId = new Map(json.results.filter((r)=>r.event_id).map((r)=>[
                    r.event_id,
                    r
                ]));
            const toRemove = new Set();
            const toRetry = [];
            for (const item of batch){
                const res = resultByEventId.get(item.eventId);
                if (!res) {
                    toRetry.push(item);
                } else if (res.status === 'accepted' || res.status === 'deduplicated_internally' || res.status === 'rejected_policy' || res.status === 'rejected_invalid' || res.status === 'blocked_no_consent') {
                    toRemove.add(item);
                } else {
                    toRetry.push(item);
                }
            }
            this.queue = this.queue.filter((q)=>!toRemove.has(q));
            if (toRetry.length > 0) {
                this.handleItemsFailure(toRetry);
            } else {
                this.persistQueue();
            }
        } catch  {
            this.handleItemsFailure(batch);
        } finally{
            this.isFlushing = false;
            if (this.queue.length > 0 && this.consent.analytics) {
                const nextWait = Math.max(100, Math.min(...this.queue.map((q)=>q.nextAttemptAt)) - Date.now());
                this.scheduleFlush(nextWait);
            }
        }
    }
    handleItemsFailure(failedItems) {
        const now = Date.now();
        for (const item of failedItems){
            item.attempts += 1;
            const delayMs = Math.min(30_000, 1000 * Math.pow(3, item.attempts));
            item.nextAttemptAt = now + delayMs;
        }
        this.queue = this.queue.filter((item)=>item.attempts < MAX_RETRY_ATTEMPTS);
        this.persistQueue();
    }
    enqueue(eventId, payload) {
        if (this.queue.length >= MAX_QUEUE_SIZE) {
            this.queue.shift();
        }
        this.queue.push({
            eventId,
            payload,
            attempts: 0,
            nextAttemptAt: Date.now()
        });
        this.persistQueue();
    }
    scheduleFlush(delayMs) {
        if (this.flushTimer) clearTimeout(this.flushTimer);
        this.flushTimer = setTimeout(()=>{
            this.flushTimer = null;
            void this.flush();
        }, Math.max(20, delayMs));
    }
    resolveInitialConsent(mode) {
        const raw = this.safeGetStorage(this.key('consent'));
        if (raw) {
            try {
                const parsed = JSON.parse(raw);
                if (parsed.revoked) return {
                    analytics: false,
                    marketing: false
                };
                return {
                    analytics: Boolean(parsed.analytics),
                    marketing: Boolean(parsed.marketing)
                };
            } catch  {
                if (raw === 'granted') return {
                    analytics: true,
                    marketing: true
                };
                return {
                    analytics: false,
                    marketing: false
                };
            }
        }
        if (mode === 'opt_out') {
            return {
                analytics: true,
                marketing: true
            };
        }
        return {
            analytics: false,
            marketing: false
        };
    }
    restoreOrCreateIdentity() {
        if (!this.consent.analytics) return;
        let vid = this.safeGetStorage(this.key('vid')) || readCookie(this.key('vid')) || this.visitorKey;
        if (!vid) vid = `vxv_${randomHex(12)}`;
        this.visitorKey = vid;
        this.safeSetStorage(this.key('vid'), vid);
        writeFirstPartyCookie(this.key('vid'), vid, 365);
        const now = Date.now();
        const timeout = this.config?.sessionTimeoutMs ?? DEFAULT_SESSION_TIMEOUT_MS;
        const lastTs = Math.max(Number(this.safeGetStorage(this.key('sts')) ?? 0) || 0, this.lastSessionActivity);
        const existingSid = this.safeGetStorage(this.key('sid')) || this.sessionKey;
        const existingTok = this.safeGetStorage(this.key('tok')) || readCookie(this.key('tok')) || this.trackingToken;
        if (existingSid && existingTok && now - lastTs < timeout) {
            this.sessionKey = existingSid;
            this.trackingToken = existingTok;
        } else {
            this.sessionKey = `vxs_${randomHex(10)}`;
            this.trackingToken = `vxt_${randomHex(12)}`;
            this.safeSetStorage(this.key('sid'), this.sessionKey);
            this.safeSetStorage(this.key('tok'), this.trackingToken);
            this.memorySessionUtms = {};
            this.safeRemoveStorage(this.key('sutm'));
            writeFirstPartyCookie(this.key('tok'), this.trackingToken, 30);
        }
        this.lastSessionActivity = now;
        this.safeSetStorage(this.key('sts'), String(now));
    }
    touchSession() {
        if (!this.consent.analytics) return;
        const now = Date.now();
        const timeout = this.config?.sessionTimeoutMs ?? DEFAULT_SESSION_TIMEOUT_MS;
        const lastTs = Math.max(Number(this.safeGetStorage(this.key('sts')) ?? 0) || 0, this.lastSessionActivity);
        if (now - lastTs >= timeout) {
            this.sessionKey = `vxs_${randomHex(10)}`;
            this.trackingToken = `vxt_${randomHex(12)}`;
            this.safeSetStorage(this.key('sid'), this.sessionKey);
            this.safeSetStorage(this.key('tok'), this.trackingToken);
            this.memorySessionUtms = {};
            this.safeRemoveStorage(this.key('sutm'));
            writeFirstPartyCookie(this.key('tok'), this.trackingToken, 30);
        }
        this.lastSessionActivity = now;
        this.safeSetStorage(this.key('sts'), String(now));
    }
    captureUrlAttribution() {
        if (!this.consent.analytics || typeof location === 'undefined') return;
        const params = new URLSearchParams(location.search);
        const captured = {};
        let hasAny = false;
        for (const key of UTM_KEYS){
            if (key === 'fbclid' && !this.consent.marketing) continue;
            const val = params.get(key);
            if (val && val.trim() && (!['campaign_id','adset_id','ad_id'].includes(key) || /^\d{5,30}$/.test(val.trim()))) {
                captured[key] = val.trim().slice(0, 255);
                hasAny = true;
            }
        }
        const touchPayload = {
            ...captured,
            referrer: typeof document !== 'undefined' ? sanitizeUrlForTracking(document.referrer, this.consent.marketing) : undefined,
            landing_page: sanitizeUrlForTracking(location.href, this.consent.marketing),
            captured_at: new Date().toISOString()
        };
        if (!this.readJsonStorage(this.key('ft'))) {
            this.safeSetStorage(this.key('ft'), JSON.stringify(touchPayload));
        }
        if (hasAny) {
            this.safeSetStorage(this.key('lt'), JSON.stringify(touchPayload));
            this.memorySessionUtms = captured;
            this.safeSetStorage(this.key('sutm'), JSON.stringify(captured));
        } else if (!this.readJsonStorage(this.key('lt'))) {
            this.safeSetStorage(this.key('lt'), JSON.stringify(touchPayload));
        }
        if (captured.fbclid && this.consent.marketing) {
            this.resolveRealFbc(captured.fbclid);
        }
    }
    getActiveUtms() {
        const sessionUtms = {...this.memorySessionUtms, ...this.readJsonStorage(this.key('sutm'))};
        const out = {};
        if (!sessionUtms) return out;
        for (const key of UTM_KEYS){
            if (key === 'fbclid' && !this.consent.marketing) continue;
            if (typeof sessionUtms[key] === 'string') out[key] = sessionUtms[key];
        }
        return out;
    }
    resolveRealFbc(fbclid) {
        const cookieFbc = readCookie('_fbc');
        if (fbclid && fbclid.trim().length > 0 && this.consent.marketing) {
            const cleanClick = fbclid.trim();
            const existingClick = cookieFbc?.split('.').slice(3).join('.');
            if (existingClick !== cleanClick) {
                const updatedFbc = `fb.1.${Date.now()}.${cleanClick}`;
                writeFirstPartyCookie('_fbc', updatedFbc, 90);
                return updatedFbc;
            }
        }
        if (cookieFbc && cookieFbc.startsWith('fb.')) return cookieFbc;
        return null;
    }
    forwardToTargetPixel(eventName, props, eventId) {
        if (!this.config?.metaPixelId) return;
        const allowedSet = this.config.allowedBrowserEvents ? new Set(this.config.allowedBrowserEvents) : DEFAULT_BROWSER_META_EVENTS;
        if (!allowedSet.has(eventName)) return;
        const w = typeof window !== 'undefined' ? window : null;
        const fbq = w?.fbq;
        if (typeof fbq !== 'function') return;
        try {
            if (STANDARD_META_EVENTS.has(eventName)) {
                fbq('trackSingle', this.config.metaPixelId, eventName, props, {
                    eventID: eventId
                });
            } else {
                fbq('trackSingleCustom', this.config.metaPixelId, eventName, props, {
                    eventID: eventId
                });
            }
        } catch  {}
    }
    patchSpaNavigation() {
        if (this.spaPatched || typeof window === 'undefined' || typeof history === 'undefined') return;
        this.spaPatched = true;
        this.lastTrackedUrl = location.href;
        const handleRouteChange = ()=>{
            const current = location.href;
            if (current === this.lastTrackedUrl) return;
            this.lastTrackedUrl = current;
            this.captureUrlAttribution();
            if (this.config?.autoDecorateCheckoutLinks) {
                this.decorateDocumentCheckoutLinks();
            }
            if (this.config?.autoPageView && this.consent.analytics) {
                this.track('PageView', {
                    path: location.pathname,
                    spa_navigation: true
                });
            }
        };
        const origPush = history.pushState.bind(history);
        const origReplace = history.replaceState.bind(history);
        history.pushState = (...args)=>{
            origPush(...args);
            handleRouteChange();
        };
        history.replaceState = (...args)=>{
            origReplace(...args);
            handleRouteChange();
        };
        window.addEventListener('popstate', handleRouteChange);
        window.addEventListener('pagehide', ()=>{
            this.sendBeaconFlush();
        });
        document.addEventListener('visibilitychange', ()=>{
            if (document.visibilityState === 'hidden') {
                this.sendBeaconFlush();
            }
        });
    }
    isCheckoutHost(parsed) {
        if (!this.config) return false;
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
        const host = parsed.hostname.trim().toLowerCase().replace(/\.$/, '');
        if (!host) return false;
        return this.config.checkoutDomains.some((raw)=>{
            const d = raw.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/\.$/, '');
            return Boolean(d) && (host === d || host.endsWith(`.${d}`));
        });
    }
    attachCheckoutClickHandler() {
        if (this.clickListenerAttached || typeof document === 'undefined') return;
        this.clickListenerAttached = true;
        document.addEventListener('click', (evt)=>{
            if (!this.config || !this.consent.analytics) return;
            const target = evt.target;
            if (!target) return;
            const visualCfg = window.VexaTrackConfig;
            if (Array.isArray(visualCfg?.customEvents)) {
                for (const rule of visualCfg.customEvents){
                    if (!rule || rule.trigger === 'view') continue;
                    const selector = typeof rule.selector === 'string' ? rule.selector.trim() : '';
                    const evName = typeof rule.event_name === 'string' ? rule.event_name.trim() : '';
                    if (!selector || !evName || evName.toLowerCase() === 'purchase') continue;
                    try {
                        if (target.closest(selector)) {
                            this.track(evName, {
                                trigger_source: 'visual_selector'
                            });
                        }
                    } catch  {}
                }
            }
            const dataEventEl = target.closest?.('[data-vexa-event]');
            if (dataEventEl) {
                const evName = (dataEventEl.getAttribute('data-vexa-event') || '').trim();
                if (evName && evName.toLowerCase() !== 'purchase') {
                    this.track(evName, {
                        trigger_source: 'data_attribute'
                    });
                }
            }
            const checkoutSelectors = Array.isArray(visualCfg?.checkoutSelectors) ? visualCfg.checkoutSelectors.filter((s)=>typeof s === 'string' && s.trim().length > 0) : [];
            let matchedCheckoutEl = target.closest?.('[data-vexa-checkout]');
            if (!matchedCheckoutEl) {
                for (const sel of checkoutSelectors){
                    try {
                        const found = target.closest(sel);
                        if (found) {
                            matchedCheckoutEl = found;
                            break;
                        }
                    } catch  {}
                }
            }
            const anchor = target.closest?.('a[href]');
            if (anchor) {
                const href = anchor.getAttribute('href');
                if (href) {
                    try {
                        const parsed = new URL(href, location.href);
                        if (this.isCheckoutHost(parsed) || matchedCheckoutEl) {
                            if (matchedCheckoutEl) {
                                this.track('CheckoutClick', {
                                    trigger_source: 'visual_selector'
                                });
                            }
                            anchor.setAttribute('href', this.decorateUrl(parsed.toString()));
                            this.sendBeaconFlush();
                            return;
                        }
                    } catch  {}
                }
            }
            if (matchedCheckoutEl) {
                this.track('CheckoutClick', {
                    trigger_source: 'visual_selector'
                });
                this.sendBeaconFlush();
            }
        }, {
            capture: true
        });
    }
    decorateDocumentCheckoutLinks() {
        if (!this.config || !this.consent.analytics || typeof document === 'undefined') return;
        const anchors = document.querySelectorAll('a[href]');
        for (const anchor of Array.from(anchors)){
            const href = anchor.getAttribute('href');
            if (!href) continue;
            try {
                const parsed = new URL(href, location.href);
                if (this.isCheckoutHost(parsed)) {
                    anchor.setAttribute('href', this.decorateUrl(parsed.toString()));
                }
            } catch  {}
        }
    }
    sendBeaconFlush() {
        if (!this.config || !this.consent.analytics || this.queue.length === 0) return false;
        if (typeof navigator === 'undefined' || typeof navigator.sendBeacon !== 'function') return false;
        const now = Date.now();
        const candidates = this.queue.filter((q)=>!q.beaconDispatchedAt || now - q.beaconDispatchedAt >= 5000);
        if (candidates.length === 0) return false;
        const batch = candidates.slice(0, MAX_BATCH_COUNT);
        const payloads = batch.map((q)=>q.payload);
        const url = payloads.length > 1 ? `${this.config.endpoint.replace(/\/$/, '')}/batch` : this.config.endpoint;
        const data = payloads.length > 1 ? JSON.stringify({
            project_key: this.config.projectKey,
            events: payloads
        }) : JSON.stringify(payloads[0]);
        const acceptedByBrowser = navigator.sendBeacon(url, new Blob([
            data
        ], {
            type: 'text/plain;charset=UTF-8'
        }));
        if (acceptedByBrowser) {
            for (const item of batch){
                item.beaconDispatchedAt = now;
                item.nextAttemptAt = now + 8000;
            }
            this.persistQueue();
            return true;
        }
        return false;
    }
    sendConsentUpdate(status, purposes, visitorKeyOverride) {
        const vk = visitorKeyOverride ?? this.visitorKey;
        if (!this.config || !vk) return;
        const body = JSON.stringify({
            project_key: this.config.projectKey,
            event_name: '__consent_update__',
            event_id: `consent_${Date.now()}_${randomHex(4)}`,
            visitor_key: vk,
            consent_status: status,
            purposes
        });
        fetch(this.config.endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'text/plain;charset=UTF-8'
            },
            body,
            keepalive: true
        }).catch(()=>undefined);
    }
    pruneRecentFires(now) {
        if (this.recentFires.size < 40) return;
        for (const [k, ts] of this.recentFires.entries()){
            if (now - ts > DEDUP_WINDOW_MS * 2) this.recentFires.delete(k);
        }
    }
    persistQueue() {
        if (!this.consent.analytics) return;
        this.safeSetStorage(this.key('q'), JSON.stringify(this.queue));
    }
    loadPersistedQueue() {
        if (!this.consent.analytics) return;
        const raw = this.readJsonStorage(this.key('q'));
        if (Array.isArray(raw)) {
            this.queue = raw.slice(0, MAX_QUEUE_SIZE);
        }
    }
    safeGetStorage(key) {
        try {
            return localStorage.getItem(key);
        } catch  {
            return null;
        }
    }
    safeSetStorage(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch  {}
    }
    safeRemoveStorage(key) {
        try {
            localStorage.removeItem(key);
        } catch  {}
    }
    readJsonStorage(key) {
        const raw = this.safeGetStorage(key);
        if (!raw) return null;
        try {
            return JSON.parse(raw);
        } catch  {
            return null;
        }
    }
}
const runtime = new VexaTrackerRuntime();
if (typeof document !== 'undefined') {
    const scriptEl = document.currentScript || document.querySelector('script[data-project][src*="vexa"]');
    if (scriptEl) {
        const projectKey = scriptEl.getAttribute('data-project')?.trim();
        const endpoint = scriptEl.getAttribute('data-endpoint')?.trim();
        const consentModeAttr = scriptEl.getAttribute('data-consent-mode');
        const consentMode = consentModeAttr === 'opt_in' || consentModeAttr === 'strict_gdpr' || consentModeAttr === 'opt_out' ? consentModeAttr : 'opt_in';
        const pixelModeAttr = scriptEl.getAttribute('data-pixel-mode');
        const pixelMode = pixelModeAttr === 'vexa_managed' || pixelModeAttr === 'existing_pixel' || pixelModeAttr === 'capi_only' ? pixelModeAttr : 'capi_only';
        const metaPixelId = scriptEl.getAttribute('data-meta-pixel-id')?.trim() || undefined;
        if (projectKey && endpoint && isValidCollectorEndpoint(endpoint)) {
            runtime.init({
                projectKey,
                endpoint,
                consentMode,
                pixelMode,
                metaPixelId
            });
        } else if (projectKey && !endpoint) {
            console.error('[VexaTrack] Atributo data-endpoint obrigatório (ex: data-endpoint="https://<PROJETO>.supabase.co/functions/v1/api-events").');
        }
    }
}
const VexaTrackAPI = {
    init: runtime.init.bind(runtime),
    track: runtime.track.bind(runtime),
    setConsent: runtime.setConsent.bind(runtime),
    revokeConsent: runtime.revokeConsent.bind(runtime),
    hasConsent: runtime.hasConsent.bind(runtime),
    getConsentPreferences: runtime.getConsentPreferences.bind(runtime),
    getTrackingToken: runtime.getTrackingToken.bind(runtime),
    getAttribution: runtime.getAttribution.bind(runtime),
    decorateUrl: runtime.decorateUrl.bind(runtime),
    navigateToCheckout: runtime.navigateToCheckout.bind(runtime),
    flush: runtime.flush.bind(runtime)
};
if (typeof window !== 'undefined') {
    window.VexaTrack = VexaTrackAPI;
}

})();
