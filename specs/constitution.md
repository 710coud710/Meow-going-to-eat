# Nguyên tắc dự án: Miu Đi Ăn

Đây là các quy tắc mọi thay đổi trong dự án phải tuân theo. Khi tài liệu khác mâu thuẫn với file này, file này đúng.

Tài liệu liên quan: [architecture.md](architecture.md) (cấu trúc code), [spec.md](spec.md) (game phải hoạt động ra sao), [plan.md](plan.md) (thứ tự công việc).

## 1. Thời gian trong game là thời gian mô phỏng

Game chạy đúng 60 bước mỗi giây trên mọi màn hình. Mọi thứ thuộc luật chơi (di chuyển, sinh vật thể, thời gian bất tử, WPM) đếm theo số bước đó.

- Chỉ `GameLoop` được đọc đồng hồ thật. Phần còn lại của `src/engine/` không gọi `Date.now()`, `performance.now()`, `setTimeout` hay `setInterval`.
- ESLint chặn các lệnh này trong `src/engine/`.
- **Lý do:** bản Vue chạy 158 px/s trên màn hình 30 Hz nhưng 760 px/s trên màn hình 144 Hz.

## 2. Chỉ có một vòng lặp

Mỗi ván chỉ có một chuỗi `requestAnimationFrame`, do `GameLoop` giữ. Gọi `start()` nhiều lần không được tạo thêm vòng lặp.

- **Lý do:** ở bản Vue, mỗi lần tạm dừng rồi chơi tiếp lại thêm một vòng lặp, và sau 4 lần game nhanh gấp 5.

## 3. Engine không phụ thuộc giao diện

`src/engine/` không import Svelte, component hay `src/state/`; ESLint chặn việc này. Engine nhận những gì nó cần qua interface `GameSession`. Code cập nhật luật chơi không vẽ; code vẽ không thay đổi trạng thái.

- **Lý do:** luật chơi phải kiểm thử được bằng object thường, không cần trình duyệt.

## 4. Luật chơi phải có test

- Sửa lỗi trong engine bắt đầu bằng một test thất bại vì chính lỗi đó.
- Thay đổi luật, điểm số hoặc màn chơi phải kèm test trong `src/engine/__tests__/`.
- Không gộp code khi còn test hỏng, kể cả test hỏng từ trước.

## 5. Công bằng với người chơi

Người chơi chỉ mất tim vì lỗi của chính họ, và luôn có đủ thời gian để gõ.

- Không trừ tim khi mèo đang bất tử, khi vật thể chưa hiện ra, hoặc vì phím giữ lâu và phím tắt như Ctrl+C.
- Mỗi giai đoạn khai báo WPM mục tiêu (`targetWpm`). Tốc độ và nhịp sinh vật thể phải thỏa công thức ở mục "Màn chơi" trong [spec.md](spec.md), có test kiểm tra.

## 6. Tối ưu dựa trên số đo

Chỉ tối ưu khi số đo vượt ngân sách dưới đây. Pull request về hiệu năng phải ghi số trước và sau.

Đo trên bản production, màn hình 1920×1080, bật phím ảo:

| Chỉ số | Ngân sách | Bản Vue | Bản Svelte |
|---|---|---|---|
| FPS, có GPU và không GPU | ≥ 58 | 59–60 | 60 |
| Khoảng cách khung hình, bách phân vị 95 | ≤ 17,5 ms | 16,7–16,9 ms | 16,7–16,9 ms |
| JS mỗi khung hình khi CPU chậm 6 lần, trung vị | ≤ 3 ms | 1,4 ms | 2,0 ms |
| CPU của tiến trình đồ họa khi không có GPU | ≤ 25% | 37% | 15% |
| Tổng JS sau nén gzip | ≤ 70 KB | 56 KB | 41 KB |

Khi ẩn phím ảo, khung game lớn gần gấp đôi. Trên máy không có GPU, CPU đồ họa khi đó là 22–27%, sát ngưỡng (bản Vue: 50%). Hãy đo lại trường hợp này trước khi thêm hiệu ứng phủ lên canvas.

## 7. Chơi được bằng cả bàn phím và cảm ứng

Mọi thao tác cần để chơi phải làm được trên điện thoại rộng 390 px và chỉ bằng bàn phím trên máy tính.

## 8. Không giữ code thừa

Xóa file không ai import, thư viện không dùng và trường dữ liệu không ai đọc. Git đã giữ lịch sử. Chỉ thêm thư viện khi viết tay sẽ dài hơn hoặc dễ sai hơn.

## Khi nào một việc được coi là xong

1. `npm run type-check`, `npm run test:unit -- --run`, `npm run lint` và `npm run build` đều qua.
2. Đạt tiêu chí nghiệm thu tương ứng trong [spec.md](spec.md).
3. Đã chơi thử ít nhất một ván, trong đó có tạm dừng và chơi lại.

## Sửa đổi nguyên tắc

Sửa file này trong một commit riêng, ghi rõ lý do. Nếu một thay đổi buộc phải vi phạm nguyên tắc, hãy sửa nguyên tắc trước rồi mới viết code.
