# Dạ Chú: Vực Đảo

Game 3D nhiều người chơi trên trình duyệt: đăng ký/đăng nhập, 4 đảo theo cấp độ, nhiệm vụ, boss, PvP, thuật thức ngẫu nhiên, Ấn Khí, bảng xếp hạng và tài khoản admin. Server Node.js tính toàn bộ chiến đấu.

## Chạy thử trên máy
    npm install
    ADMIN_PASS=matkhauadmin npm start     # mở http://localhost:3000
Tài khoản admin: tên `admin` (hoặc biến ADMIN_USER), mật khẩu là ADMIN_PASS. Nếu không đặt ADMIN_PASS, mật khẩu ngẫu nhiên được in một lần trong log lúc server khởi động lần đầu.

## Đưa lên Render
1. Đưa thư mục lên GitHub.
2. Render: New > Blueprint (dùng render.yaml). Điền ADMIN_PASS khi được hỏi.
3. Gắn Disk, mount `/data`, để giữ tài khoản khi deploy lại (DATA_FILE đã trỏ `/data/data.json`). Gói free không có Disk thì dữ liệu mất khi deploy lại.

## Điều khiển
WASD di chuyển, chuột xoay camera (bấm vào màn hình để khóa chuột), J hoặc chuột trái đánh thường, Space/Shift lướt.
Z X C V F: kỹ năng của thuật thức. B N M: kỹ năng của Ấn Khí. E: dùng cổng dịch chuyển hoặc nhận nhiệm vụ. I: kho đồ (quay thuật thức, đổi Ấn Khí, xếp hạng, bảng admin). Enter: chat.

## Khu vực
Đảo Khởi Nguyên (cấp 1), Rừng Oán (cấp 10), Phế Tích Huyết (cấp 20, PvP), Đền Trăng Máu (cấp 35). Mỗi đảo có quái, nhiệm vụ và boss riêng. Cổng dịch chuyển nằm ở rìa đảo, hướng về đảo đích.
