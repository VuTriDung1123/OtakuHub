# Otaku Hub — Mạng Xã Hội Giải Trí & Tiện Ích Cộng Đồng 2D

Ứng dụng di động đa nền tảng (React Native CLI + TypeScript) kết hợp Backend Node.js + Express + Prisma + PostgreSQL + Socket.IO, thiết kế theo chủ đề **Kawaii / Sakura Pastel** (hỗ trợ giao diện tối **Yami Kawaii**).

## Tính năng chính

- **Xác thực & Hồ sơ (Module 0):** Đăng ký/đăng nhập JWT có **Refresh Token Rotation** & phát hiện tái sử dụng token, lưu token mã hóa bằng **Keychain/Keystore**, chỉnh sửa ảnh đại diện/ảnh bìa/tiểu sử/sở thích, chuyển đổi chế độ **Sakura Pastel ↔ Yami Kawaii**.
- **Mạng Xã Hội (Module 1):** Bảng tin phân trang cursor cuộn vô tận, lọc 5 chủ đề (`Review Anime`, `Gacha Flex`, `Manga / LN`, `Fanart`, `Thảo luận`), đăng/sửa/xóa bài viết kèm tối đa 4 hình ảnh (upload Cloudinary qua kiểm tra magic-bytes + xóa EXIF), **Optimistic Like**, bình luận.
- **Trò chuyện Thời gian thực (Module 2):** Chat 1-1 và phòng chat nhóm bằng **Socket.IO** xác thực JWT handshake & kiểm tra thành viên mọi sự kiện, phân trang ngược lịch sử tin nhắn, gửi ảnh, trạng thái **Online/Offline** và **"Đang nhập..."**.
- **Gacha Wiki (Module 3):** Tra cứu nhân vật, bộ lọc đa tiêu chí (Độ hiếm, Hệ/Đường đua, Vũ khí/Vận Mệnh), bảng chỉ số và kỹ năng chi tiết cho 3 tựa game:
  1. **Arknights: Endfield**
  2. **Uma Musume: Pretty Derby**
  3. **Honkai: Star Rail**
  - Có sẵn script `npm run seed:gacha` và `npm run sync:gacha` (kiểm duyệt Zod + chống SSRF).
- **Khám phá Anime/Manga & Nhật ký Cá nhân (Module 4):** Tích hợp **Jikan API v4** (Seasonal Anime, Top Anime, Top Manga, Light Novel nổi bật, tìm kiếm Debounce 500ms, xử lý HTTP 429 mượt mà) và lưu nhật ký xem/đọc trên PostgreSQL với nút **+1 nhanh**, chấm điểm 1–10 và ghi chú.

---

## Cấu trúc Dự án

```text
OtakuHub/
├── android/ & ios/             # Native React Native CLI
├── src/                        # Frontend TypeScript (Feature-Based)
│   ├── config/                 # env.ts (chỉ nạp biến công khai OTAKUHUB_*)
│   ├── theme/                  # colors.ts (Sakura Pastel & Yami Kawaii), typography.ts, spacing.ts
│   ├── components/             # SakuraButton, SakuraInput, Avatar, Card, Badge, SkeletonLoader...
│   ├── navigation/             # RootNavigator, AuthNavigator, MainTabNavigator + 5 Stack
│   ├── services/               # axiosClient, tokenStorage (Keychain), jikanClient, socketService...
│   ├── store/                  # useAuthStore, useThemeStore, usePresenceStore
│   ├── utils/                  # constants, formatDate, validators, imagePicker
│   └── features/               # auth, social, chat, gacha, anime, manga, profile
└── backend/                    # Backend Node.js ESM (.js) + Express + Prisma + Socket.IO
    ├── prisma/                 # schema.prisma (12 bảng), migrations/, seed-gacha.js
    ├── scripts/                # sync-gacha.js
    ├── src/                    # config/, middlewares/, modules/, sockets/, app.js, server.js
    ├── tests/                  # Bộ kiểm thử bảo mật, API, Socket.IO & E2E
    └── docker-compose.yml      # PostgreSQL 16 (bind 127.0.0.1)
```

---

## Hướng dẫn Cài đặt & Chạy Dự án

### 1. Khởi chạy PostgreSQL & Backend

```bash
cd backend
npm install
```

1. Sao chép `backend/.env.example` thành `backend/.env` và điền thông tin:
   - Đặt `POSTGRES_PASSWORD`, `JWT_ACCESS_SECRET` (≥ 32 ký tự), `JWT_REFRESH_SECRET` (≥ 32 ký tự).
   - Điền thông tin Cloudinary (`CLOUDINARY_CLOUD_NAME=dfhzav3gf`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`). Nếu tạm để trống API Key/Secret khi dev, Backend tự động fallback sang lưu ảnh `.webp` cục bộ trong `backend/uploads/`.
2. Chạy PostgreSQL bằng Docker Compose (hoặc trỏ `DATABASE_URL` về PostgreSQL cục bộ):
   ```bash
   docker compose up -d
   ```
3. Chạy Migration tạo 12 bảng và nạp dữ liệu Gacha Wiki:
   ```bash
   npm run prisma:migrate:deploy
   npm run seed:gacha
   ```
4. Khởi động Backend API + Socket.IO:
   ```bash
   npm run dev
   ```
   Kiểm tra nhanh tại `http://127.0.0.1:4000/api/health`.

### 2. Khởi chạy Ứng dụng Mobile (React Native Android)

```bash
# Tại thư mục gốc OtakuHub/
npm install
```

1. Sao chép `.env.example` thành `.env`:
   - **Android Emulator:** `OTAKUHUB_API_BASE_URL=http://10.0.2.2:4000/api` và `OTAKUHUB_SOCKET_URL=http://10.0.2.2:4000`
   - **Điện thoại Android thật qua USB:** chạy `adb reverse tcp:4000 tcp:4000` rồi đặt `http://127.0.0.1:4000/api` và `http://127.0.0.1:4000` (hoặc dùng IP LAN máy tính).
2. Chạy Metro & build lên Android:
   ```bash
   npm start
   # Ở terminal khác:
   npm run android
   ```

---

## Kiểm thử (Testing)

```bash
# Frontend (TypeScript + ESLint + Jest)
npx tsc --noEmit
npm run lint
npm test -- --watchAll=false

# Backend (Unit + Security + Socket.IO + DB E2E khi PostgreSQL đang bật)
cd backend
npm test
```

---

## Đóng gói Android Release `.apk` An toàn

1. Tạo keystore Release riêng (tuyệt đối không dùng `debug.keystore` và không commit lên Git):
   ```bash
   keytool -genkeypair -v -storetype PKCS12 -keystore android/app/otakuhub-release.keystore -alias otakuhub -keyalg RSA -keysize 2048 -validity 10000
   ```
2. Sao chép `android/keystore.properties.example` thành `android/keystore.properties` và điền mật khẩu keystore.
3. Cập nhật `.env` sang địa chỉ API **HTTPS** thực tế (bản Release tự động chặn HTTP cleartext qua `network_security_config.xml`).
4. Biên dịch APK Release (đã bật ProGuard/R8 & shrinkResources):
   ```bash
   cd android
   .\gradlew.bat assembleRelease
   ```
   File APK nằm tại `android/app/build/outputs/apk/release/app-release.apk`.
