Được, đưa hẳn bài toán cho Copilot gõ là chuẩn bài rồi, đỡ mất công mày ngồi copy/paste sửa vụn vặt. Để thằng Copilot trong VSCode viết một phát ăn ngay mà không bị lệch pha, mày copy nguyên văn đoạn tài liệu bàn giao kỹ thuật (Prompt) cực kỳ chi tiết dưới đây dán vào chat của nó:

---

### BẢN BÀN GIAO KỸ THUẬT & HƯỚNG DẪN CODE (DÀNH CHO COPILOT)

**Mục tiêu hệ thống:**
Xây dựng một Web App độc lập dạng Dashboard tối giản để phân quyền cho sale khai báo doanh số giao dịch bất động sản, chạy trực tiếp trên GitHub Pages. Dữ liệu sau khi chốt sẽ được bắn qua API (`fetch` phương thức `POST` chế độ `no-cors`) về hệ thống quản trị Google Sheets ngầm qua Google Apps Script.

#### 1. Yêu cầu Cấu trúc Dữ liệu (Database Schema)

Mỗi giao dịch căn hộ gồm 6 trường thông tin do người dùng nhập:

1. `maCan` (Mã căn - Ví dụ: S2.01-2509)
2. `saleThucTe` (Tên sale bán thực tế)
3. `saleDungSo` (Tên sale đứng số trên cọc/HĐMB)
4. `phongKinhDoanh` (Phòng kinh doanh/Tên Sàn)
5. `coCheGdkd` (Cơ chế GĐKD)
6. `coCheSale` (Cơ chế Sale)
7. *Tự động sinh ở Backend:* `timeStamp` (Thời gian gửi)

#### 2. Yêu cầu mã Backend Google Apps Script (`Code.gs`)

Viết một hàm `doPost(e)` xử lý API tiếp nhận mảng JSON chứa danh sách căn hộ gửi từ GitHub Pages sang.

* **Logic:** Kiểm tra trang tính tên `Data_KhaiBao`. Nếu chưa tồn tại, tự động dùng `insertSheet` tạo mới và ghi hàng tiêu đề gồm 7 cột chuẩn dữ liệu (Mã căn, Tên sale bán thực tế, Tên sale đứng số, Phòng kinh doanh, Cơ chế GĐKD, Cơ chế sale, Thời gian gửi) định dạng Bold.
* Dùng vòng lặp bóc tách mảng dữ liệu và gom vào một mảng hàng đợi, sau đó dùng `sheet.getRange().setValues()` để ghi đồng loạt toàn bộ danh sách căn xuống dòng cuối cùng trong 1 lượt (tối ưu hóa tốc độ Sheets).
* Thêm hàm `doOptions(e)` trả về text rỗng để xử lý tránh nghẽn luồng kiểm tra CORS.

#### 3. Yêu cầu Giao diện Frontend (`index.html` độc lập trên GitHub Pages)

Hãy sinh mã nguồn toàn bộ file `index.html` hoàn chỉnh (gồm HTML, CSS Responsive, và JavaScript) đáp ứng các tiêu chuẩn trải nghiệm người dùng (UX/UI) sau:

* **Kiến trúc Layout & Header:**
* Tạo một thanh Header cố định trên cùng (`position: fixed; top: 0; left: 0; right: 0; height: 70px; background: #fff`) đổ bóng nhẹ, ghim cứng khi cuộn trang.
* Phía bên trái Header hiển thị Tên hệ thống: **"Kế toán Doanh Số"**.
* Phía bên phải Header chứa cụm nút hành động nằm ngang bao gồm: Nút **"+ Khai báo căn"** (màu đen tối giản) và Nút **"Gửi thông tin (X)"** (màu xanh lá, mặc định ẩn đi, chỉ hiển thị kèm số lượng căn khi giỏ hàng tạm có dữ liệu).
* Trên màn hình điện thoại di động đứng (Mobile), Header tự co giãn khoảng cách, ẩn dòng chữ phụ và chuyển cụm nút bấm to ra để dễ chạm bằng ngón tay.


* **Khu vực hiển thị danh sách hàng chờ (Queue):**
* Mặc định khi mở trang, nếu mảng dữ liệu tạm rỗng, hiển thị một khung **Empty State** ở giữa màn hình báo *"Chưa có dữ liệu hàng chờ. Bấm nút + Khai báo căn để bắt đầu"*.
* Khi có dữ liệu, ẩn Empty State và hiển thị danh sách dưới dạng **Card Layout (Lưới các thẻ)**. Sử dụng CSS Grid (`grid-template-columns: repeat(auto-fill, minmax(320px, 1fr))`) để tự động chia cột dàn trải hết lề trên máy tính lớn (PC), co về 2 cột trên máy tính bảng và dồn thành 1 cột dọc duy nhất ôm sát lề trên màn hình Mobile.
* Mỗi thẻ (Card) trình bày thông tin căn hộ rõ ràng, dòng tiêu đề in đậm mã căn. Dưới đáy mỗi thẻ có 2 nút chức năng: **"Sửa"** (Màu xanh dương nhẹ) và **"Xóa"** (Màu đỏ nhẹ).


* **Logic điều khiển Popup Form (Modal):**
* Khi bấm nút `+ Khai báo căn` hoặc bấm nút `Sửa` trên một thẻ, hiển thị một Popup Modal mờ nền (`backdrop-filter: blur(4px); z-index: 1000`).
* Sử dụng một ô input ẩn (`input type="hidden" id="editIndex"`) để kiểm soát trạng thái. Nếu giá trị bằng `-1` tức là thêm mới (bấm nút ghi *"Hoàn tất"*), nếu lớn hơn `-1` tức là đang sửa dữ liệu căn tại vị trí đó (bấm nút ghi *"Cập nhật"*).
* Khi bấm Hoàn tất/Cập nhật, đóng Popup, reset form thô và cập nhật dữ liệu vào mảng tạm thời `dataQueue`, đồng thời render lại danh sách Card ngay tại chỗ mà không tải lại trang (F5).


* **Logic gửi API dữ liệu cuối cùng:**
* Tạo một biến cấu hình toàn cục `var GOOGLE_API_URL = "[https://script.google.com/macros/s/AKfycbyf4SOKU8P01CBeaubQPZ9xA4Fnrj4a7C41gHWNvQrB_SVQJ3Ng5mP2sYy8ZP7q9DBOeA/exec](https://script.google.com/macros/s/AKfycbyf4SOKU8P01CBeaubQPZ9xA4Fnrj4a7C41gHWNvQrB_SVQJ3Ng5mP2sYy8ZP7q9DBOeA/exec)";`.
* Khi người dùng bấm nút **"Gửi thông tin"** trên Header, lập tức khóa nút (`disabled = true`) và đổi chữ thành *"Đang gửi..."* để tránh bấm trùng.
* Sử dụng hàm `fetch(GOOGLE_API_URL)` gửi mảng dữ liệu qua phương thức `POST`, cấu hình `mode: 'no-cors'` để đi xuyên miền qua cổng Google Gateway.
* **Lưu ý sửa lỗi:** Đảm bảo sau khi xử lý thành công trong khối `.then()` hoặc thất bại trong `.catch()`, nút gửi phải giải phóng trạng thái khóa (`disabled = false`), nếu thành công thì làm sạch giỏ hàng tạm thời, ẩn nút nộp tổng, hiện thông báo Toast thành công và trả giao diện về màn hình trống ban đầu. Tránh lỗi tìm kiếm phần tử `null` khi cập nhật `innerText`.



---

Mày ném nguyên khối văn bản trên vào hành lang chat của Copilot, bảo nó: *"Code cho tao theo đặc tả bàn giao này"*. Nó sẽ phun ra bộ mã nguồn chuẩn chỉ không lệch một pixel nào cho mày chạy trên GitHub Pages luôn!