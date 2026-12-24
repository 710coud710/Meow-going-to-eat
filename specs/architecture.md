# Kiến trúc: Miu Đi Ăn

File này mô tả code đang được tổ chức ra sao và vì sao. Các quy tắc bắt buộc nằm trong [constitution.md](constitution.md).

**Công nghệ:** Svelte 5, Vite, TypeScript, Canvas 2D và Web Audio. Không có máy chủ; dữ liệu người chơi lưu trong `localStorage`.

## Các lớp

```mermaid
flowchart TD
    V["Giao diện Svelte<br/>views/, components/"] -->|"phím, tạm dừng, chơi lại"| E["GameEngine<br/>luật chơi"]
    L["GameLoop<br/>60 bước/giây"] -->|"step()"| E
    L -->|"render(alpha)"| R["Renderer<br/>vẽ canvas"]
    R -->|"chỉ đọc trạng thái"| E
    E -->|"GameSession"| S["GameState<br/>điểm, tim, cài đặt"]
    E -->|"onGameOver, onTargetChange"| V
    S -->|"dữ liệu phản ứng"| V
    E --> A["SoundManager"]
```

| Lớp | Trách nhiệm | Được import |
|---|---|---|
| `views/`, `components/` | HUD, bàn phím ảo, hộp thoại, bắt sự kiện phím và chạm | mọi lớp |
| `state/` | Điểm, tim, combo, WPM, kỷ lục, cài đặt, đọc ghi `localStorage` | kiểu dữ liệu của `engine/` |
| `engine/` | Luật chơi, vòng lặp, âm thanh | chỉ `engine/` |
| `engine/render/` | Vẽ trạng thái lên canvas | chỉ `engine/` |

`Play.svelte` là nơi duy nhất nối các lớp: tạo engine, renderer và loop, chuyển sự kiện, rồi dọn dẹp khi rời trang.

## Cấu trúc thư mục

```
src/
├── engine/
│   ├── GameLoop.ts        # nơi duy nhất dùng requestAnimationFrame
│   ├── GameEngine.ts      # step(), handleKey(), sinh vật thể, va chạm, sát thương
│   ├── CatPlayer.ts       # vật lý và trạng thái của mèo, không vẽ
│   ├── levels.ts          # dữ liệu màn chơi
│   ├── SoundManager.ts
│   ├── types.ts           # GameItem, LevelConfig, GameSession
│   ├── constants.ts       # kích thước thế giới, độ dài một bước
│   ├── render/
│   │   ├── Renderer.ts    # thứ tự vẽ, tỉ lệ canvas, hiệu ứng
│   │   ├── background.ts  # trời, mây, đồi, đất
│   │   ├── items.ts       # đồ ăn, chướng ngại vật, nhãn chữ
│   │   └── cat.ts
│   └── __tests__/
├── state/game.svelte.ts   # class GameState
├── views/                 # Home, Play
├── components/game/       # Hud, VirtualKeyboard, Hands, GameOverModal; fingers.ts là bảng ngón tay dùng chung
├── components/ui/         # Button
├── components/icons/
├── router.svelte.ts       # hai địa chỉ: / và /play/<màn>
├── App.svelte             # thanh trên cùng, chọn trang
└── main.ts
scripts/test.mjs           # chạy Vitest được cả khi thư mục mở dưới dạng c:\ chữ thường
```

## Vòng lặp

Mỗi bước mô phỏng dài 1/60 giây. Mỗi khung hình chạy số bước cần thiết để đuổi kịp thời gian thật, rồi vẽ một lần. Code nằm trong [GameLoop.ts](../src/engine/GameLoop.ts), khoảng 40 dòng.

- **Không có vòng lặp thứ hai:** `start()` không làm gì nếu vòng lặp đang chạy.
- **Sau khi máy bị treo** chỉ bù tối đa 100 ms (6 bước), để game không nhảy cóc.
- **Tạm dừng** là `loop.stop()`, chơi tiếp là `loop.start()`. Engine không cần cờ `isPaused`.
- **`alpha`** (từ 0 đến 1) là phần bước còn dư. Renderer cộng thêm `vận tốc × alpha` vào vị trí để hình vẫn mượt trên màn hình trên 60 Hz.
- **Nhịp sinh vật thể** đếm bằng số bước trong engine, nên tạm dừng cũng dừng theo.

## Giao tiếp giữa engine và trạng thái

Engine chỉ biết interface này. `GameState` thỏa interface; test truyền vào object thường.

```ts
export interface GameSession {
  readonly score: number
  readonly lives: number
  readonly combo: number
  startSession(levelId: number): void
  addScore(points: number): void
  registerTypingKey(correct: boolean): void
  loseLife(): void // trừ tim và xóa combo, không tính là gõ sai
  breakCombo(): void
  addTypingTime(ms: number): void // dùng để tính WPM
}
```

Engine báo ngược lại cho giao diện bằng hai callback:
- `onGameOver()`: mở hộp thoại kết thúc.
- `onTargetChange(char)`: đổi phím sáng trên bàn phím ảo hoặc ngón tay đang gõ.

Mọi trường hợp mất tim đi qua một hàm `damage()` duy nhất trong engine. Hàm này kiểm tra bất tử, trừ tim, phát âm thanh và kết thúc ván.

## Vẽ hình

- **Hệ tọa độ:** thế giới game luôn là 1000×560 đơn vị. Code vẽ không đọc `canvas.width`.
- **Độ nét:** `ResizeObserver` đặt kích thước canvas theo kích thước hiển thị × `devicePixelRatio`, tối đa gấp 2 thế giới game (2000×1120). Renderer dùng `setTransform` để quy đổi.
- **Cỡ chữ:** trên màn hình hẹp, nhãn được phóng to tối đa gấp đôi. Nếu không, chữ trên điện thoại chỉ cao khoảng 5 px.
- **Nền cuộn:** engine giữ một biến `distance` tăng dần. Mỗi lớp tính `-(distance × hệ số) % chu kỳ`. Mọi lớp cùng cuộn sang trái, không giật khi hết chu kỳ.
- **Bố cục:** khung game co theo khung chứa bằng container query, không dùng media query theo tỉ lệ màn hình. Container query làm `position: fixed` bên trong nó không phủ hết màn hình, nên hộp thoại kết thúc nằm ngoài khung này.

## Quyết định và lý do

| Quyết định | Lý do | Phương án đã loại |
|---|---|---|
| Svelte 5 | JS tải về giảm từ 56 KB còn 39 KB, ít code nối hơn. Không làm game nhanh hơn: Vue chỉ chiếm 0,06% thời gian chạy | Vue 3: đủ nhanh, nhưng nặng hơn khi tải |
| Router tự viết, 22 dòng | Chỉ có hai trang | Thư viện router |
| Bước cố định 1/60 giây | Giữ nguyên mọi hằng số vật lý đang có, test cho kết quả lặp lại được | Nhân mọi phép tính với `dt`: phải đổi toàn bộ hằng số, khó test |
| Giữ Canvas 2D | Mỗi khung hình chỉ tốn 0,2 ms JS | WebGL, PixiJS: thêm dung lượng mà không giải quyết vấn đề nào |
| Interface `GameSession` thay cho import trạng thái | Test được engine bằng object thường | Hệ thống sự kiện đầy đủ: quá nặng so với hai callback |
| Nền đặc thay `backdrop-filter` ở HUD và bàn phím ảo | Đo trên bản Vue, máy không có GPU: CPU đồ họa giảm từ 37% xuống 19% | Giữ blur: phải tính lại mỗi khung hình vì canvas phía sau luôn thay đổi |
| Canvas không có kênh trong suốt (`alpha: false`) | Máy không có GPU, ẩn phím ảo: CPU đồ họa giảm từ 42% xuống 25%, hình không đổi | Giảm độ phân giải canvas: mờ hơn mà CPU đồ họa không giảm thêm |

**Cố ý không làm:** lưu sẵn gradient, tái sử dụng object hạt, canvas ẩn, Web Worker. Phần vẽ còn cách ngân sách rất xa, nên các kỹ thuật này chỉ làm code phức tạp hơn.
