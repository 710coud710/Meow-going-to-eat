# Miu Đi Ăn

Game luyện gõ phím chạy trên trình duyệt. Gõ đúng chữ trên đồ ăn để Miu ăn, gõ đúng chữ trên chướng ngại vật để Miu nhảy qua.

Viết bằng Svelte 5, TypeScript và Canvas 2D. Không có máy chủ; kỷ lục và cài đặt lưu trong trình duyệt của người chơi.

## Chạy thử

Cần Node 22.18 trở lên hoặc 24.12 trở lên.

```sh
npm install
npm run dev
```

## Các lệnh

| Lệnh | Tác dụng |
|---|---|
| `npm run dev` | Chạy bản phát triển, tự cập nhật khi sửa code |
| `npm run build` | Kiểm tra kiểu và tạo bản production trong `dist/` |
| `npm run preview` | Xem thử bản trong `dist/` |
| `npm run test:unit` | Chạy test và theo dõi thay đổi; thêm `-- --run` để chạy một lần |
| `npm run type-check` | Kiểm tra kiểu |
| `npm run lint` | Kiểm tra code và tự sửa lỗi sửa được |
| `npm run format` | Định dạng code trong `src/` |

## Cách chơi

- Phím `1`, `2`, `3` ở trang chủ: vào thẳng màn tương ứng.
- `Esc`: tạm dừng hoặc chơi tiếp. `Enter`: chơi lại khi đã thua.
- Mục **Gợi ý khi gõ** ở trang chủ: hiện bàn phím ảo, hiện hai bàn tay chỉ ngón cần gõ, hoặc tắt. Khi đang chơi, đổi bằng nút gợi ý trên thanh trên cùng.
- Trên điện thoại, chọn gợi ý **Bàn phím** rồi chạm vào phím.
- Nếu dùng Unikey, chuyển sang chữ **E** trước khi chơi.

## Đưa lên GitHub Pages

Mỗi lần đẩy code lên `master`, [deploy.yml](.github/workflows/deploy.yml) chạy test, build game rồi đưa lên GitHub Pages. Test hỏng thì trang cũ được giữ nguyên.

Chỉ cần thiết lập một lần: vào **Settings > Pages**, đặt **Source** thành **GitHub Actions**. Nếu để "Deploy from a branch", trang chỉ hiện nội dung file README này.

Kho mã riêng tư cần gói GitHub Pro trở lên mới dùng được GitHub Pages; với gói miễn phí, kho mã phải công khai.

## Tài liệu

- [Nguyên tắc](specs/constitution.md): các quy tắc mọi thay đổi phải tuân theo.
- [Kiến trúc](specs/architecture.md): code chia thành các phần nào và vì sao.
- [Đặc tả](specs/spec.md): game phải hoạt động ra sao, kèm kết quả nghiệm thu.
- [Kế hoạch](specs/plan.md): việc đã xong và việc còn lại.

VS Code sẽ gợi ý cài tiện ích Svelte khi mở dự án.
