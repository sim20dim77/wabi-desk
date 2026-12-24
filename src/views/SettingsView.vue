<script setup lang="ts">
import { ArrowLeft, Check } from 'lucide-vue-next'
import type { CSSProperties } from 'vue'

import { THEMES, type ThemeDefinition } from '@/lib/themes'
import { useSettingsStore } from '@/stores/settings'

const settings = useSettingsStore()

function previewStyle(theme: ThemeDefinition): CSSProperties {
  const { colors } = theme
  return {
    '--preview-bg': colors.bg,
    '--preview-surface': colors.surface,
    '--preview-ink': colors.ink,
    '--preview-muted': colors.muted,
    '--preview-line': colors.line,
    '--preview-accent': colors.accent,
  }
}
</script>

<template>
  <main class="settings">
    <header class="settings__head">
      <RouterLink class="settings__back" to="/weather">
        <ArrowLeft :size="14" :stroke-width="1.5" aria-hidden="true" />
        <span>Погода</span>
      </RouterLink>
      <h1 class="settings__title">Настройки</h1>
    </header>

    <section class="section" aria-labelledby="theme-heading">
      <div class="section__head">
        <span class="section__index">01</span>
        <h2 id="theme-heading" class="section__title">Цветовая тема</h2>
      </div>

      <ul class="themes">
        <li v-for="theme in THEMES" :key="theme.id">
          <button
            type="button"
            class="theme-card"
            :aria-pressed="settings.themeId === theme.id"
            @click="settings.setTheme(theme.id)"
          >
            <span class="theme-card__preview" :style="previewStyle(theme)" aria-hidden="true">
              <span class="theme-card__panel"></span>
              <span class="theme-card__title"></span>
              <span class="theme-card__text"></span>
              <span class="theme-card__dot"></span>
            </span>

            <span class="theme-card__body">
              <span class="theme-card__name">{{ theme.name }}</span>
              <span class="theme-card__description">{{ theme.description }}</span>
            </span>

            <span v-if="settings.themeId === theme.id" class="theme-card__state">
              <Check :size="12" :stroke-width="1.5" aria-hidden="true" />
              Выбрана
            </span>
          </button>
        </li>
      </ul>
    </section>
  </main>
</template>

<style scoped>
.settings {
  max-width: var(--content-max);
  min-height: var(--app-height);
  margin: 0 auto;
  padding: var(--space-7) var(--space-8) var(--space-6);
}

.settings__head {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding-bottom: var(--space-5);
  margin-bottom: var(--space-7);
  border-bottom: 1px solid var(--line);
}

.settings__back {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  align-self: flex-start;
  color: var(--muted);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.18em;
  line-height: 1;
  text-transform: uppercase;
  transition: color var(--duration-fast) var(--ease-out);
}

.settings__back:hover {
  color: var(--ink);
}

.settings__title {
  font-family: var(--font-display);
  font-size: 34px;
  font-weight: 300;
  letter-spacing: -0.04em;
  line-height: 1.05;
}

.section__head {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-5);
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--line);
}

.section__index {
  color: var(--accent-text);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.08em;
  line-height: 1;
}

.section__title {
  color: var(--muted);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.18em;
  line-height: 1.2;
  text-transform: uppercase;
}

.themes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: var(--space-5);
  margin: 0;
  padding: 0;
  list-style: none;
}

.theme-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  width: 100%;
  height: 100%;
  padding: var(--space-3);
  border: 1px solid var(--line);
  text-align: left;
  transition: border-color var(--duration-fast) var(--ease-out);
}

.theme-card:hover {
  border-color: var(--muted);
}

.theme-card[aria-pressed='true'] {
  border-color: var(--accent);
}

.theme-card__preview {
  position: relative;
  display: block;
  height: 132px;
  overflow: hidden;
  background: var(--preview-bg);
  border: 1px solid var(--preview-line);
}

.theme-card__panel {
  position: absolute;
  top: 14px;
  right: 14px;
  left: 14px;
  height: 58%;
  background: var(--preview-surface);
}

.theme-card__title {
  position: absolute;
  top: 28px;
  left: 26px;
  width: 46%;
  height: 6px;
  background: var(--preview-ink);
}

.theme-card__text {
  position: absolute;
  top: 42px;
  left: 26px;
  width: 30%;
  height: 4px;
  background: var(--preview-muted);
}

.theme-card__dot {
  position: absolute;
  right: 26px;
  bottom: 22px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--preview-accent);
}

.theme-card__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
}

.theme-card__name {
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 300;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.theme-card__description {
  color: var(--muted);
  font-size: 11px;
  line-height: 1.5;
}

.theme-card__state {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--accent-text);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.14em;
  line-height: 1;
  text-transform: uppercase;
}

@media (max-width: 767px) {
  .settings {
    padding: var(--space-6) var(--space-5);
  }
}
</style>
