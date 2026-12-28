---
kind: blog
title: "Khi một bản cập nhật Bedrock thay đổi giao thức"
description: "Đợt đối chiếu 1.26.70 cho thấy vì sao cần theo dõi schema, codec và kiểm thử cùng nhau."
category: technology
topics: [minecraft, bedrock, protocol, testing]
translationKey: protocol-update
path: /posts/khi-mot-ban-cap-nhat-bedrock-thay-doi-giao-thuc/
date: "2026-12-27"
order: 24
---

## Một bản phát hành đổi những gì

Trong lần đối chiếu Bedrock 1.26.70, mốc được chọn chuyển từ protocol 2225 sang 2259. Báo cáo của BES ghi 35 mục packet thay đổi trong changelog ổn định, gồm bảy thêm, hai bỏ và 26 sửa. Con số này là số mục trong bản đối chiếu, không phải số lỗi của server. Một thay đổi một byte ở cuối packet cũng đủ làm reader cũ mất đồng bộ. [Báo cáo 1.26.70](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/protocol-1.26.70.md) ghi nguồn và quyết định cho từng nhóm thay đổi.

Điểm bắt đầu của mình là phân biệt phiên bản game, số protocol và revision codec. Phiên bản game phục vụ người dùng và metadata đăng nhập. Số protocol chọn bố cục trên dây. Revision codec xác định implementation cụ thể của bố cục ấy. Hai bản game có thể dùng cùng protocol nhưng khác metadata. Một bản cập nhật thư viện có thể sửa lỗi codec mà không đổi số protocol. Ghi một trong ba sẽ làm kết quả khó lặp lại.

## Đọc nguồn theo mức độ chứng minh

Release schema của Mojang cho biết định nghĩa công bố ở mốc cụ thể. Codec Go và Java cho biết hai implementation đã diễn giải định nghĩa thế nào. Capture thực tế cho biết một phiên đã trao đổi những gì. Không nên đếm một fork và upstream như hai nguồn độc lập. Nếu hai nguồn cùng sinh từ một schema, sự đồng ý của chúng chưa phải hai xác nhận độc lập.

Mình lưu URL, commit, phiên bản protocol và loại bằng chứng cho mỗi thay đổi. Khi hai nguồn bất đồng, ghi chính xác trường nào khác, byte nào bị ảnh hưởng và vì sao chọn cách đọc. Nếu chưa có mẫu thực tế, trạng thái vẫn là đối chiếu định nghĩa. Một lần chạy thành công với server cụ thể không biến hành vi tùy chọn của server ấy thành yêu cầu của giao thức. [Quy trình cập nhật](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/protocol-updates.md) nêu các yêu cầu về bằng chứng.

## NetworkSettings và một byte ở cuối

Ở protocol 2259, NetworkSettings có thêm một uint8 sau client throttle scalar. Báo cáo ghi các giá trị Default bằng 0, Fast bằng 1 và Balanced bằng 2. Reader cũ có thể đọc hết những trường nó biết rồi để dư một byte. Writer cũ có thể phát packet thiếu byte bắt buộc. Cả hai có thể không lộ lỗi ở một bài thử chỉ kiểm tra kiểu đối tượng.

Bài thử nên có fixture byte độc lập với writer đang kiểm tra. Đọc fixture, kiểm tra giá trị trường mới và số byte còn lại. Sau đó ghi từng giá trị đã biết và so với fixture tương ứng. Thử đầu vào bị cắt trước byte cuối để xác nhận reader báo thiếu dữ liệu. Không tự suy ra ý nghĩa của giá trị ngoài tập đã biết nếu nguồn chưa giải thích.

## Boolean và bitset không thay thế nhau

ResourcePackStack đổi cờ include editor pack từ boolean sang bitset loại editor pack. Hai kiểu có thể cùng chiếm một byte nhưng nghĩa khác nhau. Boolean chỉ giữ được hai trạng thái. Nếu ép mọi giá trị khác 0 thành true, writer có thể làm mất các bit chưa được biểu diễn. Một phép thử với giá trị 0 và 1 vẫn có thể qua trong khi các tổ hợp khác bị mất.

Để kiểm tra, dùng các byte có nhiều bit bật trong fixture tổng hợp và yêu cầu giữ nguyên khi round trip. Chỉ gán tên cho bit mà nguồn xác nhận. Nếu hệ thống cần hiển thị ý nghĩa, giữ cả giá trị thô và phần diễn giải. Nhờ vậy một phiên bản sau có thể hiểu bit mới mà không cần đoán lại dữ liệu cũ.

## Trường tùy chọn có nhiều trạng thái

Transfer có thể thêm tùy chọn giao diện loading screen, với các giá trị con có tính tùy chọn riêng. Vắng cả cấu trúc, có cấu trúc nhưng thiếu trường con và có trường con bằng giá trị mặc định là các trường hợp cần phân biệt. Nếu mô hình dữ liệu gộp chúng, writer không thể tái tạo đúng ý nghĩa đã đọc.

Bắt đầu bằng ma trận fixture nhỏ. Một hàng không có cấu trúc, một hàng có cấu trúc nhưng trường con vắng, một hàng có giá trị rõ ràng. Với mỗi hàng, kiểm tra cờ hiện diện, giá trị và số byte đã đọc. Nếu đường chuyển tiếp sửa đích transfer, kiểm tra riêng phần đích được phép đổi và các tùy chọn phải giữ. Không coi một lần serialize thành công là bằng chứng routing đã chạy đúng.

## ID mới và ID bị bỏ

Bản đối chiếu liệt kê các ID mới từ 361 đến 367, gồm Chat và các packet liên quan phát nhạc, hiển thị giáp và virtual container. Hai ID 166 và 167 bị bỏ khỏi đăng ký cũ. Khi cập nhật pool, cần kiểm tra chiều truyền phù hợp. Một ID tồn tại trong một phiên bản không bảo đảm nó hợp lệ ở mọi hướng hay mọi phiên bản.

Khi một ID bị bỏ, giữ byte chưa hiểu dưới dạng unknown thay vì giải mã bằng kiểu cũ. Fixture cho trường hợp này cần chứng minh bộ đọc không vô tình chọn serializer cũ. Với ID mới, kiểm tra cả đăng ký và bố cục. Chỉ thêm tên vào bảng ID không chứng minh codec đã xử lý payload.

## Thay đổi trong union và chuỗi

ClientboundAttributeLayerSync thêm biến thể giá trị chuỗi. Nghiên cứu ghi cả các chuỗi value và override ở phần operation. Một union cần đọc discriminator trước khi chọn nhánh. Nếu reader chọn sai nhánh, độ dài phần sau có thể bị hiểu sai và lỗi xuất hiện ở một trường cách xa nguyên nhân.

Tạo fixture cho nhánh cũ và nhánh mới, rồi so độ dài tiêu thụ. Nếu operation là enum được serialize như chuỗi, kiểm tra chính xác chuỗi trên dây. Không thay nó bằng số thứ tự enum trong ngôn ngữ lập trình. Nếu gặp nhãn lạ, giữ dữ liệu gốc và báo rõ giới hạn của reader.

## Metadata không phải thay đổi wire

Các mốc 1.26.62 và 1.26.66 được tài liệu BES ghi là mở rộng metadata với protocol 2225 không đổi. Trong trường hợp như vậy, thay phiên bản quảng bá không tự đòi thay bố cục packet. Ngược lại, khi protocol đổi lên 2259, chỉ sửa chuỗi phiên bản sẽ tạo một client tự nhận mốc mới nhưng vẫn ghi byte theo mốc cũ.

Bảng thay đổi nên có hai cột riêng cho metadata và wire. Kiểm tra đăng nhập có thể cần metadata đúng ngay cả khi codec không đổi. Kiểm tra serializer cần fixture thể hiện trường mới. Một bài thử chỉ đọc lệnh version sẽ không phát hiện thiếu trường ở packet.

## Giữ bản ghi cũ đọc được

Capture v1 giữ schema riêng với version protocol. Điều này cho phép cập nhật codec mà không phải thay toàn bộ định dạng lưu. Khi đọc capture cũ, dùng metadata phiên để chọn cách giải thích. Nếu tạo bản giải mã mới, ghi revision codec mới và giữ tham chiếu tới byte gốc. Không ghi đè kết quả cũ rồi làm mất dấu việc diễn giải đã thay đổi.

Nếu bộ đọc mới phát hiện byte dư, báo cáo cần phân biệt dữ liệu gốc hỏng với giới hạn codec trước đó. Đọc lại fixture bằng hai revision có thể giúp khoanh vùng. Sự khác biệt trong JSON không tự chứng minh byte trên dây đã đổi. [Hợp đồng capture](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md) mô tả các biểu diễn và trạng thái lỗi.

## Một quy trình kiểm tra trước khi cập nhật

Trước hết chốt baseline, nguồn chính thức và hai implementation có xuất xứ khác nhau khi có thể. Lập bảng các claim riêng cho ID, trường, thứ tự, kiểu và điều kiện hiện diện. Mỗi claim cần nguồn và một phép thử có thể thất bại. Nếu nguồn chỉ là bản preview, giữ nó ngoài baseline ổn định cho đến khi có quyết định rõ.

Sau khi sửa codec, chạy fixture đọc và ghi, kiểm tra byte dư và thử đầu vào bị cắt. Chạy các bài thử tương thích của đường liên quan. Khi cần kiểm tra phiên thật, dùng đích được phép và ghi revision binary, server, route cùng mốc dừng. Không suy ra hỗ trợ toàn bộ server từ một phiên tới spawn.

## Khi các nguồn bất đồng

Giả sử schema ghi một trường ở cuối nhưng một codec đặt nó trước danh sách. Đừng chọn theo số lượng repository có cùng cách viết. Xác định chúng có cùng nguồn sinh mã hay không. Đối chiếu fixture, lịch sử revision và capture được phép. Nếu chưa giải quyết, giữ claim ở trạng thái chưa xác nhận và bảo toàn byte gốc.

Một báo cáo tốt chỉ ra điểm khác đầu tiên và hệ quả đối với các trường sau. Nó cũng nêu điều gì sẽ thay đổi quyết định hiện tại. Nếu một capture duy nhất cho thấy giá trị mặc định, nó có thể không phân biệt được hai cách bố trí. Cần fixture có giá trị khác hoặc một quan sát phù hợp hơn.

## Bàn giao cho agent

Giao cho agent một tập claim có nguồn ghim, baseline và giới hạn được sửa. Yêu cầu agent báo file thay đổi, fixture, lệnh thử và kết quả thực tế. Phân biệt test cục bộ, phân tích schema và kiểm thử live. Khi thiếu tài khoản hoặc đích được phép, ghi kiểm thử live chưa thực hiện.

Cuối cùng giữ nguyên các patch cục bộ cần thiết khi cập nhật thư viện. Một lần thay dependency có thể xóa hook quan sát mà test serializer không kiểm tra. Đối chiếu manifest patch, chạy bài thử capture và xác nhận các ranh giới byte còn được ghi đúng. Không gắn nhãn hoàn tất chỉ vì build qua.
## Bảng thay đổi nên chứa những gì

Với NetworkSettings, một hàng trong bảng có thể ghi packet ID 143, protocol 2259, vị trí sau client throttle scalar, kiểu uint8 và ba giá trị đã được nguồn đối chiếu. Nguồn chính là định nghĩa Mojang ở release đã ghim. Hai codec cung cấp cách serialize tương ứng. Bảng cần ghi rõ phiên bản trước không có byte ấy, cùng test phát hiện thiếu và thừa byte. Nếu một nguồn chỉ ghi tên trường mà không ghi kiểu, không dùng riêng nó để quyết định kích thước.

Với ResourcePackStack, thông tin quan trọng lại là chuyển từ boolean sang bitset. Bảng phải chỉ ra các bit được nguồn định nghĩa và cách giữ các bit còn lại. Cùng một độ dài không có nghĩa cùng hợp đồng. Một bài thử chỉ dùng giá trị 0 và 1 không phân biệt được hai mô hình. Đưa giá trị tổng hợp có nhiều bit vào fixture và kiểm tra byte sau ghi.

## Tách lỗi bố cục khỏi lỗi đăng ký

Một packet mới có thể được đăng ký đúng ID nhưng serializer chưa đúng. Ngược lại, serializer có thể đọc đúng khi gọi trực tiếp nhưng pool chọn nhầm kiểu theo direction. Kiểm tra tầng đầu bằng tra cứu ID và hướng, tầng sau bằng fixture đọc ghi. Với ID đã bỏ, kiểm tra hành vi unknown và khả năng giữ byte. Nếu chỉ chạy một bài thử round trip trên kiểu đã dựng sẵn, lỗi đăng ký sẽ không xuất hiện.

Ví dụ một fixture có ID 166 ở baseline 2259. Theo bản đối chiếu, loại cũ đã bị bỏ đăng ký. Bài thử cần xác nhận bộ đọc không trả đối tượng AddVolumeEntity cũ. Điều này không khẳng định mọi byte mang ID ấy là một packet hợp lệ ở phiên bản khác. Nó chỉ xác nhận lựa chọn pool của baseline hiện tại.

## Kiểm tra trường nằm sau một danh sách

Ở TextPacket, biến thể MessageAndParams thêm cờ Queue sau danh sách tham số. Danh sách rỗng và danh sách có nhiều phần tử làm vị trí cờ khác nhau. Dùng hai fixture để phát hiện reader đọc cờ ở offset cố định. Thử cả true và false, đồng thời kiểm tra byte cuối đã được tiêu thụ. Nếu writer và reader cùng quên cờ, round trip giữa chúng vẫn có thể qua.

Khi cắt fixture ngay trước cờ, reader cần báo thiếu dữ liệu theo hợp đồng của phiên bản đó. Nếu reader lặng lẽ dùng false mặc định, bài thử có thể che packet bị cắt. Ghi rõ khi nào trường bắt buộc và khi nào thực sự tùy chọn. Hai trường hợp ấy không thể dùng cùng một quy tắc xử lý EOF.

## Kiểm tra union có chuỗi

Với nhánh chuỗi của ClientboundAttributeLayerSync, bản rà ghi các giá trị value và override. Một fixture nên dùng chuỗi khác rỗng và khác nhau để dễ phát hiện đảo vị trí. Kiểm tra nhánh discriminator trước khi kiểm tra chuỗi. Nếu reader chọn nhầm nhánh số, lỗi độ dài có thể xuất hiện ở vị trí tiếp theo và làm người sửa code nhắm sai trường.

Nếu operation được mã hóa dưới dạng chuỗi, fixture phải giữ đúng chuỗi theo nguồn. Tên enum trong Go hay Java có thể khác cách viết trên dây. Hãy kiểm tra một nhãn không biết theo hành vi được quy định của reader. Nếu hợp đồng chưa rõ, ghi câu hỏi thay vì tự gán nhãn ấy vào giá trị mặc định.

## So hai phiên bản bằng cùng một đầu vào

Tạo một fixture cho layout cũ và một fixture cho layout mới. Chạy reader tương ứng trên từng mẫu để kiểm tra giá trị và độ dài tiêu thụ. Sau đó cố ý đưa mẫu mới vào reader cũ trong bài thử chẩn đoán. Kết quả có thể là lỗi, byte dư hoặc một đối tượng thiếu trường. Mục đích là nhận diện dấu hiệu lệch phiên bản, không yêu cầu reader cũ hiểu protocol mới.

Một bảng kết quả nên ghi nguồn fixture, revision reader, số byte đầu vào, số byte đã đọc và trạng thái. Nếu reader cũ trả thành công nhưng còn byte, ghi cả hai dữ kiện. Khi triển khai, có thể dùng kiểm tra tiêu thụ đầy đủ ở những nơi hợp đồng yêu cầu. Đừng áp dụng máy móc cho container còn dữ liệu của packet kế tiếp.

## Giữ hook quan sát khi thay dependency

BES dùng một composite codec có các patch địa phương. Nâng dependency cần kiểm kê patch trước khi thay mã. Với mỗi patch, ghi mục đích, đường code và bài thử bảo vệ. Một serializer upstream mới có thể đúng layout nhưng không gọi hook ghi capture của dự án. Bài thử codec đơn lẻ không phát hiện mất quan sát ấy.

Sau khi cập nhật, chạy đường tích hợp với fixture do mình tạo. Kiểm tra sự kiện raw, decoded và lỗi khi thích hợp. So representation và ngữ cảnh kết nối với hợp đồng capture. Nếu chỉ nhìn output cuối, một hook bị mất có thể không ảnh hưởng phiên nhưng khiến điều tra sau này thiếu bằng chứng.

## Đánh giá một lần chạy live

Một phiên được phép đến spawn cung cấp bằng chứng cho đích, route, revision và thời điểm đó. Ghi mốc hoàn tất xác thực, resource pack và spawn riêng. Nếu session dừng giữa chừng, giữ báo cáo chưa hoàn tất và giai đoạn cuối đã quan sát. Không sửa metadata để biến kết quả thành đạt. Với đường có thay đổi transfer, ghi riêng đích ban đầu và hop tiếp theo.

Nếu kết quả live khác fixture, kiểm tra lại giả định của fixture trước. Có thể server chọn nhánh tùy chọn mà mẫu chưa bao phủ. Cũng có thể lỗi đến từ trạng thái kết nối trước khi packet xuất hiện. Một capture nhỏ có ngữ cảnh đầy đủ hữu ích hơn việc thu rất nhiều byte không ghi rõ giai đoạn.

## Mẫu bàn giao thay đổi

Bản bàn giao nên ghi baseline cũ và mới, nguồn schema ghim, nguồn codec, danh sách ID thay đổi và những claim còn chưa xác nhận. Với từng claim, nêu fixture và lệnh thử thực tế. Ghi riêng kiểm tra build, test cục bộ và phiên live. Nếu không có quyền chạy live, trạng thái là chưa thử và nêu điều kiện cần để thử.

Khi có bất đồng nguồn chưa giải quyết, giữ byte gốc và giới hạn đường xử lý. Người nhận cần biết phần nào có thể dùng, phần nào chỉ là giả thuyết. Một quyết định tạm thời có thể kiểm tra lại tốt hơn một nhãn hỗ trợ chung không chỉ ra điều gì đã được xác nhận.

## Một lỗi xuất hiện ở trường sau

Giả sử reader cũ đọc một danh sách có độ dài rồi cố đọc trường kế tiếp. Reader mới chèn một trường trước danh sách. Nếu byte mới tình cờ tạo ra độ dài nhỏ hợp lệ, reader cũ có thể tiếp tục rồi mới lỗi. Vị trí báo lỗi khi ấy nằm xa chỗ lệch đầu tiên. Khi debug, ghi offset trước mỗi thao tác và tìm lần đầu hai reader tiêu thụ khác nhau.

Fixture tối thiểu nên có hai phần tử khác nhau để nhận ra đảo thứ tự. Thêm danh sách rỗng và đầu vào bị cắt. Đối chiếu với schema đã ghim. Nếu chỉ có fixture do writer đang kiểm tra sinh ra, ghi rõ giới hạn độc lập của phép thử.

## Theo dõi release không tự cập nhật codec

Tài liệu BES mô tả watcher báo khi release schema thay đổi. Báo cáo là tín hiệu cần rà. Một tag mới có thể giữ nguyên protocol hoặc chỉ thay metadata. Khi nhận thông báo, xác nhận tag không phải preview nếu mục tiêu là stable. Mở đúng commit, so schema và ghi giá trị protocol thực rồi mới xác định claim cần sửa.

Không để issue tự động biến thành thay đổi serializer chưa có kiểm thử. Một lần cập nhật dependency cũng cần kiểm kê patch quan sát. Chạy đường tích hợp để xác nhận raw, decoded và lỗi vẫn được ghi ở đúng ranh giới.

## Phạm vi của kết luận

Bộ fixture qua hết chứng minh các trường hợp đã chọn. Phiên live đến spawn chưa xác nhận gameplay dài hạn. Khi có khác biệt sau cập nhật, kiểm tra lần lượt input, version selection, đăng ký pool, serializer và ngữ cảnh phiên. Giữ thay đổi tách được để xác định bước nào làm kết quả đổi.

Nếu không tái hiện được, lưu điều kiện đã thử và giả thuyết còn mở. Một nhánh đặc biệt cho server có thể che một lỗi chung của codec. Trước khi thêm nhánh, tìm bằng chứng rằng hành vi thực sự đặc thù và có fixture phân biệt được hai trường hợp.

## Đọc lại quyết định sau vài tháng

Review hữu ích có ngày, revision và lý do chọn. Khi nguồn mới xuất hiện, người đọc biết quyết định cũ dựa trên thông tin nào. Nếu implementation độc lập sửa lỗi, cập nhật bảng đối chiếu và bổ sung fixture phân biệt hai cách hiểu. Giữ lịch sử để báo cáo cũ còn ngữ cảnh.

Đừng thay mọi số phiên bản trong tài liệu bằng số mới. Ví dụ lịch sử cần giữ mốc của nó. Chỉ cập nhật câu nói về baseline hiện tại sau khi đối chiếu nguồn tương ứng. Với capture cũ, metadata phiên là căn cứ chọn codec dù công cụ hiện tại đã hỗ trợ phiên bản khác.

Một fixture có giá trị mặc định thường chưa phân biệt được hai layout. Chọn thêm giá trị khác mặc định khi hợp đồng cho phép. Nếu hai layout vẫn tạo cùng kết quả, ghi rằng fixture chưa phân biệt được chúng và bổ sung trường hợp khác trước khi dùng nó làm bằng chứng.
