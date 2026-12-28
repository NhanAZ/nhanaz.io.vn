---
kind: blog
title: "Mình học được gì khi so sánh 11 công cụ Bedrock"
description: "So sánh công cụ theo phạm vi, giấy phép và bằng chứng giúp chọn việc nên làm tiếp."
category: technology
topics: [minecraft, bedrock, bes, open-source]
translationKey: tool-comparison
path: /posts/hoc-gi-khi-so-sanh-11-cong-cu-bedrock/
date: "2026-12-27"
order: 27
---

## So công cụ bằng câu hỏi nó trả lời

Một danh sách tính năng dễ làm người đọc tưởng rằng hai công cụ cùng có chữ capture thì thay được nhau. Thử đặt câu hỏi cụ thể hơn. Ta muốn xem packet khi nó đi qua proxy, tìm byte sau một phiên, quan sát socket hay tái dựng thế giới? Mỗi câu hỏi cần một điểm quan sát khác nhau. Công cụ tốt ở một điểm có thể hoàn toàn thiếu dữ liệu ở điểm khác.

Bản rà công cụ của BES ghim revision và đường file được đọc. Nó không tuyên bố đã đọc hết mọi dòng code hoặc đo hiệu năng toàn bộ dự án. [Bản đối chiếu công cụ](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/bedrock-tooling-2026-12.md) là nguồn cho các nhận xét bên dưới. Các revision lịch sử cần được kiểm tra lại khi đánh giá bản mới.

## Gateway và lọc trong phiên

bedrock-crustaceans/gateway có bộ lọc theo tên, client, hướng, ID và kích thước trong đường được rà. Đây là cách giảm nhiễu khi đang quan sát. Khi so với bộ lọc CLI của BES, cần hỏi bộ lọc chạy lúc nào và dữ liệu không khớp có còn được lưu không. Lọc màn hình và bỏ dữ liệu lúc ghi tạo hai hợp đồng rất khác.

Một phép thử so sánh có thể dùng hai packet cùng ID nhưng khác hướng. Nếu lọc theo ID trả cả hai, đó chưa phải lỗi. Thêm điều kiện hướng rồi kiểm tra chỉ còn đúng nhánh. Tiếp theo đổi trang hoặc mở lại file để biết lựa chọn có ảnh hưởng dữ liệu gốc hay chỉ phần hiển thị.

## Spyglass và góc nhìn trong client

Spyglass được rà ở đường overlay, export và thống kê. Các tính năng xem offset, đánh dấu hoặc hiển thị trong client có giá trị khi người nghiên cứu cần liên hệ packet với hành vi giao diện. Bộ xem offline trên máy khác không tự có ngữ cảnh ấy.

Khi cần tính tổng theo hướng, ghi rõ byte ở lớp nào. Một cây trường hiển thị đẹp không chứng minh mọi offset đã được đo. Nếu công cụ tô màu byte bằng vị trí reader thực, kiểm tra trường tùy chọn và phần tử cấp phát. [Nghiên cứu vị trí byte](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/wire-fields.md) ghi những giới hạn của cách đo trong BES.

## Bedrocktool và thế giới quan sát

bedrocktool có đường xử lý capture riêng và cập nhật map theo dữ liệu quan sát. Một bản xuất ảnh map không đồng nghĩa đã tái dựng đủ world. Khi đánh giá, tách định dạng input, dữ liệu chunk, thực thể và phần lưu ra đĩa.

BES có các đường xuất quan sát riêng. Nếu định nhập một định dạng khác, cần kiểm tra parser, nguồn gốc và các trường không thể chuyển. Một file mở được chỉ chứng minh container được đọc tới mức đó. Không suy ra mọi biến thể cùng tên được hỗ trợ.

## Gophertunnel là thư viện nền

gophertunnel cung cấp dialer, listener và các điểm hook packet cho Go. BES dùng adapter có patch địa phương nên không thể coi hai dự án là cùng một sản phẩm. Thư viện cung cấp các khối xây dựng; suite thêm mô hình lưu, phân tích và quy trình kiểm tra.

Nếu thay revision thư viện, hãy kiểm tra cả hook quan sát lẫn serializer. Một phiên có thể kết nối được trong khi một loại sự kiện không còn được ghi. Fixture tích hợp cần xác nhận ranh giới byte, direction và trạng thái lỗi. Đó là phép thử khác với bài thử kiểu dữ liệu thuần túy.

## PrismarineJS và hệ sinh thái JavaScript

bedrock-protocol cung cấp client và relay trong hệ JavaScript. Khả năng dùng như thư viện Node khác mục tiêu của một CLI độc lập. Khi chọn, hỏi dự án của mình cần API nhúng hay cần file capture có thể bàn giao cho người khác.

Một relay hoạt động không tự chứng minh nó có cùng cách lưu, cùng đường discovery hoặc cùng version matrix với BES. Ghim revision của đường client và relay được dùng. Nếu chỉ cần thử một integration JavaScript, việc kéo thêm toàn bộ suite có thể không cần thiết.

## Ba nhánh ProxyPass

Bản rà tách CloudburstMC/ProxyPass, Kas-tle/ProxyPass và SculkCatalystMC/ProxyPass theo revision và file. Một nhánh có định dạng lưu packet, nhánh khác có đường tải gói, nhánh khác nhấn mạnh chuyển tiếp typed. Tên chung không bảo đảm chúng có cùng định dạng hoặc cùng ngữ nghĩa.

Muốn nhập capture của một nhánh, kiểm tra magic, version và cấu trúc thật trước. Giữ dữ liệu chưa hiểu dưới dạng opaque khi hợp đồng cho phép. Không suy từ phần mở rộng file rằng mọi fork tương thích. Khi chuyển tiếp typed, kiểm tra trường có thể bị serialize lại.

## Gophertunnel-debug và lịch sử giới hạn

Công cụ debug có callback và bộ đệm giúp xem luồng ngay lúc xử lý. Bộ đệm vòng có thể ghi đè dữ liệu cũ khi đầy. Nếu cần điều tra sau phiên, điều kiện lưu giữ quan trọng ngang với khả năng hiển thị.

Một agent đọc cursor phải biết khi nào cursor hết hạn. Nếu dữ liệu cũ đã mất, trả lỗi hoặc trạng thái thiếu. Không biến phần còn lại thành lịch sử đầy đủ. Capture bền vững và callback trực tiếp phục vụ các nhu cầu khác nhau.

## MinecraftPacketDebugger và lớp RakNet

Đường xử lý RakNet cho thấy những thứ ở lớp transport mà packet ứng dụng không chứa. Khi câu hỏi là split hay ACK, cần nguồn byte tại lớp thích hợp. Không dựng lại header UDP từ cây JSON Bedrock.

BES có chế độ ghi datagram tùy chọn với giới hạn socket. Nó không phải capture toàn card mạng. So hai công cụ cần ghi điểm chặn, loại dữ liệu và điều kiện quan sát. Số lượng datagram không thể so thẳng với số packet ứng dụng.

## Wireshark và dữ liệu xuất

Wireshark cung cấp dissector và thống kê trên các lớp mạng. BES có thể xuất dữ liệu ở ranh giới đã ghi để xem lại, nhưng phần xuất đó không tự tạo header hay metadata chưa có. Định dạng tương thích công cụ xem không có nghĩa có đầy đủ capture mạng.

Khi xuất payload lớn, giữ liên kết về sequence và offset theo hợp đồng xuất. Một bản xem gồm nhiều đoạn không nên bị đếm như nhiều packet gốc. Kiểm tra giới hạn kích thước của container trước khi diễn giải kết quả.

## Một ma trận chọn công cụ

Đặt câu hỏi, lớp cần quan sát, định dạng input, cách lưu và khả năng kiểm chứng thành các cột. Ví dụ cần xem packet khi đang chạy thì overlay hoặc filter trực tiếp có thể phù hợp. Cần bàn giao sau phiên thì tính bền vững, hash và provenance quan trọng hơn.

Nếu cần đo băng thông, chọn nguồn socket phù hợp và định nghĩa header được tính. Nếu cần kiểm tra plugin, dùng môi trường mô phỏng có trạng thái cuối. Một công cụ có nhiều cột được đánh dấu vẫn có thể thiếu đúng ranh giới mà câu hỏi đòi hỏi.

## Đọc giấy phép cùng với khả năng

Bản rà ghi thông báo giấy phép ở từng revision. Giấy phép của một file hay dự án không tự cấp quyền dùng tài sản Minecraft hoặc dữ liệu server. Khi tái sử dụng mã, kiểm tra điều khoản cụ thể và nghĩa vụ phân phối. Khi chỉ đọc ý tưởng, vẫn ghi nguồn để người khác kiểm tra.

Không sao chép code từ một dự án chỉ vì nó giải quyết cùng vấn đề. Viết một implementation độc lập dựa trên hợp đồng được phép và fixture tự tạo có thể giúp tách ranh giới. Nếu cần import mã, rà giấy phép và quyết định kỹ thuật riêng.

## Cách kiểm tra một claim tương đương

Chọn một fixture nhỏ có hai hướng truyền và một trường chưa hiểu. Chạy hai công cụ ở cùng ranh giới, ghi byte đầu vào và output. Nếu một công cụ chỉ giữ cây decoded còn công cụ kia giữ raw, không thể so độ đầy đủ bằng số trường JSON.

Sau đó kiểm tra trạng thái lỗi và cách xử lý input bị cắt. Một công cụ có thể trả thành công với cảnh báo, công cụ kia dừng. Ghi điều kiện đó trong ma trận. Kết quả chỉ áp dụng cho fixture và revision đã thử.

## Bàn giao kết quả đối chiếu

Mỗi hàng nên có nguồn ghim, câu hỏi, quan sát, giới hạn và phép thử còn thiếu. Khi nguồn đổi revision, xem đường file liên quan có thực sự đổi không. Nếu không đổi, ghi bằng chứng so sánh thay vì tự cập nhật claim theo tên phiên bản.

Khi một tính năng mới được thêm, giữ các khoảng trống còn lại. Hỗ trợ xuất map không tự đồng nghĩa hỗ trợ world đầy đủ. Có filter metadata không tự đồng nghĩa tương thích toàn bộ ngữ pháp Wireshark. Ma trận hữu ích khi nó chỉ ra việc cần làm tiếp theo.
## Phân biệt bốn loại tương đương

Tương đương giao thức nghĩa là hai implementation xử lý một tập byte theo cùng hợp đồng ở phiên bản đã chọn. Tương đương workflow nghĩa là người dùng làm được cùng một công việc với đầu vào và đầu ra cần thiết. Tương đương định dạng nghĩa là một file của bên này được bên kia đọc theo đúng ngữ nghĩa. Tương đương API nghĩa là chương trình gọi có thể dùng cùng interface. Một kết quả ở loại đầu không chứng minh ba loại còn lại.

Ví dụ một thư viện đọc được packet Text đúng có thể không có chức năng tìm lại phiên sau khi tiến trình dừng. Một viewer đọc capture tốt có thể không biết mở kết nối mới. Hãy viết loại tương đương ngay trong claim. Khi cần đổi công cụ, thử đúng loại mà workflow đang phụ thuộc.

## Thiết kế fixture so bộ lọc

Tạo dữ liệu thử có hai sự kiện cùng packet ID, khác hướng và khác connection. Thêm một sự kiện không có tên decoded. Đầu tiên lọc chỉ theo ID, sau đó thêm hướng và connection. Ghi số dòng, định danh sự kiện và thứ tự trả về. Nếu bộ lọc tên bỏ unknown, xác nhận đó là hành vi được công bố hay lỗi.

Tiếp theo đóng rồi mở lại nguồn. Nếu chỉ UI đã lọc, sự kiện không khớp vẫn phải có trong nguồn. Nếu công cụ cố tình loại dữ liệu ở lúc ghi, ghi rõ phần đã mất. Với bài điều tra sau phiên, việc không thể khôi phục sự kiện bị loại có thể quan trọng hơn tốc độ lọc.

## Thiết kế fixture so xuất dữ liệu

Dùng một blob tổng hợp có byte đã biết và hai sự kiện tham chiếu cùng blob. Đọc bản xuất, kiểm tra hash nội dung và số sự kiện. Một exporter có thể lưu blob một lần nhưng vẫn phải giữ hai lần xuất hiện nếu hợp đồng yêu cầu. So số file riêng sẽ cho kết quả khác số lần xuất hiện.

Nếu định dạng đích có giới hạn kích thước bản ghi, thử dữ liệu ngay dưới và trên giới hạn. Khi tách thành nhiều đoạn, kiểm tra offset và định danh nguồn. Không tính số đoạn như số packet. Nếu bộ xuất từ chối, lỗi rõ ràng có thể là kết quả đúng theo hợp đồng, tùy mục tiêu tích hợp.

## Thử nhập format cũ

Bắt đầu bằng fixture hợp lệ do định dạng nguồn tạo ra và một mẫu bị cắt. Kiểm tra nhận diện version, danh sách sự kiện và dữ liệu không hiểu. Khi chuyển đổi, giữ hash file nguồn và ghi phiên bản bộ nhập. Đừng sửa file gốc để làm mẫu qua. Một lỗi ở parser và một trường chưa có ánh xạ cần báo khác nhau.

Với các nhánh ProxyPass, cùng tên dự án không bảo đảm cùng format. Xác nhận đúng nhánh và revision. Nếu trường nào chỉ có trong metadata nguồn, giữ nó ở nơi hợp đồng đích cho phép hoặc ghi rõ mất mát. Việc tạo được file mới không chứng minh bản chuyển đổi không mất thông tin.

## Kiểm tra chi phí vận hành

Một công cụ có thể dễ dùng tương tác nhưng khó tự động hóa vì stdout trộn log. Công cụ khác có JSON ổn định nhưng cần nhiều bước thiết lập. Hãy đo thời gian từ input đến báo cáo có thể kiểm tra, đồng thời ghi phần thao tác thủ công. Không so một lần chạy đã có cache với một lần tải dependency mới mà không ghi điều kiện.

Dung lượng cũng cần mẫu số. Ghi thời lượng phiên, số sự kiện theo lớp và số byte blob duy nhất. Dữ liệu trùng có thể được lưu chung nên kích thước thư mục không phản ánh tổng traffic. Khi bật thêm datagram, chi phí ghi thay đổi. Một bảng so sánh nên ghi cấu hình và giới hạn retention.

## Đọc kết quả của một nghiên cứu nguồn

Một hàng trong bản rà công cụ có revision, file và mô tả workflow. Nó là bằng chứng đọc mã ở phạm vi đó. Nếu chưa chạy fixture, không gọi kết quả là benchmark. Nếu chỉ đọc một nhánh xử lý, không khẳng định toàn dự án thiếu tính năng tương tự ở nơi khác.

Khi cập nhật revision, so đường file liên quan và dependency có thể ảnh hưởng. File không đổi vẫn có thể phụ thuộc code đã đổi. Nếu chỉ kiểm tra hash file, ghi giới hạn ấy. Một claim quan trọng nên có bài thử hoặc đọc tiếp các dependency trực tiếp cần thiết.

## Một quyết định chọn công cụ

Giả sử nhóm cần tự động tìm lỗi packet sau phiên và bàn giao bằng chứng cho người khác. Chọn tiêu chí bắt buộc gồm lưu bền vững, nguồn byte rõ, lọc theo connection và xuất được báo cáo. Overlay trực tiếp có thể hữu ích bổ sung nhưng không thay thế yêu cầu lưu. Chạy fixture chung, ghi tiêu chí nào đạt bằng chứng nào.

Nếu hai công cụ cùng đạt, xét chi phí tích hợp, giấy phép và khả năng giữ file cũ. Nếu một công cụ thiếu tiêu chí bắt buộc, đừng cộng điểm tính năng khác để che thiếu sót. Kết luận lựa chọn phải nêu công việc cụ thể, revision và điều kiện khiến quyết định cần xem lại.

## Khi nào hai bản rà độc lập

Một bản fork có thể giữ nguyên phần lớn code upstream. Nếu cả hai cùng cho một kết quả, chưa chắc có hai nguồn xác nhận độc lập. Bản rà BES phân biệt nguồn schema Mojang với codec Go và Java, đồng thời ghim file cụ thể. Khi đánh giá một field, kiểm tra nguồn nào sinh từ cùng schema và nguồn nào có đường đọc viết riêng.

Một capture thực tế lại trả lời câu hỏi khác. Nó có thể xác nhận byte ở một phiên, nhưng không giải thích toàn bộ miền giá trị hợp lệ. Kết hợp định nghĩa, implementation và fixture có mục tiêu giúp phát hiện chỗ chúng bất đồng. Nếu chỉ có một mẫu giá trị mặc định, giữ giới hạn đó trong kết luận.

## Chọn theo nhu cầu của người vận hành

Người đang quan sát trực tiếp cần tìm nhanh sự kiện và giữ ngữ cảnh phiên. Người điều tra ngày hôm sau cần tìm lại cùng dữ liệu khi tiến trình đã dừng. Người viết bộ chuyển đổi cần biết format và version. Một giao diện tốt cho người đầu tiên có thể thiếu đầu ra phù hợp cho hai người sau.

Hãy dựng cùng một ca thử rồi giao cho mỗi vai trò. Yêu cầu người quan sát tìm một packet, người điều tra mở lại và người tích hợp xuất báo cáo. Ghi thao tác tay, dữ liệu cần chia sẻ và những bước không thể làm. Kết quả cho biết điểm nghẽn cụ thể thay vì một điểm số chung cho sản phẩm.

## Kiểm tra đường thất bại

Một công cụ có thể hiển thị tốt dữ liệu hợp lệ nhưng xử lý kém file bị cắt. Thử manifest thiếu, blob không tồn tại và version chưa hỗ trợ trên bản sao tổng hợp. Ghi lỗi, mã thoát và phần kết quả có thể đã được tạo. Nếu output dở dang trông giống báo cáo đạt, workflow tự động cần kiểm tra thêm trạng thái.

Với bộ lọc, thử điều kiện không khớp gì và điều kiện chứa event unknown. Kết quả rỗng có thể đúng, nhưng cần phân biệt với lỗi đọc input. Agent phải biết số sự kiện đã xét và phạm vi lọc trước khi kết luận không có lỗi trong phiên.

## Một quyết định có thể thay đổi

Một nhóm có thể chọn BES cho lưu và phân tích, đồng thời dùng một thư viện khác cho integration Node. Hai lựa chọn không mâu thuẫn nếu ranh giới được ghi rõ. Khi yêu cầu thay đổi sang quan sát trong client, cần đánh giá lại phần overlay. Khi yêu cầu đổi sang UDP, cần xác minh nguồn socket đủ phạm vi.

Giữ bảng quyết định cùng ngày và revision. Sau một bản cập nhật, kiểm tra lại các hàng chịu ảnh hưởng thay vì đổi tất cả nhãn. Nếu file liên quan không đổi, xem cả dependency trước khi giữ kết luận. Khi chưa chạy thử đường mới, ghi trạng thái chưa kiểm tra.

## Một ca chọn công cụ theo bằng chứng

Giả sử cần giải thích vì sao một phiên tải gói rồi đóng. Trước hết yêu cầu công cụ chỉ ra lời mời, định danh gói, kết quả ghép archive và sự kiện đóng. Nếu một công cụ chỉ giữ archive, nó hữu ích để xem file nhưng chưa đủ cho câu hỏi thứ tự. Nếu công cụ giữ event nhưng không giữ byte, có thể đủ để xác định mốc mà chưa đủ để kiểm tra lại codec.

Tiếp theo xem cách bàn giao. Một báo cáo cần chỉ rõ revision, phạm vi quan sát và lỗi chưa xác định. Nếu dữ liệu gốc riêng tư, dùng fixture tổng hợp cho ví dụ công khai và giữ đường kiểm tra có quyền. Khi lựa chọn, ghi lý do một tiêu chí bắt buộc chưa đạt. Lần đánh giá sau chỉ cần thử lại tiêu chí ấy khi công cụ thay đổi.

Một tiêu chí nên có cách bác bỏ cụ thể. Chẳng hạn, nếu yêu cầu giữ hai lần xuất hiện của cùng blob, fixture cần hai sự kiện riêng và kết quả phải còn cả hai định danh. Nếu công cụ chỉ trả một dòng, ghi chính xác điều đã mất. Cách viết tiêu chí như vậy giúp agent kiểm tra lại mà không cần diễn giải điểm số.
