---
path: /library/minecraft/bedrock/packet/
kind: wiki
title: "Cấu trúc packet Bedrock"
description: "Phân biệt packet, trường dữ liệu và bằng chứng về vị trí byte trên đường truyền."
category: technology
topics: [minecraft, bedrock, protocol, capture]
translationKey: bedrock-packet
order: 23
---

## Packet nằm ở đâu trong đường truyền

Packet Bedrock là thông điệp có loại và payload trong một phiên giao tiếp. Nó không đồng nhất với datagram UDP hoặc một lần đọc socket. Trước khi đọc trường, xác định byte đang ở ranh giới packet, batch hay transport. Một buffer đã tách header cần được đọc khác buffer còn header.

Trang này theo baseline 2259 của [bản rà protocol](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/protocol-1.26.70.md). Các quy tắc lưu byte và ngữ cảnh được mô tả trong [hợp đồng capture](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md). Khi tra capture cũ, lấy phiên bản từ phiên thay vì mặc định dùng baseline này.

## Header và body

Header cung cấp thông tin để chọn loại packet và ngữ cảnh xử lý. Body chứa trường theo bố cục của loại đó. Trong hook của adapter BES, header có thể được truyền riêng với body; một số đường khác lưu cả hai. Representation và nguồn producer quyết định cách tách.

Giả sử blob bắt đầu bằng byte có giá trị 9. Nếu blob chỉ là body, byte ấy không tự là ID 9. Trước khi đọc, kiểm tra metadata packet và tài liệu producer. Nếu không biết ranh giới, giữ blob chưa phân loại thay vì thử nhiều kiểu rồi chọn kiểu trông hợp lý.

## ID, direction và pool

ID là khóa chọn kiểu trong pool của phiên bản và chiều. Một ID có thể không đăng ký ở chiều đang đọc. Khi kiểm tra codec, ghi ID, direction, protocol và kiểu được chọn. Tên hiển thị không đủ để chứng minh ánh xạ đúng.

Ở bản rà 2259, các đăng ký cũ cho 166 và 167 được bỏ. Một reader cũ có thể chọn kiểu từng tồn tại. Fixture cần xác nhận pool mới không chọn lại kiểu cũ và giữ được dữ liệu unknown theo hợp đồng.

## Thứ tự trường là một phần của định dạng

Một cấu trúc có thể khai báo các trường theo thứ tự thuận tiện cho code, nhưng thứ tự serialize phải theo wire contract. Đọc trường thứ hai trước trường thứ nhất có thể làm lệch toàn bộ phần còn lại. Kiểm tra phương thức đọc ghi thực tế cùng schema phiên bản.

Với chuỗi có tiền tố độ dài, đếm byte được mã hóa, không đếm ký tự hiển thị. Một chuỗi Unicode có thể dùng nhiều byte cho một ký tự. Nếu reader dùng số ký tự để nhảy offset, lỗi sẽ xuất hiện ở trường sau dù trường chuỗi trông đúng.

## Trường có điều kiện

Một nhánh có thể chỉ tồn tại khi discriminator hoặc cờ hiện diện thỏa điều kiện. Reader phải đọc điều kiện trước khi chọn nhánh. Giá trị mặc định trong đối tượng không cho biết trường có thực sự xuất hiện trên dây hay không.

Transfer ở baseline được rà có tùy chọn loading screen với các thành phần tùy chọn. Tạo fixture cho trường hợp vắng cấu trúc, có cấu trúc nhưng thiếu thành phần và có giá trị rõ. Kiểm tra cả presence lẫn giá trị và byte còn dư.

## Danh sách và giới hạn

Danh sách thường có số lượng trước phần tử, nhưng cách mã hóa số lượng tùy trường. Đọc đúng kiểu số và giới hạn hợp đồng trước khi cấp phát. Một count rất lớn trong input hỏng không phải lý do để cấp phát bộ nhớ tương ứng.

Thử danh sách rỗng, một phần tử, nhiều phần tử và input dừng giữa phần tử. Với trường nằm sau danh sách, kiểm tra nó được đọc ở offset biến đổi đúng. Nếu reader và writer cùng dùng count sai, round trip nội bộ vẫn có thể qua.

## Kiểu số và bitset

Hai trường cùng chiếm một byte có thể có ngữ nghĩa khác. Boolean chỉ biểu diễn hai trạng thái, trong khi bitset giữ nhiều cờ đồng thời. ResourcePackStack ở bản rà 2259 đổi cờ editor pack sang bitset. Ép mọi giá trị khác không thành true sẽ làm mất thông tin.

Với số nguyên biến độ dài, cần dùng đúng quy tắc dấu và độ dài của trường. Không suy rằng mọi số nguyên trong packet đều cùng kiểu. Thử giá trị biên được schema cho phép và đầu vào bị cắt giữa số. Ghi lỗi nếu không đủ byte thay vì đọc sang trường kế tiếp.

## Enum và union

Enum có thể được serialize thành số hoặc chuỗi. Giá trị enum trong ngôn ngữ lập trình không nhất thiết là giá trị wire. Nhánh chuỗi của ClientboundAttributeLayerSync là ví dụ cần kiểm tra chuỗi value và override theo bản rà.

Union chọn một nhánh dựa trên discriminator. Nếu chọn sai, reader có thể hiểu byte dữ liệu thành độ dài của nhánh khác. Khi debug, tìm lần đọc discriminator đầu tiên khác nguồn. Lỗi cuối cùng có thể cách xa điểm lệch ban đầu.

## Reader thành công và byte còn dư

Một reader trả đối tượng không chứng minh đã tiêu thụ hết body. So số byte đã đọc với kích thước body ở cùng ranh giới. Nếu còn dư, ghi số byte và xem hợp đồng có cho phép phần đuôi hay không. Không luôn tự bỏ phần dư.

NetworkSettings ở protocol 2259 thêm một uint8 sau client throttle scalar. Reader cũ có thể trả kết quả và để dư byte. Fixture mới, fixture bị cắt và phép kiểm tra byte cuối giúp phát hiện trường hợp đó.

## Raw và decoded

Bản decoded là cây trường do codec tạo. Nó có thể tóm tắt binary bằng hash hoặc preview và bỏ một số chi tiết. Raw giữ byte theo ranh giới được ghi. Để kiểm tra offset hoặc trường chưa biết, cần raw và metadata representation.

Trong đường cùng protocol, bridge có thể tiếp tục raw khi bản decoded lỗi. Sự kiện packet.decode_error và packet.unknown giúp phân biệt lỗi bản xem với lỗi chuyển tiếp. Đọc direction và connection để xác định sự kiện thuộc phía nào.

## Đo vị trí trường

Không tìm giá trị hex trong toàn blob để suy offset. Cùng byte có thể xuất hiện nhiều lần, hoặc writer có thể dùng biểu diễn khác cho cùng giá trị. Đo vị trí reader trước và sau thao tác đọc là cách gắn vùng byte với đích trường thực tế.

[Nghiên cứu wire fields](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/wire-fields.md) ghi một mẫu SubChunk 25 byte ban đầu chỉ gắn được 14 byte với trường có tên. Phần còn lại liên quan cấp phát và Optional. Khoảng trống của tracer không có nghĩa byte không tồn tại.

## Cấu trúc lồng và cấp phát

Reader có thể cấp phát slice trong khi đọc. Bảng địa chỉ tạo trước khi cấp phát sẽ không biết địa chỉ phần tử mới. Muốn theo dõi trường lồng, quan sát đích thực tế khi reader gọi thao tác và giới hạn độ sâu cùng số phần tử.

Optional có thể đọc cờ hiện diện và giá trị vào hai đích khác nhau. Ghi hai phần khi có bằng chứng. Nếu đích chỉ là biến tạm, để vùng chưa gắn tên. Không suy tên trường từ độ dài hoặc vị trí gần một trường đã biết.

## Một fixture phân biệt lỗi

Tạo fixture có hai chuỗi khác nhau, một danh sách rỗng và một cờ cuối. Đọc bằng codec đúng phiên bản, ghi giá trị cùng số byte tiêu thụ. Thêm fixture danh sách dài hơn để cờ chuyển vị trí. Sau đó cắt byte cuối và kiểm tra lỗi theo hợp đồng.

So fixture với một nguồn độc lập. Nếu chỉ dùng writer của chính reader để sinh input, hai phía có thể cùng bỏ trường. Giữ fixture nhỏ, không dùng token hoặc dữ liệu phiên thật. Ghi nguồn và revision cùng kết quả.

## Cách báo một packet chưa biết

Giữ ID thô, direction, protocol, representation và sequence. Nếu có lỗi decode, ghi loại lỗi và số byte còn lại. Không tự gán tên kiểu từ một phiên bản khác. Khi cập nhật codec, tạo bản diễn giải mới trỏ về byte gốc.

Nếu chỉ có JSON decoded mà không có raw, phạm vi kiểm tra offset bị giới hạn. Ghi giới hạn ấy. Một cây trường đọc được không chứng minh byte gốc có cùng bố cục với writer hiện tại.

## Kiểm tra quan hệ với phiên

Một packet hợp lệ về layout vẫn có thể đến ở trạng thái không phù hợp. Để điều tra, ghi mốc trước, packet và mốc sau theo đúng connection. Một Transfer được parse đúng chưa chứng minh hop mới kết nối thành công.

Nếu capture dừng trước mốc sau, kiểm tra lý do dừng và khả năng quan sát. Không kết luận server vi phạm giao thức chỉ từ việc thiếu một sự kiện. Đối chiếu hợp đồng phiên và các lựa chọn cấu hình của producer.

## Bàn giao một kết quả tra cứu

Báo cáo nên gồm nguồn schema, revision codec, ID, direction, ranh giới và fixture. Nêu giá trị mong đợi, thực tế, offset đầu tiên khác và số byte còn lại. Nếu chỉ đối chiếu source, ghi chưa chạy fixture.

Khi một agent cần sửa code, giới hạn claim cần sửa. Yêu cầu test đọc ghi, input bị cắt và đường unknown. Nếu sửa ảnh hưởng bridge, kiểm tra riêng raw forwarding và sự kiện capture. Một bài thử serializer không thay thế kiểm tra ngữ cảnh phiên.
## Đọc một chuỗi có tiền tố

Xét định dạng minh họa trong đó byte đầu là độ dài UTF-8, tiếp theo là nội dung rồi một cờ. Với chuỗi có ba byte, reader tiêu thụ một byte tiền tố và ba byte nội dung. Cờ bắt đầu ở offset 4. Nếu nội dung đổi sang chuỗi hai ký tự nhưng vẫn ba byte, offset cờ không đổi.

Đây không phải quy tắc chung cho mọi chuỗi Bedrock. Nhiều trường dùng kiểu số độ dài khác. Điều quan trọng là xác định số byte thực tế từ codec của trường. Nếu reader thấy độ dài vượt số byte còn lại, trả lỗi tại trường chuỗi. Không lấy byte từ buffer kế tiếp để làm đủ.

## Đo một lần đọc

Giả sử vị trí reader trước thao tác là 12 và sau là 17. Khoảng đã tiêu thụ là [12, 17), dài năm byte. Nếu thao tác đọc một trường có tiền tố, khoảng có thể gồm cả tiền tố. Ghi tên trường chỉ khi biết đích đọc thực sự tương ứng trường ấy.

Một thao tác có thể đọc số đếm vào biến tạm rồi cấp phát danh sách. Số đếm là byte có thật nhưng không nhất thiết có trường Go tương ứng. Bộ theo dõi nên giữ khoảng chưa gắn tên thay vì gán nhầm cho trường kế tiếp. Kiểm tra tổng các khoảng không vượt vùng input.

## Xử lý bitset

Dùng giá trị tổng hợp 0b00000101 để thấy vì sao boolean làm mất thông tin. Nếu chuyển sang true rồi ghi lại thành 1, bit có giá trị 4 biến mất. Phép thử round trip cần so byte gốc, không chỉ kiểm tra giá trị true. Ví dụ này minh họa bitset, không đặt tên ý nghĩa cho bit chưa được nguồn xác nhận.

Nếu nguồn chỉ định một số bit đã biết, mô hình có thể giữ byte thô cùng cách diễn giải các bit ấy. Khi có bit lạ, báo nó theo hợp đồng. Không âm thầm xóa nếu mục tiêu là bảo toàn dữ liệu.

## Phân biệt lỗi thiếu và lỗi sai kiểu

Input bị cắt trước trường bắt buộc thường tạo lỗi thiếu dữ liệu. Input đủ nhưng chọn sai nhánh có thể tạo một độ dài bất hợp lý ở trường sau. Để phân biệt, so offset đầu tiên với fixture đã biết và kiểm tra discriminator. Lỗi cuối có thể chỉ là hệ quả của lựa chọn sai trước đó.

Một báo cáo nên giữ số byte còn lại lúc lỗi, loại thao tác đọc và kiểu được chọn. Nếu buffer đã bị cắt ở ranh giới capture, kiểm tra trạng thái completeness trước khi quy lỗi cho codec. Không tự bổ sung byte để ép reader qua.

## Tính đầy đủ của bản decoded

Cây JSON có thể không giữ nguyên kiểu Go hoặc toàn bộ binary. Theo hợp đồng BES, binary có thể được biểu diễn bằng kích thước, hash và preview ngắn. Điều đó đủ cho một số truy vấn nhận diện nhưng không đủ để phục hồi byte. Dùng blob raw để kiểm tra lại nội dung khi được phép.

Một bản decoded cũng có thể không hiển thị các thành phần Optional. Nếu cây không có trường, kiểm tra codec và trace trước khi nói trường vắng trên dây. Hai cách biểu diễn JSON giống nhau có thể che khác biệt về presence.

## So hai lần serialize

Để kiểm tra tương đương byte, giữ cùng version, direction và đầu vào có kiểu. So độ dài và vị trí khác đầu tiên. Nếu nội dung được phép có nhiều encoding, byte khác chưa chắc giá trị khác. Khi đó đọc lại theo hợp đồng và so giá trị cùng trạng thái hiện diện.

Để kiểm tra tương đương ngữ nghĩa, nêu rõ trường nào được bỏ qua và vì sao. Không bỏ mọi trường lạ chỉ để test qua. Giữ fixture byte gốc cho trường hợp cần xem lại khi codec thay đổi.

## Giới hạn bộ đọc

Một parser xử lý input không tin cậy cần giới hạn độ sâu, số phần tử và kích thước blob theo hợp đồng. Kiểm tra count trước cấp phát và kiểm tra số byte còn lại trước đọc. Một count hợp lệ về kiểu số vẫn có thể vượt khả năng của input hoặc giới hạn tài nguyên.

Nếu vượt giới hạn, trả lỗi rõ và giữ vị trí. Không cắt âm thầm danh sách rồi đánh dấu thành công. Khi một công cụ chỉ tạo preview, ghi rõ preview đã cắt và tham chiếu nguồn nếu có.

## Bảng kiểm khi sửa packet

Với thay đổi trường, cập nhật schema, reader, writer và fixture liên quan. Kiểm tra pool chọn đúng type ở đúng direction. Thử input hợp lệ, trường hợp biên, input thiếu và ID unknown. Chạy test capture để xác nhận raw vẫn được giữ.

Nếu thay đổi ảnh hưởng đường bridge, thêm kiểm tra byte chuyển tiếp hoặc trường được phép viết lại. Một round trip của struct không kiểm tra logic phiên. Ghi kết quả từng lớp để người sửa sau biết lỗi nằm ở đăng ký, serialize hay chuyển tiếp.

## Ví dụ byte có thể kiểm tra bằng tay

Dùng một định dạng minh họa tự tạo gồm một byte độ dài, chuỗi ASCII và một byte cờ. Dãy 03 63 61 74 01 có tiền tố 03, ba byte tạo chữ cat và cờ 01. Reader bắt đầu ở 0, tới 1 sau tiền tố, tới 4 sau chuỗi, tới 5 sau cờ. Đây là bài tập ranh giới, không phải layout packet Bedrock.

Nếu input là 03 63 61, chuỗi khai ba byte nhưng chỉ còn hai. Reader phải báo thiếu ở chuỗi. Nếu input là 03 63 61 74, chuỗi đủ nhưng thiếu cờ. Hai lỗi xảy ra ở các thao tác khác nhau. Một báo cáo có offset và số byte còn lại giúp phân biệt chúng ngay.

Nếu thêm byte 00 sau cờ, reader có thể trả đối tượng cùng một byte dư. Với hợp đồng yêu cầu tiêu thụ toàn body, đây là sai khác cần báo. Với container cho phép trường mở rộng, kiểm tra quy tắc phiên bản trước khi quyết định. Cùng input có thể có cách xử lý khác tùy hợp đồng.

## Một parser minh họa có giới hạn

Một hàm đọc cho bài tập trên có thể kiểm tra độ dài trước khi lấy chuỗi. Nó trả giá trị cùng số byte đã tiêu thụ để caller quyết định có cho phép phần đuôi hay không. Ví dụ sau không phải codec Bedrock và không dùng để đọc capture thật.

~~~python
def read_example(data: bytes):
    if not data:
        raise ValueError("missing length")
    size = data[0]
    end = 1 + size
    if len(data) < end + 1:
        raise ValueError("truncated string or flag")
    text = data[1:end].decode("ascii")
    flag = data[end]
    return text, flag, end + 1
~~~

Với b"\\x03cat\\x01", kết quả dự kiến là chuỗi cat, cờ 1 và độ dài 5. Với mẫu thiếu byte, hàm báo lỗi. Nếu cần phân biệt chính xác lỗi thiếu chuỗi và thiếu cờ, tách hai kiểm tra độ dài. Reader thực tế cần tuân thủ kiểu tiền tố và giới hạn của trường tương ứng.

## Tại sao không chỉ tìm chuỗi trong hex

Giả sử một packet có hai trường cùng giá trị cat. Tìm byte 63 61 74 cho hai kết quả. Nếu muốn biết trường nào nằm ở đâu, phải theo thứ tự đọc và vị trí đích. Khi một trường optional vắng mặt, vị trí trường sau có thể thay đổi dù giá trị hiển thị của đối tượng giống nhau.

Một số kiểu số có nhiều representation mà reader chấp nhận. Serialize lại giá trị rồi tìm dãy mới trong dữ liệu cũ có thể thất bại. Trace vị trí đọc cung cấp bằng chứng trực tiếp hơn. Khi trace không hỗ trợ đích lồng, báo khoảng chưa gắn tên.

## Kiểm tra thứ tự trong pool

Một test đăng ký có thể hỏi pool phiên bản và direction cụ thể trả kiểu nào cho một ID. Sau đó mới chạy fixture qua serializer. Nếu test chỉ tạo đối tượng kiểu cụ thể và gọi phương thức marshal, nó không phát hiện pool trả sai kiểu.

Thêm ca ID không đăng ký để kiểm tra đường unknown. Giữ payload và metadata theo hợp đồng. Nếu phiên bản cũ từng dùng ID đó, test riêng trên pool cũ. Nhờ vậy một thay đổi đăng ký không vô tình phá khả năng đọc capture lịch sử.

## Đọc một khác biệt đầu tiên

Giả sử hai reader thống nhất hai trường đầu nhưng trường thứ ba lệch. Ghi offset trước và sau từng trường, kiểu wire và giá trị. Nếu số byte khác ở trường thứ hai, kiểm tra tiền tố độ dài hoặc nhánh optional tại đó. Lỗi ở trường thứ ba có thể chỉ là hậu quả.

Một fixture tốt giữ các trường khác nhau rõ ràng. Hai trường cùng số 0 có thể che đảo thứ tự. Dùng giá trị hợp lệ khác nhau theo schema và thử cả biên. Không đặt giá trị ngoài hợp đồng rồi coi việc reader từ chối là lỗi.

## Phân loại kết quả kiểm tra

Có thể phân loại thành khớp byte, khớp giá trị theo hợp đồng và chưa giải được. Khớp byte là tiêu chí mạnh cho đường cần bảo toàn raw. Khớp giá trị phù hợp khi serializer có quyền chọn cách mã hóa. Hai tiêu chí cần ghi rõ điều kiện phiên bản và direction.

Với input chưa giải được, giữ nguồn và lỗi. Một bản view mới có thể bổ sung cách hiểu sau này. Không ghi đè dữ liệu để kết quả cũ trông hoàn chỉnh. Người đọc cần biết byte nào được quan sát và trường nào là diễn giải của codec.
