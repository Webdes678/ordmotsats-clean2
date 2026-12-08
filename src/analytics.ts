const measurementId = "G-CNSMJQV6XE"
const consentKey = "motsatsord.analytics-consent.v1"

export type AnalyticsConsent = "granted" | "denied"

declare global {
  interface Window {
    dataLayer?: unknown[][]
    gtag?: (...args: unknown[]) => void
  }
}

let tagLoaded = false
let lastPagePath: string | undefined

export function readAnalyticsConsent(): AnalyticsConsent | undefined {
  try {
    const stored = window.localStorage.getItem(consentKey)
    return stored === "granted" || stored === "denied" ? stored : undefined
  } catch {
    return undefined
  }
}

export function saveAnalyticsConsent(choice: AnalyticsConsent) {
  try {
    window.localStorage.setItem(consentKey, choice)
  } catch {
    // The choice still applies until the page is reloaded if storage is unavailable.
  }
}

function loadAnalytics() {
  if (tagLoaded) return
  tagLoaded = true

  window.dataLayer = window.dataLayer || []
  window.gtag = (...args: unknown[]) => { window.dataLayer?.push(args) }
  window.gtag("consent", "default", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  })
  window.gtag("consent", "update", { analytics_storage: "granted" })
  window.gtag("js", new Date())
  window.gtag("config", measurementId, { send_page_view: false })

  const script = document.createElement("script")
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`
  document.head.appendChild(script)
}

export function trackPageView(path: string) {
  if (lastPagePath === path) return
  loadAnalytics()
  lastPagePath = path
  window.gtag?.("event", "page_view", {
    page_title: document.title,
    page_location: window.location.origin + path,
  })
}

export function stopAnalytics() {
  window.gtag?.("consent", "update", { analytics_storage: "denied" })
  lastPagePath = undefined
}
