# Lộ trình cải tiến — Tết Nhà Minn · Xuân Sum Vầy

Các ý tưởng xếp theo giá trị cho gia đình và độ khó. Kiến trúc hiện tại (mỗi tính năng là một bộ `*-core.js` thuần + `*.js` giao diện + `*.css`) cho phép thêm từng mục mà không đụng các mục khác.

## Gần (v2.1 – v2.3)
- **Nhắc giờ giao thừa hai nơi:** thông báo 23:55 giờ Việt Nam và 01:55 giờ Nhật để gọi video (Notification API khi app đã cài).
- **Chia sẻ danh sách Sum vầy:** xuất/nhập danh sách người thân bằng mã QR hoặc tệp để bố mẹ, anh chị dùng chung.
- **Thiệp có ảnh gia đình:** chèn một ảnh từ album vào khung thiệp; thêm 2–4 mẫu thiệp (hoa sen, Phú Sĩ – mai vàng cho gia đình ở Nhật).
- **Lời chúc theo tuổi:** gợi ý lời chúc cho người “năm tuổi”, người lớn tuổi mừng thọ, bé vào lớp 1.
- **Chế độ tối & cỡ chữ lớn** cho ông bà.

## Trung hạn (v2.4 – v2.9)
- **Lịch âm hôm nay** (chuyển đổi âm – dương lịch tính trên máy) và ngày tốt xuất hành mang tính tham khảo văn hóa.
- **Thu âm lời chúc** của ông bà/bé, lưu cục bộ, đính kèm vào thiệp video ngắn.
- **Song ngữ Việt – Nhật** cho các mục văn hóa, để giới thiệu Tết với bạn bè Nhật.
- **Nội dung theo năm:** tách `data.js` thành `data/2027.json`, `data/2028.json` để mỗi năm chỉ cần thay con giáp, lịch và tranh.

## Dài hạn (v3)
- Đồng bộ tùy chọn giữa các máy trong gia đình (cần backend, chỉ làm khi gia đình muốn).
- Đóng gói Android (TWA) hoặc iOS (Capacitor) nếu cần đưa lên kho ứng dụng.

## Việc kiểm tra nên làm định kỳ
- Thử trên iPhone (Safari) và Android (Chrome) thật: cài app, chế độ máy bay, xuất thiệp, chia sẻ.
- Người lớn trong nhà đọc soát lời chúc và phong tục.
