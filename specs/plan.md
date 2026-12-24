# Kế hoạch: làm lại bằng Svelte 5

Làm lại giao diện bằng Svelte, đồng thời sửa toàn bộ lỗi đã nêu trong [spec.md](spec.md). Bản Vue cuối cùng là commit `89fc9f6`.

**Tình trạng:** giai đoạn 0 đến 4 đã xong. Giai đoạn 5 cần người và thiết bị thật.

Đánh dấu ô khi việc đã đạt "Khi nào một việc được coi là xong" trong [constitution.md](constitution.md).

## Các quyết định đã chọn

| Câu hỏi | Quyết định | Lý do |
|---|---|---|
| Sửa dần hay viết lại? | Viết lại giao diện; engine giữ thuật toán và nét vẽ cũ, tách thành các phần nhỏ | Engine không phụ thuộc framework, phần lớn dùng lại được |
| Router | Tự viết, khoảng 25 dòng | Chỉ có hai trang; giữ nguyên địa chỉ `/` và `/play/2` |
| Store | Một class dùng rune của Svelte | Thay Pinia, không cần thêm thư viện |
| Màn 3 dành cho ai | Người gõ 60 WPM | Bảng FR-18 trong spec |
| Không gõ gì có thua không | Không, ở giai đoạn đầu của màn 1 và 2 | Hợp với người mới tập |
| Kỷ lục cũ | Giữ, dùng lại đúng các khóa `localStorage` | Không làm mất dữ liệu người chơi |
| `CatCustomizerModal` | Không chuyển sang | Không ai gọi tới; vẫn còn trong git |
| Phím không phải chữ cái (cách, số, chữ có dấu) | Bỏ qua, không tính là gõ sai | Mọi từ trong game chỉ gồm a–z |
| Bộ gõ tiếng Việt | Hiện lời nhắc khi nhận được chữ có dấu | Dấu hiệu chắc chắn là bộ gõ đang bật |

## Giai đoạn 0: Bộ công cụ

- [x] Thay thư viện Vue bằng Svelte 5, `svelte-check`, `eslint-plugin-svelte`, `prettier-plugin-svelte`, `@lucide/svelte`.
- [x] Cập nhật cấu hình Vite, Vitest, TypeScript, ESLint, oxlint, Prettier và gợi ý tiện ích VS Code.
- [x] Sửa bộ test chạy được trên Node 26 và khi thư mục mở dưới dạng `c:\` chữ thường (`scripts/test.mjs`).
- [x] Quy tắc ESLint cấm `src/engine/` import Svelte và `src/state/`.

## Giai đoạn 1: Engine

- [x] `GameLoop`: 60 bước/giây, chỉ một vòng lặp (FR-01, 02).
- [x] `GameEngine`: một hàm trừ tim duy nhất, mục tiêu, combo, mốc điểm (FR-06 đến 10).
- [x] Mèo và đồ ăn chạm nhau thật; chướng ngại vật trôi qua dưới chân (FR-14).
- [x] Thông số màn chơi mới kèm `targetWpm` (FR-18).
- [x] Test cho từng luật, cho công thức màn chơi, và mô phỏng người gõ có hạt giống cố định.

## Giai đoạn 2: Vẽ hình

- [x] Tách `render/`: nền, vật thể, mèo, hiệu ứng.
- [x] Canvas nét theo `devicePixelRatio`, tối đa 2000×1120 (FR-12). Trên điện thoại, chữ được phóng to để đọc được.
- [x] Nền cuộn theo một biến `distance` (FR-13).

## Giai đoạn 3: Giao diện Svelte

- [x] `GameState`: điểm, tim, combo, WPM, cài đặt, kỷ lục (FR-17, NFR-03).
- [x] Trang chủ, HUD, bàn phím ảo bấm được, màn tạm dừng, hộp thoại kết thúc (FR-05, 15, 16).
- [x] Bỏ qua phím lặp, phím tắt, phím không phải chữ cái (FR-04).
- [x] Tự tạm dừng khi rời cửa sổ (FR-03).
- [x] Bố cục bằng container query (FR-11).

## Giai đoạn 4: Nghiệm thu và dọn dẹp

- [x] Xóa toàn bộ file Vue và file mẫu.
- [x] Đo lại từng FR trong trình duyệt, so với bản Vue.
- [x] Đo lại ngân sách hiệu năng.
- [x] Viết lại `README.md`, cập nhật các tài liệu trong `specs/`.

## Bổ sung: gợi ý ngón tay

- [x] Hình hai bàn tay chỉ ngón cần gõ (FR-20).
- [x] Mục chọn gợi ý ở trang chủ và nút đổi khi đang chơi (FR-19).

## Giai đoạn 5: Cần người và thiết bị thật

- [ ] Chạy test trên Node 22 và 24.
- [ ] Thử với Unikey đang bật Telex.
- [ ] Chơi trên điện thoại thật.
- [ ] Hỏi người mới tập gõ xem gợi ý ngón tay có dễ hiểu không.
- [ ] Mời ít nhất 3 người có tốc độ gõ khác nhau chơi thử màn 2 và 3, rồi chỉnh `targetWpm` nếu cần.
