Tạo lại 4 mẫu thiệp vẽ bằng mã (Đêm giao thừa, Mừng thọ, Sen hồng, Phú Sĩ):
  cd tools/card-art && npm i playwright-core && node gen-cards.cjs
  node towebp.cjs --svg card-night.svg ../../assets/card-night.webp card-tho.svg ../../assets/card-tho.webp card-lotus.svg ../../assets/card-lotus.webp card-fuji.svg ../../assets/card-fuji.webp
towebp.cjs dùng Chrome cài trên máy (C:/Program Files/Google/Chrome/Application/chrome.exe).
