# Tết Nhà Minn · Xuân Sum Vầy

Ứng dụng Tết cho cả gia đình, chạy trên điện thoại như một app (PWA): mở lì xì, làm thiệp chúc Tết, chúc Tết từng người thân, tìm hiểu văn hóa Tết Việt, trò chơi và góc cho bé. Xuân Đinh Mùi 2027.

Không backend, không tài khoản, không quảng cáo. Mọi dữ liệu nằm trên thiết bị của bạn. Dùng được khi không có mạng sau lần mở đầu tiên.

**Link app (sau khi bật GitHub Pages):** https://vanthuckma.github.io/Tet-Nha-Minn/

## Tính năng
| Mục | Nội dung |
|---|---|
| 🧧 Lì xì đầu năm | Chuẩn bị bao (tiền, quà, lời chúc, tối đa 50 bao/lượt), xáo, vuốt lên để bóc niêm phong và rút phiếu lộc, ghi người nhận, đánh dấu đã trao quà, lịch sử 2.000 kết quả và tải CSV. Chỉ để vui trong gia đình, không thanh toán hay chuyển tiền. |
| 💌 Thiệp & lời chúc | 8 mẫu thiệp (4 tranh Dê Bông + Đêm giao thừa, Mừng thọ, Sen hồng, Phú Sĩ mai vàng), 144 lời chúc theo 10 nhóm (có Việt–Nhật, Xa quê, Mừng thọ), xuất ảnh PNG 1080×1350, chia sẻ qua Messenger/Zalo/LINE bằng menu chia sẻ của máy. |
| 🏮 **Xuân Sum Vầy** (mới) | Danh sách người thân: quan hệ, năm sinh → con giáp, tuổi mụ 2027, đánh dấu “Năm tuổi”. Tích đã chúc Tết / đã lì xì / đã hỏi thăm. Một chạm để tạo thiệp đúng đối tượng hoặc mở lì xì cho người đó. 16 gợi ý hoạt động sum vầy (có gợi ý cho gia đình ở Nhật). |
| 📷 Album kỷ niệm | Thêm nhiều ảnh từ điện thoại, ghi chú, xem offline (IndexedDB, tối đa 500 ảnh), lưu/chia sẻ lại về máy. |
| 🍑 **Mừng thọ** (mới) | Lễ mừng thọ Cha 70 tuổi (đổi được người và mốc tuổi): đếm ngày, việc chuẩn bị, sổ lời chúc con cháu, hành trình cuộc đời, chương trình buổi lễ, tạo thiệp mừng thọ một chạm. |
| 🌼 Cây lộc xuân | 42 thông điệp đầu năm, ưu tiên lộc chưa hái. |
| 🎲 Trò chơi Tết | Lật thẻ, đố vui (kho 42 câu, 10 câu/lượt), gói bánh chưng, trang trí cây xuân. |
| 📖 Văn hóa & ẩm thực | 24 phong tục, 12 món Tết kèm gợi ý khi sống ở Nhật. |
| 🐐 Bé đón Tết | 22 thẻ khám phá, 11 truyện, 11 bài thơ, nghe đọc bằng giọng tiếng Việt của máy. |
| 🏡 Tết gia đình | Việc cần chuẩn bị, album ảnh lưu trên máy (12 ảnh). |
| 📅 Lịch Tết | Đếm ngược, giờ Việt Nam – Nhật Bản, 9 mốc Tết 2027. |
| ♫ Nhạc & video xuân | **Video của nhà Minn**: video đặt sẵn trong thư mục `videos/` của app, xem trực tuyến hoặc “Lưu máy” để xem offline. Ngoài ra thêm nhạc/video từ điện thoại, lưu trên máy (IndexedDB). |
| ⚙ Cài đặt | Tên gia đình, kiểm tra offline, cài app, sao lưu/khôi phục JSON. |

Trên điện thoại: thanh dưới có **Trang chủ · Lì xì · Thiệp · Sum vầy · Thêm**; nút **Thêm** mở toàn bộ tính năng.

## Bật GitHub Pages (một lần)
1. Mở https://github.com/vanthuckma/Tet-Nha-Minn/settings/pages
2. Build and deployment → Source: **Deploy from a branch** → Branch: **main** / **(root)** → Save.
3. Chờ 1–2 phút, mở https://vanthuckma.github.io/Tet-Nha-Minn/

## Cài lên điện thoại
- **iPhone/iPad:** mở link bằng Safari → nút Chia sẻ → **Thêm vào Màn hình chính**.
- **Android:** mở bằng Chrome → menu ⋮ → **Cài đặt ứng dụng** / Thêm vào màn hình chính.
- Mở app một lần khi có mạng, vào Cài đặt → Kiểm tra offline, đợi báo “Đã sẵn sàng offline (45/45)”.
- Khi có bản mới, app hiện nút **Cập nhật**.

## Cập nhật app bằng update.bat
Nháy đúp **update.bat** trong thư mục app. Script sẽ:
1. Quét thư mục `videos/` và tạo lại danh sách `videos/videos.json` (báo lỗi nếu có tệp > 100 MB).
2. Nếu không có gì thay đổi thì dừng, báo “đã là bản mới nhất”.
3. Tăng phiên bản trong `release.js` (mặc định 2.1.0 → 2.1.1), chạy kiểm thử; nếu kiểm thử lỗi thì trả lại phiên bản cũ và dừng.
4. Hỏi một dòng ghi chú, ghi vào CHANGELOG.md, commit và đẩy lên GitHub. Điện thoại sẽ thấy nút **Cập nhật** sau 1–2 phút.

Tùy chọn (chạy trong PowerShell/Command Prompt tại thư mục app): `update.bat minor`, `update.bat major`, `update.bat check` (chỉ quét video và kiểm thử, không đẩy lên).

## Thêm video vào app
1. Chép tệp `.mp4` (khuyên dùng H.264/AAC) vào thư mục **videos**. Cũng nhận .m4v, .mov, .webm, .mp3, .m4a…
2. Nháy đúp **update.bat**.
3. Mở app → Nhạc & video xuân → **Video của nhà Minn**.

Tên tệp là tên hiển thị (`-` và `_` thành khoảng trắng). Mỗi tệp tối đa 100 MB, nên dưới 50 MB; tổng dưới 900 MB. App trên GitHub Pages là công khai: chỉ để video của gia đình hoặc video được phép chia sẻ. Xem thêm `videos/HUONG-DAN.txt`.

## Dữ liệu
- Lưu trong trình duyệt của từng máy; không đồng bộ giữa các máy.
- Cài đặt → **Sao lưu JSON** gồm lì xì, thiệp nháp, lời chúc, danh sách Sum vầy, việc cần làm, ảnh album. Không gồm nhạc/video.
- Đến từ bản “Tết Nhà Mình” cũ ở địa chỉ khác: xuất JSON ở app cũ rồi khôi phục ở app mới (khóa dữ liệu giữ nguyên nên bản cũ nhập được).

## Cấu trúc mã
| Tệp | Vai trò |
|---|---|
| index.html | Khung trang, thứ tự tải script |
| app.js, style.css | Điều hướng, trang chủ, các màn hình chung, menu “Thêm” |
| data.js | Nội dung: lời chúc, phong tục, món ăn, truyện, thơ, câu đố, lịch |
| lucky-core.js, lucky.js, lucky.css | Lì xì |
| card-core.js, cards.js, cards.css | Thiệp và xuất ảnh |
| sumvay-core.js, sumvay.js, sumvay.css | Xuân Sum Vầy (can chi, tuổi mụ, danh sách người thân) |
| tho-core.js, tho.js, tho.css | Mừng thọ |
| tools/card-art/ | Mã vẽ 4 mẫu thiệp mới (SVG → WebP) |
| media-core.js, media.js, media.css | Nhạc & video |
| state-core.js | Kiểm tra, chuẩn hóa dữ liệu, sao lưu |
| release.js, sw.js, pwa.js | Phiên bản, danh sách tệp offline, cài đặt và cập nhật |
| assets/ | Tranh minh họa, icon (icon-180/192/512, maskable, favicon tạo từ ảnh gốc 1024×1024), font Playfair Display (OFL, có bộ chữ tiếng Việt) |
| update.bat, tools/update.ps1 | Cập nhật app lên GitHub |
| videos/ | Video/nhạc đặt sẵn, danh sách videos.json do update.bat tạo |
| tests/ | Kiểm thử chỉ cần Node: `node tests/run.cjs` |

### Phát hành bản mới
Chạy `update.bat` (xem phần trên). Khi thêm tệp JS/CSS/ảnh mới, thêm vào `FILES` trong `release.js` (test sẽ báo nếu quên).

## Hướng cải tiến
Xem [ROADMAP.md](ROADMAP.md).

## Ghi chú nội dung
Lời chúc, truyện và thơ được viết mới; truyện dân gian được kể lại bằng lời mới. Tranh minh họa là tranh gốc tạo riêng. Phong tục khác nhau theo vùng và gia đình. Món ăn là giới thiệu, không phải công thức định lượng. Không kèm nhạc/video có bản quyền. Font Playfair Display theo giấy phép SIL Open Font License.
