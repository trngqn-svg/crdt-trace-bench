# Kịch bản nói: Replacing Yjs with Loro or Automerge

Video tối đa 8 phút, cả 3 thành viên đều phải nói. Tổng khoảng 6 phút 25 giây. Thời lượng là ước tính, hãy đọc thử và bấm giờ.

## Slide 1: Is it worth replacing Yjs?

**Người nói: Minh Quân (khoảng 45 giây)**

Xin chào thầy cô và các bạn. Nhóm mình trả lời một câu hỏi: nếu đang dùng Yjs mà đổi sang Loro hoặc Automerge, thì thời gian áp dụng các thao tác soạn thảo thay đổi bao nhiêu mili giây, và phải trả giá gì về kích thước file, bộ nhớ và thời gian gộp hai bản sửa offline?

CRDT là kiểu dữ liệu mà mỗi người có một bản sao, sửa riêng, rồi gộp lại vẫn ra cùng một kết quả, không cần máy chủ quyết định thứ tự. Đây là nền tảng của các trình soạn thảo cộng tác.

Yjs là mốc so sánh. Phần thay đổi chỉ là thư viện. Tiếp theo, Trọng Quân sẽ nói về cách nhóm giữ mọi thứ khác giống nhau.

## Slide 2: Setup: only the library changes

**Người nói: Trần Trọng Quân (khoảng 50 giây)**

Dữ liệu là automerge-paper: gần hai trăm sáu mươi nghìn thao tác, mỗi thao tác chèn hoặc xóa một ký tự, ghi lại khi người ta viết một bài báo thật.

Nhóm so ba thư viện, khóa đúng phiên bản như trên slide, trên cùng một laptop.

Quan trọng nhất là cột bên phải, những thứ được giữ giống nhau. Mỗi thao tác là một transaction, không thư viện nào được gom lô. Mỗi thư viện dùng tùy chọn mặc định. Mỗi lần chạy là một process Node mới, và ba thư viện chạy xen kẽ, để nếu máy chậm dần thì cả ba cùng bị ảnh hưởng.

Mỗi thư viện chạy bảy lần. Nếu văn bản cuối không khớp với văn bản gốc thì lần chạy đó bị tính là lỗi. Cả hai mươi mốt lần đều đúng.

## Slide 3: One interface, one offline-merge scenario

**Người nói: Trần Trọng Quân (khoảng 45 giây)**

Để đo công bằng, mình viết cho mỗi thư viện một adapter có đúng tám hàm giống nhau. Chương trình đo chỉ gọi tám hàm này, nên nó không biết đang đo thư viện nào.

Phần gộp offline làm như sau. Đầu tiên phát lại một nửa trace, rồi sao chép tài liệu thành hai bản A và B. Bản A làm tiếp gần sáu mươi lăm nghìn thao tác thật. Bản B làm cùng số lượng thao tác, nhưng ở vị trí ngẫu nhiên với seed cố định.

Sau đó hai bên xuất phần thay đổi và nhập của nhau. Nhóm chỉ bấm giờ đoạn này. Cuối cùng kiểm tra hai bản có cùng văn bản hay không.

Tiếp theo là phần chạy đo thật.

## Slide 4: One command, and every run leaves a log

**Người nói: thành viên thứ ba (khoảng 60 giây)**

Khi quay: chuyển sang terminal và chạy thật lệnh npm run measure -- --runs 1 (khoảng 45 giây, có thể tua nhanh), rồi mở loro-run1.json. Số của lần chạy này sẽ khác số báo cáo một chút.

Để đo lại, chỉ cần clone repo, cài đặt, rồi chạy một lệnh: npm run measure. Mất khoảng bảy phút rưỡi.

Mình đang chạy thử một vòng. Mỗi dòng là một thư viện chạy xong trong một process riêng.

Mỗi lần chạy để lại một file JSON. Đây là lần chạy thứ nhất của Loro trong lần đo chính thức: thời gian áp dụng là 819 mili giây. Đây cũng chính là trung vị của bảy lần, tức là con số nhóm báo cáo.

File summary.json được tính từ hai mươi mốt file này. Mọi con số trong báo cáo và slide đều tra lại được trong thư mục results.

## Slide 5: Measuring memory: RSS sees WebAssembly

**Người nói: thành viên thứ ba (khoảng 45 giây)**

Đo bộ nhớ có một cái bẫy. Automerge và Loro giữ dữ liệu trong bộ nhớ WebAssembly, mà chỉ số heapUsed quen thuộc của Node không đếm phần đó.

Nhóm kiểm tra bằng cách cố ý cấp phát một trăm mebibyte. Với mảng JavaScript, cả hai chỉ số đều thấy. Với WebAssembly, RSS tăng 103, còn heapUsed bằng không. Vì vậy nhóm dùng RSS, là bộ nhớ thật mà process đang chiếm.

Nhưng RSS cũng không hoàn hảo, vì nó đếm cả phần Node đang giữ mà không còn dùng. Nếu cộng heapUsed với external thì Yjs và Loro gần bằng nhau. Automerge thì cao nhất theo cả hai cách đo.

Bây giờ Minh Quân sẽ nói về kết quả chính.

## Slide 6: Apply time, compared with Yjs

**Người nói: Minh Quân (khoảng 40 giây)**

Đây là con số chính. Để áp dụng toàn bộ trace, Yjs mất 1465 mili giây, dao động từ 1410 đến 1596. Loro mất 819 mili giây, từ 796 đến 878, tức là khoảng 0,56 lần thời gian của Yjs. Automerge mất gần 23 giây, gấp khoảng 15,7 lần.

Ba khoảng dao động không chồng lên nhau, nên thứ tự này là rõ ràng trên máy của nhóm.

Nhưng hãy nhìn theo từng thao tác. Trung bình Yjs chỉ mất khoảng 6 phần triệu giây cho một lần gõ. Người dùng không thể cảm nhận được chênh lệch giữa 6 và 3. Vì vậy, chỉ riêng tốc độ này chưa phải là lý do để bỏ Yjs.

## Slide 7: The cost: size, memory, offline merge

**Người nói: Minh Quân (khoảng 45 giây)**

Vậy cái giá là gì?

Về kích thước, Automerge nhỏ nhất, 126 kilobyte, so với 304 của Yjs. Loro là 225. Phép so này không hoàn toàn ngang nhau: hai thư viện kia lưu cả lịch sử, còn Yjs mặc định bỏ nội dung đã xóa. Nhưng điều đó có lợi cho Yjs, mà file của Yjs vẫn lớn nhất.

Về bộ nhớ, Automerge tốn nhất, khoảng 157 megabyte. Loro có vẻ thấp hơn Yjs nhiều, nhưng như bạn vừa nói, RSS chỉ là xấp xỉ, nên nhóm không khẳng định mức chênh lệch này.

Về gộp offline, Automerge mất 5,8 giây, chậm hơn rõ ràng. Yjs có trung vị thấp hơn Loro, nhưng hai khoảng dao động chồng lên nhau, nên nhóm không kết luận bên nào nhanh hơn.

## Slide 8: Recommendation: stay on Yjs for typing

**Người nói: Minh Quân (khoảng 55 giây)**

Khuyến nghị của nhóm: nếu ứng dụng đang chạy trên Yjs và người dùng gõ trực tiếp, hãy ở lại với Yjs.

Hãy thử Loro khi bạn phải phát lại nhật ký dài, từng thao tác một, hoặc cần lưu cả lịch sử trong file. Nhưng nên tự đo phần gộp trên dữ liệu của mình trước.

Automerge hợp khi cần file nhỏ mà vẫn đủ lịch sử, và thao tác chỉ đến với tốc độ gõ. Không nên chọn Automerge khi người dùng offline lâu rồi gộp rất nhiều thao tác nhỏ, hoặc khi máy chủ phải phát lại nhật ký dài.

Kết quả này có giới hạn: một máy, chạy trên Node chứ không phải trình duyệt, một trace toàn ký tự ASCII, và một phía của phép gộp là thao tác ngẫu nhiên. Máy khác sẽ ra số khác, nên hãy nhìn tỉ lệ trước.

Cảm ơn thầy cô và các bạn đã lắng nghe.
