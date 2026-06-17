class ThemeManager {
  constructor() {
    this.STORAGE_KEY = 'radio_theme_config';
    this.currentTheme = 'dark';
    this.customColors = {};
    this.isModalOpen = false;

    this.defaultCustomColors = {
      primaryColor: '#8b5cf6',
      bgGradientStart: '#1e1b4b',
      bgGradientMid: '#312e81',
      bgGradientEnd: '#4c1d95',
      textPrimary: '#ffffff',
      textSecondary: 'rgba(255, 255, 255, 0.8)',
      successColor: '#4ade80',
      warningColor: '#facc15',
      errorColor: '#ef4444'
    };

    this.init();
  }

  init() {
    this.loadFromStorage();
    this.applyTheme();
    this.createSettingsButton();
    this.createSettingsModal();
    this.bindEvents();
  }

  loadFromStorage() {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        const config = JSON.parse(saved);
        this.currentTheme = config.theme || 'dark';
        this.customColors = config.customColors || { ...this.defaultCustomColors };
      } else {
        this.customColors = { ...this.defaultCustomColors };
      }
    } catch (e) {
      console.error('Failed to load theme config:', e);
      this.customColors = { ...this.defaultCustomColors };
    }
  }

  saveToStorage() {
    try {
      const config = {
        theme: this.currentTheme,
        customColors: this.customColors
      };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(config));
    } catch (e) {
      console.error('Failed to save theme config:', e);
    }
  }

  applyTheme() {
    const html = document.documentElement;

    if (this.currentTheme === 'custom') {
      html.removeAttribute('data-theme');
      this.applyCustomColors();
    } else {
      html.setAttribute('data-theme', this.currentTheme);
    }
  }

  applyCustomColors() {
    const root = document.documentElement;
    const colors = this.customColors;

    root.style.setProperty('--primary-color', colors.primaryColor);
    root.style.setProperty('--primary-light', this.lightenColor(colors.primaryColor, 20));
    root.style.setProperty('--primary-gradient-start', colors.primaryColor);
    root.style.setProperty('--primary-gradient-end', this.lightenColor(colors.primaryColor, 15));

    root.style.setProperty('--bg-gradient-start', colors.bgGradientStart);
    root.style.setProperty('--bg-gradient-mid', colors.bgGradientMid);
    root.style.setProperty('--bg-gradient-end', colors.bgGradientEnd);
    root.style.setProperty('--bg-primary', colors.bgGradientMid);

    const isDark = this.isColorDark(colors.bgGradientMid);
    const alpha = isDark ? '255, 255, 255' : '0, 0, 0';

    root.style.setProperty('--bg-secondary', `rgba(${alpha}, 0.05)`);
    root.style.setProperty('--bg-tertiary', `rgba(${alpha}, 0.03)`);
    root.style.setProperty('--bg-card', `rgba(${alpha}, 0.05)`);
    root.style.setProperty('--bg-hover', `rgba(${alpha}, 0.1)`);
    root.style.setProperty('--bg-active', this.hexToRgba(colors.primaryColor, 0.2));

    root.style.setProperty('--text-primary', colors.textPrimary);
    root.style.setProperty('--text-secondary', this.adjustTextOpacity(colors.textPrimary, 0.8));
    root.style.setProperty('--text-tertiary', this.adjustTextOpacity(colors.textPrimary, 0.6));
    root.style.setProperty('--text-muted', this.adjustTextOpacity(colors.textPrimary, 0.5));

    root.style.setProperty('--success-color', colors.successColor);
    root.style.setProperty('--warning-color', colors.warningColor);
    root.style.setProperty('--error-color', colors.errorColor);

    root.style.setProperty('--border-color', `rgba(${alpha}, 0.1)`);
    root.style.setProperty('--border-primary', colors.primaryColor);

    root.style.setProperty('--shadow-primary', this.hexToRgba(colors.primaryColor, 0.4));
    root.style.setProperty('--shadow-success', this.hexToRgba(colors.successColor, 0.4));

    root.style.setProperty('--slider-track', `rgba(${alpha}, 0.2)`);
    root.style.setProperty('--scrollbar-track', `rgba(${alpha}, 0.05)`);
    root.style.setProperty('--scrollbar-thumb', `rgba(${alpha}, 0.2)`);
  }

  hexToRgba(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  lightenColor(hex, percent) {
    const num = parseInt(hex.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    return '#' + (
      0x1000000 +
      (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
      (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
      (B < 255 ? (B < 1 ? 0 : B) : 255)
    ).toString(16).slice(1);
  }

  darkenColor(hex, percent) {
    const num = parseInt(hex.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) - amt;
    const G = (num >> 8 & 0x00FF) - amt;
    const B = (num & 0x0000FF) - amt;
    return '#' + (
      0x1000000 +
      (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
      (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
      (B < 255 ? (B < 1 ? 0 : B) : 255)
    ).toString(16).slice(1);
  }

  isColorDark(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance < 0.5;
  }

  adjustTextOpacity(hex, opacity) {
    if (hex.startsWith('rgba')) return hex;
    if (hex.startsWith('#')) {
      return this.hexToRgba(hex, opacity);
    }
    return hex;
  }

  getContrastRatio(color1, color2) {
    const getLuminance = (hex) => {
      let h = hex.replace('#', '');
      if (h.length === 3) {
        h = h.split('').map(c => c + c).join('');
      }
      const r = parseInt(h.substr(0, 2), 16) / 255;
      const g = parseInt(h.substr(2, 2), 16) / 255;
      const b = parseInt(h.substr(4, 2), 16) / 255;

      const toLinear = (c) => {
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      };

      return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
    };

    const l1 = getLuminance(color1);
    const l2 = getLuminance(color2);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);

    return (lighter + 0.05) / (darker + 0.05);
  }

  checkContrast() {
    if (this.currentTheme !== 'custom') {
      return { pass: true, ratio: null, level: 'AA' };
    }

    const bgColor = this.customColors.bgGradientMid;
    const textColor = this.customColors.textPrimary;
    const ratio = this.getContrastRatio(textColor, bgColor);

    let level = 'Fail';
    if (ratio >= 7) level = 'AAA';
    else if (ratio >= 4.5) level = 'AA';
    else if (ratio >= 3) level = 'AA Large';

    return {
      pass: ratio >= 4.5,
      ratio: ratio.toFixed(2),
      level: level
    };
  }

  setTheme(theme) {
    this.currentTheme = theme;
    this.applyTheme();
    this.saveToStorage();
    this.updateThemeOptionsUI();
    this.updateCustomColorsVisibility();
    this.updateContrastInfo();
  }

  setCustomColor(key, value) {
    this.customColors[key] = value;
    if (this.currentTheme === 'custom') {
      this.applyCustomColors();
    }
  }

  saveCustomTheme() {
    this.saveToStorage();
    this.showToast('主题配置已保存');
  }

  resetCustomTheme() {
    this.customColors = { ...this.defaultCustomColors };
    if (this.currentTheme === 'custom') {
      this.applyCustomColors();
    }
    this.updateColorInputs();
    this.updateContrastInfo();
    this.showToast('已重置为默认自定义主题');
  }

  exportTheme() {
    const config = {
      theme: this.currentTheme,
      customColors: this.customColors,
      version: '1.0',
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `theme-config-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    this.showToast('主题配置已导出');
  }

  importTheme(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const config = JSON.parse(e.target.result);
        if (config.theme && config.customColors) {
          this.currentTheme = config.theme;
          this.customColors = { ...this.defaultCustomColors, ...config.customColors };
          this.applyTheme();
          this.saveToStorage();
          this.updateThemeOptionsUI();
          this.updateCustomColorsVisibility();
          this.updateColorInputs();
          this.updateContrastInfo();
          this.showToast('主题配置已导入');
        } else {
          this.showToast('无效的主题配置文件', 'error');
        }
      } catch (err) {
        this.showToast('导入失败：文件格式错误', 'error');
      }
    };
    reader.readAsText(file);
  }

  createSettingsButton() {
    const nav = document.querySelector('nav');
    if (!nav) return;

    const btn = document.createElement('button');
    btn.className = 'settings-btn';
    btn.id = 'settingsBtn';
    btn.innerHTML = '⚙️';
    btn.title = '设置';
    nav.appendChild(btn);
  }

  createSettingsModal() {
    const modalHTML = `
      <div class="settings-modal-overlay" id="settingsModal">
        <div class="settings-modal">
          <div class="settings-modal-header">
            <h2>主题设置</h2>
            <button class="settings-close-btn" id="closeSettingsBtn">✕</button>
          </div>
          <div class="settings-modal-body">
            <div class="settings-section">
              <div class="settings-section-title">选择主题</div>
              <div class="theme-options">
                <div class="theme-option dark ${this.currentTheme === 'dark' ? 'active' : ''}" data-theme="dark">
                  <div class="theme-preview"></div>
                  <div class="theme-option-label">暗色模式</div>
                </div>
                <div class="theme-option light ${this.currentTheme === 'light' ? 'active' : ''}" data-theme="light">
                  <div class="theme-preview"></div>
                  <div class="theme-option-label">亮色模式</div>
                </div>
                <div class="theme-option custom ${this.currentTheme === 'custom' ? 'active' : ''}" data-theme="custom">
                  <div class="theme-preview"></div>
                  <div class="theme-option-label">自定义</div>
                </div>
              </div>
            </div>

            <div class="custom-theme-colors ${this.currentTheme === 'custom' ? 'active' : ''}" id="customThemeColors">
              <div class="settings-section-title">自定义颜色</div>

              <div class="color-input-group">
                <label>主色调</label>
                <div class="color-input-wrapper">
                  <input type="color" id="colorPrimary" value="${this.customColors.primaryColor}">
                  <input type="text" id="colorPrimaryText" value="${this.customColors.primaryColor}">
                </div>
              </div>

              <div class="color-input-group">
                <label>背景色（起始）</label>
                <div class="color-input-wrapper">
                  <input type="color" id="colorBgStart" value="${this.customColors.bgGradientStart}">
                  <input type="text" id="colorBgStartText" value="${this.customColors.bgGradientStart}">
                </div>
              </div>

              <div class="color-input-group">
                <label>背景色（中间）</label>
                <div class="color-input-wrapper">
                  <input type="color" id="colorBgMid" value="${this.customColors.bgGradientMid}">
                  <input type="text" id="colorBgMidText" value="${this.customColors.bgGradientMid}">
                </div>
              </div>

              <div class="color-input-group">
                <label>背景色（结束）</label>
                <div class="color-input-wrapper">
                  <input type="color" id="colorBgEnd" value="${this.customColors.bgGradientEnd}">
                  <input type="text" id="colorBgEndText" value="${this.customColors.bgGradientEnd}">
                </div>
              </div>

              <div class="color-input-group">
                <label>文字颜色</label>
                <div class="color-input-wrapper">
                  <input type="color" id="colorText" value="${this.customColors.textPrimary}">
                  <input type="text" id="colorTextText" value="${this.customColors.textPrimary}">
                </div>
              </div>

              <div class="color-input-group">
                <label>成功色</label>
                <div class="color-input-wrapper">
                  <input type="color" id="colorSuccess" value="${this.customColors.successColor}">
                  <input type="text" id="colorSuccessText" value="${this.customColors.successColor}">
                </div>
              </div>

              <div class="color-input-group">
                <label>警告色</label>
                <div class="color-input-wrapper">
                  <input type="color" id="colorWarning" value="${this.customColors.warningColor}">
                  <input type="text" id="colorWarningText" value="${this.customColors.warningColor}">
                </div>
              </div>

              <div class="color-input-group">
                <label>错误色</label>
                <div class="color-input-wrapper">
                  <input type="color" id="colorError" value="${this.customColors.errorColor}">
                  <input type="text" id="colorErrorText" value="${this.customColors.errorColor}">
                </div>
              </div>

              <div class="contrast-info" id="contrastInfo">
                对比度检测中...
              </div>

              <div class="theme-preview-card">
                <div class="theme-preview-card-title">预览效果</div>
                <div class="theme-preview-content">
                  <h4>示例标题</h4>
                  <p>这是一段示例文字，用于预览主题效果。</p>
                  <span class="theme-preview-btn">按钮</span>
                </div>
              </div>

              <div class="theme-actions">
                <button class="theme-action-btn" id="resetThemeBtn">
                  🔄 重置
                </button>
                <button class="theme-action-btn primary" id="saveThemeBtn">
                  💾 保存
                </button>
              </div>
            </div>

            <div class="settings-section">
              <div class="settings-section-title">主题配置</div>
              <div class="theme-actions">
                <button class="theme-action-btn" id="exportThemeBtn">
                  📤 导出配置
                </button>
                <button class="theme-action-btn" id="importThemeBtn">
                  📥 导入配置
                </button>
                <input type="file" id="importThemeFile" accept=".json" style="display: none;">
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
  }

  bindEvents() {
    const settingsBtn = document.getElementById('settingsBtn');
    const settingsModal = document.getElementById('settingsModal');
    const closeSettingsBtn = document.getElementById('closeSettingsBtn');

    if (settingsBtn) {
      settingsBtn.addEventListener('click', () => this.openModal());
    }

    if (closeSettingsBtn) {
      closeSettingsBtn.addEventListener('click', () => this.closeModal());
    }

    if (settingsModal) {
      settingsModal.addEventListener('click', (e) => {
        if (e.target === settingsModal) {
          this.closeModal();
        }
      });
    }

    document.querySelectorAll('.theme-option').forEach(option => {
      option.addEventListener('click', () => {
        const theme = option.dataset.theme;
        this.setTheme(theme);
      });
    });

    this.bindColorInput('colorPrimary', 'colorPrimaryText', 'primaryColor');
    this.bindColorInput('colorBgStart', 'colorBgStartText', 'bgGradientStart');
    this.bindColorInput('colorBgMid', 'colorBgMidText', 'bgGradientMid');
    this.bindColorInput('colorBgEnd', 'colorBgEndText', 'bgGradientEnd');
    this.bindColorInput('colorText', 'colorTextText', 'textPrimary');
    this.bindColorInput('colorSuccess', 'colorSuccessText', 'successColor');
    this.bindColorInput('colorWarning', 'colorWarningText', 'warningColor');
    this.bindColorInput('colorError', 'colorErrorText', 'errorColor');

    const saveBtn = document.getElementById('saveThemeBtn');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => this.saveCustomTheme());
    }

    const resetBtn = document.getElementById('resetThemeBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => this.resetCustomTheme());
    }

    const exportBtn = document.getElementById('exportThemeBtn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => this.exportTheme());
    }

    const importBtn = document.getElementById('importThemeBtn');
    const importFile = document.getElementById('importThemeFile');
    if (importBtn && importFile) {
      importBtn.addEventListener('click', () => importFile.click());
      importFile.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
          this.importTheme(e.target.files[0]);
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isModalOpen) {
        this.closeModal();
      }
    });
  }

  bindColorInput(colorId, textId, configKey) {
    const colorInput = document.getElementById(colorId);
    const textInput = document.getElementById(textId);

    if (colorInput) {
      colorInput.addEventListener('input', (e) => {
        const value = e.target.value;
        if (textInput) textInput.value = value;
        this.setCustomColor(configKey, value);
        this.updateContrastInfo();
      });
    }

    if (textInput) {
      textInput.addEventListener('change', (e) => {
        let value = e.target.value.trim();
        if (!value.startsWith('#')) {
          value = '#' + value;
        }
        if (/^#[0-9A-Fa-f]{6}$/.test(value)) {
          if (colorInput) colorInput.value = value;
          this.setCustomColor(configKey, value);
          this.updateContrastInfo();
        } else {
          e.target.value = this.customColors[configKey];
        }
      });
    }
  }

  updateThemeOptionsUI() {
    document.querySelectorAll('.theme-option').forEach(option => {
      option.classList.toggle('active', option.dataset.theme === this.currentTheme);
    });
  }

  updateCustomColorsVisibility() {
    const customColorsEl = document.getElementById('customThemeColors');
    if (customColorsEl) {
      customColorsEl.classList.toggle('active', this.currentTheme === 'custom');
    }
  }

  updateColorInputs() {
    const colorMap = {
      'colorPrimary': 'primaryColor',
      'colorBgStart': 'bgGradientStart',
      'colorBgMid': 'bgGradientMid',
      'colorBgEnd': 'bgGradientEnd',
      'colorText': 'textPrimary',
      'colorSuccess': 'successColor',
      'colorWarning': 'warningColor',
      'colorError': 'errorColor'
    };

    Object.entries(colorMap).forEach(([inputId, configKey]) => {
      const colorInput = document.getElementById(inputId);
      const textInput = document.getElementById(inputId + 'Text');
      const value = this.customColors[configKey];

      if (colorInput) colorInput.value = value;
      if (textInput) textInput.value = value;
    });
  }

  updateContrastInfo() {
    const contrastInfo = document.getElementById('contrastInfo');
    if (!contrastInfo) return;

    const result = this.checkContrast();

    if (this.currentTheme !== 'custom') {
      contrastInfo.className = 'contrast-info';
      contrastInfo.innerHTML = '✅ 内置主题符合 WCAG AA 对比度标准';
      return;
    }

    if (result.pass) {
      contrastInfo.className = 'contrast-info';
      contrastInfo.innerHTML = `✅ 对比度 ${result.ratio}:1 (${result.level}) - 符合无障碍标准`;
    } else if (parseFloat(result.ratio) >= 3) {
      contrastInfo.className = 'contrast-info warning';
      contrastInfo.innerHTML = `⚠️ 对比度 ${result.ratio}:1 (${result.level}) - 大文本可用，建议提高对比度`;
    } else {
      contrastInfo.className = 'contrast-info error';
      contrastInfo.innerHTML = `❌ 对比度 ${result.ratio}:1 (${result.level}) - 不符合无障碍标准，请调整颜色`;
    }
  }

  openModal() {
    const modal = document.getElementById('settingsModal');
    if (modal) {
      modal.classList.add('active');
      this.isModalOpen = true;
      document.body.style.overflow = 'hidden';
      this.updateContrastInfo();
    }
  }

  closeModal() {
    const modal = document.getElementById('settingsModal');
    if (modal) {
      modal.classList.remove('active');
      this.isModalOpen = false;
      document.body.style.overflow = '';
    }
  }

  showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%) translateY(-100px);
      padding: 12px 24px;
      border-radius: 10px;
      background: var(--bg-primary);
      color: var(--text-primary);
      border: 1px solid var(--border-color);
      box-shadow: 0 4px 20px rgba(0,0,0,0.2);
      z-index: 2000;
      transition: transform 0.3s ease;
      font-size: 14px;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
      toast.style.transform = 'translateX(-50%) translateY(0)';
    });

    setTimeout(() => {
      toast.style.transform = 'translateX(-50%) translateY(-100px)';
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.themeManager = new ThemeManager();
});
