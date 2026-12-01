# Site Localization Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement the tasks in order. Steps use checkbox syntax for tracking.

**Goal** Make locale selection, shared translations, and Chinese fallback available to every course. Ship English content for the TCP handshake lesson.

**Architecture** Resolve the active locale from the URL. Use a shared Vue translation composable for interface labels and locale-specific data for course copy. Build the localized paths from the same curriculum as the browser.

**Tech stack** Vue, TypeScript, Vite, Markdown, and Playwright.

## Locale and routing

- [x] Add browser coverage in `tests/localization.spec.ts` for switching languages with a query and section hash, reloading the English URL, and retaining completed course IDs.
- [x] Implement the URL helpers in `src/i18n/locale.ts`, initialize the locale in `src/main.ts`, and add a language selector in `src/App.vue`.
- [x] Update `scripts/build-pages.ts` to emit the English home and course pages with localized metadata.

## Translations and fallback

- [x] Add browser coverage for English search and anchor navigation, the TCP timeline and quiz in English, and Chinese fallback on the memory course.
- [x] Use shared messages from `src/i18n/messages.ts` in the app shell, search dialog, navigation, quiz, and shared lab controls.
- [x] Add TCP course metadata, Markdown, quizzes, and lab copy in English. Preserve IDs for courses, sections, quizzes, and protocol endpoints.
- [x] Document how to add translations in `README.md`.
- [x] Verify the browser suite and static build after the code review fixes. All 38 browser tests passed and all 8 static entry points were verified.
