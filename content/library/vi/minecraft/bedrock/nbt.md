---
path: /library/minecraft/bedrock/nbt/
kind: wiki
title: "NBT trong Bedrock"
description: "Kiểu dữ liệu NBT và lý do biểu diễn trên mạng khác dữ liệu lưu trên đĩa."
category: technology
topics: [minecraft, bedrock, nbt]
translationKey: bedrock-nbt
order: 27
---

## NBT giữ lại điều gì

Named Binary Tag là họ định dạng dữ liệu có kiểu, dùng để biểu diễn cây gồm giá trị nguyên, số thực, chuỗi, mảng, danh sách và compound. Khi đọc bản ghi Bedrock, mình xem kiểu dữ liệu là một phần của bằng chứng. Hai giá trị cùng hiện là số 1 trong giao diện JSON có thể đến từ byte và số nguyên nhiều byte. Chúng có thể cần cách ghi khác nhau khi xuất ra đĩa. Bởi vậy một công cụ chỉ giữ giá trị hiển thị có thể đọc được nội dung mà vẫn làm hỏng bản xuất.

Trang này tập trung vào ranh giới giữa NBT mạng, biểu diễn nội bộ và NBT trên đĩa. Đặc tả cần gắn với phiên bản và vị trí xuất hiện trong gói. Nguồn tham khảo chính là [nghiên cứu world save](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-save.md) và [kiểm toán mảng độ rộng cố định](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/audits/AUDIT-0200-nbt-fixed-width-arrays.md). Các ví dụ dưới đây dùng dữ liệu tự tạo để kiểm tra trình đọc.

## Chọn biến thể trước khi đọc

Đừng tự động đoán biến thể từ vài byte đầu. Một luồng có thể chứa tọa độ được mã hóa riêng, theo sau là một compound NBT. Nếu đưa cả phần tọa độ vào bộ đọc NBT, lỗi đầu tiên có thể trông như một tag không hợp lệ. Với dữ liệu block actor, nghiên cứu của dự án mô tả ba tọa độ có dấu trước NBT little-endian mạng. Phần đọc gói phải tiêu thụ tọa độ rồi chuyển con trỏ còn lại cho bộ đọc NBT.

Trong hợp đồng mạng, một số số nguyên và độ dài dùng varint. Trong hợp đồng đĩa được khảo sát, số nguyên và trường độ dài có cách mã hóa cố định khác. Little-endian mô tả thứ tự byte của trường nhiều byte, còn varint mô tả cách biểu diễn độ dài thay đổi. Hai khái niệm không thay thế cho nhau. Hãy truyền rõ chế độ vào hàm đọc và ghi, cùng giới hạn byte của payload.

Một item có thể chứa NBT little-endian cố định trong khi gói xung quanh dùng quy ước mạng khác. [Nghiên cứu item và permutation](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-items-and-permutations.md) ghi nhận trường hợp này. Chọn một chế độ duy nhất cho cả gói sẽ tạo lỗi khó thấy khi dữ liệu đơn giản hoặc compound rỗng tình cờ đọc được.

## Giữ kiểu trong cây

Một mô hình hữu ích giữ mã kiểu, tên khi hợp đồng có tên, giá trị và phạm vi byte nguồn. Với compound, giữ các phần tử theo thứ tự quan sát và xác định chính sách khi tên trùng. Nếu chuyển ngay thành dictionary thông thường, một tên trùng có thể ghi đè tên trước. Với danh sách, kiểu phần tử thuộc về danh sách, kể cả khi danh sách rỗng.

Ví dụ minh họa cho bộ nhớ nội bộ, không phải định dạng NBT trên dây

~~~json
{
  "type": "list",
  "elementType": "compound",
  "value": [],
  "source": {"offset": 12, "length": 5}
}
~~~

Nếu chỉ lưu dấu ngoặc vuông rỗng, bộ ghi không còn biết kiểu phần tử ban đầu. Hai cây trông giống nhau khi hiển thị có thể tạo ra byte khác nhau. Khi cần tái tạo chính xác, lưu byte gốc cùng thông tin nguồn và phiên bản bộ đọc. Cây có kiểu giúp phân tích và chỉnh sửa, còn byte gốc giúp đối chiếu những chi tiết mà mô hình chưa thể bảo toàn.

Tên tag cũng phụ thuộc hợp đồng. Một compound ở gốc có thể được đặt tên hoặc không có tên theo vị trí sử dụng. Không nên thêm tên rỗng chỉ vì thư viện mặc định ghi tên. Hãy kiểm tra hợp đồng của trường cụ thể và tạo fixture cho cả hai trường hợp nếu hệ thống hỗ trợ chúng.

## Độ dài là dữ liệu không đáng tin

Một trường độ dài có thể yêu cầu cấp phát rất lớn dù phần còn lại chỉ có vài byte. Trước khi cấp phát, kiểm tra dấu, giới hạn cấu hình và số byte tối thiểu cần thiết. Với mảng phần tử độ rộng cố định, so sánh số phần tử với số byte còn lại chia cho độ rộng phần tử. Cách chia tránh phép nhân có thể tràn trong ngôn ngữ dùng số nguyên giới hạn.

Ví dụ, nếu còn 20 byte sau trường độ dài và mỗi phần tử cần 4 byte, nhiều nhất có thể đọc 5 phần tử. Một độ dài 6 phải thất bại ngay cả khi giới hạn cấu hình cho phép hàng nghìn phần tử. Với danh sách compound, không thể dùng một độ rộng cố định để suy ra toàn bộ kích thước. Hãy giới hạn số phần tử, độ sâu, tổng số tag và ngân sách byte đã đọc.

Giới hạn cần đi theo toàn bộ cây. Một compound nhỏ chứa nhiều danh sách con có thể vượt ngân sách tổng dù từng danh sách riêng lẻ đều hợp lệ. Khi thất bại, trả về vị trí, loại tag và nguyên nhân. Không trả cây dở như thể đã hoàn chỉnh. Nếu giao diện cần xem phần đã đọc, đánh dấu nó là kết quả một phần và giữ nguyên phần byte chưa giải thích.

## Đọc tuần tự và quản lý con trỏ

Một bộ đọc an toàn có con trỏ và điểm kết thúc. Mỗi thao tác đọc phải kiểm tra còn đủ byte trước khi tăng con trỏ. Với chuỗi, phân biệt số byte được mã hóa và số ký tự sau giải mã. Một chuỗi tiếng Việt có thể dùng nhiều byte UTF-8 cho một ký tự. Dùng số ký tự để dịch con trỏ sẽ làm tag kế tiếp bắt đầu ở giữa chuỗi.

Khi đọc nhiều compound nối tiếp, kết quả của một lần đọc cần gồm cả số byte tiêu thụ. Không quét tìm một byte trông giống dấu kết thúc vì byte đó có thể nằm trong giá trị mảng. Nghiên cứu world save ghi nhận dữ liệu block actor có thể xuất hiện dưới dạng các compound liên tiếp. Phần dư không giải thích được cần được lưu cùng offset để người kiểm tra xem lại.

Hãy phân biệt hết luồng hợp lệ với dữ liệu bị cắt. Nếu hợp đồng cho phép không có compound tiếp theo và con trỏ đúng cuối payload, đó có thể là kết thúc bình thường. Nếu đã đọc một phần header rồi hết byte, đó là dữ liệu thiếu. Hai trạng thái cần mã lỗi khác nhau để việc thống kê không che khuất bản ghi hỏng.

## Thiết kế fixture có thể kiểm chứng

Bắt đầu với cây nhỏ gồm một số nguyên, một chuỗi và một danh sách rỗng có kiểu. Ghi byte bằng bộ ghi, đọc lại bằng bộ đọc, rồi so sánh cây có kiểu. Phép vòng này chưa đủ vì hai hàm có thể cùng mắc một lỗi. Thêm fixture byte được xác nhận độc lập từ tài liệu hoặc một triển khai tương thích đã ghim phiên bản.

Tiếp theo tạo các trường hợp cắt ở từng vị trí. Đối với mỗi tiền tố chưa hoàn chỉnh, bộ đọc phải báo thiếu dữ liệu và không cấp phát vượt ngân sách. Thử độ dài âm khi hợp đồng cho phép biểu diễn nó, độ dài quá lớn, tag không hỗ trợ và cây vượt độ sâu. Kiểm tra lỗi không làm thay đổi con trỏ theo cách gây đọc sai bản ghi tiếp theo.

Một fixture có thể gồm chuỗi tiếng Việt, số âm và giá trị ở biên độ rộng. Chọn các giá trị mà mã hóa cố định và varint có độ dài khác nhau. Điều này làm lỗi chọn chế độ lộ ra sớm. Với mảng độ rộng cố định, kiểm tra chính xác số byte đã tiêu thụ, không chỉ giá trị cuối cùng.

## Chuyển sang JSON để quan sát

JSON thuận tiện cho người đọc và tác nhân tự động, nhưng không tự biểu diễn mọi kiểu NBT. Một phép chiếu có thể hiển thị giá trị đơn giản kèm metadata kiểu hoặc cung cấp chế độ chi tiết. Khi gặp số nguyên lớn, hãy xem xét giới hạn chính xác của kiểu Number trong JavaScript. Nếu chuyển qua số dấu phẩy động, giá trị có thể thay đổi trước khi được ghi lại.

Không dùng JSON hiển thị làm nguồn duy nhất cho bản xuất thế giới. Giữ cây có kiểu và hợp đồng ghi đĩa. Với dữ liệu chưa hỗ trợ, cung cấp mã nguồn sự kiện và byte gốc hoặc tham chiếu đến chúng. Một báo cáo có thể phân biệt đã đọc, đã ánh xạ và đã ghi. Đọc được một compound không chứng minh rằng block hoặc item tương ứng đã được xác định đầy đủ.

## Quy trình điều tra sai lệch

Khi một block entity mở được trong giao diện nhưng mất trường sau xuất, so sánh lần lượt payload gốc, cây có kiểu sau đọc, dữ liệu sau ánh xạ và cây đọc lại từ đĩa. Chọn một trường cụ thể và ghi kiểu, giá trị, vị trí nguồn ở mỗi bước. Nếu cây sau đọc đúng mà cây sau ghi sai, ưu tiên kiểm tra chế độ đĩa, tên gốc và kiểu danh sách.

Nếu sai lệch chỉ xuất hiện ở mảng lớn, kiểm tra cách tính độ dài và thứ tự byte. Nếu sai lệch xuất hiện sau chuỗi có dấu, kiểm tra số byte UTF-8. Nếu chỉ mất danh sách rỗng, kiểm tra metadata kiểu phần tử. Những giả thuyết này có thể được kiểm tra bằng fixture nhỏ mà không cần tải lại toàn bộ thế giới.

Khi bàn giao cho một tác nhân khác, gửi phiên bản codec, chế độ NBT, offset, giới hạn tài nguyên và kết quả fixture. Đính kèm nguồn hợp đồng đã ghim và ghi rõ dữ liệu nào chưa giải thích. Điều đó cho phép người tiếp theo tái hiện lỗi mà không suy diễn từ một ảnh chụp giao diện.
## Một bộ đọc mảng có giới hạn

Đoạn Python minh họa chỉ đọc phần thân của mảng số nguyên 32 bit little-endian sau khi trường độ dài đã được đọc theo đúng hợp đồng. Nó không phải bộ giải mã NBT hoàn chỉnh. Đầu vào là một vùng byte đã giới hạn theo payload và số phần tử đã được kiểm tra kiểu.

~~~python
import struct

def read_i32_array(data, offset, count, max_count=4096):
    if offset < 0 or offset > len(data):
        raise ValueError("offset")
    if count < 0 or count > max_count:
        raise ValueError("count")
    if count > (len(data) - offset) // 4:
        raise ValueError("truncated array")
    end = offset + count * 4
    values = tuple(v[0] for v in struct.iter_unpack("<i", data[offset:end]))
    return values, end
~~~

Với tám byte thân mảng và count bằng 2, con trỏ tiến đúng tám byte. Với count bằng 3, hàm từ chối trước khi tạo tuple. Khi count bằng 0, con trỏ không đổi. Bộ đọc gọi hàm vẫn phải xử lý trường độ dài và ngân sách tổng của cây. Nếu dùng dữ liệu từ một buffer có thể thay đổi đồng thời, hãy chụp vùng dữ liệu hoặc bảo đảm quyền sở hữu trong lúc đọc.

## Phân biệt lỗi cấu trúc và lỗi ngữ nghĩa

Một compound có thể hợp lệ về cấu trúc nhưng chứa trường không phù hợp với loại đối tượng dự kiến. Ví dụ trường tọa độ có thể tồn tại dưới dạng chuỗi trong khi bước đặt block cần số nguyên. Bộ đọc NBT nên báo cây đọc được, còn bộ ánh xạ thế giới báo lỗi trường. Gộp hai bước thành một lỗi chung làm người kiểm tra mất dấu dữ liệu thực.

Đối với số nguyên lớn, dùng kiểu số nguyên đủ rộng hoặc chuỗi thập phân có nhãn khi xuất JSON. Kiểm tra các giá trị sát giới hạn chính xác của JavaScript, gồm 9007199254740991 và giá trị kế tiếp. Nếu hai số khác nhau trở thành cùng một giá trị sau phép chuyển, bản chiếu không thể dùng để khôi phục. Giữ kiểu và giá trị nguyên trong lớp dữ liệu gốc.

Với tên trường trùng, chính sách từ chối là phù hợp cho một số bộ nhập, còn công cụ nghiên cứu có thể giữ cả hai và cảnh báo. Cần kiểm tra hợp đồng cụ thể trước khi chọn. Không âm thầm chọn phần tử cuối rồi gọi bản ghi là nguyên vẹn. Nếu sửa một trường, hãy xác định rõ đường dẫn và lần xuất hiện cần sửa.

## Chuyển đổi có chủ đích

Giả sử người dùng muốn sửa một trường trong cây đã đọc. Đầu tiên tạo bản sao có kiểu, giữ tham chiếu đến byte và chế độ gốc. Kiểm tra trường đích tồn tại đúng một lần và có kiểu mong đợi. Sau khi sửa, ghi bằng hợp đồng đích rồi đọc lại độc lập. So sánh mọi trường ngoài đường dẫn sửa, gồm kiểu phần tử của danh sách rỗng. Với trường không hỗ trợ, dừng bản xuất hoặc báo rõ sự mất mát theo chính sách đã chọn.

Việc chuyển mạng sang đĩa không nhất thiết là chép nguyên byte. Các số nguyên và độ dài có thể cần mã hóa lại, còn tên gốc có thể theo hợp đồng khác. Một bản kiểm tra tốt lưu cả cây trước và sau cùng mô tả biến thể. Nếu mục tiêu là bảo toàn byte tuyệt đối, dùng byte gốc thay vì giả định bộ ghi sẽ tái tạo mọi chi tiết.

## Danh sách kiểm tra cho người rà soát

Xác nhận vị trí bắt đầu và kết thúc payload, biến thể NBT và giới hạn tài nguyên. Kiểm tra cách xử lý tên, kiểu danh sách rỗng, số nguyên lớn và mảng cố định. Đối chiếu ít nhất một fixture độc lập. Kiểm tra các tiền tố bị cắt, độ dài bất hợp lý và byte dư. Cuối cùng phân biệt lỗi đọc với lỗi ánh xạ sang đối tượng thế giới.

Một báo cáo hữu ích đưa ra offset đầu tiên sai và kiểu mong đợi. Chỉ ghi lỗi NBT thường không đủ để xác định liệu bộ đọc gói đã tiêu thụ sai tọa độ hay bộ đọc cây chọn sai chế độ. Giữ bản ghi nhỏ có thể tái hiện sẽ giảm thời gian điều tra hơn việc gửi cả thư mục thế giới.

## Kiểm tra ngân sách toàn cây

Giới hạn kích thước một mảng chưa ngăn được một cây có hàng nghìn mảng nhỏ. Hãy đếm tổng số tag, tổng byte và độ sâu hiện tại. Khi bước vào danh sách hoặc compound, tăng độ sâu và giảm khi rời khỏi, kể cả đường đi có lỗi. Ngân sách tổng không được đặt lại cho mỗi phần tử con.

Một fixture hữu ích gồm hai compound con, mỗi compound nằm dưới giới hạn riêng nhưng tổng số tag vượt ngưỡng. Bộ đọc phải dừng tại tag khiến ngân sách cạn và trả vị trí của nó. Thử thêm cây có độ sâu đúng bằng giới hạn và cây sâu hơn một cấp. Với bộ đọc đệ quy, giới hạn phải đủ thấp để không làm cạn stack của môi trường chạy.

Đối với dữ liệu nén, giới hạn byte đầu vào không thay thế giới hạn dữ liệu sau giải nén. Áp dụng ngân sách khi giải nén và khi đọc cây. Nếu dữ liệu vượt ngưỡng, báo trạng thái chưa đọc thay vì diễn giải phần còn lại thành một tag rỗng.

## Mẫu báo cáo đối chiếu

Ghi phiên bản hợp đồng, biến thể, offset bắt đầu, số byte tiêu thụ và trạng thái kết thúc. Với mỗi lỗi, lưu đường dẫn trường nếu đã biết và nguyên nhân cụ thể như thiếu byte hoặc vượt giới hạn. Khi có nhiều compound nối tiếp, ghi offset riêng cho từng compound.

Một ví dụ giả định có ba compound bắt đầu tại byte 0, 14 và 29. Nếu compound cuối bị cắt, báo hai compound hoàn chỉnh cùng đoạn chưa đọc từ byte 29. Không gộp toàn bộ payload thành thất bại không có ngữ cảnh, cũng không đánh dấu cả ba là thành công. Người xử lý sau có thể giữ hai kết quả đầu và cách ly phần còn lại.

## Ví dụ đối chiếu một item

Giả sử giao diện hiển thị một item có số lượng 2 và một compound phụ. Hãy lấy bản ghi quan sát, xác định trường item trong gói và giữ nguyên vùng byte NBT của trường đó. Đọc theo hợp đồng item đã ghim, rồi ghi lại kiểu của từng trường. Nếu bộ xuất chỉ lưu tên và số lượng, các trường phụ có thể mất dù giao diện vẫn hiển thị item giống hệt.

Để kiểm tra, tạo hai item giả có cùng tên và số lượng nhưng khác một trường phụ có kiểu byte và số nguyên. So sánh bản chiếu đơn giản và cây có kiểu. Bản chiếu có thể giống nhau, trong khi phép so sánh cây phải phát hiện khác biệt. Nếu định dạng đích không hỗ trợ trường phụ, báo mất dữ liệu ở đường dẫn cụ thể.

Sau khi ghi vào định dạng đích, đọc lại bằng một bộ đọc độc lập nếu có. Kiểm tra vị trí trường kế tiếp trong payload để phát hiện việc đọc quá số byte. Giữ ví dụ nhỏ này làm hồi quy cùng phiên bản hợp đồng. Khi phiên bản giao thức thay đổi, không tự cập nhật byte kỳ vọng chỉ để phép thử chạy qua. Trước hết kiểm tra thay đổi trong đặc tả và ghi lý do điều chỉnh.

Khi giữ byte gốc, tránh ghi dữ liệu riêng tư vào báo cáo công khai. Một fixture tối thiểu tự tạo thường đủ cho lỗi về kiểu và offset. Nếu lỗi chỉ xuất hiện với bản ghi thật, giữ bản gốc ở nơi được phép truy cập và mô tả cách lấy mẫu đã làm sạch.

Một checksum của payload giúp xác nhận hai người đang xem cùng một mẫu, nhưng không xác nhận bộ đọc hiểu đúng mẫu đó. Ghi checksum cùng phiên bản và phạm vi byte, rồi so sánh cây theo kiểu để kiểm tra ý nghĩa.
