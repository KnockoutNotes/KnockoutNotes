# DR. KNOCKY — UI Correction & 3D GLB Integration Fix Report

## 1. Root Causes Identified & Fixed
1. **Persistent Welcome Suggestions:** `renderMessages()` in [dr-knocky.js](file:///f:/KnockoutNotes/dr-knocky.js) previously rendered `#dkFollowups` chips unconditionally even after a conversation had started. Fixed to check `conv.messages.some(m => m.role === "user")`, hiding `#dkFollowups` (`display: none`, empty `innerHTML`) once the first user message is sent, and restoring them on `#dkNewChatBtn` / cleared chats (`startNewConversation()` also aborts any in-flight generation).
2. **Nested Scrollbars & Bubble Overflow:** `.dk-messages` in [dr-knocky.css](file:///f:/KnockoutNotes/dr-knocky.css) lacked `overflow-x: hidden; min-height: 0;`, and `.dk-msg` / `.dk-bubble` / `.dk-followups` lacked `min-width: 0; box-sizing: border-box; overflow: visible; word-break: break-word;`. Fixed so `.dk-messages` is the single primary conversation scroll area with zero nested horizontal/vertical scrollbars.
3. **2D Cartoon Avatar Persisting on Live Site:**
   - [script.js](file:///f:/KnockoutNotes/script.js) (`const ver = "20261213h"`) and all 15 HTML entrypoints were still referencing `?v=20261213h` instead of the new `dr-knocky.js` / `dr-knocky.css` build. Bumped all references to `?v=20261219b` and [sw.js](file:///f:/KnockoutNotes/sw.js) to `knockoutnotes-cache-v120`.
   - Updated `mountCanvas()` in [dr-knocky-3d.js](file:///f:/KnockoutNotes/dr-knocky-3d.js) to `fallbackSvg.remove()` once `assets/models/drknocky.glb` loads, and replaced `DR_KNOCKY_HEADER_ICON` in [dr-knocky.js](file:///f:/KnockoutNotes/dr-knocky.js) with a clean stethoscope emblem.

## 2. 3D GLB & Browser Verification
- `node tests/test_dr_knocky_3d.js` (against `http://127.0.0.1:8787`): **PASSED**
  - `isLoaded: true`, `oldSvgRemoved: true`, `boneCount: 18`, `clips: ['run', 'walk']`, `canvasW: 96, canvasH: 110`.
  - Welcome suggestions appear on initial open with zero nested scrollbars inside `.dk-bubble`, hide after first user message, and restore on New Conversation.
  - All 11 state transitions, Light/Dark theme lighting adaptation, dismiss/restore, `/study`, `/calculators`, `/echo-expert-pro`, `/drugs`, `/dr-knocky`, and mobile viewports `320px`, `360px`, `375px`, `390px`, `412px`, `768px` passed with 0 overflow and 0 JS errors.
- Regression suites (`test_dr_knocky_gemini_rag.js`, `test_dr_knocky.js`, `test_echo_expert_pro.js`, `test_code_room_2.js`, `test_security_hardening.js`) executed and verified.
