# Đặc tả: bản ổn định và tối ưu

File này nêu game phải hoạt động ra sao và cách nghiệm thu. Cách xây dựng nằm trong [architecture.md](architecture.md), thứ tự làm nằm trong [plan.md](plan.md).

**Mục tiêu:** game chạy cùng một tốc độ trên mọi máy, chỉ trừ tim khi người chơi thật sự sai, hiển thị đúng trên máy tính và điện thoại, và mỗi màn vừa sức nhóm người chơi của nó.

**Cột "Bản Vue"** là số đo ở commit `89fc9f6`: Chrome chạy ẩn, tần số quét được giả lập. Mục ghi *(đọc code)* chưa được đo khi chơi. Kết quả của bản Svelte nằm ở mục [Kết quả nghiệm thu](#kết-quả-nghiệm-thu).

## Vòng lặp và thời gian

| Mã | Yêu cầu | Bản Vue | Nghiệm thu |
|---|---|---|---|
| FR-01 | Tốc độ game không phụ thuộc tần số quét | 158 px/s ở 30 Hz, 317 ở 60 Hz, 760 ở 144 Hz | 60 ± 2 bước/giây ở 30, 60 và 144 Hz |
| FR-02 | Tạm dừng và chơi lại không làm đổi tốc độ | 321 → 1.605 px/s sau 4 lần | Tốc độ không đổi sau 10 lần mỗi thao tác |
| FR-03 | Tự tạm dừng khi cửa sổ mất tiêu điểm hoặc tab bị ẩn | Không có *(đọc code)* | Chuyển cửa sổ rồi quay lại: game đang ở màn tạm dừng |

## Nhập phím

| Mã | Yêu cầu | Bản Vue | Nghiệm thu |
|---|---|---|---|
| FR-04 | Bỏ qua phím lặp do giữ lâu, tổ hợp Ctrl/Alt/Meta, phím không phải chữ cái và phím đang được bộ gõ xử lý | Giữ phím sai làm thua ngay; Ctrl+C trừ 1 tim | Các phím này không đổi tim, combo hay độ chính xác |
| FR-05 | Chạm hoặc bấm phím ảo có tác dụng như phím thật | Không có tác dụng | Chơi trọn một ván màn 1 trên màn hình 390×844 chỉ bằng chạm |
| FR-06 | Bỏ qua phím khi mục tiêu chưa hiện trên màn hình | Bị tính là gõ sai *(đọc code)* | Gõ khi mục tiêu ở `x > 1000`: không có gì thay đổi |

## Luật chơi

| Mã | Yêu cầu | Bản Vue | Nghiệm thu |
|---|---|---|---|
| FR-07 | Sau khi mất tim, mèo bất tử 60 bước (1 giây) và không mất thêm tim | Sai 3 phím trong 11 ms là thua | Sai 3 phím liên tiếp ở chướng ngại vật: mất đúng 1 tim |
| FR-08 | Một phím sai tính đúng 1 lỗi; va chạm không tính là gõ sai | Một phím sai ở chướng ngại vật tính 2 lỗi | 4 phím đúng và 1 phím sai: độ chính xác 80% |
| FR-09 | Đồ ăn trôi qua mèo thì thôi là mục tiêu và combo về 0 | Vẫn giữ mục tiêu tới khi ra khỏi màn hình *(đọc code)* | Mục tiêu chuyển sang vật kế tiếp ngay khi đồ ăn qua khỏi mèo |
| FR-10 | Mỗi mốc 100 điểm báo đúng một lần | Có thể bỏ sót khi có điểm thưởng combo *(đọc code)* | Từ 95 lên 105 điểm: có thông báo mốc 100 |

**Giữ nguyên:** gõ sai ở đồ ăn không mất tim, chỉ mất combo. Gõ sai ở chướng ngại vật vẫn mất tim.

## Hiển thị

| Mã | Yêu cầu | Bản Vue | Nghiệm thu |
|---|---|---|---|
| FR-11 | Khung game giữ đúng tỉ lệ 1000:560, không bị cắt cảnh | Lệch 38% ở 1920×1080 và 53% ở 1366×768 khi bật phím ảo | Lệch ≤ 1% ở cả 6 cỡ màn hình bên dưới, có và không có phím ảo |
| FR-12 | Hình và chữ nét ở mọi cỡ | Canvas 1000×560 phóng to 1,75 lần | Số điểm ảnh của canvas ≥ kích thước hiển thị × DPR, tối đa 2000×1120 |
| FR-13 | Đồi, mây và đất cùng cuộn sang trái, không giật | Đồi cuộn sang phải và giật sau mỗi khoảng 7 giây | Vị trí từng lớp thay đổi đều qua ít nhất hai chu kỳ |
| FR-14 | Đồ ăn còn nhìn thấy tới khi mèo chạm vào; chướng ngại vật trôi qua dưới chân mèo | Biến mất ngay khi mèo bắt đầu nhảy | Xem lại từng khung hình: mèo và đồ ăn chạm nhau lúc đồ ăn biến mất |
| FR-15 | Màn tạm dừng hướng dẫn đúng | Ghi "Gõ phím" nhưng gõ không có tác dụng | Chỉ nhắc ESC và nút "Tiếp tục" |
| FR-16 | HUD không tràn trên điện thoại | Nút "Chơi lại" bị đẩy ra ngoài ở 390 px | Thấy và bấm được mọi nút ở 390 px |

Cỡ màn hình kiểm tra: 1920×1080, 1366×768, 1280×720, 2560×1080, 1024×768, 390×844.

## Gợi ý khi gõ

| Mã | Yêu cầu | Nghiệm thu |
|---|---|---|
| FR-19 | Trước khi chơi, người chơi chọn một trong ba gợi ý ở trang chủ: bàn phím, ngón tay, tắt. Đổi được khi đang chơi | Lựa chọn hiện đúng trong màn chơi và vẫn còn sau khi tải lại trang; người từng tắt phím ảo vẫn thấy ở trạng thái tắt |
| FR-20 | Gợi ý ngón tay vẽ hai bàn tay. Ngón cần gõ đổi màu, vươn tới đúng hàng phím, kèm chữ cái và tên ngón | Cả 26 chữ cái chỉ đúng ngón theo cách gõ 10 ngón; màu ngón trùng với màu trên bàn phím ảo |

Gợi ý ngón tay không có phím để chạm, nên trang chủ nhắc người dùng cảm ứng chọn bàn phím.

## WPM

| Mã | Yêu cầu | Bản Vue | Nghiệm thu |
|---|---|---|---|
| FR-17 | WPM phản ánh tốc độ gõ thật | Hiện 1.500 ngay sau phím đầu; giảm từ 51 xuống 12 sau khi tạm dừng 5 giây; tính cả lúc chờ vật thể xuất hiện | Tạm dừng không làm đổi WPM; hiện "–" khi chưa đủ 3 giây gõ |

**Cách tính:** `(số phím đúng / 5) / số phút gõ`. Thời gian gõ chỉ cộng dồn khi game đang chạy và có mục tiêu đang chờ gõ trên màn hình.

## Màn chơi

Mỗi giai đoạn có `targetWpm`, ký hiệu là W. Với `n` là số chữ cái của từ dài nhất, dữ liệu màn chơi phải thỏa hai điều kiện sau, đã gồm 0,35 giây phản xạ và 25% dự phòng:

- Thời gian vật thể đi tới mèo: `825 / (speed × 144) ≥ 0,35 + 15 × (n − 1) / W` (giây)
- Nhịp sinh vật thể: `spawnIntervalMs / 1000 ≥ 0,35 + 15 × n / W` (giây)

Số 825 là quãng đường từ mép phải tới mèo (đơn vị game). Số 144 là hệ số tốc độ 2,4 nhân 60 bước/giây.

### FR-18: Thông số mới

| Màn | Giai đoạn | n | W | `speed` | `spawnIntervalMs` | `scoreThreshold` |
|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 15 | 2,2 | 2500 | 0 |
| 1 | 2 | 1 | 15 | 2,6 | 2300 | 15 → **100** |
| 1 | 3 | 1 | 15 | 3,0 | 2100 | 35 → **300** |
| 2 | 1 | 4 | 25 | 3,0 → **2,6** | 2400 → **2750** | 0 |
| 2 | 2 | 5 | 32 | 3,5 → **2,55** | 2200 → **2700** | 25 → **150** |
| 2 | 3 | 6 | 40 | 4,0 → **2,55** | 2000 → **2600** | 55 → **450** |
| 3 | 1 | 9 | 50 | 4,1 → **2,05** | 2000 → **3050** | 0 |
| 3 | 2 | 10 | 60 | 4,7 → **2,2** | 1800 → **2850** | 50 → **300** |

Ở màn 2 và 3, độ khó tăng nhờ từ dài hơn chứ không nhờ chạy nhanh hơn. Muốn màn 3 chạy nhanh hơn thì phải bỏ bớt từ dài.

### Kết quả mô phỏng

Mỗi ô là 60 ván, tối đa 120 giây mỗi ván. Người gõ giả lập phản xạ 0,35 giây và sai 3% số phím.

| Người chơi | Thời gian trụ, trung vị: bản Vue | Bản Svelte | Trụ đủ 120 giây: bản Vue | Bản Svelte |
|---|---|---|---|---|
| Màn 1, 15 WPM | 120 giây | 120 giây | 97% | 100% |
| Màn 2, 40 WPM | 29 giây | 120 giây | 0% | 78% |
| Màn 3, 60 WPM | 22 giây | 120 giây | 0% | 55% |

**Nghiệm thu:** test xác nhận mọi giai đoạn thỏa hai công thức, và mô phỏng cho thời gian trụ trung vị từ 90 giây trở lên ở ba dòng trên. Mô phỏng chỉ là ước lượng, cần thêm người thật chơi thử.

## Yêu cầu chung

| Mã | Yêu cầu |
|---|---|
| NFR-01 | Đạt ngân sách hiệu năng ở mục 6 của [constitution.md](constitution.md) |
| NFR-02 | Toàn bộ test qua trên các phiên bản Node khai báo trong `package.json`, kể cả khi thư mục mở dưới dạng `c:\` chữ thường |
| NFR-03 | Kỷ lục và cài đặt đang lưu trong `localStorage` của người chơi vẫn dùng được |

## Kết quả nghiệm thu

Kiểm tra trên bản Svelte bằng Chrome chạy ẩn và bằng test tự động.

| Mã | Kết quả | Kiểm tra bằng |
|---|---|---|
| FR-01 | Đạt: 59, 60, 60 bước/giây ở 30, 60, 144 Hz | trình duyệt, test |
| FR-02 | Đạt: 59 → 59 → 60 bước/giây sau 10 lần tạm dừng rồi 10 lần chơi lại | trình duyệt, test |
| FR-03 | Đạt với sự kiện mất tiêu điểm giả lập | trình duyệt |
| FR-04 | Đạt: giữ phím sai 30 lần tính một lỗi; phím tắt, phím cách và phím số không đổi gì | trình duyệt |
| FR-05 | Đạt một phần: chơi 22 giây, thua và chơi lại chỉ bằng chạm đều được; chưa chơi trọn một ván dài | trình duyệt giả lập điện thoại |
| FR-06 đến FR-10 | Đạt | test |
| FR-11 | Đạt: lệch 0% ở cả 12 trường hợp | trình duyệt |
| FR-12 | Đạt | trình duyệt |
| FR-13 | Đạt: không giật qua 17 lần lặp của đồi và 7 lần của mây | trình duyệt |
| FR-14 | Đạt | ảnh chụp, test |
| FR-15, FR-16 | Đạt | ảnh chụp, trình duyệt |
| FR-17 | Đạt: giữ nguyên 45 WPM sau khi tạm dừng 4 giây | trình duyệt, test |
| FR-18 | Đạt: theo bảng mô phỏng ở trên | test |
| FR-19 | Đạt | trình duyệt, test |
| FR-20 | Đạt; khung game vẫn đúng tỉ lệ ở cả 6 cỡ màn hình | ảnh chụp, test |
| NFR-01 | Đạt khi bật phím ảo; sát ngưỡng khi ẩn phím ảo trên máy không có GPU | đo hiệu năng |
| NFR-02 | Đạt trên Node 26 (Windows) và Node 24 (Linux); chưa chạy trên Node 22 | test |
| NFR-03 | Đạt | trình duyệt, test |

## Quyết định đã chọn

1. **Màn 3 dành cho người gõ 60 WPM.** Muốn đổi, sửa `targetWpm`, tốc độ và nhịp trong `levels.ts`; test sẽ báo nếu không đủ thời gian gõ.
2. **Không gõ gì vẫn không thua ở giai đoạn đầu của màn 1 và 2,** vì hợp với người mới tập.
3. **Giữ kỷ lục cũ,** dù thông số mới làm điểm cũ và mới khó so sánh.

## Rủi ro chưa kiểm tra

- **Unikey thật.** Game bỏ qua chữ có dấu và hiện lời nhắc tắt bộ gõ, nhưng mới chỉ thử bằng sự kiện giả lập. Unikey có thể gửi phím theo cách khác.
- **Độ khó với người thật.** Mô phỏng chỉ là ước lượng.

## Ngoài phạm vi

Năm màn chơi và chế độ "Mèo Cầu Vồng" trong `docs/plan.md`, nhạc nền, bảng xếp hạng trực tuyến, từ vựng tiếng Việt.
