---
path: /library/minecraft/bedrock/capture/
kind: wiki
title: "Capture phiên Bedrock"
description: "Định dạng capture của BES, tính toàn vẹn và những gì phiên chưa chứng minh."
category: technology
topics: [minecraft, bedrock, capture, bes]
translationKey: bedrock-capture
order: 29
---

## Bản ghi là bằng chứng ở ranh giới nào

Capture của Bedrock Engineering Suite là thư mục dữ liệu theo schema bedrockdebugproxy.capture.v1. Nó giữ sự kiện có thứ tự, metadata phiên và byte được tham chiếu bằng hash. Mục tiêu là giúp người đọc kiểm tra và giải mã lại những gì công cụ đã quan sát. Một capture không phải bản sao đầy đủ bộ nhớ server hay ảnh chụp toàn bộ màn hình người chơi.

Nguồn chính là [đặc tả capture](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md) và [artifact phiên](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/session-artifacts.md). Các ví dụ dưới đây dùng tên trường theo tài liệu tại revision đã ghim. Khi viết trình đọc, chọn hành vi theo schema thực tế trong manifest. Không giả định phiên bản công cụ mới nhất luôn đọc cùng một cấu trúc.

## Cấu trúc thư mục

Một bản ghi điển hình có manifest.json, events.jsonl và blobs/sha256. Manifest mô tả nguồn tạo, tùy chọn, giới hạn đã biết, trạng thái và các bộ đếm cuối. Luồng JSONL chứa một đối tượng JSON trên mỗi dòng kết thúc bằng newline. Blob lưu byte gốc theo SHA-256. Nhiều sự kiện có thể tham chiếu cùng một blob.

Đường dẫn blob là tương đối, suy ra từ digest. Ví dụ minh họa dưới đây chỉ mô tả hình dạng, không phải hash hợp lệ.

~~~text
capture/
  manifest.json
  events.jsonl
  blobs/
    sha256/
      ab/
        abcdef....bin
~~~

Không cho đường dẫn từ manifest tùy ý đổi vị trí luồng sự kiện hoặc gốc blob trong schema v1. Theo đặc tả, events_path và blob_root mô tả bố cục cố định. Một bộ đọc cần từ chối đường dẫn tuyệt đối, thành phần đi lên thư mục cha và đường dẫn không khớp digest. Kiểm tra đường dẫn sau khi phân giải để tránh thoát khỏi thư mục qua liên kết trên hệ thống file.

## Thứ tự và thời gian

Số sequence bắt đầu từ một và xác định thứ tự chuẩn của sự kiện trong bản ghi. Thời gian UTC phục vụ đối chiếu với hệ thống khác. Trường nanosecond Unix và thời gian đơn điệu kể từ đầu capture phục vụ các phép đo khác nhau. Các giá trị nanosecond được lưu dưới dạng chuỗi thập phân để tránh mất chính xác khi qua môi trường số thực.

Khi sắp xếp sự kiện trong cùng capture, dùng sequence. Đồng hồ tường có thể điều chỉnh, và nhiều sự kiện có thể cùng thời điểm hiển thị. Khi tính khoảng cách thời gian, dùng trường đơn điệu phù hợp và số nguyên đủ rộng. Không so sánh thời gian đơn điệu của hai tiến trình như cùng một gốc đồng hồ.

Một parent_sequence có thể liên kết view dẫn xuất với sự kiện trước nếu adapter chứng minh được quan hệ. Không tự ghép hai dòng liền nhau thành quan hệ cha con. Trong proxy, các sự kiện ở hai phía và bridge có thể xen kẽ. Giữ connection ID, hop, hướng và channel để phân biệt nguồn.

## Ba tầng byte cần phân biệt

packet.raw tham chiếu thân gói ở ranh giới packet. transport.payload mô tả byte batch ở ranh giới kết nối Bedrock. Datagram RakNet, khi được bật và hỗ trợ, là quan sát ở ranh giới khác. Kích thước của chúng không thể cộng tùy tiện để tính lưu lượng mạng vì có thể đếm lại cùng dữ liệu ở nhiều tầng.

packet.decoded là view có cấu trúc. Trường nhị phân có thể chỉ chứa kích thước, digest và preview. Muốn xem byte đầy đủ, lần theo sự kiện raw và blob tương ứng. Một view có giới hạn số phần tử có thể không chứa toàn bộ collection, trong khi byte nguồn vẫn được giữ. Kiểm tra tùy chọn của producer trước khi kết luận mất dữ liệu.

Trong bridge, sự kiện forward_timing mô tả thời gian đọc, tạo view và ghi cho những loại gói được hỗ trợ. Chế độ raw giữ byte cùng giao thức, còn typed có thể ghi lại từ đối tượng đã giải mã. Việc ghi tại bridge chưa chứng minh client đồ họa đã áp dụng chunk. Sự kiện transport sau đó có thể cung cấp bằng chứng ở ranh giới vận chuyển, theo hợp đồng nguồn.

## Manifest và độ đầy đủ

Manifest được tạo khi mở và thay thế khi recorder đóng. Nếu tiến trình bị ngắt, manifest có thể vẫn open dù luồng sự kiện có dữ liệu mới hơn. Giữ nguyên bản gốc và kiểm tra trên bản sao khi cần phục hồi. Không sửa cờ complete chỉ để công cụ khác chấp nhận.

Một capture không đầy đủ vẫn có giá trị. Các giới hạn và bộ đếm giải thích phần bị thiếu, cắt hoặc lỗi đã biết. Phân biệt phiên kết thúc đúng quy trình, tính toàn vẹn dữ liệu và việc kịch bản đạt mục tiêu. Chẳng hạn một recorder có thể đóng sạch trước khi client spawn. Kiểm tra hash thành công không bổ sung mốc spawn chưa từng được ghi.

## Kiểm tra blob

Với mỗi tham chiếu, kiểm tra digest đúng dạng, đường dẫn chuẩn suy từ digest, file là file thường và nằm trong gốc capture. Sau đó kiểm tra kích thước và SHA-256 của nội dung. Nếu cùng blob được tham chiếu nhiều lần, có thể cache kết quả hash theo file đã mở ổn định, nhưng vẫn phải kiểm tra metadata của từng tham chiếu.

Ví dụ có hai sự kiện cùng chỉ đến một blob dài 10 byte. Nếu sự kiện thứ hai khai báo 11 byte, nó sai ngay cả khi file và hash đã được kiểm tra cho sự kiện đầu. Số blob duy nhất khác số tham chiếu. Bộ đếm byte lưu duy nhất cũng khác tổng byte được các sự kiện tham chiếu.

Không tin đường dẫn chỉ vì nó bắt đầu bằng tên thư mục. Chuẩn hóa và kiểm tra containment theo hệ thống file, xử lý liên kết tượng trưng theo chính sách an toàn. Với đầu vào không tin cậy, hạn chế quyền và tránh tự mở file ngoài capture. Không giải nén archive tùy tiện trong quá trình kiểm tra canonical.

## Bản ghi chuẩn và artifact

Thư mục artifacts là view tiện dụng được sinh từ luồng đã ghi. Nó có thể chứa chỉ mục pack, ảnh skin và nhóm quan sát theo chủ đề. Những thư mục không có dữ liệu liên quan có thể không được tạo. Thiếu cape không tự động là lỗi chuyển ảnh.

View có status và giới hạn riêng. Trình đọc nền có thể chậm hơn luồng mạng. Khi đóng, đối chiếu sequence cuối với manifest. Lỗi dẫn xuất có thể ghi errors.jsonl trong khi dữ liệu chuẩn vẫn tồn tại. Không coi file ảnh hay ZIP tiện dụng là nguồn duy nhất để xác minh bản ghi.

Bản xuất bdpcap tập trung vào dữ liệu canonical và blob tham chiếu. Nó không tự bảo toàn mọi thư mục artifact. Nếu cần bàn giao ảnh dẫn xuất, ghi rõ nó là bản sao tiện dụng và kiểm tra quyền chia sẻ. Các pack, skin và metadata có thể thuộc người khác.

## Độ bền và áp lực hàng đợi

Recorder dùng một writer có thứ tự và hàng đợi giới hạn. Blob mới được ghi qua file tạm rồi đổi tên trước khi sự kiện tham chiếu được nối vào luồng. Khi hàng đợi đầy, producer chờ. Chính sách được tài liệu mô tả không lấy mẫu, bỏ hoặc đảo thứ tự công việc.

Mặc định không đồng bộ bền từng sự kiện. Khi đóng, luồng được đồng bộ trước khi công bố manifest cuối. Mất điện có thể làm mất các ghi gần nhất chưa được hệ điều hành lưu bền. Tùy chọn sync-each-event tăng yêu cầu đồng bộ cho blob và sự kiện, có thể tăng độ trễ khi hàng đợi đầy. Nó không biến mọi thiết bị lưu trữ thành hệ thống chịu mọi kiểu sự cố.

## Quy trình đọc có thể lặp lại

Bắt đầu bằng lệnh verify trên capture đã đóng, rồi đọc analyze để biết mốc và giới hạn. Lưu mã thoát cùng JSON và stderr riêng. Xác định câu hỏi cụ thể, lọc các sự kiện liên quan và lần theo parent_sequence hoặc blob khi cần. Không dùng một bản tóm tắt để thay cho dữ liệu gốc trong kết luận quan trọng.

~~~powershell
.inedrock-engineering-suite.exe verify "<CAPTURE_DIR>"
.inedrock-engineering-suite.exe analyze "<CAPTURE_DIR>"
~~~

Thay đường dẫn bằng thư mục được phép. Với một lỗi giải mã, giữ sequence raw, phiên bản codec, loại packet và lý do lỗi. Nếu bridge vẫn chuyển tiếp raw khi view thất bại theo hợp đồng áp dụng, lỗi view không tự chứng minh client bị ngắt. Kiểm tra sự kiện kết nối và mốc sau đó.

## Nguồn và giới hạn chia sẻ

Đặc tả [capture](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md) mô tả schema và chính sách ghi. [Hướng dẫn phân tích](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/analysis-and-export.md) mô tả các phép xem và xuất. Bản ghi có thể chứa định danh, chat, thông tin thiết bị, khóa và tài nguyên. Giới hạn quyền truy cập, kiểm tra nội dung trước khi chia sẻ và tuân thủ quyền của chủ dữ liệu.
## Thiết kế bộ kiểm tra độc lập

Một trình kiểm tra nên mở manifest theo schema được hỗ trợ, xác nhận bố cục cố định rồi đọc từng dòng sự kiện. Đặt giới hạn độ dài dòng trước khi giải mã JSON. Xác nhận capture ID và sequence theo hợp đồng. Với mỗi tham chiếu, kiểm tra đường dẫn, kích thước và digest. Chỉ sau khi duyệt hết mới so bộ đếm với manifest đã đóng.

Một mô hình giả mã cho vòng lặp là

~~~text
expected = 1
for line in bounded_lines(events):
    event = parse_json(line)
    require event.sequence == expected
    validate_identity(event, manifest)
    for ref in references(event):
        validate_path_and_size(ref)
        verify_digest_once(ref)
    expected += 1
compare_final_counts(expected - 1, manifest)
~~~

Giả mã bỏ qua nhiều quy tắc schema và không thay thế lệnh verify của dự án. Hàm kiểm tra digest phải bảo đảm file đã đọc là file được phép trong gốc capture. Nếu cache kết quả hash, tránh tái dùng kết quả sau khi file bị thay đổi. Với dữ liệu đang được ghi, dùng snapshot ổn định hoặc coi kết quả là tạm thời.

## Ví dụ tính bộ đếm

Giả sử ba sự kiện tham chiếu các blob A, B và A. A dài 10 byte, B dài 20 byte. Có ba tham chiếu, hai blob duy nhất, tổng lưu duy nhất 30 byte và tổng byte tham chiếu 40 byte. Nếu sự kiện cuối khai A dài 11 byte, bộ kiểm tra phải báo sai metadata của tham chiếu đó. Việc hash A đã đúng không làm tham chiếu cuối hợp lệ.

Nếu một sự kiện thứ hai cũng chứa A ở một trường khác, hãy đếm theo đúng định nghĩa bộ đếm của schema. Không lấy số dòng JSON làm số blob. Khi báo cáo dung lượng đĩa, lưu ý file manifest, JSONL, overhead hệ thống file và bản sao artifact không nằm trong tổng byte blob duy nhất.

## Phục hồi sau gián đoạn

Nếu manifest còn open, kiểm tra xem tiến trình ghi còn hoạt động không trước khi kết luận bị ngắt. Với bản ghi đã ngừng, giữ bản gốc chỉ đọc và tạo bản sao để phân tích. Duyệt các dòng hoàn chỉnh theo thứ tự. Một dòng cuối bị cắt có thể không phải JSON hợp lệ. Báo offset của dòng đó và không tự nối thêm dấu ngoặc để biến nó thành sự kiện thật.

Blob có thể đã được công bố nhưng sự kiện tham chiếu chưa được nối khi tiến trình dừng. Một blob không được tham chiếu không tự chứng minh có sự kiện thất lạc cụ thể. Lập danh sách blob mồ côi để điều tra, tránh xóa trước khi hiểu tình trạng. Nếu cần tạo bản phục hồi, lưu nguồn gốc và phạm vi dữ liệu giữ lại trong một bản mới.

## Kiểm tra giả thuyết bằng thứ tự sự kiện

Giả sử một chuỗi có packet.raw ở phía upstream, packet.decoded ở bridge và forward_timing liên kết tới view. Thứ tự đó giúp tìm đường đi được ghi, nhưng không chứng minh client đã vẽ dữ liệu. Hãy kiểm tra write_mode và sự kiện transport tương ứng. Nếu thiếu liên kết cha, giữ quan hệ là chưa xác định.

Khi so thời gian giữa hai máy, ghi độ lệch đồng hồ có thể có. Sequence chỉ có ý nghĩa trong capture của nó. Một timestamp UTC sớm hơn ở máy khác không đảo thứ tự chuẩn của capture. Nếu cần xác định độ trễ nội bộ, dùng thời lượng do producer ghi ở cùng ranh giới và nêu rõ nó bao gồm bước nào.

## Xuất bản portable và xác minh lại

Lệnh export tạo file bdpcap theo dạng ZIP tương thích từ capture đã chốt, trạng thái closed hoặc failed và không có lỗi kiểm tra. Nó từ chối output đã tồn tại hoặc nằm trong thư mục nguồn. Chọn đường dẫn mới ở thư mục riêng. Công cụ lưu manifest, JSONL và mỗi blob tham chiếu đúng một lần. Thứ tự entry, timestamp, mode và phương thức nén được cố định để hai lần xuất cùng nguồn không đổi cho cùng byte.

~~~powershell
.inedrock-engineering-suite.exe export "<CAPTURE_DIR>" ".session.bdpcap"
~~~

Đầu ra JSON mô tả đường dẫn, hash, độ dài và số entry. Kiểm tra cảnh báo trên stderr và thông tin về pack giải mã hoặc nguồn nhập. File portable không được làm sạch tự động. Nó có thể chứa payload, định danh, endpoint và dữ liệu tài nguyên. Việc tạo archive không cấp quyền công bố.

Để mở lại, giải nén archive tin cậy vào thư mục mới có quyền hạn chế. Với archive chưa tin cậy, kiểm tra đường dẫn entry, giới hạn kích thước và số entry trước khi giải nén. Tránh ghi đè file và xử lý đường dẫn tuyệt đối hoặc đi lên thư mục cha. Sau đó chạy verify trên thư mục chứa manifest. Hash của archive giúp kiểm tra file bàn giao có đổi không, còn verify kiểm tra cấu trúc bên trong theo schema.

## Ví dụ phân tích một chuỗi sự kiện

Giả sử capture có sequence 40 là packet.raw ở upstream, 41 là một sự kiện nền và 42 là packet.decoded ở bridge. Sequence 43 có parent_sequence trỏ tới 42. Chỉ quan hệ được ghi rõ mới xác nhận liên kết dẫn xuất. Sự kiện 41 nằm giữa không làm thay đổi quan hệ đó.

Nếu 43 là forward_timing, đọc write_mode và thời lượng theo tài liệu. Một thao tác write có thể hoàn tất ở ranh giới công cụ mà client chưa xử lý dữ liệu. Nếu mục tiêu là xác nhận client hiển thị, cần quan sát client hoặc một tín hiệu phù hợp khác. Đừng suy ra thời gian dựng hình từ thời lượng write.

Giả sử một packet khác có decode_error và unknown. Kiểm tra liệu byte raw còn nguyên và đường chuyển tiếp có tiếp tục theo hợp đồng cùng giao thức hay không. Nếu sau đó thấy kết nối đóng, thứ tự thời gian chưa đủ chứng minh lỗi giải mã gây đóng. Xem lý do đóng và những sự kiện liên quan trước khi kết luận nguyên nhân.

## Lọc theo phạm vi đúng

Một truy vấn thống kê packet cần định nghĩa đơn vị đếm. Nếu đếm packet phía upstream, lọc channel và hướng tương ứng. Không cộng packet.decoded của bridge với packet.raw như hai gói độc lập. Nếu đếm byte transport, chọn tầng transport và ghi rõ phạm vi thời gian. Kết quả khác byte ứng dụng là điều cần giải thích bằng ranh giới quan sát.

Với proxy hai phía, một sự kiện nguồn và một sự kiện đích không nhất thiết có cùng byte khi công cụ phải chuyển đổi kiểu hoặc viết lại transfer. So các trường và liên kết có hợp đồng thay vì ép hash bằng nhau. Nếu cần đo độ trễ, dùng thời lượng có sẵn và nêu rõ các bước được tính.

## Kiểm thử bộ đọc khi thay đổi schema

Tạo fixture tổng hợp nhỏ gồm manifest đóng, hai sự kiện và một blob dùng chung. Kiểm tra kết quả đúng trước. Sau đó lần lượt đổi sequence, kích thước tham chiếu thứ hai, digest và đường dẫn. Mỗi thay đổi phải tạo lỗi tương ứng. Thêm dòng JSON bị cắt và manifest open để kiểm tra cách báo trạng thái chưa hoàn tất.

Với phiên bản schema chưa hỗ trợ, dừng hoặc dùng adapter được xác định rõ. Không thử đọc bằng schema gần nhất rồi công bố kết quả toàn vẹn. Khi chuyển đổi, tạo bản mới và lưu nguồn, công cụ chuyển đổi cùng các trường không thể bảo toàn.

## Bàn giao cho tác nhân

Cung cấp mã capture, revision công cụ, câu hỏi, khoảng sequence và đường dẫn được phép. Đính kèm trạng thái verify, hạn chế và tiêu chí kết luận. Nếu chỉ cấp bản đã làm sạch, ghi biến đổi đã áp dụng và kiểm tra lại hash của bản mới. Không đưa byte nhạy cảm vào lời nhắc chỉ vì nó thuận tiện.

Một báo cáo hữu ích tách quan sát, suy luận và điều chưa biết. Ví dụ đã quan sát gói ở upstream, suy luận nó có thể liên quan một cập nhật, chưa có bằng chứng client áp dụng. Người rà soát có thể mở đúng nguồn để kiểm tra thay vì tin một đoạn tóm tắt không có liên kết.

## Kiểm tra tính tái lập của archive

Với hai lần xuất từ cùng một capture đã đóng và không thay đổi, so SHA-256 của hai archive. Theo hợp đồng xuất, metadata ZIP được cố định để byte có thể tái lập. Nếu khác, kiểm tra nguồn có bị sửa giữa hai lần hay không, rồi so danh sách entry và nội dung. Không dùng sự giống nhau của hash để kết luận một kịch bản đã chạy thành công.

Một kiểm tra phục hồi riêng có thể làm trên bản sao tổng hợp. Cắt dòng cuối, giữ nguyên các blob và xem bộ đọc báo vị trí lỗi ra sao. Sau đó khôi phục dòng từ fixture gốc và kiểm tra lại. Không thực hiện thao tác phá hủy trên capture duy nhất. Khi ghi kết quả, phân biệt dữ liệu được phục hồi từ nguồn với dữ liệu suy đoán.

Ghi cả phiên bản trình kiểm tra cùng kết quả để lần đối chiếu sau có thể tái hiện đúng hợp đồng.
