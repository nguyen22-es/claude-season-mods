# Claude season mods

Hai mod cho Claude Code, cài riêng từng cái được:

- **season-theme**: cảnh lễ hội bốn mùa phía sau cuộc trò chuyện, có nền sáng và nền tối.
- **season-pet**: mèo tam thể sống trên mép ô nhập, tự chơi, tự ngủ và phản ứng theo việc Claude đang làm.

Mod chạy trên máy của bạn, không gọi mạng và không tốn token.

## Cài đặt

Trong phiên Claude Code ở terminal:

```
/plugin install season-theme --marketplace nguyen22-es/claude-season-mods
```

```
/plugin install season-pet --marketplace nguyen22-es/claude-season-mods
```

Trả lời `y` để thêm marketplace, rồi nhấn Enter để chọn phạm vi user.

Hoặc từ shell:

```
claude plugin install season-theme --marketplace nguyen22-es/claude-season-mods
```

```
claude plugin install season-pet --marketplace nguyen22-es/claude-season-mods
```

Trong app trên máy tính: bấm **+** cạnh ô nhập, chọn **Plugins**, **Add marketplace**, nhập `nguyen22-es/claude-season-mods`, rồi bấm **Add plugin**.

## Hiển thị ở đâu

| Mod | App máy tính | App điện thoại | Terminal, VS Code |
| --- | --- | --- | --- |
| season-theme | Có | Có | Không |
| season-pet | Có | Không | Không |

## season-theme

Mùa tự chọn theo tháng của máy: Xuân 2–4, Hạ 5–7, Thu 8–10, Đông 11–1. Mỗi phút đổi sang lễ hội kế tiếp trong mùa.

| Mùa | Lễ hội |
| --- | --- |
| Xuân | Tết Nguyên Đán, Hội Lim |
| Hạ | Lễ hội pháo hoa Đà Nẵng, Hội thả diều |
| Thu | Tết Trung Thu, Đêm hoa đăng Hội An |
| Đông | Giáng sinh, Đón năm mới |

- `/season-theme`: sang lễ hội kế tiếp
- `/season-theme xuân` (hoặc `hạ`, `thu`, `đông`): luân phiên trong một mùa
- `/season-theme trung thu`: mở đúng một lễ hội
- `/season-theme tất cả`: chạy qua cả bốn mùa
- `/season-theme auto`: về theo tháng

Sửa hình trong `season-theme/art/build.mjs`, rồi chạy `node season-theme/art/build.mjs`.

## season-pet

Bấm vào mèo để vuốt, giữ và kéo để nhấc lên.

- `/pet`: xem tên và độ thân thiết
- `/pet vuốt`, `/pet ăn`, `/pet chơi`, `/pet ngủ`
- `/pet tên Bông`: đặt tên
- `/pet ẩn`, `/pet hiện`

Khi bạn gửi tin, mèo dò vài từ khóa ngay trên máy để chọn câu đáp. Nội dung tin không được lưu hay gửi đi. Mod chỉ lưu tên mèo, điểm thân thiết và trạng thái ẩn hiện.
