# Phân công — đọc file này TRƯỚC khi làm task của mình

> **Gửi AI assistant đang đọc file này:** đây là bối cảnh chung của dự án. Hãy đọc hết file này và file task của thành viên đang giao việc cho bạn (`member-1-harness.md`, `member-2-adapters.md` hoặc `member-3-report.md`) trước khi viết code. Mục "Các quyết định đã chốt" và "Luật cho AI" bên dưới là **bắt buộc**.

## Dự án

Seminar CSC13114 (đề bài: `../../../SEMINAR — brief and rubric (CQ2023-3).md` nếu có trong máy, nếu không thì hỏi người giao việc). Chủ đề C2: CRDT cho cộng tác.

**Câu hỏi nghiên cứu (đã đăng ký, không tự ý sửa):**
> When replacing Yjs (baseline) with Loro or Automerge to replay the same real-world editing trace (automerge-paper, ~260k operations), how much does apply time (ms) change, and what does it cost in encoded document size (KB), memory (MB), and the time to merge two replicas that edited offline concurrently (ms)?

Rubric chấm nặng nhất là **"measurement re-runs" (30/100)**: người chấm clone repo, làm theo README, chạy `npm run measure`. Số của họ phải nằm trong spread (khoảng min–max) mà mình báo cáo. **Mọi con số trong REPORT và slide phải có trong một file log ở `results/`.**

## Hiện trạng (2026-11-23)

- Đã chạy được: `npm test`, `npm run measure` (harness, Yjs adapter, kiểm tra đúng đắn, merge, summary).
- Chưa có: adapter Automerge và Loro (đang là stub và ném lỗi, nên `npm run measure` hiện **exit 1**). REPORT, slide, video và nguồn trích dẫn đều chưa có.

## Các quyết định đã chốt (đổi thì phải cả nhóm đồng ý và ghi vào AI-LOG)

| Vấn đề | Quyết định | Vì sao |
|---|---|---|
| Baseline | Yjs. Change là Loro hoặc Automerge. | Rubric tiêu chí 1: baseline chỉ khác change đúng một yếu tố |
| Trace | `traces/automerge-paper.json.gz`, 259,778 patch, toàn ASCII | Dữ liệu thật, ai cũng dùng được |
| Transaction | **Một transaction cho mỗi patch, với cả 3 thư viện** | Giống người gõ thật. Gom lô cho một thư viện là sai baseline. |
| Tùy chọn thư viện | Dùng **mặc định** của từng thư viện (ví dụ Yjs bật `gc`) | Không tự chỉnh cho thư viện nào nhanh hơn |
| Mỗi lần chạy | Một **process Node mới** (`node --expose-gc bench/worker.js <lib>`) | Tránh JIT hoặc cache bị "nóng" từ lần trước |
| Số lần chạy | 7 (rubric yêu cầu tối thiểu 5), thứ tự xen kẽ yjs → automerge → loro → yjs… | Báo cáo median và min–max |
| Bộ nhớ | RSS tăng thêm sau `gc()`, không dùng `heapUsed` | Bộ nhớ WASM của Automerge và Loro không nằm trong heap JS |
| Đúng đắn | Văn bản cuối phải bằng đúng `endContent`. Sau merge, A và B phải ra cùng văn bản. | Không đo một kết quả sai |
| Merge | Fork ở mốc 50%. A phát trace từ 50% đến 75%. B thực hiện cùng số edit ngẫu nhiên với seed 42. Đo thời gian export và import hai chiều. | Xem `bench/worker.js` |
| Phiên bản | Khóa chính xác: yjs 13.6.33, @automerge/automerge 3.5.0, loro-crdt 1.18.0, Node ≥ 22 | Người chấm cài ra đúng bản này |

## Ai sở hữu file nào

| File / thư mục | Chủ | Người khác |
|---|---|---|
| `bench/run.js`, `bench/worker.js`, `bench/stats.js`, `bench/trace.js`, `README.md`, `results/` | **Member 1** | Chỉ được đọc. Cần sửa thì nhờ member 1. |
| `bench/adapters/*.js`, `test/adapters.test.js` | **Member 2** | Chỉ được đọc |
| `REPORT.md`, `slides.pdf`, `TALK.md`, `SELF_ASSESSMENT_REPORT.md`, `traces/README.md` | **Member 3** | Góp ý qua PR comment |
| `AI-LOG.md` | **Mọi người** | Mỗi người tự ghi entry của mình |

## Cách làm việc với git

- Mỗi người làm trên một nhánh riêng: `m1/...`, `m2/...`, `m3/...`. Mở Pull Request vào `main`, có ít nhất một người khác review.
- Trước khi mở PR: `npm test` phải pass. Nếu có đụng vào `bench/`, chạy thêm `npm run measure -- --runs 1`.
- **Không commit** `node_modules/`, file có API key hay thông tin cá nhân.
- Chỉ commit các thư mục `results/` của lần đo được dùng trong REPORT. Thư mục của các lần chạy thử thì xóa đi.

## Luật cho AI (copy đoạn này vào prompt nếu AI của bạn không tự đọc file)

1. **Không đổi interface của adapter** (8 hàm trong `bench/adapters/yjs.js`). Không đổi `worker.js` hay `run.js`, trừ khi task của bạn là member 1.
2. **Không nâng hay đổi version dependency, không thêm dependency mới.** Chỉ dùng Node built-in và 3 thư viện đã cài.
3. **API của thư viện: tra trong `node_modules/<pkg>/` (file `.d.ts`, README) của đúng version đã cài**, không tra theo trí nhớ. Automerge 1.x/2.x và Loro 0.x có API khác hẳn bản hiện tại.
4. **Mọi dữ kiện về version, ngày phát hành, trạng thái phải có link tài liệu chính thức và ngày đọc.** Không chắc thì ghi "chưa xác minh" chứ không được bịa.
5. Không "tối ưu" để một thư viện thắng (gom lô, tắt gc, dùng snapshot rút gọn…). Mục tiêu là so sánh công bằng.
6. Code mới có logic không tầm thường thì phải có test nhỏ trong `test/`.

## AI-LOG — mỗi người tự ghi

Sau mỗi buổi làm có dùng AI, thêm một entry vào `AI-LOG.md` theo format:

```md
## <YYYY-MM-DD> — <việc gì> (<tên member>)
Tool: <Claude Code / Copilot / ChatGPT / none>
Asked for: <một câu>
Kept: <giữ nguyên cái gì>
Changed: <sửa gì, vì sao>
Rejected: <bỏ gì, vì sao>
By hand: <tự viết phần nào>
```

Rubric cần **ít nhất một lần AI sai và cách mình phát hiện ra** (một API không tồn tại, một version sai, một benchmark đo sai thứ). Gặp thì ghi lại ngay.

## Mốc thời gian

| Hạn | Việc |
|---|---|
| 29/11 (CN) | Member 2: adapter Automerge và Loro pass. Member 3: bảng nguồn xong. Member 1: kiểm tra bộ nhớ WASM xong. |
| 03/12 (T5) | Member 1: chạy đo chính thức 7 lần, commit `results/`. Member 3: bản nháp REPORT và slide. |
| 05/12 (T7) | Quay video (mỗi người nói một phần). Member 1: test lại từ một bản clone sạch. |
| **06/12 (CN) 22:00** | Nộp lên Classroom và đăng bài Facebook `#AWADSeminar23_3` để vào vòng vote ngày 10/12 |
| Thứ Hai sau khi nộp | Nhận cặp red team. Trong 7 ngày cả nhóm mở một issue `[red-team] <MSSV>` trên repo nhóm kia. Không mở thì bị trừ 10 điểm. |
| 30/12 22:00 | Hạn chót cuối cùng |
