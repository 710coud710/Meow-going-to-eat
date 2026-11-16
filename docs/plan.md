# Kế hoạch phát triển Game "Mèo Luyện Phím" (Cat Typing Mario) trên Vue 3

Tài liệu này vạch ra toàn bộ lộ trình thiết kế gameplay, cấu trúc kỹ thuật và các giai đoạn triển khai trò chơi phong cách Mario cổ điển kết hợp luyện gõ phím.

---

## 1. Tổng quan Dự án (Game Concept)

- **Thể loại**: 2D Retro Platformer / Side-Scrolling Typing Game (Phong cách Super Mario 8-bit).
- **Cốt truyện & Nhân vật**: Một chú mèo con tinh nghịch đang đói bụng, chạy qua các vùng đất để săn tìm các món ăn khoái khẩu (Cá khô, Đùi gà, Sữa tươi, Pate lon).
- **Cách thức chơi (Mechanics)**:
  - Mèo tự động chạy về phía trước (hoặc chạy theo nhịp bấm).
  - Trên đường xuất hiện các bệ đá, chướng ngại vật (chó bull, gai, hố nước) và các món ăn lơ lửng.
  - Trên đầu mỗi món ăn hoặc chướng ngại vật sẽ xuất hiện **ký tự / từ khóa** cần gõ.
  - Người chơi gõ đúng phím từ bàn phím:
    - Gõ đúng món ăn: Mèo nhảy lên đớp mồi, phát tiếng "Meow!", cộng điểm và tăng Combo.
    - Gõ đúng chướng ngại vật: Mèo tung đòn cào, lộn nhào hoặc nhảy qua an toàn.
    - Gõ sai hoặc gõ chậm: Mèo va vào bẫy, mất 1 mạng (tim).
- **Yêu cầu đặc biệt**:
  - **Không cần đăng nhập**: Vào web là có thể bấm "Chơi ngay".
  - Lưu trữ tiến độ, Điểm kỷ lục (High Score), Thành tích (Badges), Cài đặt âm thanh trực tiếp trong `localStorage` của trình duyệt.

```mermaid
flowchart LR
    A["Màn hình chính (Bấm Chơi Ngay)"] --> B["Chọn Màn / Tự động tiếp tục"]
    B --> C["Vào Game (Mèo chạy tự động)"]
    C --> D{"Gặp vật cản / Thức ăn"}
    D -- "Gõ phím đúng & kịp thời" --> E["Mèo nhảy ăn mồi / Vượt cản (+Điểm, Combo)"]
    D -- "Gõ sai / Quá thời gian" --> F["Mất máu / Mất 1 Mạng"]
    E --> G{"Đủ điểm / Hết màn?"}
    G -- Chưa --> C
    G -- Qua màn --> H["Mở khóa Level tiếp theo"]
    F --> I{"Hết 3 mạng?"}
    I -- Còn --> C
    I -- Hết --> J["Game Over (Lưu Highscore vào LocalStorage)"]
```

---

## 2. Hệ thống Cấp độ (Level Progression)

Độ khó được thiết kế tăng dần từ việc làm quen từng ngón tay đến phản xạ gõ nhanh cả từ:

| Cấp độ (Level) | Chủ đề Màn chơi | Cơ chế Gõ phím | Tốc độ | Mục tiêu |
| :--- | :--- | :--- | :--- | :--- |
| **Level 1: Mèo Mới Học Bò** | Sân sau nhà (Cỏ xanh, ban ngày) | **Phím hàng cơ sở (Home row)**: Chỉ 1 ký tự (`A, S, D, F, J, K, L`) | Chậm (Slow) | Giúp người chơi đặt tay chuẩn, làm quen phản xạ từng phím |
| **Level 2: Mèo Leo Tường** | Mái nhà & Hàng rào | **Toàn bộ chữ cái (A - Z)**: 1 ký tự ngẫu nhiên rải đều | Vừa phải | Mở rộng phạm vi phím gõ ngón trên & ngón dưới |
| **Level 3: Mèo Đói Bụng** | Chợ cá đêm | **Từ ngắn 2 - 4 ký tự**: Các từ đơn giản (`CAT`, `FISH`, `MILK`, `MEOW`, `RUN`, `JUMP`) | Nhanh dần | Luyện gõ liền mạch chuỗi ký tự ngắn |
| **Level 4: Trốn Chó Dữ** | Con hẻm u ám (Có chó đuổi) | **Từ ghép 5 - 8 ký tự** (`SUPER`, `FAST`, `BURGER`, `SALMON`, `ESCAPE`) | Nhanh | Rèn luyện tốc độ xử lý dưới áp lực thời gian |
| **Level 5: Đỉnh Tháp Boss** | Lâu đài Thùng Xốp | **Cụm từ & Ký tự đặc biệt** (`I LOVE FISH!`, `CAT POWER #1`, câu ngắn) | Thử thách | Đạt danh hiệu "Vua Gõ Phím" |

---

## 3. Kiến trúc Kỹ thuật (Tech Stack & Architecture)

Dự án phát triển trực tiếp trên nền tảng Vue 3 đã khởi tạo trong workspace:

```
saint-giong/
├── src/
│   ├── assets/              # Sprite hình ảnh mèo, đồ ăn, gạch mario, âm thanh 8-bit
│   │   ├── sprites/         # Spritesheet mèo chạy, nhảy, ăn, ngã
│   │   └── audio/           # Sound effects (jump.wav, eat.wav, hit.wav, bgm.mp3)
│   ├── components/
│   │   ├── game/
│   │   │   ├── GameCanvas.vue   # Component Canvas 2D render vòng lặp game 60fps
│   │   │   ├── VirtualKeyboard.vue # Bàn phím ảo mô phỏng (gợi ý ngón bấm - tùy chọn bật/tắt)
│   │   │   └── HudOverlay.vue   # Điểm số, Mạng (tim), Combo, Level, Tốc độ gõ WPM
│   │   ├── ui/
│   │   │   ├── LevelSelectModal.vue # Bảng chọn màn chơi
│   │   │   ├── GameOverModal.vue    # Popup thua màn & thử lại
│   │   │   └── SettingsModal.vue    # Chỉnh âm lượng, Bật/tắt bàn phím ảo
│   ├── engine/              # Engine game độc lập, tách biệt khỏi Vue reactivity để tối ưu FPS
│   │   ├── GameLoop.ts      # Vòng lặp requestAnimationFrame & quản lý delta time
│   │   ├── CatPlayer.ts     # Class quản lý nhân vật Mèo (vị trí, trạng thái, hoạt ảnh sprite)
│   │   ├── ObstacleManager.ts # Quản lý các khối gạch, đồ ăn, cạm bẫy rơi hoặc trôi qua màn hình
│   │   ├── TypingEngine.ts  # Bắt sự kiện keydown, so khớp ký tự mục tiêu, tính WPM & độ chính xác
│   │   └── SoundManager.ts  # Web Audio API phát tiếng retro không bị delay
│   ├── stores/
│   │   └── gameStore.ts     # Pinia store lưu trạng thái toàn cục (HighScore, Level, Lives, Volume)
│   └── views/
│       ├── GameView.vue     # Màn hình chính chứa canvas game
│       └── HomeView.vue     # Trang giới thiệu / nút bấm bắt đầu ngay
```

### Điểm nhấn kỹ thuật
1. **Canvas 2D Engine thay vì DOM**:
   - Sử dụng HTML5 Canvas để render mèo pixel, mây trôi, gạch Mario trôi theo chiều ngang mượt mà 60 FPS, không bị giật lag khi có nhiều đối tượng.
2. **Web Audio Synthesizer (Zero-Asset Sound)**:
   - Ngoài file âm thanh có sẵn, có thể tích hợp bộ phát âm 8-bit trực tiếp bằng Web Audio API (sine/square oscillator) để tạo tiếng "pip", "ting", "meow" tức thời mà không cần chờ tải file nặng.
3. **Typing Input Handler**:
   - Lắng nghe sự kiện `window.addEventListener('keydown')` toàn cục, ngăn chặn phím Space cuộn trang web, hỗ trợ gõ cả phím hoa/thường linh hoạt.

---

## 4. Các tính năng mở rộng thú vị (Bonus Features)

- **Hệ thống Combo**: Gõ đúng liên tiếp 5-10-15 lần sẽ kích hoạt chế độ "Mèo Cầu Vồng" (Nyan Cat / Super Mario Star Mode) chạy bất tử và nhân đôi điểm.
- **Thống kê sau màn chơi**:
  - Tốc độ gõ (WPM - Words Per Minute).
  - Độ chính xác (Accuracy %).
  - Phím hay gõ sai nhất để người chơi chú ý luyện tập.
- **Tuỳ biến Skin Mèo**: Mèo mướp vàng, Mèo đen mun, Mèo Tuxedo (mở khóa bằng số điểm ăn được tích lũy trong `localStorage`).

---

## 5. Lộ trình Triển khai từng Bước (Action Plan)

| Giai đoạn | Nhiệm vụ chính | Kết quả đạt được |
| :--- | :--- | :--- |
| **P1: Setup Core Canvas & Engine** | - Dựng khung `GameCanvas.vue` với game loop 60fps.<br>- Vẽ nhân vật Mèo (pixel/sprite) và mặt đất cuộn cảnh (parallax scrolling). | Mèo có thể chạy liên tục trên nền đất phong cách Mario. |
| **P2: Typing Engine & Spawn Vật thể** | - Tạo class `TypingEngine` xử lý bàn phím.<br>- Cho sinh ra các món ăn (Cá, Đùi gà) kèm ký tự nổi phía trên.<br>- Nhấn đúng phím -> Mèo nhảy lên húp trọn món ăn. | Cơ chế cốt lõi chơi được hoàn chỉnh ở mức ký tự đơn. |
| **P3: Hệ thống Level & Chướng ngại vật** | - Thêm cạm bẫy, hố nhảy, quái vật chó.<br>- Xây dựng dữ liệu Level 1 đến Level 5 (từ ký tự đơn đến từ vựng).<br>- Tính toán Mạng (3 Tim) và Điểm số (Score/Combo). | Game có độ khó, có thắng/thua, qua màn mở khóa màn mới. |
| **P4: UI/UX & Hiệu ứng Âm thanh** | - Thiết kế giao diện retro 8-bit (HUD thanh máu, điểm số, WPM).<br>- Tích hợp âm thanh 8-bit retro (nhảy, ăn điểm, game over, nền chiptune).<br>- Lưu High Score và tiến trình vào `localStorage`. | Trải nghiệm trọn vẹn, âm thanh sống động. |
| **P5: Tối ưu & Tinh chỉnh** | - Hỗ trợ responsive đa kích thước màn hình.<br>- Thêm bàn phím ảo hiển thị ngón tay gợi ý đặt phím (Hỗ trợ người mới học gõ 10 ngón). | Game hoàn thiện, sẵn sàng chạy ngay. |
