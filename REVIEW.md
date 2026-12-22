# Kiểm tra trước phát hành — Tết Nhà Minn · Xuân Sum Vầy 1.0.0
Ngày kiểm tra: 22/12/2026. Bản chính thức đầu tiên (đánh số lại từ 2.4.0).
- Test Node: tất cả bộ kiểm thử đạt (lì xì, thẻ, dữ liệu, trạng thái, Sum vầy, Mừng thọ, album, video, phát hành).
- 16 màn hình ở khổ 360, 390, 768 và 1280 px: không tràn ngang, không lỗi JavaScript, không ảnh hỏng.
- Offline 48/48 tài nguyên; album ảnh mở được khi tắt mạng.
- Cập nhật: máy đang chạy 2.4.0 tự lên 1.0.0, giữ dữ liệu và ảnh.
- Chưa thử trên iPhone thật: nút chia sẻ ảnh, chọn ảnh HEIC.

## v2.3.0
Ngày kiểm tra: 22/12/2026. Gộp code 1.5.3 + icon mới. Test Node 11/11 bộ đạt; offline 45/45; 15 màn hình không tràn ngang ở 390 px; mở bao lì xì 50 bao, phiếu lộc hiện sau khi lưu; Sum vầy → Mở lì xì điền đúng người nhận; manifest có icon 192/512/maskable. Chưa thử trên điện thoại thật.

## v2.2.0
Ngày kiểm tra: 21/12/2026. Test Node 9/9 bộ đạt; offline 44/44; không tràn ngang ở 360/375/768 px. Mừng thọ: nhập thông tin, tích việc, thêm 2 lời chúc, thêm 2 mốc hành trình, tạo thiệp từ lời chúc (điền đúng tiêu đề, người nhận, người gửi, mẫu Mừng thọ), xuất PNG; 4 mẫu thiệp mới hiển thị đúng chữ tiếng Việt. Chưa thử trên điện thoại thật.

## v2.0.0
Ngày kiểm tra: 21/12/2026 (Nhật Bản)

| Phạm vi | Kết quả |
|---|---|
| Kiểm thử Node (`node tests/run.cjs`) | 7/7 bộ đạt, gồm bộ mới Sum vầy |
| Offline (Chrome, localhost) | “Đã sẵn sàng offline (37/37 tài nguyên)” |
| Màn hình 360, 375, 390, 768 px | 14 màn hình không tràn ngang, không lỗi JavaScript |
| Font tiếng Việt | Tiêu đề và thiệp PNG hiển thị đúng dấu (trước đây bị tách dấu trên Windows/Chrome) |
| Sum vầy | Thêm 4 người, tích trạng thái, tạo thiệp (điền sẵn tên + nhóm lời chúc), mở lì xì (điền sẵn người nhận), lưu sau tải lại |
| Menu “Thêm” | Mở đủ 12 tính năng, đóng khi chọn |
| iPhone/Android thật | Chưa thử trực tiếp — làm theo checklist bên dưới sau khi bật GitHub Pages |

## Checklist trên điện thoại
1. Mở https://vanthuckma.github.io/Tet-Nha-Minn/ bằng Safari (iPhone) hoặc Chrome (Android).
2. Thêm vào màn hình chính, mở từ icon, Cài đặt → Kiểm tra offline (37/37).
3. Bật chế độ máy bay, mở lại app, thử lì xì, thiệp, Sum vầy.
4. Tạo thiệp, bấm Gửi → chọn Messenger/Zalo/LINE.

---
## Lịch sử: Kiểm tra trước phát hành — Tết Nhà Mình 2027 v1.3.0
Ngày kiểm tra: 21/12/2026 (Nhật Bản)

| Phạm vi | Kết quả |
|---|---|
| Cấu trúc, cú pháp JS và đường dẫn tương đối | Kiểm tra tự động đạt |
| Tài nguyên PWA | Danh mục 25 tài nguyên, kiểm tra thực tế Chrome báo 25/25 |
| Chuyển từ phiên bản 1.2 sang 1.3 | Tải lại thành công, dữ liệu lì xì cũ giữ nguyên |
| Lucky Lì Xì | Mở thực tế trên Chrome, bao đã mở bị khóa; test số quà, tổng tiền, xáo trộn, dữ liệu khôi phục đạt |
| Thiệp | 4 mẫu được tải, ảnh canvas hiện đúng, 10 lời chúc/nhóm, trạng thái sẵn sàng xuất ảnh |
| MP4 | Nhập video mẫu H.264/AAC 320×240, 2 giây; trình phát đọc metadata và hình, không báo lỗi; file còn sau reload |
| Trang khác | Chuyển đến các màn hình chính, Cây lộc, trò chơi, văn hóa, Bé đón Tết, gia đình, lịch, cài đặt |
| Dữ liệu | Test tự động dữ liệu lỗi, state/backup, giới hạn media và lưu draft đạt |
| Lịch Tết | Đối chiếu ngày Mùng 1 06/02/2027, 23 tháng Chạp 30/01/2027, Giao thừa 05/02/2027 |
| Thiết bị iPhone/Android thật | Chưa thử trực tiếp; cần thực hiện checklist bên dưới |

Nguồn đối chiếu lịch: https://thuvienphapluat.vn/phap-luat/ho-tro-phap-luat/lich-tet-duong-lich-am-lich-nam-2027-roi-vao-ngay-nao-mung-1-tet-am-lich-2027-vao-ngay-bao-nhieu-305401.html

## Kiểm tra trên điện thoại sau khi deploy
- Mở link HTTPS bằng Safari iPhone; Cài đặt → Kiểm tra offline (25/25).
- Chia sẻ Safari → Thêm vào màn hình chính; mở từ icon, xác nhận 25/25 rồi bật chế độ máy bay, tắt Wi-Fi; mở lại app. Thử lì xì, thiệp và video đã lưu.
- Chuẩn bị 5 bao tiền, quà, lời chúc; mở đúng 5 bao, kiểm tra tổng, tải lại, chắc chắn bao đã mở không mở lại được.
- Thêm MP4 H.264/AAC từ ứng dụng Tệp, đợi báo “Đã lưu”, mở trình phát và thử sau tải lại.
- Tạo thiệp, thử share sheet Messenger hoặc tải ảnh rồi đính kèm; Messenger cần Internet.
- Sao lưu JSON trước khi cập nhật hay chuyển tên repo. Nhạc/video không nằm trong JSON; giữ bản gốc.
- Android Chrome: thực hiện các bước tương tự, dùng menu Cài đặt ứng dụng.

## Giới hạn
Dữ liệu được lưu trên một trình duyệt/thiết bị; không đồng bộ giữa máy hoặc tên miền. App không phải hệ thống quay thưởng có kiểm toán; người có DevTools có thể xem dữ liệu. Không kho nhạc/video thương mại có sẵn. Dung lượng IndexedDB phụ thuộc thiết bị, hệ điều hành có thể tự giải phóng dữ liệu. Nếu không thể lưu IndexedDB, tệp chỉ có trong phiên và được ghi rõ. Khả năng giải mã codec và menu chia sẻ phụ thuộc thiết bị. Không cam kết mọi trình duyệt hay mọi dạng MP4 đều phát được. Chưa kiểm thử chế độ máy bay trên thiết bị thật, chưa đóng gói App Store.

## v1.4 — Xuân sum vầy
- Chỉ nâng chất lượng nội dung và trải nghiệm trên cấu trúc v1.3, không thêm mục điều hướng.
- 128 lời chúc / 9 đối tượng, 60 lời chúc Lucky Lì Xì, 42 lộc xuân, 24 phong tục, 12 món ăn, 22 thẻ, 11 truyện, 11 thơ, 42 câu đố, 9 mốc thời gian. Mỗi lượt đố 10 câu; đáp án được xáo cùng chỉ số đúng. Sáu tranh gốc AI được ghép theo nội dung phù hợp.
- Kiểm thử Node: 6/6 bộ đạt, gồm tính duy nhất, giới hạn nội dung, câu đố và ánh xạ đáp án, danh sách tài nguyên, hồi quy dữ liệu, phần thưởng, thiệp và media.
- Kiểm thử trình duyệt Chrome: cập nhật từ v1.3 → v1.4, thông báo 31/31 tài nguyên offline; xem tranh mục phong tục, chơi câu đố và kiểm tra điểm/giải thích, chọn nhóm Xa quê và mẫu thứ 8 của thiệp, xem canvas và trạng thái sẵn sàng xuất.
- Giới hạn: chưa chạy trên iPhone/Android vật lý hoặc test chế độ máy bay; chưa có người biên tập chuyên nghiệp xác nhận toàn bộ ngôn ngữ và phong tục. Giọng đọc tùy thiết bị. Nội dung món ăn là giới thiệu, không phải công thức đã thử nghiệm. Không kèm nhạc/video có bản quyền.
