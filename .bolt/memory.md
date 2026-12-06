# Project memory

## Product intent & audience

- App: quản lý trình độ & giãn cách bay cho Phi công / Thành viên tổ bay (PC, TVTB); domain: hàng không quân sự/dân dụng Việt Nam.
- Audience: người dùng không biết code; mọi danh mục, ngưỡng, giãn cách phải tự chỉnh qua UI "Cài đặt hệ thống" — không hard-code.
- Ưu tiên hoạt động offline ngay lập tức → LocalStorage (không dùng Supabase); cần Export/Import toàn bộ dữ liệu (JSON, Excel/CSV).
- Phase 1: 4 trạng thái cảnh báo (Đỏ/Vàng/Xanh/Xám) + 10 nhân sự, 8 khoa mục, ngày bay tính lệch so với hôm nay.
- Phase 2 hoàn tất: module Hồ sơ (lọc đa điều kiện, trang chi tiết cá nhân) và Nhật ký bay (nhập nhanh theo ban bay, lịch sử sửa/xóa).

## Brand personality & voice

- Tiếng Việt hoàn toàn, chuyên nghiệp, chuẩn xác, tối ưu tra cứu nhanh; thuật ngữ hàng không đúng nghiệp vụ (giãn cách, khoa mục, kiêm nhiệm, cấp bậc, ban bay...).

## Visual design & UX direction

- Stack: Vite + React + TS + Tailwind + shadcn/ui + Lucide icons; font hỗ trợ tiếng Việt.
- Cấu trúc 6 mục điều hướng: Tổng quan, Giãn cách bay, Hồ sơ PC/TVTB, Nhật ký bay, Khoa mục bay, Cài đặt hệ thống.
- Tổng quan: 4 thẻ đếm theo trạng thái + danh sách cảnh báo cần chú ý.
- Giãn cách bay: ma trận nhân sự × khoa mục; ô hiển thị số ngày còn lại + ngày hết hạn, tô màu theo trạng thái; bộ lọc đơn vị/trạng thái + tìm theo tên/mã.
- Hồ sơ: danh sách với bộ lọc đa điều kiện (đơn vị, chức danh, trình độ, loại máy bay, trạng thái); bấm dòng/mắt → trang chi tiết cá nhân: lý lịch đầy đủ, bảng khoa mục cần duy trì với thanh tiến độ đếm ngược, timeline lịch sử bay (chấm màu theo kết quả), nút "Ghi bay" từng dòng.
- Nhật ký bay: khối "Nhập nhanh theo ban bay" (ngày + khoa mục + loại máy bay + kết quả chung, checkbox nhiều nhân sự, có ô tìm kiếm, chọn tất cả/bỏ chọn, lưu 1 lần cho cả tổ) + lịch sử tổng hợp (tìm kiếm, lọc kết quả, sửa/xóa).
- Thanh tiến độ: dùng div tự tô màu theo trạng thái (không dùng Progress mặc định của shadcn vì khó tùy biến ngữ nghĩa màu).
- Màu trạng thái: Đỏ = hết hạn, Vàng = sắp hết hạn, Xanh = còn hạn, Xám = chưa thực hiện.

## Decisions, constraints & rationale

- Business logic: với mỗi cặp (nhân sự, khoa mục), lấy nhật ký "Đạt" gần nhất → ngày hết hạn = ngày đó + giãn cách (ưu tiên giãn cách riêng theo trình độ, fallback mặc định khoa mục); ngày còn lại = hết hạn − hôm nay; ngưỡng vàng cấu hình được (mặc định 10 ngày).
- Vai trò là multi-select (kiêm nhiệm). Khoa mục có thể **gán riêng từng cá nhân** trong form hồ sơ: bỏ trống = áp dụng tất cả; gán riêng để tránh tính giãn cách khoa mục không kiêm nhiệm (vd: "Ngô Văn Khoa" — Cơ giới trên không — chỉ được gán 4 khoa mục phù hợp).
- Chỉ nhật ký "Đạt" được tính giãn cách; mỗi lần lưu/sửa/xóa nhật ký → toàn bộ ngày hết hạn (Tổng quan, Ma trận, Hồ sơ) tự tính lại.
- Custom fields lưu giá trị theo hồ sơ, render động trên form Thêm/Sửa + trang chi tiết.
- Sample data sinh ngày tương đối so với hôm nay để demo đủ trạng thái mọi lúc.
- Không cài thêm package UI/icon ngoài mặc định (theo `.bolt/prompt`).
- Lưu ý kỹ thuật: PersonnelDialog phải export; StatusBadge cần import riêng; khai báo kiểu cho state editing.

## Open questions & assumptions

- Chưa có phân quyền (Admin vs người nhập liệu) — đã gợi ý làm bước tiếp theo.
- Đã gợi ý thêm: lịch bay đề phòng; chưa có yêu cầu xác nhận.
- Giả định đơn người dùng, không cần backend multi-user.
- Chưa rõ: khi cá nhân được gán danh sách khoa mục riêng, hiển thị thế nào trên ma trận Giãn cách bay (ẩn ô hay để Xám).