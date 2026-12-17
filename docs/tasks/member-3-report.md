# Member 3 — Nguồn trích dẫn, REPORT, slide, video, tự chấm

> **AI assistant:** đọc `docs/tasks/README.md` trước. Sau đó đọc file này và `REPORT.md`. **Không bịa số và không bịa dữ kiện:** mọi con số phải copy từ `results/<final>/summary.json` hoặc file run, mọi version/ngày/trạng thái phải có link chính thức và ngày đọc. Không biết thì ghi "TODO: chưa xác minh". Không sửa file trong `bench/`.

## Mục tiêu

Lấy điểm tiêu chí 1 (15), 3 (20), 4 (15), 5 (10), và gom tiêu chí 6 (10). Đây là phần **người chấm đối chiếu từng chữ** với log và nguồn.

## Task 3.1 — Bảng nguồn (làm ngay, hạn 29/11)

Điền mục 7 "Sources" trong `REPORT.md`. Mỗi dòng gồm: dữ kiện, link **chính thức** (trang npm, GitHub Releases/CHANGELOG của chính dự án, docs chính thức), ngày đọc. Blog bên thứ ba **không** tính.

| Cần xác minh | Giá trị đang dùng (lấy bằng `npm view` ngày 2026-11-23, CHƯA phải nguồn chính thức) |
|---|---|
| Yjs version và ngày phát hành | 13.6.33 |
| Automerge version, ngày phát hành, đây có phải bản 3.x stable không | 3.5.0 |
| Loro version, ngày phát hành, bản 1.x có phải stable không | 1.18.0 |
| License của 3 thư viện | npm ghi MIT cho cả 3 |
| Node.js 22: đang ở giai đoạn LTS nào (Active hay Maintenance) | xem nodejs.org/en/about/previous-releases |
| Trace: nguồn gốc và license CC BY 4.0 | đã có trong `traces/README.md`, cần kiểm tra lại link |
| Mỗi hàm API dùng trong adapter | **Đã có danh sách** (member 2, 2026-12-17): xem mục "Các hàm API đã dùng" trong `docs/tasks/member-2-adapters.md`. Mình tìm link docs chính thức cho từng hàm và điền vào cột còn TODO. |
| Các khẳng định về thiết kế dùng để giải thích kết quả (ví dụ: "Yjs viết bằng JS thuần", "Automerge/Loro lõi Rust biên dịch sang WASM", "Yjs mặc định gc xóa nội dung đã bị xóa", "Automerge giữ toàn bộ lịch sử") | Mỗi câu cần một nguồn chính thức. **Không tìm được nguồn thì không đưa vào REPORT.** |

Mẹo: nếu AI đưa ra một version hay ngày nào khác với trang chính thức, đó là **entry "AI sai" lý tưởng** cho AI-LOG.

## Task 3.2 — REPORT.md (≤ 3 trang; nháp hạn 03/12, bản cuối hạn 05/12)

Khung đã có sẵn. Yêu cầu theo rubric:
- **Dòng 1 là link repo** (đã có, không xóa).
- §2 Setup: lấy từ `results/<final>/env.json`.
- §3: liệt kê **những gì được giữ cố định** (copy từ bảng quyết định trong `docs/tasks/README.md`).
- §4 Kết quả: bảng gồm thư viện × metric, ghi `median [min–max]`, đơn vị, n=7, và tỉ lệ so với Yjs. **Ghi đường dẫn tới `summary.json`.** Không làm tròn khác với log theo cách khiến người chấm không đối chiếu được.
- §5 Khuyến nghị: thay đổi bao nhiêu, phải trả giá gì, và **khi nào KHÔNG nên đổi khỏi Yjs** (hoặc khi nào không nên dùng Loro/Automerge). Nếu kết quả cho thấy không cải thiện thì đó vẫn là kết luận hợp lệ.
- §6 Giới hạn: chạy trên Node chứ không phải trình duyệt; RSS chỉ là đo xấp xỉ (lấy từ member 1); chỉ dùng một trace và trace đó toàn ASCII; phía B của merge là edit tổng hợp; chỉ đo trên một máy; dùng tùy chọn mặc định. Với mỗi giới hạn, nói rõ **cái gì có thể làm kết quả thay đổi**.
- Kết luận nào số liệu không chứng minh được thì không viết (rubric cho 0–3 điểm nếu kết luận không khớp số).

## Task 3.3 — Slide (`slides.pdf`) và video (hạn 05/12)

Dàn ý khoảng 8 slide, video **≤ 8 phút**, **cả 3 người đều nói**:
1. Câu hỏi (nguyên văn), một câu giải thích CRDT là gì. *(member 3)*
2. Setup: trace, 3 thư viện và version, máy đo, những gì giữ cố định. *(member 2)*
3. Interface chung, kịch bản merge. *(member 2)*
4. Cho thấy `npm run measure` đang chạy và file log. *(member 1)*
5. Cách đo bộ nhớ và kết quả kiểm tra WASM. *(member 1)*
6. **Con số chính** (apply time, median [min–max], tỉ lệ so với Yjs), chữ to, đọc được. *(member 3)*
7. Cái giá: size, memory, merge. *(member 3)*
8. Khuyến nghị, khi nào không nên dùng, giới hạn. *(member 3)*

Mọi con số trên slide phải có trong `summary.json`. Upload video lên YouTube (Unlisted) hoặc Drive (ai có link cũng xem được) và dán link vào `TALK.md`. **Mở link bằng cửa sổ ẩn danh để chắc chắn người khác xem được.**

## Task 3.4 — Nộp bài (06/12)

- [ ] `SELF_ASSESSMENT_REPORT.md`: chấm cùng cả nhóm, mỗi dòng có bằng chứng (đường dẫn file, mục REPORT, log, hoặc phút:giây trong video). Chấm **trung thực**: lệch quá ±10 so với điểm thật sẽ bị trừ.
- [ ] Gom và rà soát `AI-LOG.md`: không còn `TODO(team)`, có ít nhất một entry "AI sai và cách phát hiện".
- [ ] Zip **cả thư mục repo gồm `.git`**, tên file `<MSSV1>-<MSSV2>-<MSSV3>_<tổng tự chấm>.zip` (MSSV tăng dần). Nộp từ tài khoản `@student.hcmus.edu.vn`.
- [ ] Bài đăng Facebook group AWAD FIT HCMUS: mở đầu bằng `#AWADSeminar23_3`, gồm tiêu đề, câu hỏi, **một con số nổi bật** (có đơn vị và spread) và link video.

## Tiêu chí hoàn thành

- [ ] Không còn TODO trong REPORT, TALK, SELF_ASSESSMENT, AI-LOG.
- [ ] Mỗi con số trong REPORT và slide đều tìm được bằng cách tìm trong `results/<final>/`.
- [ ] Mỗi dữ kiện về công cụ đều có link chính thức và ngày đọc.
- [ ] REPORT không quá 3 trang khi in ra PDF.
