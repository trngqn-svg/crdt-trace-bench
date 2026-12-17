# Member 2 — Adapter Automerge và Loro

**Người làm:** Trần Trọng Quân

> **AI assistant:** đọc `docs/tasks/README.md` trước (các quyết định đã chốt và luật cho AI). Sau đó đọc `bench/adapters/yjs.js` (adapter mẫu), `bench/worker.js` (nơi gọi adapter) và file này. **Chỉ sửa** `bench/adapters/automerge.js`, `bench/adapters/loro.js` và tạo `test/adapters.test.js`.

## Mục tiêu

Viết 2 adapter để `npm run measure` chạy được cả 3 thư viện, cùng một cách đo, không thư viện nào được ưu ái.

## Interface (bắt buộc, giống hệt `yjs.js`)

Mỗi adapter export đúng 8 hàm. **Hàm nào có thể làm thay đổi document thì phải `return` document**, vì Automerge trả về document mới sau mỗi thay đổi.

| Hàm | Đầu vào → đầu ra | Ý nghĩa |
|---|---|---|
| `create()` | → `doc` | Document rỗng, có một trường text tên `"text"` |
| `applyPatches(doc, patches)` | `patches: [pos, delCount, insText][]` → `doc` | **Mỗi patch là MỘT transaction/commit.** Xóa `delCount` ký tự tại `pos` trước, sau đó chèn `insText` tại `pos`. `delCount` có thể bằng 0, `insText` có thể rỗng. |
| `text(doc)` | → `string` | Nội dung hiện tại của trường text |
| `encode(doc)` | → `Uint8Array` | **Snapshot đầy đủ** (có lịch sử) để tải lại được. Không dùng shallow snapshot hay bản nén bỏ lịch sử. |
| `fork(doc)` | → `doc2` | Bản sao độc lập với **actor/peer ID KHÁC** `doc`. Hai doc cùng ID thì merge sẽ sai. |
| `version(doc)` | → giá trị bất kỳ | Phiên bản hiện tại, để truyền vào `diffSince` |
| `diffSince(doc, v)` | → `Uint8Array` | Chỉ những thay đổi `doc` tạo ra sau phiên bản `v` |
| `applyUpdate(doc, bytes)` | → `doc` | Nhập thay đổi từ replica kia |

## Gợi ý API (PHẢI tự kiểm tra lại trong `node_modules`, có thể sai)

Mình đã kiểm tra bằng `typeof` rằng các hàm dưới đây **có tồn tại** trong bản đã cài. Còn **chữ ký hàm và ngữ nghĩa thì phải đọc** `node_modules/@automerge/automerge/dist/*.d.ts` và `node_modules/loro-crdt/**/*.d.ts`.

**Automerge 3.5.0** (`import * as A from '@automerge/automerge'`)
- create: `A.from({ text: '' })` hoặc `A.init()` rồi `A.change` để gán `text = ''`. Cần xác minh: trong Automerge 3, string có mặc định là text cộng tác (splice được) không.
- applyPatches: với mỗi patch, `doc = A.change(doc, d => { A.splice(d, ['text'], pos, del, ins) })`. Một `A.change` cho mỗi patch.
- encode: `A.save(doc)`. fork: `A.clone(doc)`. **Kiểm tra** `A.getActorId(fork) !== A.getActorId(doc)`; nếu trùng thì tìm cách tạo actor mới (đọc `.d.ts`).
- version: `A.getHeads(doc)`. diffSince: `A.saveSince(doc, heads)`. applyUpdate: `A.loadIncremental(doc, bytes)` (trả về doc mới).
- **Cảnh báo:** AI hay sinh code Automerge kiểu cũ (`new A.Text()`, `doc.text.insertAt`). Đó là API 1.x/2.x. Nếu `.d.ts` không có thì không dùng.

**Loro 1.18.0** (`import { LoroDoc } from 'loro-crdt'`)
- create: `new LoroDoc()`. Text: `doc.getText('text')`.
- applyPatches: với mỗi patch, `t.delete(pos, del)` nếu `del > 0`, `t.insert(pos, ins)` nếu có `ins`, rồi **`doc.commit()`**. Loro gom các thao tác chưa commit thành một transaction, nên thiếu `commit()` là vi phạm quy tắc "một transaction mỗi patch".
- encode: `doc.export({ mode: 'snapshot' })`. Không dùng `shallow-snapshot`.
- fork: `doc.fork()`. **Kiểm tra** `peerId` khác nhau.
- version: `doc.oplogVersion()`. diffSince: `doc.export({ mode: 'update', from: v })`. applyUpdate: `doc.import(bytes)`.
- Index: Loro `insert`/`delete` dùng đơn vị Unicode. Trace toàn ASCII nên không ảnh hưởng, nhưng vẫn ghi lại một dòng trong REPORT (báo member 3).

## Các bước

1. Tạo nhánh `m2/adapters`. Chạy `npm ci` rồi `npm test`.
2. Viết `loro.js` (thường đơn giản hơn). Chạy `npm run measure -- --runs 1 --libs loro`.
3. Viết `automerge.js`. Chạy `npm run measure -- --runs 1 --libs automerge`. **Automerge với 260k commit có thể chạy vài chục giây, đó là bình thường.** Đừng gom lô để nó nhanh hơn.
4. Viết `test/adapters.test.js` (dùng `node:test`). Với **mỗi** thư viện (yjs, automerge, loro), dùng 2,000 patch đầu của trace (lấy qua `loadTrace()` trong `bench/trace.js`):
   - Sau `applyPatches`, `text()` phải bằng kết quả áp các patch đó lên một string JS thường.
   - Sau `encode`, nạp lại snapshot thì ra đúng text đó (cần dùng API load của thư viện ngay trong test).
   - `fork`, mỗi bên sửa khác nhau, trao đổi `diffSince`/`applyUpdate` thì hai bên ra **cùng text**, và text đó **chứa thay đổi của cả hai bên**.
5. `npm test` pass, `npm run measure -- --runs 2` chạy hết 3 thư viện với exit code 0. Xóa các thư mục `results/` vừa sinh ra (đó là chạy thử), rồi mở PR.

## Tiêu chí hoàn thành

- [ ] `npm run measure -- --runs 1` không còn dòng `FAILED`, exit 0.
- [ ] `fork` của cả 2 adapter đã được kiểm tra là có actor/peer ID khác (có test).
- [ ] Mỗi patch đúng một commit/change (người review đọc code là thấy).
- [ ] Không sửa file nào ngoài `bench/adapters/automerge.js`, `bench/adapters/loro.js`, `test/adapters.test.js`, `AI-LOG.md`.
- [ ] Gửi member 3 danh sách **các hàm API đã dùng** của mỗi thư viện, kèm link docs chính thức cho từng hàm, để đưa vào mục Sources.
- [ ] Thêm entry vào AI-LOG. Nếu AI đưa ra API sai, ghi rõ: nó sai cái gì, bạn phát hiện bằng cách nào.

## Các hàm API đã dùng (cho member 3 điền mục Sources)

Đã đối chiếu từng hàm với file `.d.ts` của đúng version đã cài (dòng ghi bên cạnh). **Link docs chính thức: member 3 tìm và điền, chưa xác minh.**

**@automerge/automerge 3.5.0**: `node_modules/@automerge/automerge/dist/implementation.d.ts`

| Hàm | Dùng ở | Dòng `.d.ts` | Link docs chính thức |
|---|---|---|---|
| `A.from` | `create` | 176 | TODO |
| `A.change` | `applyPatches` (một lần mỗi patch) | 223 | TODO |
| `A.splice` | `applyPatches` | 676 | TODO |
| `A.save` | `encode` | 366 | TODO |
| `A.clone` | `fork` (tạo actor ID mới) | 141 | TODO |
| `A.getHeads` | `version` | 600 | TODO |
| `A.saveSince` | `diffSince` | 606 | TODO |
| `A.loadIncremental` | `applyUpdate` | 346 | TODO |
| `A.load` | chỉ trong test | 328 | TODO |
| `A.getActorId` | chỉ trong test | 386 | TODO |

**loro-crdt 1.18.0**: `node_modules/loro-crdt/nodejs/loro_wasm.d.ts`

| Hàm | Dùng ở | Dòng `.d.ts` | Link docs chính thức |
|---|---|---|---|
| `new LoroDoc()` | `create` | 2811 | TODO |
| `LoroDoc.getText` | `applyPatches`, `text` | 3046 | TODO |
| `LoroText.delete` | `applyPatches` | 3823 | TODO |
| `LoroText.insert` | `applyPatches` | 3836 | TODO |
| `LoroDoc.commit` | `applyPatches` (một lần mỗi patch) | 2880 | TODO |
| `LoroDoc.export({ mode: 'snapshot' })` | `encode` | 2941 | TODO |
| `LoroDoc.fork` | `fork` (PeerID khác) | 2820 | TODO |
| `LoroDoc.oplogVersion` | `version` | 2243 | TODO |
| `LoroDoc.export({ mode: 'update', from })` | `diffSince` | 2941 | TODO |
| `LoroDoc.import` | `applyUpdate` | 2966 | TODO |
| `LoroDoc.fromSnapshot` | chỉ trong test | 2233 | TODO |
| `LoroDoc.peerIdStr` | chỉ trong test | 3078 | TODO |

Ghi chú cho REPORT: `LoroText.insert`/`delete` tính vị trí theo đơn vị Unicode; trace toàn ASCII nên không ảnh hưởng.

## Phần nói trong video (~2 phút)

Giải thích interface chung, vì sao "một transaction mỗi patch" quan trọng, và kịch bản merge (vẽ sơ đồ fork A/B).
