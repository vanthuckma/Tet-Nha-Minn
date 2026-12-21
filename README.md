# Tết Nhà Mình 2027 — Xuân Đinh Mùi · v1.4.0
Ứng dụng PWA tĩnh, ưu tiên Lucky Lì Xì, thiệp, văn hóa và giải trí gia đình. Không backend, không tài khoản, không quảng cáo, không cần cài Node để chạy.

## Đưa lên GitHub Pages (khuyến nghị)
Bản ZIP GitHubReady chứa website ở **ngay thư mục gốc**: index.html, sw.js, manifest.webmanifest, các JS/CSS, assets, .nojekyll và tài liệu. Không upload nguyên ZIP.
1. Tạo hoặc mở repository GitHub, ví dụ TetNhaMinh2027. Nếu dùng repo hiện tại, sao lưu/commit bản cũ trước.
2. Giải nén, đưa toàn bộ nội dung thư mục giải nén lên root của repo, gồm cả .nojekyll và assets. Không lồng thêm thư mục ZIP, không chỉ upload index.html.
3. Commit lên main (hoặc nhánh dùng cho Pages).
4. GitHub → Settings → Pages → Build and deployment → Source: Deploy from a branch → main / (root) → Save.
5. Chờ GitHub Pages báo website đã deploy; mở URL thực tế ở Settings → Pages. Nếu repo được đặt tên TetNhaMinh2027 dưới tài khoản vanthuckma, URL dự kiến là https://vanthuckma.github.io/TetNhaMinh2027/ (chỉ có hiệu lực khi deploy thành công).
6. Không cần npm install hoặc npm run build. Mọi đường dẫn là tương đối để chạy cả trên subfolder GitHub Pages.

Với checkout Sites nội bộ, web ở dist/, nên khi tự triển khai GitHub chỉ copy nội dung dist/ ra root; bản ZIP đã được chuẩn bị sẵn.

### Cài trên iPhone và Android
1. Mở URL Pages qua HTTPS trong Safari/Chrome khi có mạng.
2. Vào Cài đặt → Kiểm tra offline. Đợi “Đã sẵn sàng offline (31/31 tài nguyên)”.
3. iPhone: Safari → nút Chia sẻ → Thêm vào màn hình chính → Thêm. Android: Chrome → menu ⋮ → Cài đặt ứng dụng / Thêm vào màn hình chính.
4. Mở từ icon lần đầu khi có mạng, kiểm tra offline lại; sau đó bật chế độ máy bay, tắt Wi-Fi, thử mở lại app.
5. Nếu có bản mới, bấm Cập nhật khi app báo hoặc đóng các tab/app cũ rồi mở lại khi có mạng. Không xóa dữ liệu trình duyệt chỉ để cập nhật.

File HTML mở trực tiếp từ ứng dụng Tệp không tương đương một PWA đã cài; service worker cần HTTPS hoặc localhost. App chưa là ứng dụng native trên App Store.

## Sử dụng
- Lucky Lì Xì: Chuẩn bị bao → nhập loại, mệnh giá VNĐ, lời chúc/hiện vật, số bao (1–36) → Xáo bao & bắt đầu. Nhập tên người nhận tùy ý. Mở từng bao, không hoàn lại, theo dõi đã trao ở lịch sử và tải CSV. Tối đa 500 kết quả; tải CSV rồi xóa lịch sử để tiếp tục khi đầy. Chỉ là vui Tết gia đình; không cược, thanh toán hoặc chuyển tiền. Dùng một tab/cùng một thiết bị cho một lượt chơi.
- Thiệp & lời chúc: 4 tranh Dê Bông áo dài, 128 câu chúc gốc theo 9 đối tượng, trong đó có Việt–Nhật. Sửa nội dung, lưu nháp, lưu yêu thích, xuất ảnh PNG 1080×1350. Gửi qua Messenger từ menu chia sẻ nếu thiết bị hỗ trợ; nếu không, tải ảnh rồi gửi thủ công. Gửi cần Internet.
- Nhạc & video xuân: Thêm nhạc hoặc video → chọn tệp từ điện thoại. Hỗ trợ MP4 (khuyến nghị H.264/AAC), M4V, MOV, WebM và MP3, M4A, WAV, AAC, OGG, FLAC tùy codec trình duyệt. Tối đa 15 tệp, 100 MB/tệp, tổng 300 MB (được đặt để tránh đầy bộ nhớ); có thể lọc nhạc/video và xóa tệp. IndexedDB lưu cục bộ, không tải lên mạng. Nếu không lưu được app báo “Chỉ phiên này”. Giữ bản gốc vì hệ điều hành có thể xóa dữ liệu web. Không kèm nhạc/video thương mại.
- Các mục Cây lộc, trò chơi, văn hóa & ẩm thực, Bé đón Tết, Góc gia đình và lịch Việt–Nhật tiếp tục sử dụng bình thường.
- Cài đặt → Sao lưu JSON chứa cấu hình, lượt lì xì, ảnh, tiến độ, lời chúc và nháp thiệp; không bao gồm nhạc/video. Khi chuyển từ Site sang GitHub Pages, xuất JSON từ Site cũ rồi nhập vào app mới. Nhạc/video thêm lại từ tệp gốc.

## Phát triển và bảo trì
- index.html: khung giao diện, script thứ tự tải.
- app.js + style.css: điều hướng, các màn hình chính.
- data.js: nội dung Tết, 128 lời chúc, lịch, câu hỏi, truyện thơ.
- lucky-core.js + lucky.js + lucky.css: cấu hình, mở bao, lịch sử, CSV.
- card-core.js + cards.js + cards.css: bố trí nội dung và kết xuất ảnh thiệp.
- media-core.js + media.js + media.css: bộ lọc, IndexedDB và trình phát.
- state-core.js: chuẩn hóa, kiểm tra dữ liệu và bản sao lưu.
- release.js + sw.js + pwa.js: phiên bản, danh mục offline, cài đặt, cập nhật.
- assets/: logo và hình minh họa.
- tests/: kiểm thử chỉ cần Node (không cài dependencies); trong checkout Sites test-*.cjs nằm ở root.
- CHANGELOG.md và REVIEW.md: thay đổi, kiểm tra, giới hạn.

Khi chỉnh sửa, tăng VERSION trong release.js và thêm tệp cần offline vào FILES. Commit/push để cập nhật. Service worker lưu cache theo scope, dữ liệu cục bộ không bị chủ động xóa khi cập nhật. Đảm bảo mọi tệp được đăng và kiểm thử lại offline. Chạy kiểm thử từ root bản GitHubReady bằng: `node tests/run.cjs` (Node chỉ dùng khi phát triển).

## Nội dung v1.4 (Xuân sum vầy)
- 128 lời chúc (9 nhóm), có nhóm Xa quê và Việt–Nhật. Chọn mẫu trực tiếp, chỉnh sửa và xuất thiệp như cũ.
- 60 lời chúc cho Lucky Lì Xì (24 cũ + 36 mới), 42 thông điệp Cây lộc. Mẫu toàn lời chúc được chọn ngẫu nhiên, không đổi cấu hình đang chơi.
- 24 chủ đề phong tục, 12 giới thiệu món truyền thống, 22 thẻ khám phá, 11 truyện, 11 bài thơ nguyên bản, 42 câu đố (mỗi lượt 10 câu; cả đáp án cũng được xáo), 9 mốc lịch Tết.
- Sáu tranh minh họa gốc tạo riêng bằng AI: mai/đào/quất, bánh chưng/bánh tét, trao lì xì, bữa cơm nhà, chợ hoa và múa lân. Tranh được dùng theo chủ đề, không phải ảnh tư liệu từng món.
- Tài liệu ẩm thực là gợi ý tìm hiểu văn hóa, không phải công thức định lượng hoàn chỉnh. Các truyện dân gian được diễn giải bằng lời mới; không kèm bản thu thương mại.
- Tham khảo nét văn hóa từ Cục Du lịch Quốc gia Việt Nam: https://vietnam.travel/jp/things-to-do/tet-tradition-reunion-taste/ ; lịch Tết đối chiếu https://baochinhphu.vn/nghi-tet-am-lich-2027-keo-dai-7-ngay-nghi-quoc-khanh-4-ngay-102261010095648278.htm . Phong tục thay đổi theo vùng và gia đình.
