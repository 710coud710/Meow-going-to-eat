<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<template>
  <div class="app-container">
    <header class="game-header">
      <div class="brand">
        <span class="brand-icon">🐱🎮</span>
        <div class="brand-text">
          <h1 class="brand-title">CAT RUN: MARIO TYPING</h1>
          <p class="brand-subtitle">
            Game luyện gõ phím phong cách Mario 8-bit • Chơi ngay không cần đăng nhập
          </p>
        </div>
      </div>
      <div class="header-badges">
        <span class="badge">✨ Lưu tự động</span>
        <span class="badge">⚡ 5 Cấp độ</span>
      </div>
    </header>

    <main class="game-content">
      <RouterView />
    </main>

    <footer class="game-footer">
      <div class="footer-tips">
        <span>💡 <strong>Mẹo:</strong> Nhìn vào ký tự nổi trên món ăn và gõ thật nhanh từ bàn phím. Nhấn <strong>ESC</strong> để tạm dừng.</span>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px 14px 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  margin-bottom: 12px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand-icon {
  font-size: 34px;
}

.brand-title {
  margin: 0;
  font-size: 22px;
  font-weight: 900;
  letter-spacing: 1px;
  background: linear-gradient(90deg, #f59e0b, #ef4444, #38bdf8);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.brand-subtitle {
  margin: 2px 0 0 0;
  font-size: 13px;
  color: #94a3b8;
}

.header-badges {
  display: flex;
  gap: 8px;
}

.badge {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
  color: #cbd5e1;
}

.game-content {
  flex: 1;
}

.game-footer {
  margin-top: 14px;
  padding: 10px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  text-align: center;
  color: #64748b;
  font-size: 13px;
}

.footer-tips {
  background: rgba(30, 41, 59, 0.5);
  display: inline-block;
  padding: 6px 16px;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.footer-tips strong {
  color: #facc15;
}

@media (max-width: 640px) {
  .game-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  .header-badges {
    display: none;
  }
}
</style>
