/**
 * KnockoutNotes Cloudflare Worker
 * Handles Subscription API, Double Opt-In Verification, Unsubscribe,
 * Admin Authentication, Content Publishing Notifications, and Admin Dashboard API.
 * Static assets fall back transparently to env.ASSETS.
 */

import {
  generateSecureToken,
  verifyPassword,
  parseCookies,
  createSessionCookie,
  clearSessionCookie,
  validateAdminSession,
  extractUserSessionId,
  validateUserSession
} from './auth.js';
import { checkRateLimit, resetRateLimit, getClientIp } from './rate-limit.js';

import {
  handleRegister,
  handleLogin,
  handleLogout,
  handleGetMe,
  handleUpdateProfile,
  handleChangePassword,
  handleForgotPassword,
  handleResetPassword,
  handleGetBookmarks,
  handleToggleBookmark,
  handleDeleteBookmark,
  handleGetNotes,
  handleCreateNote,
  handleUpdateNote,
  handleDeleteNote,
  handleGetStickyNotes,
  handleCreateStickyNote,
  handleUpdateStickyNote,
  handleDeleteStickyNote,
  handleSync,
  handleGetPyqProgress,
  handleSavePyqProgress,
  handleGoogleAuth,
  handleGoogleAuthStart,
  handleGoogleAuthCallback,
  handleGetAuthConfig
} from './user-workspace.js';

import {
  renderVerificationEmail,
  renderWelcomeEmail,
  renderContentNotificationEmail,
  renderBroadcastEmail,
  renderAdminAlertEmail
} from './email-templates.js';

import { sendEmail, sendBulkEmails } from './mailersend.js';
import {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  listContent,
  getContentById,
  createContent,
  updateContent,
  setContentStatus,
  deleteContent,
  listAuditLogs,
  recordAuditLog
} from './cms.js';
import {
  listFiles,
  handleFileUpload,
  deleteFile,
  serveFile,
  isR2Configured
} from './files.js';
import { getWebAnalytics } from './analytics.js';
import {
  listRegionalImages,
  upsertRegionalImage,
  upsertRegionalMarkers,
  deleteRegionalImage
} from './regional-images.js';
import {
  getWorkstationMarkers,
  upsertWorkstationMarkers
} from './workstation.js';
import {
  handleGetChapterPricing,
  handleCreateCashfreeOrder,
  handleVerifyCashfreeOrder,
  handleCashfreeWebhook,
  handleDownloadChapterPDF,
  handleGetUserPaymentHistory,
  handleGetUserInvoices,
  handleGetSingleInvoice,
  handleAdminPaymentsOverview,
  handleAdminUpdatePricing,
  handleAdminBulkUpdatePricing,
  handleCancelOrder,
  handleRaisePaymentDispute,
  handleGetUserDisputes,
  isServerAdmin,
  PRIMARY_ADMIN_EMAIL
} from './payments.js';
import {
  handleDrKnockyStatus,
  handleDrKnockyChat,
  handleDrKnockyConversations,
  handleDrKnockySaved,
  handleDrKnockyFeedback,
  handleAdminDrKnockyOverview,
  handleAdminDrKnockySettings,
  handleAdminDrKnockyFeedbackAction,
  handleAdminDrKnockyTest
} from './dr-knocky.js';


// Standard CORS headers fallback
const DEFAULT_ALLOWED_METHODS = 'GET, POST, PUT, DELETE, OPTIONS';
const DEFAULT_ALLOWED_HEADERS = 'Content-Type, Authorization, X-Requested-With, x-webhook-signature, x-webhook-timestamp, x-webhook-version, x-idempotency-key';

function getSiteUrl(request, env) {
  if (env && env.SITE_URL) return env.SITE_URL.replace(/\/$/, '');
  const url = new URL(request.url);
  return `${url.protocol}//${url.host}`;
}

function getCorsHeaders(request, env) {
  const origin = request.headers.get('Origin');
  if (!origin) {
    return {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': DEFAULT_ALLOWED_METHODS,
      'Access-Control-Allow-Headers': DEFAULT_ALLOWED_HEADERS
    };
  }

  const siteUrl = getSiteUrl(request, env);
  let isAllowed = false;

  try {
    const originUrl = new URL(origin);
    const siteOrigin = new URL(siteUrl).origin;
    const reqOrigin = new URL(request.url).origin;

    if (
      originUrl.origin === siteOrigin ||
      originUrl.origin === reqOrigin ||
      originUrl.hostname === 'localhost' ||
      originUrl.hostname === '127.0.0.1' ||
      origin === 'capacitor://localhost'
    ) {
      isAllowed = true;
    }
  } catch (_) {}

  if (isAllowed) {
    return {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Methods': DEFAULT_ALLOWED_METHODS,
      'Access-Control-Allow-Headers': DEFAULT_ALLOWED_HEADERS,
      'Vary': 'Origin'
    };
  }

  return {
    'Access-Control-Allow-Origin': siteUrl,
    'Access-Control-Allow-Methods': DEFAULT_ALLOWED_METHODS,
    'Access-Control-Allow-Headers': DEFAULT_ALLOWED_HEADERS,
    'Vary': 'Origin'
  };
}

function applySecurityHeaders(headers, request, isHtml = false) {
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'SAMEORIGIN');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  try {
    const url = new URL(request.url);
    if (url.protocol === 'https:') {
      headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
  } catch (_) {}

  if (isHtml) {
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob: https://static.cloudflareinsights.com https://bondin.io https://sdk.cashfree.com https://accounts.google.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob: https:",
      "connect-src 'self' blob: data: https://api.cashfree.com https://sandbox.cashfree.com https://cloudflareinsights.com https://accounts.google.com https://oauth2.googleapis.com https://script.google.com https://script.googleusercontent.com",
      "worker-src 'self' blob:",
      "frame-src 'self' https://bondin.io https://api.cashfree.com",
      "frame-ancestors 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self' https://accounts.google.com"
    ].join('; ');
    headers.set('Content-Security-Policy', csp);
  }
  return headers;
}

function jsonResponse(data, status = 200, extraHeaders = {}, request = null, env = null) {
  const cors = (request && env) ? getCorsHeaders(request, env) : {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': DEFAULT_ALLOWED_METHODS,
    'Access-Control-Allow-Headers': DEFAULT_ALLOWED_HEADERS
  };
  const headers = new Headers({
    'Content-Type': 'application/json',
    ...cors,
    ...extraHeaders
  });
  if (request) {
    applySecurityHeaders(headers, request, false);
  } else {
    headers.set('X-Content-Type-Options', 'nosniff');
  }
  headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  return new Response(JSON.stringify(data), {
    status,
    headers
  });
}

function redirectResponse(url, extraHeaders = {}) {
  return new Response(null, {
    status: 302,
    headers: {
      Location: url,
      ...extraHeaders
    }
  });
}

async function parseJsonBody(request, maxBytes = 65536) {
  const contentLength = parseInt(request.headers.get('content-length') || '0', 10);
  if (contentLength > maxBytes) {
    return { errorResponse: jsonResponse({ error: 'Payload too large. Maximum size exceeded.' }, 413) };
  }
  try {
    const text = await request.text();
    if (text.length > maxBytes) {
      return { errorResponse: jsonResponse({ error: 'Payload too large. Maximum size exceeded.' }, 413) };
    }
    const data = JSON.parse(text);
    return { data };
  } catch (err) {
    return { errorResponse: jsonResponse({ error: 'Malformed JSON payload.' }, 400) };
  }
}

function isValidEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const re = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  return re.test(email.trim()) && email.length <= 254;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    // Handle preflight OPTIONS with origin-validated CORS
    if (request.method === 'OPTIONS') {
      const cors = getCorsHeaders(request, env);
      return new Response(null, {
        status: 204,
        headers: {
          ...cors,
          'Access-Control-Max-Age': '86400'
        }
      });
    }

    // ==========================================
    // 0. ADMIN ROUTE INTERCEPTION & AUTH GUARD
    // ==========================================
    // Canonicalize /admin/login.html -> /admin/login
    if (pathname === '/admin/login.html') {
      return redirectResponse('/admin/login');
    }

    // Login page handling
    if (pathname === '/admin/login') {
      const hasAdmin = await isServerAdmin(null, env, request);
      if (hasAdmin) {
        return redirectResponse('/admin/');
      }
      if (env.ASSETS) {
        return env.ASSETS.fetch(request);
      }
    }

    // Canonicalize /admin/index.html -> /admin/
    if (pathname === '/admin/index.html') {
      const hasAdmin = await isServerAdmin(null, env, request);
      if (!hasAdmin) {
        return redirectResponse('/admin/login');
      }
      return redirectResponse('/admin/');
    }

    // Canonicalize /admin (without trailing slash) -> /admin/
    if (pathname === '/admin') {
      const hasAdmin = await isServerAdmin(null, env, request);
      if (!hasAdmin) {
        return redirectResponse('/admin/login');
      }
      return redirectResponse('/admin/');
    }

    // Admin dashboard and sub-routes (/admin/, /admin/content, /admin/dr-knocky, etc.)
    // Note: static files with extensions (.css, .js, .png, etc.) pass through directly to ASSETS below
    if (pathname === '/admin/' || (pathname.startsWith('/admin/') && !pathname.includes('.'))) {
      const hasAdmin = await isServerAdmin(null, env, request);
      if (!hasAdmin) {
        return redirectResponse('/admin/login');
      }
      if (env.ASSETS) {
        const adminReq = new Request(new URL('/admin/', request.url), request);
        return env.ASSETS.fetch(adminReq);
      }
    }

    // Dedicated Dr. Knocky AI Workspace route (/dr-knocky)
    if (pathname === '/dr-knocky' || pathname === '/dr-knocky/') {
      if (env.ASSETS) {
        const dkReq = new Request(new URL('/dr-knocky', request.url), request);
        const dkRes = await env.ASSETS.fetch(dkReq);
        const h = new Headers(dkRes.headers);
        applySecurityHeaders(h, request, true);
        return new Response(dkRes.body, { status: dkRes.status, headers: h });
      }
    }

    // ==========================================
    // ANDROID APK DOWNLOAD ROUTE
    // ==========================================
    if (pathname === '/knockoutnotes.apk' || pathname === '/download/app' || pathname === '/download/android') {
      if (env.ASSETS) {
        const assetReq = new Request(new URL('/knockoutnotes.apk', request.url), request);
        const res = await env.ASSETS.fetch(assetReq);
        if (res && res.status === 200) {
          const headers = new Headers(res.headers);
          headers.set('Content-Type', 'application/vnd.android.package-archive');
          return new Response(res.body, { status: 200, headers });
        }
      }
    }

    // ==========================================
    // SEO: XML SITEMAP & ROBOTS
    // ==========================================
    if (pathname === '/sitemap.xml') {
      if (request.method === 'HEAD') {
        const headHeaders = new Headers();
        headHeaders.set('Content-Type', 'application/xml; charset=utf-8');
        headHeaders.set('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
        headHeaders.set('X-Content-Type-Options', 'nosniff');
        return new Response(null, { status: 200, headers: headHeaders });
      }
      if (env.ASSETS) {
        const sitemapReq = new Request(new URL('/sitemap.xml', request.url), request);
        const sitemapRes = await env.ASSETS.fetch(sitemapReq);
        if (sitemapRes && sitemapRes.status === 200) {
          let sitemapText = await sitemapRes.text();
          const host = url.host;
          if (host && !host.includes('workers.dev')) {
            sitemapText = sitemapText.replaceAll('https://knockoutnotes.knockoutnotes-anaesthesia.workers.dev', url.origin);
          }
          const headers = new Headers(sitemapRes.headers);
          headers.set('Content-Type', 'application/xml; charset=utf-8');
          headers.set('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
          headers.set('X-Content-Type-Options', 'nosniff');
          return new Response(sitemapText, { status: 200, headers });
        }
      }
    }

    if (pathname === '/robots.txt') {
      if (env.ASSETS) {
        const robotsReq = new Request(new URL('/robots.txt', request.url), request);
        const robotsRes = await env.ASSETS.fetch(robotsReq);
        if (robotsRes && robotsRes.status === 200) {
          const headers = new Headers(robotsRes.headers);
          headers.set('Content-Type', 'text/plain; charset=utf-8');
          headers.set('Cache-Control', 'public, max-age=86400');
          headers.set('X-Content-Type-Options', 'nosniff');
          return new Response(robotsRes.body, { status: 200, headers });
        }
      }
    }

    // ==========================================
    // RECEIPT & INVOICE PAGE ROUTES
    // ==========================================
    if (
      pathname === '/receipt' ||
      pathname === '/receipt.html' ||
      pathname === '/invoice' ||
      pathname === '/invoice.html' ||
      pathname === '/sample-receipt' ||
      pathname === '/receipt-preview'
    ) {
      // Disallow public sample receipt routes: Only server-verified administrator can preview sample receipts
      if (pathname === '/sample-receipt' || pathname === '/receipt-preview' || url.searchParams.get('mode') === 'preview') {
        const isAdmin = await isServerAdmin(null, env, request);
        if (!isAdmin) {
          // Normal users are redirected to their real workspace payments tab
          return redirectResponse('/workspace.html#payments');
        }
      }

      if (env.ASSETS) {
        if (pathname === '/sample-receipt' || pathname === '/receipt-preview') {
          const targetUrl = new URL('/receipt', request.url);
          targetUrl.searchParams.set('mode', 'preview');
          return redirectResponse(targetUrl.pathname + targetUrl.search);
        }
        return env.ASSETS.fetch(request);
      }
    }

    // ==========================================
    // 1. PUBLIC SUBSCRIPTION ROUTES
    // ==========================================


    // POST /api/subscribe
    if (pathname === '/api/subscribe' && request.method === 'POST') {
      if (!env.DB) {
        return jsonResponse({ error: 'Database binding not configured' }, 500);
      }

      try {
        const clientIp = getClientIp(request);
        const rl = await checkRateLimit(env.DB, 'sub_ip:' + clientIp, 10, 3600, 3600);
        if (!rl.allowed) {
          return jsonResponse(
            { error: `Too many subscription attempts. Please try again in ${Math.ceil(rl.retryAfter / 60)} minutes.` },
            429,
            { 'Retry-After': String(rl.retryAfter) }
          );
        }

        const { data: body, errorResponse } = await parseJsonBody(request, 16384);
        if (errorResponse) return errorResponse;

        const email = (body?.email || '').trim().toLowerCase();
        const name = (body?.name || '').trim().substring(0, 100);
        const sourcePage = (body?.sourcePage || 'website').trim().substring(0, 100);

        if (!isValidEmail(email)) {
          return jsonResponse({ error: 'Please enter a valid email address.' }, 400);
        }

        const siteUrl = getSiteUrl(request, env);
        const existing = await env.DB
          .prepare('SELECT * FROM subscribers WHERE email = ?')
          .bind(email)
          .first();

        let unsubscribeToken;

        if (existing) {
          if (existing.status === 'active') {
            return jsonResponse({
              success: true,
              message: "You're already subscribed to KnockoutNotes."
            });
          }

          if (existing.status === 'banned') {
            return jsonResponse({ error: 'Unable to subscribe this email address.' }, 403);
          }

          // Existing pending or unsubscribed subscriber -> reactivate directly to active
          unsubscribeToken = existing.unsubscribe_token || generateSecureToken(24);
          await env.DB
            .prepare(`
              UPDATE subscribers 
              SET status = 'active', verified_at = datetime('now'), unsubscribed_at = NULL, verification_token = NULL, unsubscribe_token = ?, source_page = COALESCE(?, source_page), updated_at = datetime('now')
              WHERE id = ?
            `)
            .bind(unsubscribeToken, sourcePage, existing.id)
            .run();
        } else {
          // New subscriber insert directly as active
          unsubscribeToken = generateSecureToken(24);
          await env.DB
            .prepare(`
              INSERT INTO subscribers (email, name, status, verified_at, unsubscribe_token, source_page, created_at, updated_at)
              VALUES (?, ?, 'active', datetime('now'), ?, ?, datetime('now'), datetime('now'))
            `)
            .bind(email, name || null, unsubscribeToken, sourcePage)
            .run();
        }

        // Dispatch exactly ONE welcome email in background
        const supportUrl = env.SUPPORT_URL || 'https://bondin.io/@knockoutnotes/support';
        const welcomeTemplate = renderWelcomeEmail({
          siteUrl,
          supportUrl,
          unsubscribeToken,
          email
        });

        ctx.waitUntil(
          sendEmail({
            apiKey: env.MAILERSEND_API_TOKEN,
            from: env.FROM_EMAIL,
            to: email,
            subject: welcomeTemplate.subject,
            html: welcomeTemplate.html,
            text: welcomeTemplate.text,
            emailType: 'welcome',
            db: env.DB
          })
        );

        // Notify Admin of new active subscriber
        const adminNotifyEmail = env.ADMIN_NOTIFICATION_EMAIL || env.ADMIN_EMAIL;
        if (adminNotifyEmail) {
          const activeCountRow = await env.DB
            .prepare("SELECT COUNT(*) as count FROM subscribers WHERE status = 'active'")
            .first();

          const adminAlert = renderAdminAlertEmail({
            type: 'new_subscriber',
            email: email,
            details: {
              source: sourcePage,
              date: new Date().toUTCString(),
              totalActive: activeCountRow?.count || 1
            }
          });

          ctx.waitUntil(
            sendEmail({
              apiKey: env.MAILERSEND_API_TOKEN,
              from: env.FROM_EMAIL,
              to: adminNotifyEmail,
              subject: adminAlert.subject,
              html: adminAlert.html,
              text: adminAlert.text,
              emailType: 'admin_alert',
              db: env.DB
            })
          );
        }

        return jsonResponse({
          success: true,
          message: "You're in! Check your inbox for a little welcome note."
        });
      } catch (err) {
        console.error('[Subscribe Error]:', err);
        return jsonResponse({ error: 'Failed to process subscription. Please try again.' }, 500);
      }
    }

    // GET /subscribe/verify?token=...
    if (pathname === '/subscribe/verify' && request.method === 'GET') {
      const token = url.searchParams.get('token');
      const siteUrl = getSiteUrl(request, env);

      if (!token || !env.DB) {
        return redirectResponse(`${siteUrl}/subscribe-confirmed.html?status=invalid`);
      }

      try {
        const now = new Date().toISOString();
        const subscriber = await env.DB
          .prepare('SELECT * FROM subscribers WHERE verification_token = ? AND status != "banned"')
          .bind(token)
          .first();

        if (!subscriber) {
          return redirectResponse(`${siteUrl}/subscribe-confirmed.html?status=invalid`);
        }

        if (subscriber.verification_expires_at && subscriber.verification_expires_at < now) {
          return redirectResponse(`${siteUrl}/subscribe-confirmed.html?status=expired`);
        }

        // Activate subscriber
        await env.DB
          .prepare(`
            UPDATE subscribers 
            SET status = 'active', verified_at = datetime('now'), verification_token = NULL, updated_at = datetime('now')
            WHERE id = ?
          `)
          .bind(subscriber.id)
          .run();

        // Send Welcome email
        const welcome = renderWelcomeEmail({
          siteUrl,
          supportUrl: env.SUPPORT_URL,
          unsubscribeToken: subscriber.unsubscribe_token,
          email: subscriber.email
        });

        ctx.waitUntil(
          sendEmail({
            apiKey: env.MAILERSEND_API_TOKEN,
            from: env.FROM_EMAIL,
            to: subscriber.email,
            subject: welcome.subject,
            html: welcome.html,
            text: welcome.text,
            emailType: 'welcome',
            db: env.DB
          })
        );

        // Notify Admin of new confirmed subscriber
        const adminNotifyEmail = env.ADMIN_NOTIFICATION_EMAIL || env.ADMIN_EMAIL;
        if (adminNotifyEmail) {
          const activeCountRow = await env.DB
            .prepare("SELECT COUNT(*) as count FROM subscribers WHERE status = 'active'")
            .first();

          const adminAlert = renderAdminAlertEmail({
            type: 'new_subscriber',
            email: subscriber.email,
            details: {
              source: subscriber.source_page || 'website',
              date: new Date().toUTCString(),
              totalActive: activeCountRow?.count || 1
            }
          });

          ctx.waitUntil(
            sendEmail({
              apiKey: env.MAILERSEND_API_TOKEN,
              from: env.FROM_EMAIL,
              to: adminNotifyEmail,
              subject: adminAlert.subject,
              html: adminAlert.html,
              text: adminAlert.text,
              emailType: 'admin_alert',
              db: env.DB
            })
          );
        }

        return redirectResponse(`${siteUrl}/subscribe-confirmed.html?status=success`);
      } catch (err) {
        console.error('[Verify Error]:', err);
        return redirectResponse(`${siteUrl}/subscribe-confirmed.html?status=error`);
      }
    }

    // GET /unsubscribe?token=...
    if (pathname === '/unsubscribe' && request.method === 'GET') {
      const token = url.searchParams.get('token');
      const siteUrl = getSiteUrl(request, env);

      if (!token || !env.DB) {
        return redirectResponse(`${siteUrl}/unsubscribe-confirmed.html?status=invalid`);
      }

      try {
        const subscriber = await env.DB
          .prepare('SELECT * FROM subscribers WHERE unsubscribe_token = ?')
          .bind(token)
          .first();

        if (!subscriber) {
          return redirectResponse(`${siteUrl}/unsubscribe-confirmed.html?status=invalid`);
        }

        if (subscriber.status === 'unsubscribed') {
          return redirectResponse(`${siteUrl}/unsubscribe-confirmed.html?status=already`);
        }

        // Unsubscribe
        await env.DB
          .prepare(`
            UPDATE subscribers 
            SET status = 'unsubscribed', unsubscribed_at = datetime('now'), updated_at = datetime('now')
            WHERE id = ?
          `)
          .bind(subscriber.id)
          .run();

        // Notify Admin
        const adminNotifyEmail = env.ADMIN_NOTIFICATION_EMAIL || env.ADMIN_EMAIL;
        if (adminNotifyEmail) {
          const activeCountRow = await env.DB
            .prepare("SELECT COUNT(*) as count FROM subscribers WHERE status = 'active'")
            .first();

          const adminAlert = renderAdminAlertEmail({
            type: 'unsubscribe',
            email: subscriber.email,
            details: {
              date: new Date().toUTCString(),
              totalActive: activeCountRow?.count || 0
            }
          });

          ctx.waitUntil(
            sendEmail({
              apiKey: env.MAILERSEND_API_TOKEN,
              from: env.FROM_EMAIL,
              to: adminNotifyEmail,
              subject: adminAlert.subject,
              html: adminAlert.html,
              text: adminAlert.text,
              emailType: 'admin_alert',
              db: env.DB
            })
          );
        }

        return redirectResponse(`${siteUrl}/unsubscribe-confirmed.html?status=success`);
      } catch (err) {
        console.error('[Unsubscribe Error]:', err);
        return redirectResponse(`${siteUrl}/unsubscribe-confirmed.html?status=error`);
      }
    }

    // ==========================================
    // 2. ADMIN AUTHENTICATION
    // ==========================================

    // POST /api/admin/login
    if (pathname === '/api/admin/login' && request.method === 'POST') {
      try {
        const clientIp = getClientIp(request);
        const rl = await checkRateLimit(env.DB, 'admin_ip:' + clientIp, 5, 900, 900);
        if (!rl.allowed) {
          return jsonResponse(
            { error: `Too many failed login attempts. Locked out for security. Try again in ${Math.ceil(rl.retryAfter / 60)} minutes.` },
            429,
            { 'Retry-After': String(rl.retryAfter) }
          );
        }

        const { data, errorResponse } = await parseJsonBody(request, 16384);
        if (errorResponse) return errorResponse;

        const username = data?.username;
        const password = data?.password;
        const expectedUsername = env.ADMIN_USERNAME || 'admin.knockoutnotes';
        const expectedPasswordHash = env.ADMIN_PASSWORD_HASH || '';

        if (!username || !password) {
          return jsonResponse({ error: 'Username and password are required' }, 400);
        }

        const isUserValid = (username.trim() === expectedUsername);
        const isPassValid = await verifyPassword(password, expectedPasswordHash);

        if (!isUserValid || !isPassValid) {
          return jsonResponse({ error: 'Invalid credentials' }, 401);
        }

        // Clear lock on successful login
        await resetRateLimit(env.DB, 'admin_ip:' + clientIp);

        const sessionId = generateSecureToken(32);
        const expiresAt = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
        const ip = request.headers.get('CF-Connecting-IP') || '';
        const ua = request.headers.get('User-Agent') || '';

        if (env.DB) {
          await env.DB
            .prepare(`
              INSERT INTO admin_sessions (session_id, admin_username, expires_at, ip_address, user_agent, created_at)
              VALUES (?, ?, ?, ?, ?, datetime('now'))
            `)
            .bind(sessionId, expectedUsername, expiresAt, ip, ua)
            .run();

          await recordAuditLog(env.DB, expectedUsername, 'login', 'session', sessionId, { ip, ua }, ip);
        }

        const cookie = createSessionCookie(sessionId);
        return jsonResponse({ success: true, username: expectedUsername }, 200, {
          'Set-Cookie': cookie
        });
      } catch (err) {
        console.error('[Admin Login Error]:', err);
        return jsonResponse({ error: 'Login process failed' }, 500);
      }
    }

    // POST /api/admin/logout
    if (pathname === '/api/admin/logout' && request.method === 'POST') {
      const cookies = parseCookies(request);
      const sessionId = cookies.admin_session;

      if (sessionId && env.DB) {
        const session = await validateAdminSession(env.DB, sessionId);
        if (session) {
          const ip = request.headers.get('CF-Connecting-IP') || '';
          await recordAuditLog(env.DB, session.admin_username, 'logout', 'session', sessionId, 'Admin signed out', ip);
        }
        await env.DB
          .prepare('DELETE FROM admin_sessions WHERE session_id = ?')
          .bind(sessionId)
          .run();
      }

      return jsonResponse({ success: true }, 200, {
        'Set-Cookie': clearSessionCookie()
      });
    }


    // GET /api/admin/me
    if (pathname === '/api/admin/me' && request.method === 'GET') {
      const sessionId = extractUserSessionId(request);
      const userAuth = sessionId && env.DB ? await validateUserSession(env.DB, sessionId) : null;
      const isAdmin = await isServerAdmin(userAuth, env, request);
      if (!isAdmin) {
        return jsonResponse({ authenticated: false }, 401);
      }
      const adminUsername = (userAuth && userAuth.user && userAuth.user.email === PRIMARY_ADMIN_EMAIL)
        ? (userAuth.user.name || userAuth.user.email)
        : (env.ADMIN_USERNAME || 'admin.knockoutnotes');
      return jsonResponse({ authenticated: true, username: adminUsername });
    }

    // ==========================================
    // REGIONAL ANAESTHESIA — PUBLIC IMAGE OVERRIDES (no auth)
    // Read-only map of block_id -> real/reference ultrasound image, set from
    // the admin panel. Regional-anaesthesia.html fetches this to show a real
    // image instead of the simulated fallback for blocks that have one.
    // ==========================================
    if (pathname === '/api/regional-images' && request.method === 'GET') {
      try {
        const images = await listRegionalImages(env.DB);
        return jsonResponse(images);
      } catch (err) {
        // Never break the public page over this — degrade to "no overrides".
        return jsonResponse({});
      }
    }

    // ==========================================
    // 3D Workstation Marker Overrides (public)
    // ==========================================
    if (pathname === '/api/workstation-markers' && request.method === 'GET') {
      try {
        const markers = await getWorkstationMarkers(env.DB);
        return jsonResponse(markers || { components: [] });
      } catch (err) {
        return jsonResponse({ components: [] });
      }
    }

    // ==========================================
    // USER AUTHENTICATION & WORKSPACE ROUTES
    // ==========================================
    if (pathname === '/api/auth/register' && request.method === 'POST') {
      return handleRegister(request, env);
    }
    if (pathname === '/api/auth/login' && request.method === 'POST') {
      return handleLogin(request, env);
    }
    if (pathname === '/api/auth/logout' && request.method === 'POST') {
      return handleLogout(request, env);
    }
    if (pathname === '/api/auth/forgot-password' && request.method === 'POST') {
      return handleForgotPassword(request, env);
    }
    if (pathname === '/api/auth/reset-password' && request.method === 'POST') {
      return handleResetPassword(request, env);
    }
    if (pathname === '/api/auth/google' && request.method === 'POST') {
      return handleGoogleAuth(request, env);
    }
    if (pathname === '/api/auth/google/start' && request.method === 'GET') {
      return handleGoogleAuthStart(request, env);
    }
    if (pathname === '/api/auth/google/callback' && request.method === 'GET') {
      return handleGoogleAuthCallback(request, env);
    }
    if (pathname === '/api/auth/config' && request.method === 'GET') {
      return handleGetAuthConfig(request, env);
    }

    // Authenticated user session middleware
    if (pathname === '/api/auth/me' || pathname === '/api/auth/profile' || pathname === '/api/auth/password' || pathname.startsWith('/api/user/')) {
      const sessionId = extractUserSessionId(request);
      const userAuth = await validateUserSession(env.DB, sessionId);

      if (!userAuth) {
        if (pathname === '/api/auth/me' && request.method === 'GET') {
          return jsonResponse({ authenticated: false, user: null }, 200, {}, request, env);
        }
        return jsonResponse({ error: 'Unauthorized. Please log in.', authenticated: false }, 401, {}, request, env);
      }

      if (pathname === '/api/auth/me' && request.method === 'GET') {
        return handleGetMe(request, env, userAuth);
      }
      if (pathname === '/api/auth/profile' && request.method === 'PUT') {
        return handleUpdateProfile(request, env, userAuth);
      }
      if (pathname === '/api/auth/password' && request.method === 'PUT') {
        return handleChangePassword(request, env, userAuth);
      }

      // Bookmarks
      if (pathname === '/api/user/bookmarks' && request.method === 'GET') {
        return handleGetBookmarks(request, env, userAuth);
      }
      if (pathname === '/api/user/bookmarks/toggle' && request.method === 'POST') {
        return handleToggleBookmark(request, env, userAuth);
      }
      if (pathname.startsWith('/api/user/bookmarks/') && request.method === 'DELETE') {
        const contentId = pathname.replace('/api/user/bookmarks/', '');
        return handleDeleteBookmark(request, env, userAuth, contentId);
      }

      // Personal Notes
      if (pathname === '/api/user/notes' && request.method === 'GET') {
        return handleGetNotes(request, env, userAuth);
      }
      if (pathname === '/api/user/notes' && request.method === 'POST') {
        return handleCreateNote(request, env, userAuth);
      }
      if (pathname.startsWith('/api/user/notes/') && request.method === 'PUT') {
        const noteId = pathname.replace('/api/user/notes/', '');
        return handleUpdateNote(request, env, userAuth, noteId);
      }
      if (pathname.startsWith('/api/user/notes/') && request.method === 'DELETE') {
        const noteId = pathname.replace('/api/user/notes/', '');
        return handleDeleteNote(request, env, userAuth, noteId);
      }

      // Contextual Sticky Notes
      if (pathname === '/api/user/sticky-notes' && request.method === 'GET') {
        return handleGetStickyNotes(request, env, userAuth);
      }
      if (pathname === '/api/user/sticky-notes' && request.method === 'POST') {
        return handleCreateStickyNote(request, env, userAuth);
      }
      if (pathname.startsWith('/api/user/sticky-notes/') && request.method === 'PUT') {
        const stickyId = pathname.replace('/api/user/sticky-notes/', '');
        return handleUpdateStickyNote(request, env, userAuth, stickyId);
      }
      if (pathname.startsWith('/api/user/sticky-notes/') && request.method === 'DELETE') {
        const stickyId = pathname.replace('/api/user/sticky-notes/', '');
        return handleDeleteStickyNote(request, env, userAuth, stickyId);
      }

      // Batch Offline Synchronization
      if (pathname === '/api/user/sync' && request.method === 'POST') {
        return handleSync(request, env, userAuth);
      }

      // Authenticated PYQ / MCQ Progress Sync
      if (pathname === '/api/user/pyq-progress' && request.method === 'GET') {
        return handleGetPyqProgress(request, env, userAuth);
      }
      if (pathname === '/api/user/pyq-progress' && request.method === 'POST') {
        return handleSavePyqProgress(request, env, userAuth);
      }

      // User Payments & Entitlements
      if (pathname === '/api/user/payments' && request.method === 'GET') {
        return handleGetUserPaymentHistory(request, env, userAuth);
      }

      // Downloadable Payment Invoices
      if (pathname === '/api/user/invoices' && request.method === 'GET') {
        return handleGetUserInvoices(request, env, userAuth);
      }
      if (pathname.startsWith('/api/user/invoices/') && request.method === 'GET') {
        const invId = decodeURIComponent(pathname.replace('/api/user/invoices/', ''));
        return handleGetSingleInvoice(request, env, userAuth, invId);
      }

      // User Disputes History
      if (pathname === '/api/user/disputes' && request.method === 'GET') {
        return handleGetUserDisputes(request, env, userAuth);
      }
    }

    // ==========================================
    // DR. KNOCKY AI MEDICAL COMPANION API
    // ==========================================
    if (pathname.startsWith('/api/dr-knocky/')) {
      const sessionId = extractUserSessionId(request);
      const userAuth = (sessionId && env.DB) ? await validateUserSession(env.DB, sessionId) : null;
      const isAdmin = await isServerAdmin(userAuth, env, request);

      let resObj = null;
      if (pathname === '/api/dr-knocky/status' && request.method === 'GET') {
        resObj = await handleDrKnockyStatus(request, env, userAuth, isAdmin);
      } else if (pathname === '/api/dr-knocky/chat' && request.method === 'POST') {
        resObj = await handleDrKnockyChat(request, env, userAuth, isAdmin);
      } else if (pathname === '/api/dr-knocky/conversations') {
        resObj = await handleDrKnockyConversations(request, env, userAuth, null);
      } else if (pathname.startsWith('/api/dr-knocky/conversations/')) {
        const convId = decodeURIComponent(pathname.replace('/api/dr-knocky/conversations/', ''));
        resObj = await handleDrKnockyConversations(request, env, userAuth, convId);
      } else if (pathname === '/api/dr-knocky/saved') {
        resObj = await handleDrKnockySaved(request, env, userAuth, null);
      } else if (pathname.startsWith('/api/dr-knocky/saved/')) {
        const savedId = decodeURIComponent(pathname.replace('/api/dr-knocky/saved/', ''));
        resObj = await handleDrKnockySaved(request, env, userAuth, savedId);
      } else if (pathname === '/api/dr-knocky/feedback' && request.method === 'POST') {
        resObj = await handleDrKnockyFeedback(request, env, userAuth);
      } else {
        return jsonResponse({ error: 'Dr. Knocky endpoint not found.' }, 404, {}, request, env);
      }

      if (resObj && resObj.rawResponse) {
        const h = new Headers(resObj.rawResponse.headers);
        const cors = getCorsHeaders(request, env);
        Object.entries(cors).forEach(([k, v]) => h.set(k, v));
        applySecurityHeaders(h, request, false);
        return new Response(resObj.rawResponse.body, { status: resObj.rawResponse.status, headers: h });
      }
      return jsonResponse(resObj.body, resObj.status || 200, resObj.headers || {}, request, env);
    }

    // ==========================================
    // CASHFREE LIVE PAYMENTS & PDF ENGINE
    // ==========================================
    if (pathname === '/api/payments/chapter-price' && request.method === 'GET') {
      const sessionId = extractUserSessionId(request);
      const userAuth = sessionId ? await validateUserSession(env.DB, sessionId) : null;
      return handleGetChapterPricing(request, env, userAuth);
    }

    if (pathname === '/api/payments/cashfree/webhook' && request.method === 'POST') {
      return handleCashfreeWebhook(request, env);
    }

    if (pathname === '/api/payments/cashfree/create-order' && request.method === 'POST') {
      const sessionId = extractUserSessionId(request);
      const userAuth = await validateUserSession(env.DB, sessionId);
      if (!userAuth) return jsonResponse({ error: 'Unauthorized. Please log in.', authenticated: false }, 401);

      const rl = await checkRateLimit(env.DB, 'order_user:' + userAuth.user.id, 15, 3600, 1800);
      if (!rl.allowed) {
        return jsonResponse(
          { error: `Too many payment order requests. Please try again in ${Math.ceil(rl.retryAfter / 60)} minutes.` },
          429,
          { 'Retry-After': String(rl.retryAfter) }
        );
      }
      return handleCreateCashfreeOrder(request, env, userAuth);
    }

    if (pathname === '/api/payments/cashfree/verify-order' && request.method === 'GET') {
      const sessionId = extractUserSessionId(request);
      const userAuth = await validateUserSession(env.DB, sessionId);
      if (!userAuth) return jsonResponse({ error: 'Unauthorized. Please log in.', authenticated: false }, 401);
      return handleVerifyCashfreeOrder(request, env, userAuth);
    }

    if (pathname === '/api/payments/cashfree/cancel-order' && request.method === 'POST') {
      const sessionId = extractUserSessionId(request);
      const userAuth = await validateUserSession(env.DB, sessionId);
      if (!userAuth) return jsonResponse({ error: 'Unauthorized. Please log in.', authenticated: false }, 401);
      return handleCancelOrder(request, env, userAuth);
    }

    if (pathname === '/api/payments/disputes' && request.method === 'POST') {
      const sessionId = extractUserSessionId(request);
      const userAuth = await validateUserSession(env.DB, sessionId);
      if (!userAuth) return jsonResponse({ error: 'Unauthorized. Please log in.', authenticated: false }, 401);
      return handleRaisePaymentDispute(request, env, userAuth);
    }

    if (pathname === '/api/study/download-pdf' && request.method === 'GET') {
      const sessionId = extractUserSessionId(request);
      const userAuth = await validateUserSession(env.DB, sessionId);
      if (!userAuth) return jsonResponse({ error: 'Unauthorized. Please log in to download chapter PDFs.', authenticated: false }, 401);
      return handleDownloadChapterPDF(request, env, userAuth);
    }

    if (pathname === '/api/admin/payments/overview' && request.method === 'GET') {
      const sessionId = extractUserSessionId(request);
      const userAuth = sessionId ? await validateUserSession(env.DB, sessionId) : null;
      return handleAdminPaymentsOverview(request, env, userAuth);
    }

    if (pathname === '/api/admin/payments/pricing' && request.method === 'POST') {
      const sessionId = extractUserSessionId(request);
      const userAuth = sessionId ? await validateUserSession(env.DB, sessionId) : null;
      return handleAdminUpdatePricing(request, env, userAuth);
    }

    if (pathname === '/api/admin/payments/pricing/bulk' && request.method === 'POST') {
      const sessionId = extractUserSessionId(request);
      const userAuth = sessionId ? await validateUserSession(env.DB, sessionId) : null;
      return handleAdminBulkUpdatePricing(request, env, userAuth);
    }

    // ==========================================
    // 3. ADMIN SECURE API MIDDLEWARE & ROUTES
    // ==========================================
    if (pathname.startsWith('/api/admin/')) {
      const sessionId = extractUserSessionId(request);
      const userAuth = sessionId && env.DB ? await validateUserSession(env.DB, sessionId) : null;
      const isAdmin = await isServerAdmin(userAuth, env, request);

      if (!isAdmin) {
        return jsonResponse({ error: 'Unauthorized. Admin privileges required.' }, 401);
      }

      // Initialize session object with admin_username for downstream audit logging and route handlers
      const cookies = parseCookies(request);
      const adminSess = (cookies.admin_session && env.DB) ? await validateAdminSession(env.DB, cookies.admin_session) : null;
      const adminUsername = (userAuth && userAuth.user && userAuth.user.email === PRIMARY_ADMIN_EMAIL)
        ? (userAuth.user.name || userAuth.user.email)
        : (adminSess?.admin_username || env.ADMIN_USERNAME || 'admin.knockoutnotes');
      const session = { admin_username: adminUsername };

      // GET /api/admin/stats
      if (pathname === '/api/admin/stats' && request.method === 'GET') {
        try {
          const totalRow = await env.DB.prepare('SELECT COUNT(*) as count FROM subscribers').first();
          const activeRow = await env.DB.prepare("SELECT COUNT(*) as count FROM subscribers WHERE status = 'active'").first();
          const pendingRow = await env.DB.prepare("SELECT COUNT(*) as count FROM subscribers WHERE status = 'pending'").first();
          const unsubRow = await env.DB.prepare("SELECT COUNT(*) as count FROM subscribers WHERE status = 'unsubscribed'").first();

          const emailsSentRow = await env.DB.prepare("SELECT COUNT(*) as count FROM email_logs WHERE status = 'sent'").first();
          const emailsFailedRow = await env.DB.prepare("SELECT COUNT(*) as count FROM email_logs WHERE status = 'failed'").first();

          // CMS Content Counts
          let contentCounts = { notes: 0, pearls: 0, calculators: 0, updates: 0, total: 0 };
          let fileCount = 0;
          try {
            const noteCountRow = await env.DB.prepare("SELECT COUNT(*) as count FROM content WHERE content_type = 'note'").first();
            const pearlCountRow = await env.DB.prepare("SELECT COUNT(*) as count FROM content WHERE content_type = 'pearl'").first();
            const calcCountRow = await env.DB.prepare("SELECT COUNT(*) as count FROM content WHERE content_type = 'calculator'").first();
            const updateCountRow = await env.DB.prepare("SELECT COUNT(*) as count FROM content WHERE content_type = 'update'").first();
            const filesCountRow = await env.DB.prepare("SELECT COUNT(*) as count FROM files").first();

            contentCounts = {
              notes: noteCountRow?.count || 0,
              pearls: pearlCountRow?.count || 0,
              calculators: calcCountRow?.count || 0,
              updates: updateCountRow?.count || 0,
              total: (noteCountRow?.count || 0) + (pearlCountRow?.count || 0) + (calcCountRow?.count || 0) + (updateCountRow?.count || 0)
            };
            fileCount = filesCountRow?.count || 0;
          } catch (_) {
            // Migration may be pending in some environments
          }

          const recentEvents = await env.DB
            .prepare('SELECT * FROM notification_events ORDER BY created_at DESC LIMIT 5')
            .all();

          return jsonResponse({
            subscribers: {
              total: totalRow?.count || 0,
              active: activeRow?.count || 0,
              pending: pendingRow?.count || 0,
              unsubscribed: unsubRow?.count || 0
            },
            emails: {
              sent: emailsSentRow?.count || 0,
              failed: emailsFailedRow?.count || 0
            },
            content: contentCounts,
            files: {
              total: fileCount,
              r2_configured: isR2Configured(env)
            },
            recentEvents: recentEvents?.results || []
          });
        } catch (err) {
          console.error('[Admin Stats Error]:', err);
          return jsonResponse({ error: 'Failed to fetch statistics' }, 500);
        }
      }


      // GET /api/admin/subscribers
      if (pathname === '/api/admin/subscribers' && request.method === 'GET') {
        try {
          const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10));
          const limit = Math.min(100, Math.max(5, parseInt(url.searchParams.get('limit') || '25', 10)));
          const offset = (page - 1) * limit;
          const status = url.searchParams.get('status') || 'all';
          const query = (url.searchParams.get('q') || '').trim();

          let sql = 'SELECT id, email, name, status, source_page, created_at, verified_at, unsubscribed_at FROM subscribers WHERE 1=1';
          let countSql = 'SELECT COUNT(*) as count FROM subscribers WHERE 1=1';
          const params = [];
          const countParams = [];

          if (status !== 'all') {
            sql += ' AND status = ?';
            countSql += ' AND status = ?';
            params.push(status);
            countParams.push(status);
          }

          if (query) {
            sql += ' AND (email LIKE ? OR name LIKE ?)';
            countSql += ' AND (email LIKE ? OR name LIKE ?)';
            const wildcard = `%${query}%`;
            params.push(wildcard, wildcard);
            countParams.push(wildcard, wildcard);
          }

          sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
          params.push(limit, offset);

          const countRow = await env.DB.prepare(countSql).bind(...countParams).first();
          const rows = await env.DB.prepare(sql).bind(...params).all();

          const total = countRow?.count || 0;
          return jsonResponse({
            subscribers: rows.results || [],
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
          });
        } catch (err) {
          console.error('[Admin Subscribers Error]:', err);
          return jsonResponse({ error: 'Failed to fetch subscribers' }, 500);
        }
      }

      // POST /api/admin/subscribers/delete
      if (pathname === '/api/admin/subscribers/delete' && request.method === 'POST') {
        try {
          const { id } = await request.json();
          if (!id) return jsonResponse({ error: 'Subscriber ID is required' }, 400);

          await env.DB.prepare('DELETE FROM subscribers WHERE id = ?').bind(id).run();
          return jsonResponse({ success: true, message: 'Subscriber removed' });
        } catch (err) {
          console.error('[Delete Subscriber Error]:', err);
          return jsonResponse({ error: 'Failed to delete subscriber' }, 500);
        }
      }

      // POST /api/admin/subscribers/toggle-status
      if (pathname === '/api/admin/subscribers/toggle-status' && request.method === 'POST') {
        try {
          const { id, status } = await request.json();
          if (!id || !['active', 'pending', 'unsubscribed', 'banned'].includes(status)) {
            return jsonResponse({ error: 'Valid ID and status required' }, 400);
          }

          await env.DB
            .prepare("UPDATE subscribers SET status = ?, updated_at = datetime('now') WHERE id = ?")
            .bind(status, id)
            .run();

          return jsonResponse({ success: true, message: `Subscriber status changed to ${status}` });
        } catch (err) {
          console.error('[Toggle Status Error]:', err);
          return jsonResponse({ error: 'Failed to update subscriber' }, 500);
        }
      }

      // GET /api/admin/subscribers/export
      if (pathname === '/api/admin/subscribers/export' && request.method === 'GET') {
        try {
          const rows = await env.DB
            .prepare('SELECT id, email, name, status, source_page, created_at, verified_at, unsubscribed_at FROM subscribers ORDER BY id ASC')
            .all();

          const list = rows.results || [];
          let csv = 'ID,Email,Name,Status,Source,CreatedAt,VerifiedAt,UnsubscribedAt\n';
          list.forEach(r => {
            const escape = s => `"${(s || '').toString().replace(/"/g, '""')}"`;
            csv += `${r.id},${escape(r.email)},${escape(r.name)},${r.status},${escape(r.source_page)},${r.created_at || ''},${r.verified_at || ''},${r.unsubscribed_at || ''}\n`;
          });

          return new Response(csv, {
            status: 200,
            headers: {
              'Content-Type': 'text/csv; charset=utf-8',
              'Content-Disposition': `attachment; filename="knockoutnotes_subscribers_${Date.now()}.csv"`
            }
          });
        } catch (err) {
          console.error('[Export CSV Error]:', err);
          return jsonResponse({ error: 'Failed to export subscribers' }, 500);
        }
      }

      // GET /api/admin/logs
      if (pathname === '/api/admin/logs' && request.method === 'GET') {
        try {
          const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10));
          const limit = Math.min(100, Math.max(5, parseInt(url.searchParams.get('limit') || '25', 10)));
          const offset = (page - 1) * limit;

          const countRow = await env.DB.prepare('SELECT COUNT(*) as count FROM email_logs').first();
          const rows = await env.DB
            .prepare('SELECT * FROM email_logs ORDER BY created_at DESC LIMIT ? OFFSET ?')
            .bind(limit, offset)
            .all();

          const total = countRow?.count || 0;
          return jsonResponse({
            logs: rows.results || [],
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
          });
        } catch (err) {
          console.error('[Admin Logs Error]:', err);
          return jsonResponse({ error: 'Failed to fetch logs' }, 500);
        }
      }

      // POST /api/admin/content/publish (Publish new note / calculator / update / resource)
      if (pathname === '/api/admin/content/publish' && request.method === 'POST') {
        try {
          const body = await request.json();
          const {
            eventType, // 'update', 'notes', 'calculator', 'resource'
            title,
            summary,
            contentUrl,
            idempotencyKey,
            sendTestEmail,
            testEmailAddress
          } = body;

          if (!title || !eventType) {
            return jsonResponse({ error: 'Title and eventType are required' }, 400);
          }

          const siteUrl = getSiteUrl(request, env);

          // Handle test send mode
          if (sendTestEmail) {
            const recipient = testEmailAddress || env.ADMIN_NOTIFICATION_EMAIL || env.ADMIN_EMAIL;
            if (!recipient) {
              return jsonResponse({ error: 'Test email address is required' }, 400);
            }

            const template = renderContentNotificationEmail({
              siteUrl,
              eventType,
              title,
              summary,
              contentUrl,
              unsubscribeToken: 'mock-test-token'
            });

            const sendRes = await sendEmail({
              apiKey: env.MAILERSEND_API_TOKEN,
              from: env.FROM_EMAIL,
              to: recipient,
              subject: `[TEST] ${template.subject}`,
              html: template.html,
              text: template.text,
              emailType: 'notification',
              db: env.DB
            });

            if (!sendRes.success) {
              return jsonResponse({ error: `Test send failed: ${sendRes.error}` }, 500);
            }

            return jsonResponse({ success: true, message: `Test email sent to ${recipient}` });
          }

          // Real Broadcast Check Idempotency Key
          if (idempotencyKey) {
            const existingEvent = await env.DB
              .prepare('SELECT id FROM notification_events WHERE idempotency_key = ?')
              .bind(idempotencyKey)
              .first();

            if (existingEvent) {
              return jsonResponse({
                error: 'This update has already been published and notified (idempotency key matched).'
              }, 409);
            }
          }

          // Fetch active subscribers
          const activeRows = await env.DB
            .prepare("SELECT email, unsubscribe_token FROM subscribers WHERE status = 'active'")
            .all();

          const recipients = activeRows.results || [];

          if (recipients.length === 0) {
            return jsonResponse({
              success: true,
              message: 'No active subscribers found to notify.',
              recipientsCount: 0
            });
          }

          // Record notification event in D1
          const eventInsert = await env.DB
            .prepare(`
              INSERT INTO notification_events (event_type, title, summary, content_url, idempotency_key, recipient_count, sent_by, created_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
            `)
            .bind(
              eventType,
              title,
              summary || null,
              contentUrl || null,
              idempotencyKey || null,
              recipients.length,
              session.admin_username
            )
            .run();

          const eventId = eventInsert.meta?.last_row_id || null;

          // Dispatch bulk emails in background
          ctx.waitUntil(
            sendBulkEmails({
              apiKey: env.MAILERSEND_API_TOKEN,
              from: env.FROM_EMAIL,
              recipients,
              renderFn: sub =>
                renderContentNotificationEmail({
                  siteUrl,
                  eventType,
                  title,
                  summary,
                  contentUrl,
                  unsubscribeToken: sub.unsubscribe_token
                }),
              emailType: 'notification',
              eventId,
              db: env.DB
            })
          );

          return jsonResponse({
            success: true,
            message: `Notification broadcast queued for ${recipients.length} active subscriber(s).`,
            recipientsCount: recipients.length,
            eventId
          });
        } catch (err) {
          console.error('[Content Publish Error]:', err);
          return jsonResponse({ error: 'Failed to publish content notification' }, 500);
        }
      }

      // POST /api/admin/broadcast (Manual broadcast message to all active subscribers)
      if (pathname === '/api/admin/broadcast' && request.method === 'POST') {
        try {
          const body = await request.json();
          const {
            subject,
            message,
            actionUrl,
            actionText,
            idempotencyKey,
            sendTestEmail,
            testEmailAddress
          } = body;

          if (!subject || !message) {
            return jsonResponse({ error: 'Subject and message are required' }, 400);
          }

          const siteUrl = getSiteUrl(request, env);

          // Handle test send mode
          if (sendTestEmail) {
            const recipient = testEmailAddress || env.ADMIN_NOTIFICATION_EMAIL || env.ADMIN_EMAIL;
            if (!recipient) {
              return jsonResponse({ error: 'Test email address is required' }, 400);
            }

            const template = renderBroadcastEmail({
              siteUrl,
              subject: `[TEST] ${subject}`,
              message,
              actionUrl,
              actionText,
              unsubscribeToken: 'mock-test-token'
            });

            const sendRes = await sendEmail({
              apiKey: env.MAILERSEND_API_TOKEN,
              from: env.FROM_EMAIL,
              to: recipient,
              subject: template.subject,
              html: template.html,
              text: template.text,
              emailType: 'broadcast',
              db: env.DB
            });

            if (!sendRes.success) {
              return jsonResponse({ error: `Test broadcast failed: ${sendRes.error}` }, 500);
            }

            return jsonResponse({ success: true, message: `Test broadcast sent to ${recipient}` });
          }

          // Real Broadcast Check Idempotency Key
          if (idempotencyKey) {
            const existingEvent = await env.DB
              .prepare('SELECT id FROM notification_events WHERE idempotency_key = ?')
              .bind(idempotencyKey)
              .first();

            if (existingEvent) {
              return jsonResponse({
                error: 'This broadcast has already been sent (idempotency key matched).'
              }, 409);
            }
          }

          // Fetch active subscribers
          const activeRows = await env.DB
            .prepare("SELECT email, unsubscribe_token FROM subscribers WHERE status = 'active'")
            .all();

          const recipients = activeRows.results || [];

          if (recipients.length === 0) {
            return jsonResponse({
              success: true,
              message: 'No active subscribers found to broadcast to.',
              recipientsCount: 0
            });
          }

          // Record notification event in D1
          const eventInsert = await env.DB
            .prepare(`
              INSERT INTO notification_events (event_type, title, summary, content_url, idempotency_key, recipient_count, sent_by, created_at)
              VALUES ('broadcast', ?, ?, ?, ?, ?, ?, datetime('now'))
            `)
            .bind(
              subject,
              message,
              actionUrl || null,
              idempotencyKey || null,
              recipients.length,
              session.admin_username
            )
            .run();

          const eventId = eventInsert.meta?.last_row_id || null;

          // Dispatch bulk emails in background
          ctx.waitUntil(
            sendBulkEmails({
              apiKey: env.MAILERSEND_API_TOKEN,
              from: env.FROM_EMAIL,
              recipients,
              renderFn: sub =>
                renderBroadcastEmail({
                  siteUrl,
                  subject,
                  message,
                  actionUrl,
                  actionText,
                  unsubscribeToken: sub.unsubscribe_token
                }),
              emailType: 'broadcast',
              eventId,
              db: env.DB
            })
          );

          return jsonResponse({
            success: true,
            message: `Broadcast queued for ${recipients.length} active subscriber(s).`,
            recipientsCount: recipients.length,
            eventId
          });
        } catch (err) {
          console.error('[Broadcast Error]:', err);
          return jsonResponse({ error: 'Failed to send broadcast' }, 500);
        }
      }

      // ----------------------------------------------------
      // WEB ANALYTICS ENDPOINT (Cloudflare GraphQL aggregate)
      // ----------------------------------------------------
      if (pathname === '/api/admin/analytics' && request.method === 'GET') {
        const period = url.searchParams.get('period') || '7d';
        const analyticsData = await getWebAnalytics(env, { period });
        return jsonResponse(analyticsData);
      }

      // ----------------------------------------------------
      // CATEGORIES CRUD ENDPOINTS
      // ----------------------------------------------------
      if (pathname === '/api/admin/categories' && request.method === 'GET') {
        try {
          const type = url.searchParams.get('type') || 'all';
          const categories = await listCategories(env.DB, { type });
          return jsonResponse({ categories });
        } catch (err) {
          return jsonResponse({ error: err.message }, 500);
        }
      }

      if (pathname === '/api/admin/categories' && request.method === 'POST') {
        try {
          const data = await request.json();
          const created = await createCategory(env.DB, data, session.admin_username);
          return jsonResponse({ success: true, category: created }, 201);
        } catch (err) {
          return jsonResponse({ error: err.message }, 400);
        }
      }

      if (pathname.startsWith('/api/admin/categories/') && request.method === 'PUT') {
        try {
          const catId = pathname.replace('/api/admin/categories/', '');
          const data = await request.json();
          const updated = await updateCategory(env.DB, catId, data, session.admin_username);
          return jsonResponse({ success: true, category: updated });
        } catch (err) {
          return jsonResponse({ error: err.message }, 400);
        }
      }

      if (pathname.startsWith('/api/admin/categories/') && request.method === 'DELETE') {
        try {
          const catId = pathname.replace('/api/admin/categories/', '');
          const result = await deleteCategory(env.DB, catId, session.admin_username);
          return jsonResponse(result);
        } catch (err) {
          return jsonResponse({ error: err.message }, 400);
        }
      }

      // ----------------------------------------------------
      // CONTENT CRUD ENDPOINTS (Notes, Pearls, Calculators, Updates)
      // ----------------------------------------------------
      if (pathname === '/api/admin/content' && request.method === 'GET') {
        try {
          const options = {
            type: url.searchParams.get('type') || 'all',
            status: url.searchParams.get('status') || 'all',
            category_id: url.searchParams.get('category_id') || null,
            q: url.searchParams.get('q') || '',
            page: url.searchParams.get('page') || '1',
            limit: url.searchParams.get('limit') || '20'
          };
          const data = await listContent(env.DB, options);
          return jsonResponse(data);
        } catch (err) {
          return jsonResponse({ error: err.message }, 500);
        }
      }

      if (pathname.startsWith('/api/admin/content/') && request.method === 'GET') {
        try {
          const contentId = pathname.replace('/api/admin/content/', '');
          const item = await getContentById(env.DB, contentId);
          if (!item) return jsonResponse({ error: 'Content item not found' }, 404);
          return jsonResponse({ content: item });
        } catch (err) {
          return jsonResponse({ error: err.message }, 500);
        }
      }

      if (pathname === '/api/admin/content' && request.method === 'POST') {
        try {
          const data = await request.json();
          const created = await createContent(env.DB, data, session.admin_username);
          return jsonResponse({ success: true, content: created }, 201);
        } catch (err) {
          return jsonResponse({ error: err.message }, 400);
        }
      }

      if (pathname.startsWith('/api/admin/content/') && pathname.endsWith('/status') && request.method === 'POST') {
        try {
          const contentId = pathname.replace('/api/admin/content/', '').replace('/status', '');
          const { status } = await request.json();
          const result = await setContentStatus(env.DB, contentId, status, session.admin_username);
          return jsonResponse({ success: true, ...result });
        } catch (err) {
          return jsonResponse({ error: err.message }, 400);
        }
      }

      if (pathname.startsWith('/api/admin/content/') && request.method === 'PUT') {
        try {
          const contentId = pathname.replace('/api/admin/content/', '');
          const data = await request.json();
          const updated = await updateContent(env.DB, contentId, data, session.admin_username);
          return jsonResponse({ success: true, content: updated });
        } catch (err) {
          return jsonResponse({ error: err.message }, 400);
        }
      }

      if (pathname.startsWith('/api/admin/content/') && request.method === 'DELETE') {
        try {
          const contentId = pathname.replace('/api/admin/content/', '');
          const result = await deleteContent(env.DB, contentId, session.admin_username);
          return jsonResponse(result);
        } catch (err) {
          return jsonResponse({ error: err.message }, 400);
        }
      }

      // ----------------------------------------------------
      // FILE MANAGER ENDPOINTS (Cloudflare R2 & Metadata)
      // ----------------------------------------------------
      if (pathname === '/api/admin/files' && request.method === 'GET') {
        try {
          const options = {
            folder: url.searchParams.get('folder') || 'all',
            q: url.searchParams.get('q') || '',
            page: url.searchParams.get('page') || '1',
            limit: url.searchParams.get('limit') || '30'
          };
          const data = await listFiles(env.DB, env, options);
          return jsonResponse(data);
        } catch (err) {
          return jsonResponse({ error: err.message }, 500);
        }
      }

      if (pathname === '/api/admin/files/upload' && request.method === 'POST') {
        try {
          const result = await handleFileUpload(request, env.DB, env, session.admin_username);
          await recordAuditLog(env.DB, session.admin_username, 'file_upload', 'file', result.id, { filename: result.filename, storage_key: result.storage_key });
          return jsonResponse({ success: true, file: result }, 201);
        } catch (err) {
          return jsonResponse({ error: err.message }, 400);
        }
      }

      if (pathname.startsWith('/api/admin/files/') && request.method === 'DELETE') {
        try {
          const fileId = pathname.replace('/api/admin/files/', '');
          const result = await deleteFile(fileId, env.DB, env, session.admin_username);
          await recordAuditLog(env.DB, session.admin_username, 'file_delete', 'file', fileId, { filename: result.filename });
          return jsonResponse(result);
        } catch (err) {
          return jsonResponse({ error: err.message }, 400);
        }
      }

      // ----------------------------------------------------
      // REGIONAL ANAESTHESIA IMAGE OVERRIDES (admin)
      // Attach a real / properly-licensed reference ultrasound image URL to
      // a block. URL + metadata only, in D1 — no R2 dependency.
      // ----------------------------------------------------
      if (pathname === '/api/admin/regional-images' && request.method === 'GET') {
        try {
          const images = await listRegionalImages(env.DB);
          return jsonResponse({ images });
        } catch (err) {
          return jsonResponse({ error: err.message }, 500);
        }
      }

      if (pathname === '/api/admin/regional-images' && request.method === 'PUT') {
        try {
          const body = await request.json();
          const blockId = (body.block_id || '').trim();
          const result = await upsertRegionalImage(env.DB, blockId, body, session.admin_username);
          await recordAuditLog(env.DB, session.admin_username, 'regional_image_set', 'regional_block_images', blockId, { image_url: body.image_url, source: body.source });
          return jsonResponse({ success: true, image: result });
        } catch (err) {
          return jsonResponse({ error: err.message }, 400);
        }
      }

      if (pathname.startsWith('/api/admin/regional-images/') && pathname.endsWith('/markers') && request.method === 'PUT') {
        try {
          const blockId = decodeURIComponent(pathname.replace('/api/admin/regional-images/', '').replace(/\/markers$/, ''));
          const body = await request.json();
          const result = await upsertRegionalMarkers(env.DB, blockId, body, session.admin_username);
          await recordAuditLog(env.DB, session.admin_username, 'regional_markers_set', 'regional_block_images', blockId, {
            labels: (body.labels || []).length,
            hasNeedle: !!body.needleOverlay,
            spreads: (body.spreadOverlay || []).length
          });
          return jsonResponse({ success: true, image: result });
        } catch (err) {
          return jsonResponse({ error: err.message }, 400);
        }
      }

      if (pathname.startsWith('/api/admin/regional-images/') && request.method === 'DELETE') {
        try {
          const blockId = decodeURIComponent(pathname.replace('/api/admin/regional-images/', ''));
          const result = await deleteRegionalImage(env.DB, blockId);
          await recordAuditLog(env.DB, session.admin_username, 'regional_image_delete', 'regional_block_images', blockId, {});
          return jsonResponse(result);
        } catch (err) {
          return jsonResponse({ error: err.message }, 400);
        }
      }

      // ----------------------------------------------------
      // 3D WORKSTATION MARKERS (Admin)
      // ----------------------------------------------------
      if (pathname === '/api/admin/workstation-markers' && request.method === 'GET') {
        try {
          const data = await getWorkstationMarkers(env.DB);
          return jsonResponse(data || { components: [] });
        } catch (err) {
          return jsonResponse({ error: err.message }, 400);
        }
      }

      if (pathname === '/api/admin/workstation-markers' && request.method === 'PUT') {
        try {
          const body = await request.json();
          const components = Array.isArray(body) ? body : body.components;
          const result = await upsertWorkstationMarkers(env.DB, components, session.admin_username);
          await recordAuditLog(env.DB, session.admin_username, 'workstation_markers_updated', 'workstation_markers', 'default', {
            count: result.count
          });
          return jsonResponse(result);
        } catch (err) {
          return jsonResponse({ error: err.message }, 400);
        }
      }

      // ----------------------------------------------------
      // AUDIT LOGS ENDPOINT
      // ----------------------------------------------------
      if (pathname === '/api/admin/audit-logs' && request.method === 'GET') {
        try {
          const options = {
            page: url.searchParams.get('page') || '1',
            limit: url.searchParams.get('limit') || '30'
          };
          const data = await listAuditLogs(env.DB, options);
          return jsonResponse(data);
        } catch (err) {
          return jsonResponse({ error: err.message }, 500);
        }
      }

      // ----------------------------------------------------
      // SETTINGS & SYSTEM STATUS ENDPOINT
      // ----------------------------------------------------
      // ----------------------------------------------------
      // MEDICAL AUDIT DASHBOARD (PYQ EVIDENCE & ANSWER KEYS)
      // ----------------------------------------------------
      if (pathname === '/api/admin/pyq-audit' && request.method === 'GET') {
        try {
          await env.DB.prepare(`
            CREATE TABLE IF NOT EXISTS pyq_editorial_audit (
              question_id TEXT PRIMARY KEY,
              validation_status TEXT NOT NULL,
              validated_answer TEXT,
              original_answer TEXT,
              proposed_answer TEXT,
              review_notes TEXT,
              references_json TEXT,
              reviewer_username TEXT,
              updated_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
          `).run();
          await env.DB.prepare(`
            CREATE TABLE IF NOT EXISTS pyq_editorial_audit_log (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              question_id TEXT NOT NULL,
              admin_username TEXT NOT NULL,
              action TEXT NOT NULL,
              previous_status TEXT,
              new_status TEXT NOT NULL,
              original_answer TEXT,
              proposed_answer TEXT,
              validated_answer TEXT,
              review_notes TEXT,
              created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
          `).run();

          const overridesRes = await env.DB.prepare('SELECT * FROM pyq_editorial_audit ORDER BY updated_at DESC').all();
          const logsRes = await env.DB.prepare('SELECT * FROM pyq_editorial_audit_log ORDER BY id DESC LIMIT 100').all();
          return new Response(JSON.stringify({
            overrides: overridesRes?.results || [],
            logs: logsRes?.results || []
          }), {
            status: 200,
            headers: {
              'Content-Type': 'application/json',
              'Cache-Control': 'private, no-store, no-cache, must-revalidate'
            }
          });
        } catch (err) {
          return jsonResponse({ error: err.message }, 500);
        }
      }

      if (pathname === '/api/admin/pyq-audit/review' && request.method === 'POST') {
        try {
          const body = await request.json();
          const questionId = String(body.question_id || '').trim();
          const action = String(body.action || 'set_status').trim();
          const allowedStatuses = [
            'VERIFIED',
            'VERIFIED WITH CLARIFICATION',
            'OUTDATED',
            'AMBIGUOUS',
            'INCORRECT ANSWER KEY',
            'INSUFFICIENT EVIDENCE',
            'UNREVIEWED'
          ];
          const requestedStatus = String(body.validation_status || '').trim().toUpperCase();
          if (!questionId || !allowedStatuses.includes(requestedStatus)) {
            return jsonResponse({ error: 'Valid question_id and validation_status are required.' }, 400);
          }

          await env.DB.prepare(`
            CREATE TABLE IF NOT EXISTS pyq_editorial_audit (
              question_id TEXT PRIMARY KEY,
              validation_status TEXT NOT NULL,
              validated_answer TEXT,
              original_answer TEXT,
              proposed_answer TEXT,
              review_notes TEXT,
              references_json TEXT,
              reviewer_username TEXT,
              updated_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
          `).run();
          await env.DB.prepare(`
            CREATE TABLE IF NOT EXISTS pyq_editorial_audit_log (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              question_id TEXT NOT NULL,
              admin_username TEXT NOT NULL,
              action TEXT NOT NULL,
              previous_status TEXT,
              new_status TEXT NOT NULL,
              original_answer TEXT,
              proposed_answer TEXT,
              validated_answer TEXT,
              review_notes TEXT,
              created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
          `).run();

          const existing = await env.DB.prepare('SELECT validation_status FROM pyq_editorial_audit WHERE question_id = ?').bind(questionId).first();
          const previousStatus = existing?.validation_status || String(body.previous_status || 'UNREVIEWED');
          const origAns = String(body.original_answer || '').trim().toUpperCase();
          const propAns = String(body.proposed_answer || '').trim().toUpperCase();
          const valAns = String(body.validated_answer || (action === 'approve' ? (propAns || origAns) : origAns)).trim().toUpperCase();
          const reviewNotes = String(body.review_notes || '').trim();
          const refsJson = JSON.stringify(Array.isArray(body.references) ? body.references : []);
          const nowIso = new Date().toISOString();

          await env.DB.prepare(`
            INSERT INTO pyq_editorial_audit (
              question_id, validation_status, validated_answer, original_answer, proposed_answer, review_notes, references_json, reviewer_username, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(question_id) DO UPDATE SET
              validation_status = excluded.validation_status,
              validated_answer = excluded.validated_answer,
              original_answer = excluded.original_answer,
              proposed_answer = excluded.proposed_answer,
              review_notes = excluded.review_notes,
              references_json = excluded.references_json,
              reviewer_username = excluded.reviewer_username,
              updated_at = excluded.updated_at
          `).bind(questionId, requestedStatus, valAns, origAns, propAns, reviewNotes, refsJson, session.admin_username, nowIso).run();

          await env.DB.prepare(`
            INSERT INTO pyq_editorial_audit_log (
              question_id, admin_username, action, previous_status, new_status, original_answer, proposed_answer, validated_answer, review_notes, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).bind(questionId, session.admin_username, action, previousStatus, requestedStatus, origAns, propAns, valAns, reviewNotes, nowIso).run();

          return new Response(JSON.stringify({
            ok: true,
            question_id: questionId,
            validation_status: requestedStatus,
            validated_answer: valAns,
            reviewer_username: session.admin_username,
            updated_at: nowIso
          }), {
            status: 200,
            headers: {
              'Content-Type': 'application/json',
              'Cache-Control': 'private, no-store, no-cache, must-revalidate'
            }
          });
        } catch (err) {
          return jsonResponse({ error: err.message }, 400);
        }
      }

      if (pathname === '/api/admin/dr-knocky/overview' && request.method === 'GET') {
        const out = await handleAdminDrKnockyOverview(request, env);
        return jsonResponse(out.body, out.status, out.headers || {}, request, env);
      }

      if (pathname === '/api/admin/dr-knocky/settings' && request.method === 'POST') {
        const out = await handleAdminDrKnockySettings(request, env);
        return jsonResponse(out.body, out.status, out.headers || {}, request, env);
      }

      if (pathname.startsWith('/api/admin/dr-knocky/feedback/') && request.method === 'POST') {
        const fbId = parseInt(pathname.replace('/api/admin/dr-knocky/feedback/', ''), 10);
        const out = await handleAdminDrKnockyFeedbackAction(request, env, fbId);
        return jsonResponse(out.body, out.status, out.headers || {}, request, env);
      }

      if (pathname === '/api/admin/dr-knocky/test' && request.method === 'POST') {
        const out = await handleAdminDrKnockyTest(request, env);
        return jsonResponse(out.body, out.status, out.headers || {}, request, env);
      }

      if (pathname === '/api/admin/settings/status' && request.method === 'GET') {
        return jsonResponse({
          database: { connected: Boolean(env.DB), name: 'knockoutnotes-db' },
          cashfree: {
            configured: Boolean(env.CASHFREE_APP_ID && env.CASHFREE_SECRET_KEY),
            app_id_configured: Boolean(env.CASHFREE_APP_ID),
            secret_configured: Boolean(env.CASHFREE_SECRET_KEY),
            webhook_configured: Boolean(env.CASHFREE_WEBHOOK_SECRET || env.CASHFREE_SECRET_KEY),
            environment: 'production',
            api_version: env.CASHFREE_API_VERSION || '2023-08-01'
          },
          mailersend: { configured: Boolean(env.MAILERSEND_API_TOKEN), from_email: env.FROM_EMAIL || 'Not configured' },
          r2_storage: { configured: isR2Configured(env), bucket: isR2Configured(env) ? 'Bound' : 'Not bound' },
          analytics: {
            configured: Boolean(env.CLOUDFLARE_API_TOKEN && env.CLOUDFLARE_ZONE_ID),
            rum_configured: Boolean(env.CLOUDFLARE_API_TOKEN && env.CLOUDFLARE_ACCOUNT_ID && env.CF_BEACON_TOKEN)
          },
          site_url: getSiteUrl(request, env),
          admin_username: env.ADMIN_USERNAME || 'admin.knockoutnotes'
        });
      }
    }

    // ==========================================
    // PUBLIC ASSET SERVING FROM R2 (/api/files/*)
    // ==========================================
    if (pathname.startsWith('/api/files/')) {
      const storageKey = pathname.replace('/api/files/', '');
      return serveFile(storageKey, env, request);
    }




    // ==========================================
    // 5. STATIC ASSET FALLBACK (100% OF SITE FILES)
    // ==========================================
    if (env.ASSETS) {
      const response = await env.ASSETS.fetch(request);
      if (response && response.status === 200) {
        const lowerPath = pathname.toLowerCase();
        const contentType = response.headers.get('content-type') || '';
        const isHtml = contentType.includes('text/html') || lowerPath.endsWith('.html') || lowerPath === '/' || lowerPath === '';
        const headers = new Headers(response.headers);
        applySecurityHeaders(headers, request, isHtml);

        // Immutable long-lived cache for vendor libraries (Three.js, GSAP, jsPDF), web fonts, and 3D models
        if (
          lowerPath.startsWith('/vendor/') ||
          lowerPath.startsWith('/assets/models/') ||
          lowerPath.endsWith('.glb') ||
          lowerPath.endsWith('.wasm') ||
          lowerPath.endsWith('.woff2') ||
          lowerPath.endsWith('.woff') ||
          lowerPath.endsWith('.ttf')
        ) {
          headers.set('Cache-Control', 'public, max-age=2592000, immutable');
          if (lowerPath.endsWith('.glb')) {
            headers.set('Content-Type', 'model/gltf-binary');
          } else if (lowerPath.endsWith('.wasm')) {
            headers.set('Content-Type', 'application/wasm');
          }
          return new Response(response.body, { status: response.status, headers });
        }
        // Cache images and static graphics for 7 days
        if (
          lowerPath.endsWith('.png') ||
          lowerPath.endsWith('.jpg') ||
          lowerPath.endsWith('.jpeg') ||
          lowerPath.endsWith('.svg') ||
          lowerPath.endsWith('.webp') ||
          lowerPath.endsWith('.ico')
        ) {
          headers.set('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
          return new Response(response.body, { status: response.status, headers });
        }
        // Public question banks & curriculum datasets: 1 day with stale-while-revalidate
        if (
          lowerPath.startsWith('/criticalcare/') ||
          lowerPath.includes('recall')
        ) {
          headers.set('Cache-Control', 'public, max-age=86400, stale-while-revalidate=3600');
          return new Response(response.body, { status: response.status, headers });
        }
        // Core static stylesheets and client scripts: 1 day browser cache with 7 days stale-while-revalidate
        // Ensures immediate fast loads for returning users while guaranteeing newly deployed code propagates within seconds
        if (
          !isHtml &&
          lowerPath !== '/sw.js' &&
          (lowerPath.endsWith('.css') || lowerPath.endsWith('.js') || lowerPath.endsWith('.mjs'))
        ) {
          headers.set('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
          return new Response(response.body, { status: response.status, headers });
        }
        // Freshness revalidation for HTML pages ensuring deployed updates are seen immediately
        if (isHtml) {
          headers.set('Cache-Control', 'public, no-cache, must-revalidate');
          return new Response(response.body, { status: response.status, headers });
        }
        return new Response(response.body, { status: response.status, headers });
      }

      // Branded 404 response for missing static assets
      if (!response || response.status === 404) {
        try {
          const notFoundReq = new Request(new URL('/404', request.url));
          const notFoundRes = await env.ASSETS.fetch(notFoundReq);
          if (notFoundRes && notFoundRes.status === 200) {
            const headers = new Headers(notFoundRes.headers);
            applySecurityHeaders(headers, request, true);
            return new Response(notFoundRes.body, { status: 404, headers });
          }
        } catch (_) {}
      }
      return response;
    }

    try {
      if (env.ASSETS) {
        const notFoundReq = new Request(new URL('/404', request.url));
        const notFoundRes = await env.ASSETS.fetch(notFoundReq);
        if (notFoundRes && notFoundRes.status === 200) {
          const headers = new Headers(notFoundRes.headers);
          applySecurityHeaders(headers, request, true);
          return new Response(notFoundRes.body, { status: 404, headers });
        }
      }
    } catch (_) {}

    return new Response('Not Found', { status: 404 });
  }
};
