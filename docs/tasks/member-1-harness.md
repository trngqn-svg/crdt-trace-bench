# Member 1 — Hạ tầng đo, độ tin cậy của số liệu, README

> **AI assistant:** đọc `docs/tasks/README.md` trước (các quyết định đã chốt và luật cho AI). Sau đó đọc `bench/run.js`, `bench/worker.js`, `bench/stats.js`, `bench/trace.js`, `README.md` và file này. Bạn được sửa các file đó. **Không sửa** `bench/adapters/*`. **Không đổi** định nghĩa các metric trong bảng "Các quyết định đã chốt" nếu chưa được cả nhóm đồng ý.

## Mục tiêu

Đảm bảo người chấm hoặc red team clone repo về, chạy một lệnh và **ra số nằm trong spread mình báo cáo**. Mỗi metric đo đúng thứ nó nói là đo.

## Task 1.1 — Chứng minh cách đo bộ nhớ có tính được bộ nhớ WASM (làm ngay, không cần chờ member 2)

Rủi ro lớn nhất của dự án: nếu `memoryMB` không tính được bộ nhớ WASM thì kết quả so Yjs với Loro/Automerge sai hoàn toàn.

1. Viết `bench/check-memory.js`, chạy bằng `node --expose-gc bench/check-memory.js`. Script:
   - đo `process.memoryUsage()` (rss, heapUsed, external, arrayBuffers) trước và sau khi tạo `new WebAssembly.Memory({ initial: 1600 })` (1600 page × 64 KiB = 100 MiB), rồi **ghi một byte vào mỗi page** (`new Uint8Array(mem.buffer)[i * 65536] = 1`) để hệ điều hành thật sự cấp phát;
   - làm tương tự với một mảng JS lớn để đối chiếu;
   - in ra bảng: mỗi trường tăng bao nhiêu MiB.
2. Ghi kết quả vào `results/checks/memory-check.txt`, commit file này. Đây là bằng chứng cho REPORT.
3. Kết luận mong đợi: `rss` tăng khoảng 100 MiB, còn `heapUsed` gần như không đổi. **Nếu kết quả khác (Windows hay macOS có thể khác), báo cả nhóm ngay** và đề xuất cách đo khác, ví dụ cộng `arrayBuffers`.
4. Gửi member 3 hai câu ghi giới hạn cho REPORT: RSS là đo xấp xỉ (gồm cả phân mảnh; bộ nhớ WASM chỉ tăng chứ không trả lại cho hệ điều hành, nên số đo là đỉnh chứ không phải mức đang dùng).

## Task 1.2 — Kiểm tra harness có đo đúng không (sau khi member 2 xong)

- [ ] Mở `worker.js` và kiểm tra: `applyMs` **không** tính thời gian đọc trace hay khởi tạo WASM (hai việc này phải xảy ra trước `m0`).
- [ ] `mergeMs` chỉ gồm `diffSince` ×2 và `applyUpdate` ×2, không gồm phần dựng replica.
- [ ] Chạy `npm run measure -- --runs 3` hai lần liên tiếp. Nếu median `applyMs` của một thư viện lệch nhau hơn 15% giữa hai lần thì phải tìm nguyên nhân (máy đang chạy việc khác? CPU bị hạ xung do dùng pin?) và ghi nguyên nhân vào README.
- [ ] Kiểm tra `npm run measure -- --summarize results/<dir>` ra **đúng** `summary.json` như lần chạy gốc.

## Task 1.3 — Chạy đo chính thức (hạn 03/12)

1. Cắm sạc, tắt app nặng, tắt chế độ tiết kiệm pin, không dùng máy trong lúc chạy.
2. Chạy `npm run measure` (7 lần × 3 thư viện).
3. Commit **đúng một** thư mục `results/<timestamp>/` dùng cho REPORT, và báo tên thư mục cho member 3. Xóa các thư mục chạy thử.
4. Ghi vào README mục "Expected duration" (máy gì, mất bao lâu).

## Task 1.4 — Test từ bản clone sạch (hạn 05/12)

Làm đúng như người chấm sẽ làm, tốt nhất trên **máy của một thành viên khác**:
```bash
git clone https://github.com/trngqn-svg/crdt-trace-bench.git /tmp/fresh && cd /tmp/fresh
npm ci && npm test && npm run measure -- --runs 5
```
- [ ] Không cần bước nào ngoài README. Thiếu bước nào thì sửa README.
- [ ] So số của máy kia với số chính thức. Nếu khác nhiều (do máy khác) thì ghi vào phần giới hạn và báo member 3.

## Tiêu chí hoàn thành

- [ ] `results/checks/memory-check.txt` có trong repo, kết luận được ghi trong PR.
- [ ] Đúng một thư mục `results/<final>/` có 21 file run, `env.json` và `summary.json`.
- [ ] README đủ để một người lạ chạy được, và đã được thử trên một máy khác.
- [ ] `npm test` pass. Code mới có logic (nếu có) phải có test trong `test/`.
- [ ] Thêm entry vào AI-LOG (đặc biệt: AI có đề xuất đo bằng `heapUsed` hoặc đo sai thứ gì không?).

## Phần nói trong video (~2 phút)

Cho thấy `npm run measure` đang chạy (quay màn hình terminal), file JSON thô trong `results/`, và giải thích cách đo bộ nhớ dựa trên kết quả của task 1.1.
