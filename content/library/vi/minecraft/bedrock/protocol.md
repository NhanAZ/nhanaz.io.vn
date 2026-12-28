---
path: /library/minecraft/bedrock/protocol/
kind: wiki
title: "Giao thức Minecraft Bedrock"
description: "Các lớp giao tiếp và cách đọc thông tin phiên bản của giao thức Bedrock."
category: technology
topics: [minecraft, bedrock, protocol, networking]
translationKey: bedrock-protocol
order: 22
---

## Phạm vi của giao thức Bedrock

Giao thức Bedrock quy định cách hai đầu trao đổi thông điệp để thiết lập phiên và cập nhật trạng thái trò chơi. Để tra một packet, cần biết phiên bản protocol, chiều truyền và giai đoạn phiên. Tên game người chơi thấy chỉ là một phần ngữ cảnh. Cùng một tên packet có thể có bố cục khác qua các revision.

Trang này dùng baseline 1.26.70, protocol 2259 của bản rà BES. Đây là mốc tài liệu đã ghim, không phải khẳng định đây luôn là bản mới nhất. [Bản rà protocol](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/protocol-1.26.70.md) ghi nguồn chính thức và các bất đồng đã xử lý.

## Các lớp và trách nhiệm

Transport cung cấp đường truyền cho dữ liệu của thư viện. Trên đường RakNet, thông điệp có thể được chia thành datagram rồi ghép lại. Lớp Bedrock xử lý batch theo trạng thái nén và mã hóa của phiên, tách packet và đưa payload cho codec. Codec chuyển byte thành trường có kiểu.

Khi phân tích, ghi ranh giới của dữ liệu. Datagram có header transport, packet có header Bedrock, còn cây decoded là cách diễn giải. Một blob không ghi representation không đủ để xác định byte đầu có phải ID packet hay không. [Hợp đồng capture](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md) nêu các biểu diễn được lưu.

## Phiên và hai phía proxy

Một proxy kết thúc kết nối tạo hai phiên riêng. Client phía dưới và server phía trên có trạng thái thương lượng độc lập. Packet đọc ở một phía có thể được chuyển tiếp sang phía kia sau khi xử lý. Không gộp hai connection ID chỉ vì sự kiện gần nhau.

Nếu cần giải thích lỗi khởi tạo, xác định phía nào đã hoàn tất mốc nào. Một phiên upstream đã nhận gói không có nghĩa downstream đã áp dụng. Khi transfer tạo hop mới, ghi định danh và mốc riêng cho hop ấy.

## Metadata phiên bản

Game version là chuỗi phiên bản phục vụ metadata. Protocol number chọn bố cục wire. Revision codec xác định implementation cụ thể. Ba giá trị nên được ghi cùng nhau trong báo cáo. Một sửa lỗi codec có thể không đổi protocol, còn một bản game có thể chỉ đổi metadata.

Lệnh version của binary BES cho biết mốc được biên dịch. Khi tái hiện, lưu cả commit của binary. Nếu chỉ ghi tên phiên bản, hai build có patch khác nhau có thể trông như cùng một chương trình.

## Thương lượng và trạng thái

Phiên không bắt đầu ở trạng thái đã đăng nhập. Quá trình có thể gồm thiết lập transport, thương lượng tham số, xác thực, trao đổi gói và khởi tạo world. Thứ tự chi tiết phụ thuộc phiên bản và đường kết nối. Một packet hợp lệ về byte vẫn có thể không phù hợp với trạng thái hiện tại.

Để kiểm tra, ghi mốc trước và sau packet. Nếu lỗi xuất hiện trước khi có NetworkSettings, đừng bắt đầu bằng giả thuyết chunk. Nếu đã tới spawn nhưng giao diện chưa hiển thị đúng, một client giao thức không đủ để xác nhận phần render của client game.

## Packet pool và chiều truyền

Một ID được ánh xạ tới kiểu thông qua pool của phiên bản và chiều. Tên kiểu không quyết định mọi trường hợp. Khi gặp ID chưa biết, giữ payload và ngữ cảnh thay vì ép vào kiểu cũ. Một packet bị bỏ khỏi pool ở phiên bản mới có thể vẫn xuất hiện trong capture cũ.

Ví dụ ID 166 và 167 được bản rà 2259 ghi là bỏ đăng ký cũ. Bộ đọc 2225 và 2259 có thể chọn khác nhau cho cùng ID. Điều này là lý do cần chọn codec theo phiên, không theo phiên bản mới nhất đang cài.

## Trường có điều kiện

Một trường tùy chọn cần phân biệt vắng mặt và có mặt với giá trị mặc định. Nếu mô hình chỉ lưu giá trị, writer có thể không biết có cần phát cờ hiện diện. Với cấu trúc lồng nhau, từng trường con cũng có thể có cờ riêng.

Transfer trong bản rà 2259 có tùy chọn giao diện loading screen. Khi kiểm tra, dùng fixture không có cấu trúc, có cấu trúc nhưng thiếu trường con và có trường con rõ ràng. Kiểm tra cả byte tiêu thụ và giá trị. Round trip từ cùng writer không đủ phát hiện hai phía cùng bỏ trường.

## Thay đổi kiểu mà không đổi độ dài

ResourcePackStack chuyển một cờ editor pack sang bitset. Một byte vẫn có thể chứa nhiều tổ hợp. Chuyển mọi giá trị khác không thành true làm mất các bit khác. Với fixture, kiểm tra giá trị nhiều bit bật và xác nhận writer giữ nguyên byte theo hợp đồng.

Một field enum cũng có thể được mã hóa bằng chuỗi thay vì số thứ tự trong ngôn ngữ. Đọc định nghĩa wire trước khi dùng giá trị enum nội bộ. Khi gặp giá trị chưa biết, ghi lại dữ liệu gốc và trạng thái reader theo hợp đồng của codec.

## Đọc NetworkSettings

Trong bản rà 2259, NetworkSettings có thêm một uint8 sau client throttle scalar. Các giá trị được ghi là Default 0, Fast 1 và Balanced 2. Reader cũ có thể bỏ lại byte, writer cũ có thể không phát nó. Một test chỉ nhìn đối tượng trả về dễ bỏ sót.

Tạo fixture có byte cuối và fixture cắt trước byte ấy. Kiểm tra giá trị, độ dài tiêu thụ và lỗi thiếu dữ liệu. Nếu writer cùng reader đều thiếu trường, round trip nội bộ vẫn có thể qua. Đối chiếu với định nghĩa phiên bản và implementation độc lập.

## Mã hóa và nén theo trạng thái

Các byte ở transport có thể còn nén hoặc mã hóa tùy trạng thái phiên. Hook packet sau bước xử lý cho thấy một biểu diễn khác. Không so kích thước hai ranh giới như cùng một đơn vị. Một batch có thể chứa nhiều packet.

Khi cần đo lưu lượng, chọn lớp và chiều cụ thể. Nếu chỉ có application batch sau ghép RakNet, không suy ra số datagram UDP. Chế độ quan sát socket tùy chọn có hợp đồng riêng. [Quyết định datagram](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0023-raknet-datagrams.md) ghi giới hạn đó.

## Sự kiện và thứ tự

Capture dùng sequence để xác định thứ tự đã ghi. UTC hỗ trợ đối chiếu log ngoài. Elapsed monotonic hỗ trợ đo khoảng trong tiến trình. Nanosecond được lưu dạng chuỗi thập phân để tránh mất chính xác ở môi trường số giới hạn.

Một timestamp bằng nhau không làm hai sự kiện đồng nhất. Khi có parent sequence, dùng nó theo quan hệ mà producer đã xác nhận. Nếu không có parent, liên hệ theo thời gian chỉ là suy luận cần ghi rõ. Không tự sắp lại cả stream theo đồng hồ.

## Quy trình đọc một packet lạ

Đầu tiên xác nhận schema capture, protocol và direction. Tiếp theo xác định blob chứa body hay cả header theo producer. Dùng codec đúng phiên bản để đọc, ghi số byte đã tiêu thụ và phần còn lại. Giữ nguyên byte nếu không giải được.

Nếu lỗi ở trường cuối, xem lại offset đầu tiên khác với nguồn đối chiếu. Một length prefix đọc sai có thể làm mọi trường sau lệch. Tạo fixture tối thiểu có giá trị khác nhau ở các trường để nhận ra đảo thứ tự. Không đưa dữ liệu tài khoản vào fixture công khai.

## Đối chiếu nguồn

Định nghĩa Mojang là nguồn schema được công bố. gophertunnel và Cloudburst là các implementation có thể dùng để đối chiếu. Kiểm tra revision và nguồn sinh mã trước khi gọi hai kết quả là độc lập. Capture thực tế chỉ xác nhận những giá trị đã xuất hiện trong phiên ấy.

Bản rà 1.26.70 ghi một bất đồng giữa ghi chú và bảng packet về ID MusicPlaybackFailure. Quyết định chọn 365 dựa trên schema packet cụ thể cùng hai codec. Ghi cả bất đồng giúp người sau biết vì sao không lấy số trong câu mô tả.

## Khi nào một claim được xác nhận

Một claim về ID cần nguồn ID và pool. Claim về thứ tự trường cần fixture có thể phân biệt các bố cục. Claim về hành vi phiên cần quan sát trạng thái tương ứng. Không dùng một loại bằng chứng thay tất cả.

Nếu thiếu mẫu thực tế, ghi đã đối chiếu schema và chưa kiểm thử live. Nếu chỉ có một server, ghi server và revision đã thử. Bài kiểm thử tới spawn không xác nhận gameplay sau spawn.

## Thay đổi codec an toàn

Lập bảng ID thêm, bỏ và sửa. Với mỗi trường, ghi kiểu, thứ tự, điều kiện có mặt và nguồn. Kiểm tra fixture đọc, ghi, input bị cắt và giá trị biên. Giữ unknown cho dữ liệu không hỗ trợ theo hợp đồng.

Khi nâng thư viện, kiểm kê patch quan sát địa phương. Một codec mới có thể đúng serialization nhưng bỏ hook capture. Chạy kiểm tra tích hợp cho raw, decoded và lỗi. [Quy trình cập nhật](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/protocol-updates.md) ghi các bước đối chiếu.

## Ví dụ phân tích một sai lệch

Giả sử reader A đọc xong một cấu trúc và còn một byte, reader B đọc hết. Trước hết kiểm tra cả hai có cùng input và cùng ranh giới. Nếu B đã bỏ header trước khi đọc, số byte chưa thể so trực tiếp. Nếu input giống nhau, so các lần đọc theo offset.

Nếu byte dư là trường mới theo schema, thêm fixture cho trường ấy. Nếu không có nguồn xác định, giữ vùng chưa giải thích. Một byte dư không tự chứng minh server gửi sai. Báo cáo cần nêu phiên bản, ID và vị trí đọc đầu tiên khác nhau.

## Bàn giao cho agent

Giao câu hỏi cụ thể, nguồn ghim và phạm vi được phép sửa. Yêu cầu ghi input hash, phiên bản, chiều, sequence, byte tiêu thụ và kết quả test. Tách điều đã quan sát khỏi suy luận về nguyên nhân.

Nếu câu hỏi cần dữ liệu phía server chưa có, nêu bằng chứng còn thiếu. Không phát lại packet hay thử đích không được phép để lấp chỗ trống. Một fixture tổng hợp phù hợp thường đủ kiểm tra codec cục bộ.

## Giới hạn tra cứu

Trang này mô tả cách đọc baseline đã ghim và quy trình kiểm tra. Định nghĩa preview có thể khác stable. Các số liệu phiên bản là dữ kiện lịch sử của bản rà, cần đối chiếu lại khi chọn baseline mới.

Khi mở capture cũ, giữ metadata cũ và tạo bản decoded dẫn xuất với revision mới nếu cần. Không ghi đè byte gốc. Các khác biệt diễn giải sau này cần có đường truy về dữ liệu ban đầu.
## Bảng các mốc cần lưu

Một báo cáo khởi tạo có thể lưu các mốc transport mở, tham số được thương lượng, xác thực hoàn tất, gói được xử lý, spawn và đóng. Mỗi mốc cần nguồn xác nhận riêng. Ví dụ có lời mời gói chỉ chứng minh server đã gửi danh sách. Có archive trên đĩa chứng minh bộ ghi đã lưu byte theo hợp đồng lưu, chưa chứng minh client đã áp dụng.

Nếu một mốc không xuất hiện, kiểm tra bộ ghi có quan sát được nó không. Một phiên packs-only không có mục tiêu spawn. Một capture bắt đầu giữa phiên có thể không ghi được khởi tạo. Dùng trạng thái không áp dụng hoặc chưa biết khi phù hợp. Chỉ gọi thất bại khi điều kiện kiểm tra và phạm vi quan sát đủ.

## Định danh packet và định danh sự kiện

Packet ID chọn loại thông điệp trong ngữ cảnh codec. Sequence chọn một lần quan sát cụ thể trong capture. Hai packet cùng ID có thể mang nội dung khác. Hai sự kiện ở hai lớp có thể mô tả cùng nội dung logic. Khi đếm lượt xuất hiện, xác định rõ đang đếm ID, sự kiện raw hay bản decoded.

Một báo cáo lỗi có thể ghi ID và sequence cùng direction, connection và revision. Nếu có parent sequence, kiểm tra nó trỏ về đúng sự kiện. Nếu không có liên kết, mô tả quan hệ theo thời gian như suy luận. Không lấy hai dòng liền nhau làm cặp request và response mặc định.

## Bảng đối chiếu trường

Với mỗi trường, ghi kiểu wire, thứ tự, điều kiện hiện diện và nguồn. Ví dụ trường chuỗi có thể có tiền tố độ dài, nên độ dài byte không bằng số ký tự Unicode. Dùng reader tương ứng để xác định số byte tiêu thụ. Không suy offset từ số ký tự trong JSON hiển thị.

Với một danh sách, cần ghi cách mã hóa số phần tử và giới hạn trước cấp phát. Kiểm tra danh sách rỗng, một phần tử và nhiều phần tử. Nếu có trường sau danh sách, thử cả ba kích thước để phát hiện reader dùng offset cố định. Với đầu vào bị cắt, xác nhận lỗi xuất hiện tại thao tác cần byte còn thiếu.

## Phân biệt định nghĩa và triển khai

Schema công bố mô tả layout; implementation có thể thêm hành vi hỗ trợ kết nối. Một lựa chọn như bỏ tải một số gói không tự là quy tắc wire. Bản rà 1.26.70 đã loại một thay đổi danh sách miễn tải khỏi phần port protocol vì nó thay đổi hành vi ngoài schema.

Khi đọc code thư viện, tách đăng ký ID, serialize và chính sách phiên. Một thay đổi trong một phần không chứng minh hai phần còn lại cần đổi. Ghi quyết định và lý do cho từng phần. Điều này giúp tránh vô tình nhập các hành vi không thuộc phạm vi cập nhật codec.

## Kiểm tra hai nguồn bất đồng

Bản rà ghi chú nhà phát triển và trang schema cụ thể có ID khác nhau cho MusicPlaybackFailure. Trang cụ thể cùng hai codec chọn 365, trong khi ghi chú có số 364. Bản rà chọn 365 và giữ bất đồng để người đọc kiểm tra. Một số 364 đã thuộc packet khác trong bảng release ấy.

Khi gặp bất đồng tương tự, xác định phạm vi release và nguồn sinh. Đối chiếu bảng ID với serializer và hướng truyền. Nếu vẫn chưa đủ, giữ claim chưa xác nhận. Tránh sửa toàn bộ pool theo một câu mô tả khi nguồn cấu trúc nói khác.

## Bài thử lựa chọn phiên bản

Tạo fixture cũ và mới có cùng tên packet nhưng khác một trường. Đọc mỗi mẫu bằng reader tương ứng, rồi ghi giá trị và số byte còn lại. Sau đó cho reader cũ đọc mẫu mới như một ca chẩn đoán. Kết quả có thể là lỗi hoặc còn byte. Không yêu cầu reader cũ hiểu dữ liệu mới.

Nếu reader cũ trả đối tượng thành công, kiểm tra phần còn dư trước khi coi là tương thích. Nếu reader mới và writer mới cùng bỏ một trường, round trip của chúng vẫn có thể qua. Một fixture độc lập dựa trên schema hoặc implementation khác giúp phát hiện lỗi chung ấy.

## Từ byte tới trạng thái ứng dụng

Packet được parse đúng không xác nhận ứng dụng đã áp dụng nó. Một thông điệp có thể đến khi phiên chưa đạt trạng thái cần thiết. Khi kiểm tra, giữ cả trạng thái trước, thông điệp và mốc sau. Nếu chỉ thấy write ở proxy, kết luận giới hạn ở điểm write đó.

Ví dụ một Transfer có thể yêu cầu mở kết nối mới. Packet được đọc đúng cho biết đích được thông báo. Muốn nói chuyển đích thành công, cần bằng chứng kết nối và mốc được yêu cầu ở hop mới. Khi dừng theo cấu hình, ghi dừng theo cấu hình thay vì lỗi giao thức.

## Mẫu hồ sơ cho một claim

Một hồ sơ tối thiểu gồm protocol, revision codec, packet ID, direction, representation, nguồn định nghĩa và fixture. Thêm kết quả đọc ghi, byte tiêu thụ và trạng thái với input bị cắt. Nếu có phiên live, ghi phạm vi và mốc đã quan sát riêng.

Agent nên giữ các claim chưa kiểm tra trong danh sách riêng. Một fixture qua không biến mọi nhánh tùy chọn thành đã xác nhận. Khi cập nhật tài liệu, ghi chính xác nhánh mới đã thử để người sau biết phần nào còn cần kiểm tra.

## Bảng ID của baseline

Bản rà 2259 liệt kê các ID mới 361 đến 367 và loại đăng ký cũ 166, 167. Các ID mới gồm Chat, nhóm phát nhạc, yêu cầu hiển thị giáp và mở đóng virtual container. Khi lập bảng tra, thêm direction và kiểu cụ thể theo nguồn. Không suy ra direction chỉ từ tên tiếng Anh của packet.

Với một ID không còn đăng ký, giữ dữ liệu unknown ở baseline mới. Nếu đọc capture cũ, dùng bảng của phiên cũ. Một file có ID 166 không tự chứng minh nó là packet bị xóa hay dữ liệu hỏng. Metadata phiên và nguồn byte quyết định cách diễn giải.

## Kiểm tra chuỗi trường biến độ dài

TextPacket có biến thể MessageAndParams mà bản rà ghi thêm cờ Queue sau danh sách tham số. Vị trí cờ phụ thuộc số phần tử và độ dài chuỗi. Reader không thể dùng offset cố định. Thử danh sách rỗng và hai chuỗi khác nhau, kiểm tra cờ true lẫn false và số byte tiêu thụ.

Nếu cắt ngay trước cờ bắt buộc, reader cần báo thiếu dữ liệu theo hợp đồng. Một writer và reader cùng bỏ cờ có thể tự round trip thành công. Fixture độc lập giúp phát hiện lỗi chung đó. Đối chiếu kiểu và thứ tự với schema packet cụ thể.

## Kiểu dữ liệu và giá trị hiển thị

Một enum trong chương trình có thể được ghi dưới dạng chuỗi trên dây. Giá trị số nội bộ không nhất thiết là giá trị wire. Với nhánh chuỗi của ClientboundAttributeLayerSync, bản rà ghi giá trị và operation dạng chuỗi. Dùng hai chuỗi khác nhau trong fixture để phát hiện đảo vị trí.

Nếu JSON hiển thị tên đẹp nhưng writer phát số thứ tự enum, phép so JSON sẽ không phát hiện. So byte theo hợp đồng và đọc lại bằng implementation độc lập. Với nhãn chưa biết, giữ giá trị gốc và hành vi reader thực tế.

## Kiểm tra một packet trong ngữ cảnh phiên

Một packet có thể đúng ID và layout nhưng đến sai trạng thái. Bài thử phiên cần xác định trạng thái trước và mốc sau. Ví dụ một lời mời gói không tương đương xác nhận hoàn tất gói. Với transfer, theo dõi kết nối mới nếu phạm vi thử cho phép.

Khi cần phân biệt lỗi decode và lỗi trạng thái, giữ byte raw và kết quả reader riêng. Nếu raw được chuyển tiếp dù decoded lỗi, ghi đúng điều đã thấy ở bridge. Không suy ra ứng dụng đích đã xử lý. Một báo cáo tốt nêu mốc xác nhận còn thiếu và fixture có thể kiểm tra riêng.

## Những gì bảng protocol không cho biết

Bảng ID không mô tả toàn bộ chính sách server, tài khoản, resource pack hay trạng thái thế giới. Hai server cùng protocol có thể dùng nhánh tùy chọn khác nhau. Khi so hai phiên, ghi route và cấu hình trước khi gán khác biệt cho layout.

Một packet lạ có thể là dữ liệu của revision khác, một biến thể chưa hỗ trợ hoặc input không hợp lệ. Giữ ngữ cảnh và byte. Chọn kết luận hẹp nhất phù hợp bằng chứng, rồi kiểm tra nguồn phiên bản tương ứng.
