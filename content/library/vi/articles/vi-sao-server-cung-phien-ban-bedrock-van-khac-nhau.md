---
kind: blog
title: "Vì sao hai server cùng phiên bản Bedrock vẫn có thể hoạt động khác nhau?"
description: "Số phiên bản là điểm bắt đầu cho ma trận tương thích, chưa phải kết quả kiểm thử."
category: technology
topics: [minecraft, bedrock, testing, protocol]
translationKey: server-differences
path: /posts/vi-sao-server-cung-phien-ban-bedrock-van-khac-nhau/
date: "2026-12-27"
order: 23
---

## Phiên bản giống nhau chỉ là điểm bắt đầu

Hai server cùng hiện một phiên bản Bedrock trong danh sách có thể đưa người chơi qua các đường khởi tạo khác nhau. Phiên bản quảng bá giúp chọn client phù hợp, nhưng không mô tả toàn bộ phần mềm server, cấu hình gói tài nguyên, tuyến chuyển tiếp hoặc trạng thái tài khoản. Khi một phiên vào được còn phiên kia dừng, cần so các mốc thực sự đã quan sát trước khi quy khác biệt cho codec.

Danh mục đích của BES tách tên hiển thị, selector và địa chỉ tham chiếu. Những giá trị ấy có thể khác nhau. Một dịch vụ discovery có thể chọn endpoint khác lúc chạy. [Danh mục đích](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/server-targets.md) ghi các ví dụ tên hiển thị và selector không trùng ở thời điểm rà soát.

## Ba danh tính của một đích

Tên trên giao diện phục vụ người chơi. Selector là giá trị mà client gửi cho cơ chế khám phá. Endpoint là địa chỉ thực sự được chọn cho kết nối. Một tên có thể đổi trong khi selector còn được dùng, và một selector có thể trỏ tới nhiều endpoint theo thời điểm. Ghi cả ba khi có dữ liệu giúp phân biệt lỗi nhập tên với lỗi kết nối.

Trong đợt rà tháng 12, tên Enchanted trên ảnh và selector catalog không trùng hoàn toàn. Đây là ví dụ lịch sử, không phải cam kết tên hiện tại. Khi service từ chối tên lấy từ ảnh, kiểm tra catalog được phép trước khi thay codec. Không tự đổi sang một đích khác chỉ vì tên gần giống.

## So sánh theo mốc

Một bảng kiểm tra có thể gồm kết nối transport, xác thực, thương lượng gói, khởi tạo thế giới, spawn và đóng phiên. Mỗi hàng cần bằng chứng riêng. Nếu transport thành công nhưng xác thực thất bại, việc không thấy spawn là hệ quả của mốc trước. Không mô tả đây là lỗi tải chunk khi chưa đi tới giai đoạn ấy.

Với mỗi mốc, phân biệt đã thấy, chưa thấy, thất bại rõ và không áp dụng. Một client trực tiếp không có downstream bridge, nên thiếu sự kiện bridge là bình thường. Một phiên packs-only dừng trước spawn theo thiết kế. Nếu gộp cả hai thành thất bại spawn, bảng đang đo sai hợp đồng.

## Gói tài nguyên thay đổi thứ tự

Server có thể gửi các gói và metadata khác nhau. Lời mời, chunk, archive ghép được và xác nhận của client là các bước riêng. Cùng một phiên bản giao thức không bảo đảm số gói hay thứ tự giống nhau. So theo định danh gói và quan hệ sự kiện, tránh ghép hai gói chỉ vì chúng có cùng kích thước.

Nếu một gói mã hóa không giải mã được trong công cụ, ghi lỗi ấy riêng với trạng thái kết nối. Thiếu khóa hoặc định dạng chưa hỗ trợ có thể làm báo cáo không đạt điều kiện giải mã dù phiên đã đi xa hơn. Không đưa khóa hay nội dung gói vào báo cáo công khai. [Tài liệu gói](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/resource-packs.md) mô tả các ranh giới lưu trữ.

## Chuyển đích tạo thêm một hop

Một lobby có thể gửi Transfer tới đích khác. Phiên mới có kết nối và ngữ cảnh riêng. Nếu chỉ lưu đích đầu, người đọc dễ gán lỗi của hop sau cho lobby. Nếu chỉ giữ đích cuối, mất đường đi dẫn tới nó. Hãy ghi quan hệ transfer, thời điểm và mốc cuối ở từng hop.

Đường proxy có thể cần chế độ theo transfer để tiếp tục quan sát. Việc theo transfer là lựa chọn của công cụ, không tự chứng minh client retail sẽ đi cùng đường. Trong kiểm tra được phép, xác định trước có theo hop hay dừng ở transfer. Một kết quả dừng theo cấu hình không phải lỗi server.

## Xác thực có nhiều ranh giới

Một nhãn tài khoản cục bộ giúp chọn thông tin đăng nhập đã lưu. Nó không xác nhận danh tính mà server đã chấp nhận. Lỗi TLS ở dịch vụ xác thực có thể xảy ra trước khi server nhận phiên Bedrock. Nếu chỉ nhìn dòng cuối, người đọc có thể nhầm lỗi dịch vụ với từ chối từ server.

Ghi giai đoạn, loại lỗi và nguồn phát sinh. Không lưu token vào issue. Khi không có phản hồi xác thực từ server, kết luận nên dừng ở lỗi quan sát được. Không thử đổi tài khoản để thăm dò cơ chế xử phạt. Chính sách của từng server vẫn áp dụng cho công cụ quan sát.

## Phân biệt chính sách và khả năng kỹ thuật

Một endpoint có thể trả lời ping nhưng không cho phép proxy. Việc kết nối được về kỹ thuật không tự cấp quyền kiểm thử. Danh mục đích của BES ghi cảnh báo riêng về chính sách và giới hạn sử dụng. Khi server cấm một kiểu kết nối, không tìm cách vượt hạn chế bằng đổi tài khoản hoặc che nguồn.

Bài kiểm tra nên ưu tiên môi trường cục bộ do mình kiểm soát. Với đích bên ngoài, chỉ chạy phạm vi được phép và dừng khi đạt mốc cần thiết. Một báo cáo có trạng thái chưa thực hiện vì thiếu quyền vẫn chính xác hơn việc thay đích rồi gọi đó là kết quả của đích ban đầu.

## Cùng phiên bản nhưng khác codec

Hai client có thể cùng báo số protocol mà dùng revision thư viện khác nhau. Một bản sửa serializer hoặc patch địa phương có thể ảnh hưởng đường xử lý. Ghi version command của binary, commit và cấu hình. So một fixture ở cùng ranh giới trước khi nói khác biệt đến từ server.

Nếu cùng một packet giải mã khác nhau, giữ byte và hướng. Có thể một reader bỏ byte dư hoặc chọn nhầm pool. Nếu các byte tại ranh giới tương ứng thực sự khác, tiếp tục xét trạng thái phiên và lựa chọn server. Đừng dùng tên packet giống nhau làm bằng chứng payload giống nhau.

## Một bảng so sánh giả định

Giả sử A và B cùng quảng bá 1.26.x. A có mốc xác thực, gói hoàn tất và spawn. B có xác thực và lời mời gói rồi đóng. Bảng chỉ cho phép nói B chưa có bằng chứng spawn trong cửa sổ ghi. Nó chưa xác định nguyên nhân đóng. Nếu B ghi lỗi tải gói rõ ràng, thêm lỗi ấy cùng sequence.

Nếu capture B bị đánh dấu thiếu dữ liệu, độ chắc chắn về mốc chưa thấy giảm thêm. Chạy kiểm tra toàn vẹn và đọc giới hạn trước khi so. Một bộ đếm gói giống nhau cũng không chứng minh cả hai đã áp dụng gói theo cùng thứ tự.

## Khi một nhánh tùy chọn xuất hiện

Server có thể gửi form tự động trong sảnh. Sự kiện form cho biết server đã gửi một giao diện, chưa cho biết người chơi chọn gì. Không cần gửi lựa chọn để xác nhận mốc spawn nếu phạm vi chỉ là kiểm tra khởi tạo. Khi điều tra một route con được phép, form hiện tại là dữ liệu cần đọc lại, vì danh sách có thể thay đổi.

Tách thông tin điều hướng, mục bảo trì và mục có thể chọn. Sau khi chọn một route trong bài thử được phép, ghi xem server gửi form tiếp, transfer hay lỗi. Không giả định một chỉ số form cũ vẫn chỉ cùng mục ở lần chạy mới.

## So sánh báo cáo theo revision

Báo cáo live phải gắn với binary thực sự đã chạy. Sau khi sửa code, kết quả cũ không chứng minh binary mới. Quyết định release của BES có ngoại lệ tài liệu thuần túy được kiểm tra theo revision tổ tiên và phạm vi file. Giữ cả revision đã thử lẫn revision ứng viên khi dùng ngoại lệ đó.

Một bảng so sánh cần tránh trộn báo cáo thử cục bộ với phiên server thật. Fixture cục bộ kiểm tra một hợp đồng trong môi trường kiểm soát. Phiên live kiểm tra một đường giao tiếp cụ thể. Cả hai có giá trị riêng và có thể phát hiện những lỗi khác nhau.

## Một quy trình điều tra có điểm dừng

Bắt đầu bằng câu hỏi hẹp, chẳng hạn mốc đầu tiên khác nhau giữa hai phiên là gì. Kiểm tra phiên bản và quyền, sau đó đọc manifest, trạng thái toàn vẹn và danh sách mốc theo connection. So cùng ranh giới. Chỉ mở packet chi tiết khi nó giúp phân biệt giả thuyết cụ thể.

Nếu mốc khác đầu tiên là bước lấy gói, xem danh tính gói, trạng thái tải và lỗi liên quan. Nếu khác trước xác thực, kiểm tra đường discovery và dịch vụ xác thực. Khi thiếu nguồn ở phía server, ghi điều chưa biết. Không tăng số phiên kết nối vô hạn để tìm một câu trả lời.

## Giao kết quả cho agent

Yêu cầu agent ghi đích logic, endpoint đã quan sát nếu được phép, revision, cấu hình và mốc dừng. Dùng sequence để dẫn chứng. Tách câu quan sát khỏi giả thuyết. Với mỗi giả thuyết, nêu một phép kiểm tra có thể phân biệt nó với cách giải thích khác.

Bản công khai nên bỏ địa chỉ riêng, nhãn tài khoản và byte nhạy cảm. Giữ capture gốc trong nơi có quyền truy cập phù hợp. [Quy trình kiểm thử](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/validation.md) và [quyết định dừng sau spawn](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0018-minimal-spawn-release-validation.md) ghi rõ phạm vi của báo cáo release.
## Bảy phiên được rà cho thấy điều gì

Bản rà ngày 18.10.2026 kiểm kê 29 capture, trong đó 23 đóng và sáu thất bại. Bảy phiên được chọn để đọc thứ tự packet và bằng chứng kết thúc đều qua kiểm tra toàn vẹn. Hai tập số này mô tả hai câu hỏi khác nhau. Một phiên thất bại vẫn có thể được ghi đầy đủ theo hợp đồng. Không đổi nhãn thất bại thành thành công chỉ vì hash và thứ tự đúng. [Bản rà lỗi](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/capture-failure-review-2026-10-18.md) giữ riêng kết quả kiểm tra và diễn giải.

### Hai lỗi trước thương lượng gói

Một phiên gặp timeout bắt tay TLS khi gửi yêu cầu HTTPS xác thực Minecraft. Một phiên khác gặp unexpected EOF ở đường xác thực. Cả hai dừng trước thương lượng gói. Những dấu hiệu ấy không chứng minh server từ chối gameplay. Chúng cũng không xác định chính xác thành phần mạng nào gây lỗi. Một phép so sánh hợp lệ phải ghi giai đoạn xác thực và lỗi nhận được, rồi chỉ xét server khi có bằng chứng từ đường kết nối tới server.

Nếu chạy lại thành công, giữ hai kết quả. Lần thành công cho biết điều kiện của lần sau đã đi qua mốc đó. Nó không chứng minh lỗi đầu là do codec hay do tài khoản. Khi cần kiểm tra code xử lý lỗi, một reader hoặc dịch vụ giả lập trả lỗi tại đúng giai đoạn sẽ tạo phép thử có thể lặp lại mà không cần mở nhiều phiên thật.

### URL lỗi và đường dự phòng

Một phiên Hub có báo cáo ZIP không hợp lệ từ cache URL, sau đó đường tải chunk bị ngắt phía upstream. Capture không giữ được toàn bộ body HTTP gốc để xác định vì sao ZIP sai. Một phiên Box PvP khác ghi ba yêu cầu URL bị TCP reset, tiếp theo là fallback bị từ chối. Hai trường hợp cùng thiếu archive thành công nhưng lỗi ban đầu khác nhau.

Nếu chỉ đếm số archive cuối cùng, cả hai có thể hiện số không. Để phân biệt, đọc nguồn gói, lỗi tải, quyết định fallback và sự kiện ngắt theo thứ tự. Không suy ra URL trả cùng nội dung chỉ vì cả hai cùng thiếu file. Một lỗi parser có thể che lỗi reader, nhưng cần kiểm tra code và fixture riêng để chứng minh điều đó.

### Từ lỗi quan sát đến lỗi tái hiện

Bản rà phát hiện hàm đọc archive đã bỏ qua kết quả của io.Copy. Trong fixture tổng hợp, reader lỗi trước hoặc giữa ZIP chỉ hiện thành lỗi ZIP. Trường hợp ZIP hoàn chỉnh rồi reader mới lỗi còn đáng chú ý hơn, vì đường cũ có thể chấp nhận nó. Bản sửa giữ lỗi copy và close trước khi parse, đồng thời xóa file tạm khi thất bại.

Điều này chứng minh lỗi xử lý stream trong code đã thử. Nó chưa chứng minh chính lỗi ấy gây response Hub lịch sử. Để kiểm tra, dự án dùng HTTP cục bộ với ZIP tổng hợp và kết thúc chunked không đầy đủ. Kết quả cần là lỗi stream, không giữ archive thành công. Test này không cần khóa, tài khoản hay tài nguyên thật.

### Đường chuyển tiếp sau khi tải đủ

Phiên OP SMP trong bản rà giữ đủ bảy gói được mời, rồi nhận Disconnect từ upstream trước khi client downstream spawn. Các lần ghi khởi tạo sau đó gặp downstream đã đóng. Thứ tự này giúp tránh quy lỗi cuối cho lần ghi đầu. Tuy vậy nguyên nhân backend và đóng góp có thể có từ xử lý cục bộ vẫn chưa được xác định.

Một kiểm tra sau đó ở revision khác ghi nhận đường hoàn tất gói upstream được trì hoãn và các phiên cold-cache đạt spawn. Đó là bằng chứng mới cho đường đã thử. Giữ nguyên báo cáo cũ để người đọc phân biệt quan sát ban đầu với kết quả sau sửa. Không dùng lần chạy mới để viết lại nguyên nhân chưa biết của lần cũ.

### Transfer chưa tạo hop mới

Một phiên Hub đã spawn và gửi Transfer. Probe tuyến gặp DNS timeout, và capture không có lần dial upstream ở hop 2 trước khi đóng. Điều này không chứng minh server đích thứ hai từ chối kết nối. Nó chỉ cho biết tuyến chưa được thử tới bước dial trong bản ghi. Một báo cáo gộp cả hai hop sẽ làm mất ranh giới này.

Ở phiên Mines, lời mời và trao đổi mười gói hoàn tất trước khi upstream từ chối backend đã chọn. Không có sự kiện archive con. Số archive con bằng không không có nghĩa không có lời mời gói. Khi bàn giao, giữ định danh hop, mốc cuối và lý do phân loại riêng cho từng phiên.

## Cách lập bảng cho hai lần chạy

Tạo một hàng cho mỗi mốc và một cột cho mỗi lần chạy. Điền trạng thái cùng sequence làm bằng chứng. Nếu một ô chưa thấy, ghi cửa sổ quan sát và khả năng của bộ ghi. Nếu một ô không áp dụng vì chế độ packs-only dừng sớm, ghi điều đó. Nếu có lỗi rõ, giữ nguồn lỗi và giai đoạn. Bảng sẽ giúp người đọc tìm mốc khác đầu tiên thay vì chỉ so hai dòng kết quả cuối.

Sau đó kiểm tra điều kiện so sánh. Binary có cùng revision không, có cùng codec và tùy chọn ghi không, đích logic có cùng route không? Nếu thay nhiều biến cùng lúc, kết quả vẫn hữu ích nhưng chưa cô lập được nguyên nhân. Chọn một fixture cục bộ để kiểm tra giả thuyết có thể kiểm soát, rồi chỉ đề nghị phiên live khi cần và được phép.

Một phép thử có thể bác bỏ được cần nêu trước điều gì sẽ làm giả thuyết sai. Chẳng hạn, nếu nghi ngờ codec đọc sai trường, dùng cùng byte ở hai reader và so vị trí tiêu thụ. Nếu cả hai đọc đúng và lỗi đã xảy ra trước packet đó, giả thuyết không giải thích được mốc đầu tiên. Hãy giữ kết quả âm tính trong báo cáo. Nó giúp lần điều tra sau không lặp lại cùng đường cụt.

## Đọc một báo cáo đạt có điều kiện

Một báo cáo đạt cho phiên đến spawn cần nêu cả những điều kiện khác như hai chiều traffic, packet đã giải mã và trạng thái gói mã hóa trong phạm vi release. Nếu chỉ có mốc spawn mà phần giải mã gói chưa xong, không tự đánh dấu đạt toàn bộ. Ngược lại, báo cáo packs-only có thể đạt mục tiêu tải gói trong khi không đưa ra claim nào về spawn.

Khi đọc nhãn pass, mở định nghĩa của từng check. Một check có thể chỉ kiểm tra file capture toàn vẹn, check khác kiểm tra phiên đóng sạch. Hai check không thay thế nhau. Nếu công cụ đổi định nghĩa check giữa hai revision, ghi phiên bản hợp đồng trong bảng so sánh.

## Kiểm soát thời gian quan sát

Một phiên chờ lâu hơn có thể thấy thêm sự kiện mà phiên dừng sớm không có cơ hội thấy. Vì vậy cần ghi điều kiện dừng, thời gian chờ và lý do đóng. Khi so timeout, kiểm tra timer bắt đầu ở bước nào. Thời gian từ mở socket khác thời gian chờ sau xác thực.

Nếu không có đồng hồ đồng bộ giữa máy, chỉ đo khoảng trong cùng tiến trình. Dùng sequence để giữ thứ tự và tránh trừ hai timestamp không cùng miền. Một sự kiện đến muộn trong log có thể đã được writer lưu trễ, nên phải hiểu hợp đồng thời gian của nguồn trước khi kết luận server chậm.

## Khi cần một phép thử cục bộ

Nếu nghi ngờ xử lý archive, tạo ZIP tổng hợp và reader có thể trả lỗi sau một số byte. Kiểm tra lỗi được truyền ra và file tạm được dọn. Phép thử ấy phân biệt lỗi stream với lỗi parse mà không cần mở phiên server. Nếu nghi ngờ thứ tự transfer, tạo chuỗi sự kiện giả có hop thứ hai và kiểm tra bộ phân tích không gộp định danh.

Một fixture cục bộ chỉ kiểm tra đường code được dựng. Khi nó qua nhưng phiên live vẫn lỗi, giữ cả hai kết quả. Có thể fixture chưa mô phỏng trạng thái thương lượng hoặc timing thật. Bổ sung đúng điều kiện còn thiếu khi có bằng chứng, tránh thêm sleep tùy tiện để làm bài thử xanh.

## Mẫu kết luận có giới hạn

“Ở revision R, phiên A đạt spawn và đóng sạch. Phiên B hoàn tất trao đổi gói nhưng đóng trước khi có mốc spawn. Bản ghi B chứa Disconnect từ upstream. Nguyên nhân backend chưa xác định.” Đây là mẫu câu minh họa. Khi dùng thật, thay R bằng revision đầy đủ và gắn sequence cho từng mốc.

Nếu một agent muốn nâng kết luận thành “server B không tương thích”, yêu cầu nó chỉ ra hợp đồng bị vi phạm và bằng chứng phân biệt với lỗi mạng hoặc cấu hình. Một lần thất bại có thể đủ để bác bỏ claim mọi phiên đều thành công, nhưng chưa đủ để xác định nguyên nhân hay phạm vi ảnh hưởng.

Khi so hai đích, một ô thiếu dữ liệu cần ghi lý do cụ thể. Ví dụ bộ ghi không bật quan sát socket khác với socket đã được quan sát mà không có phản hồi. Hai tình huống đòi hỏi hai cách kiểm tra tiếp theo khác nhau.
