"use strict";

/* ===========================================================
   SEO Audit Tool
   Frontend Controller
   Phase 3A
=========================================================== */

/* ===========================================================
   DOM REFERENCES
=========================================================== */

const urlInput = document.getElementById("url-input");
const auditButton = document.getElementById("audit-btn");

const loading = document.getElementById("loading");

const errorBanner = document.getElementById("error-banner");
const errorMessage = document.getElementById("error-message");

const results = document.getElementById("results");

const statusBadge = document.getElementById("status-badge");
const responseTime = document.getElementById("response-time");

const h1Count = document.getElementById("h1");
const imageCount = document.getElementById("images");
const wordCount = document.getElementById("words");

const pageTitle = document.getElementById("title");
const metaDescription = document.getElementById("meta");

const timestamp = document.getElementById("timestamp");

/* ===========================================================
   CONFIGURATION
=========================================================== */

const API_ENDPOINT = "/audit";

const REQUEST_TIMEOUT = 15000;

const DEFAULT_ERROR_MESSAGE =
    "Something went wrong while auditing the webpage.";

const DEFAULT_TITLE =
    "No title found.";

const DEFAULT_META =
    "No meta description found.";

/* ===========================================================
   STATE
=========================================================== */

const state = {

    loading: false,

    lastAudit: null

};

/* ===========================================================
   STATUS COLORS
=========================================================== */

const STATUS_CLASSES = {

    success: "status-success",

    warning: "status-warning",

    error: "status-error"

};

/* ===========================================================
   METRIC COLORS
=========================================================== */

const METRIC_CLASSES = {

    good: "good",

    medium: "medium",

    bad: "bad"

};

/* ===========================================================
   APPLICATION START
=========================================================== */

document.body.classList.add("loaded");

/* ===========================================================
   UI HELPERS
   Phase 3B
=========================================================== */

/**
 * Show loading state
 */
function showLoading() {

    state.loading = true;

    loading.classList.remove("hidden");

    auditButton.disabled = true;

    auditButton.textContent = "Auditing...";

    hideError();

    hideResults();

}

/**
 * Hide loading state
 */
function hideLoading() {

    state.loading = false;

    loading.classList.add("hidden");

    auditButton.disabled = false;

    auditButton.textContent = "Run SEO Audit";

}

/**
 * set response time color based on value
 */
function setResponseTimeColor(value) {

    resetMetricClasses(responseTime);

    if (value < 300) {

        responseTime.classList.add("good");

    }

    else if (value < 1000) {

        responseTime.classList.add("medium");

    }

    else {

        responseTime.classList.add("bad");

    }

}

/**
 * Show error banner
 */
function showError(message = DEFAULT_ERROR_MESSAGE) {

    errorMessage.textContent = message;

    errorBanner.classList.remove("hidden");

    errorBanner.classList.add("fade");

}

/**
 * Hide error banner
 */
function hideError() {

    errorBanner.classList.add("hidden");

    errorBanner.classList.remove("fade");

}

/**
 * Show results dashboard
 */
function showResults() {

    results.classList.remove("hidden");

    results.classList.add("fade");

}

/**
 * Hide results dashboard
 */
function hideResults() {

    results.classList.add("hidden");

    results.classList.remove("fade");

}

/**
 * Update timestamp
 */
function updateTimestamp(serverTimestamp = null) {

    if (serverTimestamp) {

        const date = new Date(serverTimestamp);

        timestamp.textContent =
            `Generated on ${date.toLocaleString()}`;

        return;

    }

    const now = new Date();

    timestamp.textContent =
        `Generated on ${now.toLocaleString()}`;

}

/**
 * Clear dashboard values
 */
function clearDashboard() {

    statusBadge.textContent = "--";

    responseTime.textContent = "--";

    h1Count.textContent = "--";

    imageCount.textContent = "--";

    wordCount.textContent = "--";

    pageTitle.textContent = DEFAULT_TITLE;

    metaDescription.textContent = DEFAULT_META;

}

/**
 * Remove all status classes
 */
function resetStatusClasses() {

    statusBadge.classList.remove(

        STATUS_CLASSES.success,
        STATUS_CLASSES.warning,
        STATUS_CLASSES.error

    );

}

/**
 * Apply status badge style
 */
function setStatus(statusCode) {

    resetStatusClasses();

    const labels = {

        200: "200 OK",
        301: "301 Redirect",
        302: "302 Redirect",
        403: "403 Forbidden",
        404: "404 Not Found",
        500: "500 Server Error"

    };

    statusBadge.textContent =
        labels[statusCode] || `${statusCode}`;

    if (statusCode >= 200 && statusCode < 300) {

        statusBadge.classList.add("status-success");

    }

    else if (statusCode < 500) {

        statusBadge.classList.add("status-warning");

    }

    else {

        statusBadge.classList.add("status-error");

    }

}

/**
 * Remove metric color classes
 */
function resetMetricClasses(element) {

    element.classList.remove(

        METRIC_CLASSES.good,
        METRIC_CLASSES.medium,
        METRIC_CLASSES.bad

    );

}

/**
 * Apply metric color
 */
function setMetricColor(element, value, goodLimit, mediumLimit) {

    resetMetricClasses(element);

    if (value >= goodLimit) {

        element.classList.add(
            METRIC_CLASSES.good
        );

    }

    else if (value >= mediumLimit) {

        element.classList.add(
            METRIC_CLASSES.medium
        );

    }

    else {

        element.classList.add(
            METRIC_CLASSES.bad
        );

    }

}

/**
 * Smooth scroll to results
 */
function scrollToResults() {

    results.scrollIntoView({

        behavior: "smooth",

        block: "start"

    });

}

/**
 * Small delay helper
 */
function sleep(ms) {

    return new Promise(resolve => {

        setTimeout(resolve, ms);

    });

}

/**
 * Reset application UI
 */
function resetUI() {

    hideError();

    hideResults();

    clearDashboard();

    resetStatusClasses();

    resetMetricClasses(h1Count);

    resetMetricClasses(imageCount);

    resetMetricClasses(wordCount);

}

/* ===========================================================
   API COMMUNICATION
   Phase 3C
=========================================================== */

/**
 * Validate URL before sending to backend
 */
function validateInput(url) {

    if (!url || url.trim() === "") {

        throw new Error("Please enter a website URL.");

    }

    try {

        new URL(url);

    }

    catch {

        throw new Error("Please enter a valid URL including http:// or https://");

    }

}

/**
 * Create request timeout
 */
function createTimeoutController() {

    const controller = new AbortController();

    const timeout = setTimeout(() => {

        controller.abort();

    }, REQUEST_TIMEOUT);

    return {

        signal: controller.signal,

        timeout

    };

}

/**
 * Parse backend response
 */
async function parseResponse(response) {

    let data;

    try {

        data = await response.json();

    }

    catch {

        throw new Error("The server returned an invalid response.");

    }

    return data;

}

/**
 * Send audit request
 */
async function sendAuditRequest(url) {

    validateInput(url);

    const { signal, timeout } = createTimeoutController();

    try {

        const response = await fetch(API_ENDPOINT, {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify({

                url: url.trim()

            }),

            signal

        });

        clearTimeout(timeout);

        const data = await parseResponse(response);

        return data;

    }

    catch (error) {

        clearTimeout(timeout);

        if (error.name === "AbortError") {

            throw new Error(

                "The request timed out. Please try again."

            );

        }

        throw error;

    }

}

/**
 * Normalize backend response
 */
function normalizeAuditResponse(response) {

    if (!response.success) {

        throw new Error(

            response.error?.message ||

            DEFAULT_ERROR_MESSAGE

        );

    }

    return response.data;

}

/**
 * Perform complete audit
 */
async function performAudit(url) {

    showLoading();

    try {

        const response = await sendAuditRequest(url);

        const report = normalizeAuditResponse(response);

        state.lastAudit = report;

        return report;

    }

    finally {

        hideLoading();

    }

}

/* ===========================================================
   RENDERING
   Phase 3D
=========================================================== */

/**
 * Safely display text values
 */
function safeText(value, fallback = "Not Available") {

    if (value === null || value === undefined) {

        return fallback;

    }

    if (String(value).trim() === "") {

        return fallback;

    }

    return String(value);

}

/**
 * Format response time
 */
function formatResponseTime(ms) {

    return `${Number(ms).toFixed(0)} ms`;

}

/**
 * Render metric cards
 */
function renderMetrics(report) {

    responseTime.textContent =
        formatResponseTime(report.response_time_ms);

    setResponseTimeColor(
        report.response_time_ms
    );

    h1Count.textContent = report.h1_count;

    imageCount.textContent = report.image_count;

    wordCount.textContent = report.word_count;

    setMetricColor(h1Count, report.h1_count, 1, 0);

    setMetricColor(imageCount, report.image_count, 10, 3);

    setMetricColor(wordCount, report.word_count, 300, 100);

}

/**
 * Render title/meta cards
 */
function renderContent(report) {

    pageTitle.textContent = safeText(

        report.title,

        DEFAULT_TITLE

    );

    metaDescription.textContent = safeText(

        report.meta_description,

        DEFAULT_META

    );

}

/**
 * Render status badge
 */
function renderStatus(report) {

    setStatus(report.status_code);

}

/**
 * Render complete dashboard
 */
function renderDashboard(report) {

    renderStatus(report);

    renderMetrics(report);

    renderContent(report);

    updateTimestamp(report.timestamp);

    showResults();

    scrollToResults();

}

/**
 * Refresh dashboard from state
 */
function refreshDashboard() {

    if (!state.lastAudit) {

        return;

    }

    renderDashboard(

        state.lastAudit

    );

}

/* ===========================================================
   ERROR HANDLING & UX
   Phase 3E
=========================================================== */

/**
 * Extract user-friendly error message
 */
function getErrorMessage(error) {

    if (!error) {

        return DEFAULT_ERROR_MESSAGE;

    }

    if (error instanceof Error) {

        return error.message;

    }

    return String(error);

}

/**
 * Handle audit failure
 */
function handleAuditError(error) {

    console.error("SEO Audit Error:", error);

    hideResults();

    clearDashboard();

    showError(

        getErrorMessage(error)

    );

}

/**
 * Run complete audit workflow
 */
async function startAudit() {

    if (state.loading) {

        return;

    }

    const url = urlInput.value.trim();

    try {

        const report = await performAudit(url);

        renderDashboard(report);

    }

    catch (error) {

        handleAuditError(error);

    }

}

/**
 * Auto-hide error while typing
 */
function handleInput() {

    if (!errorBanner.classList.contains("hidden")) {

        hideError();

    }

}

/**
 * Enter key support
 */
function handleKeyPress(event) {

    if (event.key !== "Enter") {

        return;

    }

    event.preventDefault();

    startAudit();

}

/**
 * Paste URL cleanup
 */
function handlePaste() {

    setTimeout(() => {

        urlInput.value =

            urlInput.value.trim();

    }, 0);

}

/**
 * Keep protocol if omitted
 */
function normalizeInput() {

    let value = urlInput.value.trim();

    if (!value) {

        return;

    }

    const hasProtocol =

        /^https?:\/\//i.test(value);

    if (!hasProtocol) {

        value = "https://" + value;

    }

    urlInput.value = value;

}

/**
 * Prevent accidental double click
 */
function handleButtonClick(event) {

    event.preventDefault();

    if (state.loading) {

        return;

    }

    startAudit();

}

/**
 * Restore previous report
 */
function restoreLastAudit() {

    if (!state.lastAudit) {

        return;

    }

    renderDashboard(

        state.lastAudit

    );

}

/**
 * Clear dashboard if input removed
 */
function checkEmptyInput() {

    if (

        urlInput.value.trim() !== ""

    ) {

        return;

    }

    hideError();

}

/**
 * Window online event
 */
function handleOnline() {

    hideError();

}

/**
 * Window offline event
 */
function handleOffline() {

    showError(

        "You appear to be offline. Check your internet connection."

    );

}

/* ===========================================================
   EVENT LISTENERS & INITIALIZATION
   Phase 3F
=========================================================== */

/**
 * Register DOM event listeners
 */
function registerEventListeners() {

    auditButton.addEventListener(

        "click",

        handleButtonClick

    );

    urlInput.addEventListener(

        "input",

        handleInput

    );

    urlInput.addEventListener(

        "keydown",

        handleKeyPress

    );

    urlInput.addEventListener(

        "blur",

        normalizeInput

    );

    urlInput.addEventListener(

        "paste",

        handlePaste

    );

    urlInput.addEventListener(

        "input",

        checkEmptyInput

    );

    window.addEventListener(

        "online",

        handleOnline

    );

    window.addEventListener(

        "offline",

        handleOffline

    );

}

/**
 * Initialize application
 */
function initializeApp() {

    resetUI();

    registerEventListeners();

    urlInput.focus();

    if (!navigator.onLine) {

        handleOffline();

    }

    console.log(
        "%cSEO Audit Tool Ready",
        "color:#5b8cff;font-size:16px;font-weight:bold;"
    );

    console.log(
        "%cFrontend initialized successfully.",
        "color:#00d4b8;"
    );

}

/**
 * DOM Ready
 */
document.addEventListener(

    "DOMContentLoaded",

    initializeApp

);

/**
 * Restore previous audit
 * (Reserved for future persistence)
 */
window.addEventListener(

    "pageshow",

    () => {

        restoreLastAudit();

    }

);

/**
 * Prevent accidental form submission
 */
document.addEventListener(

    "submit",

    event => {

        event.preventDefault();

    }

);

/**
 * Clear loading state if page is hidden
 */
document.addEventListener(

    "visibilitychange",

    () => {

        if (

            document.hidden &&

            state.loading

        ) {

            hideLoading();

        }

    }

);

/**
 * Global error handler
 */
window.addEventListener(

    "error",

    event => {

        console.error(

            "Unhandled Error:",

            event.error

        );

    }

);

/**
 * Global Promise rejection handler
 */
window.addEventListener(

    "unhandledrejection",

    event => {

        console.error(

            "Unhandled Promise:",

            event.reason

        );

    }

);

/* ===========================================================
   END OF FILE
=========================================================== */