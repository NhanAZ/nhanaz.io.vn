---
path: /library/minecraft/bedrock/analysis/
kind: wiki
title: "Phân tích và xuất capture"
description: "Cách chọn dữ liệu để đọc, kiểm tra và lưu trữ sau phiên Bedrock."
category: technology
topics: [bedrock, capture, bes, programming]
translationKey: bedrock-analysis
order: 30
---

## Phân tích bắt đầu từ câu hỏi

Một capture có thể chứa hàng triệu sự kiện nhưng câu hỏi điều tra thường nhỏ hơn nhiều. Phiên đã spawn chưa, một packet có được giải mã không, hay vùng thế giới nào thực sự được quan sát là ba câu hỏi khác nhau. Chọn chế độ phân tích theo câu hỏi và giữ bản ghi chuẩn làm nguồn đối chiếu.

Trang này dựa trên [hợp đồng phân tích và xuất](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/analysis-and-export.md) cùng [đặc tả capture](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md). Các lệnh và giới hạn thuộc revision đã ghim. Trước khi tự động hóa, kiểm tra help của bản dựng thực tế và dùng dữ liệu được phép truy cập.

## Tóm tắt có cấu trúc

Lệnh analyze kiểm tra capture rồi xuất một đối tượng JSON xác định. Kết quả gồm danh tính bản dựng, phiên bản giao thức cấu hình và thương lượng, mốc phiên, trạng thái capture, bộ đếm, nhóm packet, artifact, pack và lỗi. Đọc các nhóm theo hợp đồng thay vì dựa vào thứ tự trường trong JSON.

Khi tìm lỗi kết nối, bắt đầu từ các mốc connected, negotiated, spawned và closed được báo cáo. Một phiên có thể đóng mà chưa spawn. Đối chiếu giới hạn capture và lỗi theo nhóm trước khi kết luận. Không có một mốc trong bản ghi có thể do phiên dừng sớm hoặc nguồn không quan sát được mốc đó.

Analyze có thể ghi JSON chẩn đoán rồi trả mã thoát 1 khi kiểm tra toàn vẹn phát hiện vấn đề. Script cần giữ đầu ra để điều tra nhưng không được đánh dấu capture hợp lệ chỉ vì JSON phân tích được. Explain tạo Markdown từ cùng mô hình tóm tắt, hữu ích để đọc nhưng không đưa ra phán quyết tương thích giao thức.

~~~powershell
.inedrock-engineering-suite.exe analyze "<CAPTURE>"
.inedrock-engineering-suite.exe explain "<CAPTURE>"
~~~

Ghi riêng stdout, stderr và mã thoát. Nếu công cụ thất bại, không dùng tóm tắt như kết quả kiểm thử đạt. Giữ đường dẫn và dữ liệu nhạy cảm trong môi trường được phép.

## Lọc sự kiện theo hợp đồng

Inspect mặc định phát JSON Lines theo thứ tự capture. Các bộ lọc kết hợp theo phép giao. Chọn kind, channel, direction, stage hoặc connection để xác định ranh giới. Bộ lọc packet theo tên phân biệt hoa thường. ID có thể nhập thập phân hoặc hex, gồm ID 0. Với raw event, tên giải mã có thể không tồn tại.

~~~powershell
.inedrock-engineering-suite.exe inspect --kind packet.decode_error --from-sequence 100 --limit 20 "<CAPTURE>"
~~~

Giới hạn đếm các sự kiện khớp trước khi định dạng. Khoảng sequence bao gồm hai đầu. Khoảng since và until dùng thời gian kể từ đầu capture, đầu bao gồm và cuối không bao gồm. Giá trị tắt bộ lọc cần đọc theo từng cờ. Đừng coi kết quả rỗng là bằng chứng packet không tồn tại ngoài phạm vi lọc.

Bộ lọc field dùng JSON Pointer bên trong data và giá trị scalar JSON. Có thể lặp cờ để kết hợp điều kiện. Chỉ số mảng bắt đầu từ 0. Dấu ngã và dấu gạch chéo trong tên trường cần escape theo JSON Pointer. Trường thiếu khác null, và cách viết số có thể ảnh hưởng phép so khớp chính xác.

## Biểu thức hiển thị

Display filter hỗ trợ biểu thức trên metadata sự kiện. Dùng ngoặc để thể hiện nhóm. Độ ưu tiên từ cao xuống là not, and, or. Bộ phân tích giới hạn độ dài và số token. Khi biểu thức không hợp lệ, giao diện giữ kết quả hiện tại. Kiểm tra lỗi trước khi diễn giải những gì đang thấy.

~~~powershell
.inedrock-engineering-suite.exe inspect --display-filter 'failed or (received and frame.len >= 1024 and id != 0x09)' --format summary "<CAPTURE>"
~~~

Ví dụ chọn sự kiện thất bại hoặc nhận có kích thước phù hợp và ID khác giá trị đã nêu. Một trường không có ở mọi loại sự kiện. Trước khi dùng bộ lọc cho thống kê, kiểm tra vài dòng không lọc để xác nhận trường có ý nghĩa trong phạm vi này.

## Bằng chứng wire và byte

Các view fields, frames, maps và world cần capture đã chốt và kiểm tra thành công theo hợp đồng. Fields liên kết trường được hỗ trợ với khoảng byte trong blob. Offset bắt đầu từ 0, khoảng có dạng đầu bao gồm và cuối không bao gồm. Chuỗi hoặc mảng byte có thể gồm cả tiền tố độ dài. Trường không hỗ trợ tạo khoảng trống, không phải byte bị mất.

~~~powershell
.inedrock-engineering-suite.exe inspect --format fields --sequence 15 "<CAPTURE>"
~~~

Một trace có giới hạn số span và độ sâu. Kiểm tra cờ limited và issue. Trường số được biểu diễn bằng chuỗi thập phân để tránh mất chính xác. Tên đường dẫn wire có thể khác tên trong JSON decoded. Không tự ghép view raw và decoded chỉ vì chúng nằm gần nhau.

## Xuất cho công cụ ngoài

Raw xuất một blob chính xác. Thiếu blob là lỗi, còn blob rỗng có thể thành công với đầu ra rỗng. Dùng chuyển hướng an toàn cho byte, chẳng hạn PowerShell 7.4 trở lên theo hướng dẫn dự án. Chọn file mới ngoài capture để tránh ghi đè bằng shell.

PCAPNG dùng Upper PDU với dữ liệu và comment metadata. Nó không tự dựng header UDP hay RakNet. Chọn đúng một tầng quan sát như packet.raw, transport.payload hoặc transport.datagram. Blob lớn có thể chia thành nhiều frame cùng sequence. Ghép theo offset rồi kiểm tra kích thước và digest. Số frame không nhất thiết bằng số sự kiện.

## Tái lắp message RakNet

Frames phân nhóm datagram theo danh tính và thông tin thứ tự được hợp đồng cho phép. Nó cần capture có ghi datagram và đã xác minh. Các bộ lọc áp dụng trước khi nhóm, vì vậy giới hạn quá hẹp có thể loại fragment cần thiết. Dòng summary chứa issues ngay cả khi lệnh thành công.

Với nhóm split, chỉ tạo payload khi fragment đầy đủ và nhất quán theo các khóa phân nhóm. Fragment trùng giống nhau vẫn được ghi nhận. Nhóm thiếu hoặc xung đột không có body hoàn chỉnh. Không dùng ACK hoặc NACK riêng lẻ để khẳng định client đã nhận hoặc mất dữ liệu. Nén và mã hóa có thể còn nguyên trong payload tái lắp.

## Xuất thế giới quan sát được

World và mcworld tổng hợp từ những sự kiện quan sát. Bản xuất thế giới không chứa seed gốc, profile người chơi hoặc toàn bộ vùng chưa tải. Trường không ánh xạ được và phần dữ liệu thiếu cần được đọc trong báo cáo. Giá trị điền mặc định là quyết định xuất, không phải quan sát rằng thế giới thực chứa giá trị đó.

Bản xuất mcworld tạo snapshot sáng tạo mới cho các chiều được hỗ trợ. Các ô primary thiếu có thể được điền air, biome thiếu có thể dùng ID 0. Chỉ block entity có block primary không phải air và đã biết mới được đặt. Đọc số lượng điền, actor chưa đặt, item bị bỏ và phần dư trước khi đánh giá chất lượng.

## Nhập bản ghi ngoài

Import chuyển file ProxyPass hoặc pcap2 được hỗ trợ thành thư mục mới. Chọn định dạng rõ ràng và để nguồn không đổi. Sự kiện đầu tham chiếu toàn bộ file nguồn. Công cụ không mở phiên mạng, không phát lại và không xác minh danh tính server đã tạo file. Thời gian lùi được giữ thông tin gốc và có chú thích điều chỉnh.

Giới hạn kích thước file, số packet và kích thước record cần được kiểm tra trước khi nhập. Khi ghi thất bại sau khi tạo thư mục, giữ thư mục chưa hoàn tất để điều tra và chọn tên mới khi thử lại. Một bản nhập toàn vẹn chỉ chứng minh cấu trúc dữ liệu đã chuyển đổi nhất quán.

## Quy trình điều tra

Giả sử báo cáo nói một block không xuất hiện trong bản xuất. Xác định capture, chiều, tọa độ và thời điểm cần xét. Kiểm tra sự kiện chunk, update và palette tương ứng. Nếu thiếu dữ liệu base, một update có thể chỉ xác nhận một ô. Nếu runtime ID chưa ánh xạ được, không tự chọn tên block gần giống.

Ghi câu hỏi, lệnh, sequence và trạng thái ánh xạ. So kết quả world với nguồn và báo cáo lỗi. Nếu file xuất mở được nhưng vùng thiếu, kiểm tra fill và unresolved trước khi sửa bộ ghi. Mọi kết luận cần phân biệt chưa quan sát, đã quan sát và đã xuất.

## Bảo vệ dữ liệu

Bản ghi, JSONL, raw và file PCAPNG có thể chứa thông tin riêng tư. Một số view tóm tắt cố ý không lặp khóa nhưng nguồn vẫn có thể chứa khóa. Hạn chế quyền, kiểm tra file cụ thể trước khi chia sẻ và dùng fixture tổng hợp cho báo cáo công khai. Không đặt file xuất trong repository chỉ vì phần mở rộng trông quen thuộc.
## Thiết kế truy vấn có thể kiểm tra

Bắt đầu với tập sự kiện nhỏ chưa lọc và xác định trường nào thực sự tồn tại. Một truy vấn theo tên packet chỉ áp dụng nơi tên được ghi. Nếu muốn tìm raw ở phía upstream, dùng kind và channel rồi đối chiếu ID và liên kết đã được xác nhận. Không tự suy ra raw nào thuộc decoded nào từ vị trí liền kề.

Giả sử cần tìm lỗi giải mã sau sequence 100. Lọc kind packet.decode_error và khoảng bắt đầu, rồi đọc các dòng kết quả cùng metadata. Nếu không có dòng nào, kiểm tra phạm vi, producer và trạng thái capture. Một lỗi ở tầng transport có kind khác. Mở rộng truy vấn theo từng bước và ghi điều kiện đã thay đổi.

Với trường lồng nhau, ví dụ giả định data có observation chứa correlation. Cờ field nhận đường dẫn và giá trị JSON chính xác.

~~~powershell
.inedrock-engineering-suite.exe inspect --field '/observation/correlation=12' "<CAPTURE>"
~~~

Ví dụ phù hợp khi nguồn thật có trường đó, chẳng hạn dữ liệu nhập ProxyPass theo hợp đồng. Chuỗi "12" khác số 12. Nếu tên trường chứa dấu gạch chéo, JSON Pointer mã hóa nó bằng ~1. Để tìm một dấu ngã, dùng ~0. Đọc một dòng mẫu đã làm sạch trước khi xây truy vấn hàng loạt.

## Thứ tự và giới hạn truy vấn

Giả sử các sự kiện 101, 102 và 103 khớp điều kiện, còn 104 không khớp. Giới hạn hai kết quả trả 101 và 102 theo thứ tự capture. Nó không chọn hai sự kiện gần nhất theo thời gian tường. Khi cần toàn bộ một khoảng, đặt cận trên và dưới phù hợp, rồi kiểm tra số dòng.

Bộ lọc sequence đơn và danh sách sequence có thể kết hợp với điều kiện khác. Một sequence lặp trong danh sách chỉ khớp một lần. Parent sequence chọn con trực tiếp theo liên kết ghi sẵn. Nó không đi xuyên qua cả cây quan hệ. Muốn xây chuỗi nhiều bước, thu các liên kết rõ ràng và lưu đồ thị riêng.

Biểu thức display filter có độ ưu tiên not trước and trước or. Dùng ngoặc khi có nhiều nhánh để người đọc không phải nhớ quy tắc. Ví dụ điều kiện lỗi hoặc nhận gói lớn chọn cả lỗi nhỏ. Nếu đặt ngoặc khác, tập kết quả có thể đổi. Lưu biểu thức cùng báo cáo để người khác tái hiện.

## Giải thích thống kê byte

Một blob 100 byte được tham chiếu bởi hai sự kiện có 100 byte lưu duy nhất và 200 byte tham chiếu. Nếu hai sự kiện thuộc hai tầng quan sát, cộng kích thước có thể đếm lại dữ liệu. Chọn tầng trước, rồi xác định cần số sự kiện, tổng byte tham chiếu hay dung lượng duy nhất. Mỗi số trả lời một câu hỏi khác nhau.

Với PCAPNG, chọn một kind rõ ràng. Một blob lớn có thể được chia thành nhiều frame để công cụ đọc được. Comment chứa sequence và offset giúp ghép lại. Kiểm tra các khoảng liên tiếp không chồng lấn, tổng độ dài và digest. Không tạo header mạng giả để biến dữ liệu ứng dụng thành một gói UDP có vẻ thật.

~~~powershell
.inedrock-engineering-suite.exe inspect --kind packet.raw --channel upstream --format pcapng "<CAPTURE>" > upstream.pcapng
~~~

Dùng shell có chuyển hướng nhị phân an toàn và file đích mới. Nếu lệnh thất bại sau khi đã ghi một phần, loại bỏ kết quả chưa hoàn tất theo quy trình của bạn. Không ghi output vào thư mục capture.

## Đọc kết quả tái lắp

Một nhóm fragment chỉ có ý nghĩa trong ngữ cảnh khóa phân nhóm, gồm phiên, kết nối, hop, hướng, kênh và thông tin thứ tự liên quan. Hai fragment cùng split ID chưa chắc thuộc một message. Kiểm tra số lượng, chỉ số và nội dung trùng. Nếu thiếu chỉ số, giữ trạng thái thiếu thay vì nối các phần còn lại thành message hoàn chỉnh.

Một bộ lọc giới hạn quá sớm có thể bỏ mất fragment nằm ngoài khoảng. Mở rộng phạm vi có kiểm soát rồi so summary và issues. Dữ liệu nén hoặc mã hóa có thể vẫn ở dạng ban đầu sau tái lắp. Không ghép message với packet ứng dụng chỉ vì timestamp gần nhau.

## Bản xuất thế giới và sai số

Khi xuất thế giới, xác định chiều, vùng và thời điểm cần đọc. Một chunk có thể được cập nhật nhiều lần. Nếu chỉ quan sát một phần, báo độ phủ và giá trị điền. Một bản mcworld mở được có thể chứa air ở ô chưa biết và biome mặc định. Không dùng ảnh chụp trong game để khẳng định vùng chưa quan sát giống server.

Giả sử runtime ID chưa ánh xạ được. Kiểm tra registry của cùng nguồn và thời điểm. Nếu thiếu, lưu ID và sequence trong báo cáo unresolved. Với actor, kiểm tra vị trí, định danh và dữ liệu item có thể ghi được. Các thuộc tính chưa quan sát hoặc không hỗ trợ phải được tính là bỏ qua, không tự tạo.

## Nhập dữ liệu và đồng hồ

Hai định dạng nhập có hợp đồng khác nhau. ProxyPass dùng JSON Lines và byte packet mã hóa base64. pcap2 hỗ trợ các phiên bản BTCP được tài liệu nêu. Công cụ kiểm tra framing và giới hạn trước khi tạo bản mới. Header không đọc được có thể tạo sự kiện lỗi với byte gốc còn giữ.

Nếu timestamp nguồn đi lùi, bộ nhập giữ thứ tự file và chú thích điều chỉnh thời gian. So thời gian nguồn khi cần tái hiện, dùng thời gian đã điều chỉnh theo hợp đồng capture để duyệt. Không suy ra độ trễ âm hay tự sắp xếp lại làm thay đổi thứ tự packet. Kiểm tra báo cáo số lần điều chỉnh.

## Đầu ra cho tác nhân

Một báo cáo có thể gồm câu hỏi, revision công cụ, nguồn, bộ lọc, kết quả kiểm tra và sequence bằng chứng. Thêm giới hạn của từng phép quan sát. Nếu analyze trả lỗi toàn vẹn, ghi trạng thái thất bại dù JSON có đủ trường. Nếu truy vấn rỗng, nêu phạm vi đã tìm và những loại dữ liệu chưa kiểm tra.

## Đối chiếu các khoảng byte

Giả sử một blob dài 150000 byte được chia thành hai frame trong PCAPNG. Comment của mỗi frame giữ offset và sequence nguồn. Sắp các phần theo offset, kiểm tra phần đầu bắt đầu tại 0, phần sau bắt đầu đúng sau phần trước và điểm cuối bằng độ dài khai báo. Sau khi ghép, tính SHA-256 rồi so với digest nguồn. Nếu thiếu một phần, không điền byte 0 để làm đủ độ dài.

Với trace fields, một trường chuỗi có thể bao gồm tiền tố độ dài. Khoảng byte đó không nhất thiết trùng nội dung chuỗi đã giải mã. Kiểm tra đường dẫn wire, kiểu và giới hạn trace. Nếu còn byte chưa liên kết, ghi nhận phần đó chưa được gán trường. Nó có thể là dữ liệu mà tracer chưa hỗ trợ.

## Kiểm tra một nhóm fragment

Giả sử nhóm có ba chỉ số 0, 1, 2 nhưng thứ tự quan sát là 2, 0, 1. Nếu khóa nhóm và nội dung nhất quán, việc ghép theo chỉ số cho thứ tự 0, 1, 2. Nếu có thêm bản sao chỉ số 1 với byte khác, nhóm có xung đột. Không chọn bản mới nhất mà không giải thích. Nếu lọc chỉ giữ 0 và 2, báo thiếu 1 và kiểm tra phạm vi lọc.

Danh tính nhóm cần đủ ngữ cảnh. Một split ID có thể được dùng lại. Giữ phiên, kết nối, hop, hướng, endpoint và thông tin thứ tự theo hợp đồng. Ngay cả nhóm nhất quán cũng không loại trừ mọi khả năng quay vòng định danh. Ghi giới hạn đó khi dùng kết quả để phân tích hành vi truyền tải.

## So sánh hai bộ phân tích

Dùng cùng capture đã chốt cho bản cũ và bản mới. Ghi revision, lệnh và kết quả kiểm tra của mỗi lần. So mốc phiên và nhóm packet trước, sau đó chọn sequence có khác biệt. Nếu tổng thay đổi, kiểm tra phạm vi lọc và cách đếm. Nếu chỉ trường thay đổi, lần về byte nguồn và hợp đồng phiên bản.

Không tự cập nhật kết quả kỳ vọng khi chưa giải thích khác biệt. Một bộ đọc mới có thể sửa lỗi cũ hoặc làm mất thông tin. Tạo fixture nhỏ từ hợp đồng, kiểm tra độc lập rồi ghi lý do thay đổi. Khi không đủ bằng chứng, giữ kết quả là chưa phân giải.

## Một phép thử nhập có kiểm soát

Tạo một file ProxyPass tổng hợp theo hợp đồng được hỗ trợ, có hai record hợp lệ và một record cuối bị cắt. Chạy import vào đường dẫn mới. Kiểm tra mã thoát và thông báo lỗi trước khi đọc thư mục kết quả. Một thư mục tồn tại sau lỗi ghi không tự có nghĩa là bản nhập hợp lệ.

Sau đó dùng fixture hợp lệ có hai timestamp đi lùi. Kiểm tra thứ tự file vẫn được giữ, thời điểm gốc còn trong metadata và số lần điều chỉnh được báo cáo. Với pcap2, ghi rõ phiên bản BTCP và giới hạn kích thước. Không suy ra phiên bản game nếu nguồn không cung cấp.

Một phép thử hồi quy cần so kết quả nhập và sequence nguồn. Không phát lại packet để kiểm tra công cụ nhập offline. Nó không thực hiện xác thực hay kết nối mạng, và tính toàn vẹn cục bộ không chứng minh nguồn gốc của file.

## Phân biệt kết quả rỗng và lỗi

Một truy vấn hợp lệ có thể không tìm thấy sự kiện. Một lệnh thất bại cũng có thể chưa xuất dòng nào. Kiểm tra mã thoát, stderr và tình trạng xác minh trước khi diễn giải. Nếu đầu ra một phần được ghi trước lỗi, không dùng nó như tập kết quả hoàn chỉnh. Lưu biểu thức lọc và phạm vi để người khác phân biệt không có kết quả với chưa đọc được dữ liệu.
