# Kịch bản nói: Replacing Yjs with Loro or Automerge

Video tối đa 8 phút, cả 3 thành viên đều phải nói. Tổng khoảng 7 phút 25 giây. Thời lượng là ước tính, hãy đọc thử và bấm giờ.

## Slide 1: Is it worth replacing Yjs?

**Người nói: Minh Quân (khoảng 35 giây)**

Xin chào thầy cô và các bạn. Khi nhiều người cùng sửa một tài liệu, ứng dụng cần một thư viện để gộp các bản sửa lại. Yjs, Loro và Automerge là ba thư viện như vậy.

Câu hỏi của nhóm là: nếu đang dùng Yjs mà đổi sang Loro hoặc Automerge, thì thời gian áp dụng các thao tác thay đổi bao nhiêu mili giây, và phải trả giá gì về kích thước file, bộ nhớ và thời gian gộp hai bản sửa offline?

Trước hết, Lộc sẽ giải thích ba thư viện này dựa trên ý tưởng gì.

## Slide 2: What is a CRDT?

**Người nói: Lộc (khoảng 45 giây)**

CRDT là kiểu dữ liệu cho phép mỗi người giữ một bản sao, sửa riêng kể cả khi mất mạng, rồi gộp lại mà ai cũng ra cùng một kết quả, không cần máy chủ phân xử.

Ví dụ hai người cùng mở chữ CAT rồi mất mạng. Ann thêm chữ S vào cuối. Ben thêm chữ BIG vào đầu. Nếu chỉ gửi cho nhau vị trí, chữ S sẽ rơi sai chỗ trên máy của Ben, vì vị trí số 3 đã bị dịch.

CRDT cho văn bản thường gắn cho mỗi ký tự một mã riêng. Thao tác của Ann trở thành: chèn S ngay sau chữ T này. Nhờ vậy cả hai máy đều ra BIG CATS.

Trọng Quân sẽ giới thiệu ba thư viện làm sẵn việc này.

## Slide 3: The three CRDT libraries we compare

**Người nói: Trần Trọng Quân (khoảng 45 giây)**

Cả ba thư viện đều giúp ứng dụng web gộp các bản sửa của nhiều người. Lập trình viên chỉ cần gọi hàm, không phải tự viết CRDT.

Yjs là mốc so sánh. Nó viết bằng JavaScript, cung cấp các kiểu dữ liệu dùng chung như văn bản, mảng, bảng, và mặc định bỏ nội dung chữ đã xóa.

Loro và Automerge có phần lõi viết bằng Rust, chạy trong JavaScript qua WebAssembly. Cả hai giữ lại lịch sử chỉnh sửa, nên có thể xem lại phiên bản cũ.

Vậy khác biệt chính là ngôn ngữ của phần lõi và lượng lịch sử được giữ lại. Hai điểm này sẽ giúp hiểu các con số ở phần sau.

## Slide 4: Setup: only the library changes

**Người nói: Trần Trọng Quân (khoảng 40 giây)**

Để so sánh, nhóm phát lại một bản ghi soạn thảo thật, gọi là trace: gần hai trăm sáu mươi nghìn thao tác, mỗi thao tác chèn hoặc xóa một ký tự, ghi lại khi người ta viết một bài báo.

Quan trọng nhất là cột bên phải, những thứ được giữ giống nhau. Không thư viện nào được gom lô, và tất cả dùng tùy chọn mặc định. Mỗi lần chạy là một process Node mới, và ba thư viện chạy xen kẽ, để nếu máy chậm dần thì cả ba cùng bị ảnh hưởng.

Mỗi thư viện chạy bảy lần, và cả hai mươi mốt lần đều ra đúng văn bản gốc.

## Slide 5: One interface, one offline-merge scenario

**Người nói: Trần Trọng Quân (khoảng 40 giây)**

Mỗi thư viện được gọi qua đúng tám hàm giống nhau, nên chương trình đo đối xử với cả ba như nhau.

Phần gộp offline làm như sau. Phát lại một nửa trace, rồi sao chép tài liệu thành hai bản A và B. Bản A làm tiếp gần sáu mươi lăm nghìn thao tác thật. Bản B làm cùng số lượng, nhưng ở vị trí ngẫu nhiên.

Sau đó hai bên xuất phần thay đổi và nhập của nhau. Nhóm chỉ bấm giờ đoạn này, rồi kiểm tra hai bản có giống nhau không.

Tiếp theo, Lộc sẽ cho xem phần chạy đo thật.

## Slide 6: One command, and every run leaves a log

**Người nói: Lộc (khoảng 55 giây)**

Khi quay: chuyển sang terminal và chạy thật lệnh npm run measure -- --runs 1 (khoảng 45 giây, nên tua nhanh), rồi mở loro-run1.json. Số của lần chạy này sẽ khác số báo cáo một chút.

Để đo lại, chỉ cần clone repo, cài đặt, rồi chạy một lệnh: npm run measure. Mất khoảng bảy phút rưỡi. Mình đang chạy thử một vòng, mỗi dòng là một thư viện chạy xong.

Mỗi lần chạy để lại một file JSON. Đây là lần thứ nhất của Loro trong lần đo chính thức: thời gian áp dụng là 819 mili giây. Đây cũng chính là trung vị của bảy lần, tức là con số nhóm báo cáo.

Mọi con số đo trong báo cáo và slide đều tra lại được trong thư mục results.

## Slide 7: Measuring memory: RSS sees WebAssembly

**Người nói: Lộc (khoảng 45 giây)**

Đo bộ nhớ có một cái bẫy. Automerge và Loro giữ dữ liệu trong bộ nhớ WebAssembly, mà chỉ số heapUsed quen thuộc của Node không đếm phần đó.

Nhóm kiểm tra bằng cách cố ý cấp phát một trăm mebibyte. Với mảng JavaScript, cả hai chỉ số đều thấy. Với WebAssembly, RSS tăng 103, còn heapUsed bằng không. Vì vậy nhóm dùng RSS, là bộ nhớ thật mà process đang chiếm.

Nhưng RSS cũng không hoàn hảo, vì nó đếm cả phần Node đang giữ mà không còn dùng. Nếu cộng heapUsed với external thì Yjs và Loro gần bằng nhau. Automerge thì cao nhất theo cả hai cách đo.

Bây giờ Minh Quân sẽ nói về kết quả chính.

## Slide 8: Apply time, compared with Yjs

**Người nói: Minh Quân (khoảng 40 giây)**

Đây là con số chính. Để áp dụng toàn bộ trace, Yjs mất 1465 mili giây, dao động từ 1410 đến 1596. Loro mất 819 mili giây, từ 796 đến 878, tức là khoảng 0,56 lần thời gian của Yjs. Automerge mất gần 23 giây, gấp khoảng 15,7 lần.

Ba khoảng dao động không chồng lên nhau, nên thứ tự này là rõ ràng trên máy của nhóm.

Nhưng hãy nhìn theo từng thao tác. Trung bình Yjs chỉ mất khoảng 6 phần triệu giây cho một lần gõ. Người dùng không thể cảm nhận được chênh lệch giữa 6 và 3. Vì vậy, chỉ riêng tốc độ này chưa phải là lý do để bỏ Yjs.

## Slide 9: The cost: size, memory, offline merge

**Người nói: Minh Quân (khoảng 45 giây)**

Vậy cái giá là gì?

Về kích thước, Automerge nhỏ nhất, 126 kilobyte, so với 304 của Yjs. Loro là 225. Phép so này không hoàn toàn ngang nhau: hai thư viện kia lưu cả lịch sử, còn Yjs mặc định bỏ nội dung đã xóa. Nhưng điều đó có lợi cho Yjs, mà file của Yjs vẫn lớn nhất.

Về bộ nhớ, Automerge tốn nhất, khoảng 157 megabyte. Loro có vẻ thấp hơn Yjs nhiều, nhưng như Lộc vừa nói, RSS chỉ là xấp xỉ, nên nhóm không khẳng định mức chênh lệch này.

Về gộp offline, Automerge mất 5,8 giây, chậm hơn rõ ràng. Yjs có trung vị thấp hơn Loro, nhưng hai khoảng dao động chồng lên nhau, nên nhóm không kết luận bên nào nhanh hơn.

## Slide 10: Recommendation: stay on Yjs for typing

**Người nói: Minh Quân (khoảng 55 giây)**

Khuyến nghị của nhóm: nếu ứng dụng đang chạy trên Yjs và người dùng gõ trực tiếp, hãy ở lại với Yjs.

Hãy thử Loro khi bạn phải phát lại nhật ký dài, từng thao tác một, hoặc cần lưu cả lịch sử trong file. Nhưng nên tự đo phần gộp trên dữ liệu của mình trước.

Automerge hợp khi cần file nhỏ mà vẫn đủ lịch sử, và thao tác chỉ đến với tốc độ gõ. Không nên chọn Automerge khi người dùng offline lâu rồi gộp rất nhiều thao tác nhỏ, hoặc khi máy chủ phải phát lại nhật ký dài.

Kết quả này có giới hạn: một máy, chạy trên Node chứ không phải trình duyệt, một trace toàn ký tự ASCII, và một phía của phép gộp là thao tác ngẫu nhiên. Máy khác sẽ ra số khác, nên hãy nhìn tỉ lệ trước.

Cảm ơn thầy cô và các bạn đã lắng nghe.
