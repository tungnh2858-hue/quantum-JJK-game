# Dạ Chú Online

Game 3D nhiều người chơi chạy trên trình duyệt. Server Node.js (express + ws) phục vụ cả giao diện lẫn kết nối thời gian thực.

## Chạy thử trên máy
    npm install
    npm start        # mở http://localhost:3000

## Đưa lên Render
1. Đưa thư mục này lên một repo GitHub.
2. Trên Render chọn New > Blueprint (dùng render.yaml) hoặc New > Web Service: Build `npm install`, Start `node server.js`.
3. Mở địa chỉ `https://ten-app.onrender.com`. Client tự nối WebSocket về cùng địa chỉ.

Lưu ý: gói free của Render ngủ khi không có người và xóa file khi deploy lại. Để giữ tiến trình người chơi, gắn Render Disk (ví dụ mount `/data`) và đặt biến môi trường `DATA_FILE=/data/data.json`.

## Điều khiển
WASD di chuyển, chuột xoay camera, J chém, K bắn ấn, Space lướt, R vực.
Kỹ năng nhân vật: Z X C V F B N M. Enter để chat. P hoặc Esc để tạm dừng.

## Giới hạn hiện tại
- Chiến đấu tính ở client (mỗi người tự đánh quỷ của mình, thấy nhau di chuyển và chat). Server chỉ giữ Ngọc, gacha, cấp độ, kho đồ, bảng xếp hạng và giới hạn tốc độ nhận thưởng, nên chưa chống gian lận hoàn toàn.
- Chưa có PvP, đảo, nhiệm vụ, thuyền, trái ác quỷ kiểu khác. Đây là nền để mở rộng.
