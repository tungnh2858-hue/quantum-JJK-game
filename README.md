# Dạ Chú: Vực Đảo

Game 3D nhiều người chơi trên trình duyệt (server Node.js: express + ws, server tính toàn bộ chiến đấu).

## Chạy thử
    npm install
    ADMIN_PASS=matkhauadmin npm start        # http://localhost:3000

## Đưa lên Render
1. Đưa thư mục lên GitHub, chọn New > Blueprint (render.yaml), điền `ADMIN_PASS`.
2. Gắn Disk mount `/data` (DATA_FILE đã trỏ `/data/data.json`) để không mất tài khoản khi deploy lại.
3. Biến tùy chọn: `ADMIN_USER` (mặc định admin), `TOPUP_SECRET` (bật webhook tự duyệt nạp tiền).

## Quái hoạt động thế nào (server/ai)
| Trạng thái | Khi nào |
|---|---|
| Đứng canh | Ở trại, thỉnh thoảng đi loanh quanh trong 4 đơn vị quanh vị trí gốc |
| Cảnh giác (0,5 giây) | Có người chơi bước vào bán kính phát hiện của quái hung hãn |
| Truy đuổi | Chậm hơn người chơi, nên chạy là thoát |
| Báo hiệu rồi đánh | Đứng yên 0,5 đến 1 giây (quái đổi màu) rồi mới gây sát thương, sau đó nghỉ 0,8 giây |
| Bỏ cuộc và quay về | Người chơi ra khỏi vùng giới hạn của trại, chết, đổi đảo, hoặc 10 giây không bị đánh mà đã xa. Quay về hồi đầy máu |

- Quái hung hãn (Oán Linh Non, Nhanh, Ảnh) chỉ nhắm trong bán kính 9 đến 14. Quái trung lập (Oán Giáp) chỉ đánh khi bị tấn công.
- Quái bỏ qua người chơi cao hơn chúng 15 cấp.
- Một con bị đánh thì cả trại cùng lao vào. Boss có vùng canh và giới hạn đuổi riêng.

## Tính năng
- Tài khoản, 3 quyền (player, mod, admin), 4 đảo theo cấp, trại quái, nhiệm vụ theo cấp, boss, PvP và truy nã.
- Điểm chỉ số mỗi cấp (Sức đánh, Thể lực, Hộ thể, Linh khí), độ thông thạo mở khóa kỹ năng Z X C V F.
- Thuật thức tạm thời (3 ngày) nhận từ quay, rơi, thương nhân (đổi hàng 30 phút) hoặc mua vĩnh viễn bằng Ngọc.
- Vật phẩm trên thanh phím (1-3, bấm chuột được), Ấn Khí (B N M), chợ người chơi (phí 5%), tộc và chat tộc (`/t`).
- Sự kiện tự chạy ngẫu nhiên hoặc admin bật: x2 KN, x2 Xu, mưa thuật thức, Huyết Nguyệt, xâm lăng.
- Điều khiển: WASD, chuột xoay camera, J đánh thường, Z X C V (võ), F B N M (thuật thức), G (chú cụ), Space lướt, E cổng và nhiệm vụ, I Kho, O Cửa hàng, U Chợ, K Tộc, T Nạp, Y Admin, Alt bật/tắt chuột (hiện/ẩn con trỏ để bấm giao diện), Enter chat.

## Hotbar 1-2-3-4, võ và mastery
- Thanh dưới có 4 ô: **1 Võ, 2 Thuật thức, 3 Chú cụ, 4 Vật phẩm**. Lúc đầu chỉ ô 1 có đồ (Võ Cơ Bản), các ô còn lại để trống cho tới khi bạn có thuật thức, chú cụ, vật phẩm.
- Nhấn số để chọn ô: các kỹ năng của ô đó hiện ở hàng trên, dùng bằng **Z X C V F**. Nhấn lại số đó để ẩn. **J** hoặc chuột trái là đòn đánh thường, luôn dùng được.
- **Võ Cơ Bản:** Z Lao Thân (0 mastery): lao người về phía trước và đánh trúng mọi thứ trên đường. X Thích Hồn (10): đòn đâm vào linh hồn, sát thương lớn và đánh được kẻ miễn sát thương vật lý. C Chú Lực Thích (20): 98% là đòn đâm bọc chú lực mạnh gấp 1,5 lần đòn thường, 2% ra **Nguyệt Bạo** (sát thương gấp 5 lần, kèm chớp sáng).
- **Oán Ảnh** (quái ma ở Đền Trăng Máu) chỉ chịu 10% sát thương vật lý (đòn thường, Lao Thân). Thích Hồn và chiêu chú lực đánh đủ sát thương.
- Mastery tăng mỗi lần trúng đòn bằng kỹ năng. Thuật thức mở Z 0, X 20, C 50, V 100, F 170. Chú cụ có một kỹ năng ở phím Z, mở ở 20.
- **Ông Lão Chú Cụ** (Đảo Khởi Nguyên): đổi võ, bán hai chú cụ nhập môn rẻ, nâng cấp chú cụ (tối đa 5 bậc). Võ Phong học ở Rừng Oán, Huyết Quyền ở Phế Tích Huyết.

## Mỗi đảo làm gì
| Đảo | Cấp | Vai trò | Boss rơi |
|---|---|---|---|
| Khởi Nguyên | 1 | Làm quen, Ông Lão, farm 3 trại (1-4, 5-9, 10-14) | Gậy Khắc Ấn |
| Rừng Oán | 15 | Khu săn chính, Thợ Rèn, Võ Phong | Kiếm Mộc Oán |
| Phế Tích Huyết | 30 | PvP và truy nã, Huyết Quyền | Lưỡi Huyết Vương |
| Đền Trăng Máu | 45 | Quái mạnh nhất, thuật thức hiếm | Xích Đại Oán |
Mỗi đảo bán kính 80 đơn vị, hai đảo cách nhau khoảng 100 đơn vị nước. Đủ cấp 15 thì sang Rừng Oán, đủ 30 sang Phế Tích Huyết, đủ 45 sang Đền Trăng Máu. Tab **Bản đồ** (nút Bản đồ trên màn hình) liệt kê lộ trình farm từng đảo.

Admin có thêm lệnh tặng võ (`style`), tặng chú cụ (`tool`), đặt thông thạo (`mast`, ví dụ `vb:60`).

## Nạp tiền (quy trình thủ công, admin quyết định tiền vào đâu)
1. Admin vào bảng Admin, thêm "nơi nhận" bằng lệnh `Nhãn|Ngân hàng|STK|Chủ TK`, bấm tài khoản nào thì tiền nạp hiện ra tài khoản đó cho người chơi. Có thể thêm nhiều nơi nhận và đổi bất kỳ lúc nào. Admin cũng đặt tỉ giá (đ/Ngọc) và % thưởng.
2. Người chơi chọn gói, nhận mã giao dịch, chuyển khoản đúng số tiền với nội dung là mã.
3. Admin đối chiếu sao kê rồi bấm Duyệt: Ngọc cộng vào tài khoản. Mọi thao tác được ghi vào nhật ký.
4. Tự động hóa (tùy chọn): đặt `TOPUP_SECRET`, cấu hình dịch vụ báo biến động số dư gửi `POST /api/topup-webhook` với header `x-secret` và body `{"code":"DCxxxxxx","amount":50000}`.

Game không tự xử lý thanh toán thật. Trước khi thu tiền thật, hãy kiểm tra quy định pháp luật về kinh doanh game trực tuyến, thuế và bảo vệ người tiêu dùng tại nơi bạn hoạt động.

## Giới hạn hiện tại
Chưa có thuyền hay biển, raid, thức tỉnh thuật thức, trao đổi trực tiếp giữa hai người, âm thanh và nhạc nền.

## Đồ họa
- Thanh dưới màn hình hai hàng: hàng trên là vật phẩm 1-3, nút bật/tắt chuột (Alt) và Bản đồ; hàng dưới là các ô kỹ năng J Z X C V F B N M G. Ô viền xanh ngọc phát sáng là kỹ năng sẵn sàng, ô xám là chưa đủ thông thạo.
- Nhân vật có đủ tay (cầm chú cụ bằng tay phải), chân, tay chân đung đưa khi chạy, chú lực xanh lam bao quanh người và ở hai bàn tay, đòn đánh có lõi trắng viền xanh kèm tia lửa.
- Bản đồ: bầu trời có sao và mây, biển có sóng động, đảo có đá viền, sân trung tâm, lối đi đến cổng, cây, thông, đèn đá, nấm phát sáng, cột vỡ và pha lê tùy từng đảo, có bóng đổ.
