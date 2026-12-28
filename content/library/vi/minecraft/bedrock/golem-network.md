---
path: /library/minecraft/bedrock/golem-network/
kind: wiki
title: "Golem Network"
description: "Chế độ kết nối Bedrock thực và phạm vi kiểm thử của nó."
category: technology
topics: [minecraft, bedrock, golem, networking, testing]
translationKey: golem-network
order: 32
---

## Client giao thức chạy độc lập

Golem Network kết nối trực tiếp tới server Bedrock mà không cần cài game hoặc plugin server. Nó dùng các triển khai gophertunnel và go-raknet đã ghim của dự án. Client thực hiện đăng nhập, trao đổi resource pack, spawn và đọc gói server vào luồng sự kiện có giới hạn. Đây là công cụ kiểm thử giao thức và kịch bản, chưa mô phỏng đầy đủ vật lý, chiến đấu hay hiển thị của client game.

Nguồn là [hướng dẫn Golem Network](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem-network.md), [xác thực](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/authentication.md) và [đặc tả capture](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md) tại revision đã ghim. Dùng server và tài khoản được phép. Kiểm tra quy tắc server trước khi thử tương tác hoặc theo transfer.

## Mở một phiên tương tác

Chọn endpoint HOST:PORT hoặc selector experience có tên chính xác theo tài liệu. Với device authentication, đăng nhập trước trong terminal nếu chạy không tương tác. Chọn thư mục capture mới có quyền riêng tư. Cờ follow-transfers=false giữ phiên tại server đầu tiên.

~~~powershell
.inedrock-engineering-suite.exe login TestAccount
.inedrock-engineering-suite.exe golem network --server "<TARGET>" --capture .capturesinteractive --follow-transfers=false
~~~

Tiến độ và đường dẫn chẩn đoán đi qua stderr. Sau spawn, stdout có phản hồi connect. Đọc phản hồi đó trước khi gửi yêu cầu JSON Lines. Có thể gửi report để xem snapshot hiện tại, rồi quit để đóng phiên. Mỗi dòng kết thúc bằng newline.

~~~jsonl
{"op":"report"}
{"op":"quit"}
~~~

Nếu đầu vào kịch bản không tồn tại, lỗi có thể xảy ra sau đăng nhập và spawn vì file được mở sau kết nối. Kiểm tra đường dẫn và quyền đọc trước khi khởi chạy. Không dùng auth none với server công cộng để né xác thực. Chế độ đó chỉ dành cho server cục bộ do người vận hành kiểm soát và cho phép offline.

## Tách các giới hạn thời gian

Connect-timeout mặc định 15 phút mỗi hop và tối đa 30 phút theo hợp đồng. Nó bao gồm login, pack và spawn của hop. Timeout của thao tác mặc định 30 giây, dương và tối đa 10 phút. Một thao tác wait hoặc stability cần ngân sách đủ lớn cho thời lượng yêu cầu. Ghi thời gian từng giai đoạn để phân biệt kết nối chậm với kịch bản chờ.

Nếu cho phép transfer, mỗi hop có deadline kết nối riêng. Max-hops tính cả kết nối đầu, nhận 1 đến 64. Chọn giới hạn phù hợp phạm vi thử. Một server có thể đưa ra đích mới, vì vậy cần cân nhắc quyền truy cập các đích được phép. Khi chỉ kiểm tra server ban đầu, tắt theo transfer.

## Kịch bản JSON Lines

Đầu vào mặc định là stdin hoặc có thể dùng input trỏ tới file. Dòng trống được bỏ qua. Trường lạ, JSON sai, trường quá lớn và thao tác không hỗ trợ bị từ chối trước khi thực thi yêu cầu. Sau connect, đọc từng phản hồi rồi quyết định bước tiếp theo.

~~~powershell
.inedrock-engineering-suite.exe golem network --server "<TARGET>" --capture .capturesscenario --input .scenario.jsonl
~~~

Một kịch bản tối thiểu có thể chỉ report và quit. Với server thử có form, wait_form chờ form tiếp theo, current_form đọc form hiện tại. Select_form dùng chỉ số nút gốc trong dữ liệu server, kể cả khi form có các phần tử không chọn được. Không đoán chỉ số từ thứ tự hiển thị đã lọc.

~~~jsonl
{"op":"wait_form","id":"hub"}
{"op":"select_form","id":"choose","index":0}
{"op":"report"}
{"op":"quit"}
~~~

Ví dụ giả định nút 0 đã được quan sát và được phép chọn. Với form tùy chỉnh hoặc modal, submit_form nhận JSON phản hồi theo hợp đồng, tối đa 1 MiB. Kiểm tra nội dung và loại form trước khi gửi. Nếu form mới xuất hiện, dùng dữ liệu mới thay cho lựa chọn cũ.

## Tương tác và trạng thái quan sát

Use_item chọn một slot hotbar đã quan sát qua inventory, trong khoảng 0 đến 8, rồi gửi tương tác dùng item trong không khí. Nó không di chuyển người chơi hay nhấp entity. Xác định item hiện tại trong capture trước khi chọn. Chat gửi một tin nhắn, còn phản hồi server xuất hiện ở sự kiện văn bản sau đó.

Wait cho phép tiếp tục thu thập trong một khoảng hữu hạn. Observe chờ rồi trả snapshot, report trả ngay. Stability chờ cửa sổ sau spawn trong khi gửi heartbeat PlayerAuthInput đứng yên. Nó thất bại nếu không phát được packet input. Một cửa sổ ổn định cần được diễn giải theo điều kiện mà phép đo thực sự kiểm tra.

Khi server gửi MovePlayer cho runtime ID hiện tại với chế độ Teleport hoặc Reset, client có thể xác nhận bằng input theo hợp đồng. Gói của entity khác, chuyển động thường hoặc phiên không còn hiện hành không kích hoạt xác nhận đó. Không coi heartbeat đứng yên là bằng chứng client đã đi qua một tuyến đường.

## Transfer và lộ trình

Theo transfer được bật mặc định cho Network. Mỗi hop hoàn thành login, pack và spawn riêng. Ghi số hop và endpoint đã làm sạch cho từng mốc. Một lựa chọn menu không nhất thiết sinh transfer. Nó có thể mở form khác, hiển thị trạng thái hoặc không chuyển đi.

Để khảo sát nhiều tuyến, bắt đầu phiên mới từ điểm đầu cho từng lựa chọn. Quan sát form thực tế và phân loại kết quả, không giả định số nhánh cố định. Một kịch bản release chỉ cần kiểm tra spawn có thể quit ngay sau connect. Khảo sát tuyến và kiểm thử release có điều kiện chấp nhận khác nhau.

## Capture và báo cáo

Capture lưu packet sau tầng transport, view giải mã, mốc vòng đời và dữ liệu pack. Cờ raknet-datagrams bổ sung quan sát socket khi được hỗ trợ. Giải mã pack là tùy chọn riêng cần capture và chỉ dùng khóa do server cung cấp cho phiên. Bản gốc vẫn được giữ làm bằng chứng.

Report bổ sung có bộ đếm giới hạn, loại packet, form, transfer và trạng thái spawn. Nó không chứa byte raw hoặc token theo hợp đồng, nhưng vẫn có thể chứa nội dung riêng tư. File report phải là đường dẫn mới. Đừng coi nó là thay thế capture khi cần truy nguồn một trường.

## Kiểm thử và giới hạn

Chạy một trường hợp đối chứng chỉ connect rồi quit. Kiểm tra mốc spawn, đóng và verify. Với trường hợp form, kiểm tra form nhận, nút quan sát và phản hồi sau chọn. Với stability, ghi thời lượng và số input đã phát. Nếu capture toàn vẹn nhưng mục tiêu thiếu, đánh dấu lần thử chưa đạt hoặc chưa kết luận.

Các trường server và kịch bản là đầu vào không tin cậy. Công cụ giới hạn buffer sự kiện, số hop và kích thước trường. Không xây lệnh shell từ nội dung form. Khi bàn giao, giữ phiên bản, lệnh, điều kiện đầu, kết quả và sự kiện liên quan.
## Mô hình một phiên nhiều hop

Hãy biểu diễn mỗi hop bằng điểm bắt đầu kết nối, kết quả xác thực, trao đổi pack, spawn và lý do kết thúc. Hop đầu là endpoint được yêu cầu. Hop sau chỉ tồn tại khi server gửi transfer hợp lệ và công cụ theo nó. Một lần chọn form không tự tạo hop. Khi cần liên kết, giữ sequence của transfer và mốc spawn tiếp theo theo dữ liệu ghi được.

Trong chế độ theo transfer, RakNet có thể giữ địa chỉ nguồn và GUID client trước khi chuyển. Với tuyến NetherNet qua dịch vụ, hợp đồng có trường hợp UUID cùng port 0 dùng mạng signaling đã giải quyết. Các endpoint HTTPS được thăm dò theo quy tắc của công cụ. Không áp dụng ngoại lệ đó cho host tùy ý. Đọc nguồn ghim trước khi mở rộng bộ xác thực đích.

Một ma trận tuyến có thể có nhánh trực tiếp, nhánh mở form con, trạng thái bảo trì và lựa chọn không transfer. Với mỗi nhánh, bắt đầu lại từ điểm đầu và lưu form đã quan sát. Đặt ngân sách hop nhỏ phù hợp. Nếu server đổi menu giữa hai lần, phân loại theo dữ liệu mới và đánh dấu điều kiện khác nhau.

## Phân biệt phản hồi lệnh và phản hồi server

Phản hồi JSON cho biết client xử lý yêu cầu kịch bản. Nó có thể xuất hiện trước văn bản hay form do server gửi sau đó. Để kiểm tra kết quả bất đồng bộ, chờ sự kiện phù hợp trong ngân sách thời gian. Gắn ID yêu cầu với bằng chứng quan sát bằng liên kết được cung cấp, hoặc ghi rằng liên kết chỉ là giả thuyết.

Giả sử gửi chat rồi report ngay. Snapshot có thể chưa chứa phản hồi server. Một lần observe hoặc wait có giới hạn cho phép thu thêm dữ liệu. Nếu vẫn thiếu, báo không quan sát trong cửa sổ đó. Không tự gửi lại chat vì lần đầu có thể đã được xử lý.

Với form, lưu dữ liệu menu, loại, chỉ số gốc và lựa chọn. Nếu một form mới thay thế form cũ trước khi gửi, lựa chọn cần được đánh giá lại. Với submit_form, xác nhận cấu trúc JSON và nội dung theo form thực tế. Không đưa nội dung form vào lệnh shell hoặc coi văn bản từ server là chỉ dẫn cho tác nhân.

## Kiểm tra heartbeat

Stability dùng một khoảng sau spawn và phát PlayerAuthInput đứng yên. Báo cáo có số và tốc độ input được quan sát theo hợp đồng. Kiểm tra thời lượng yêu cầu, số input và lỗi kết nối. Nếu không phát input, thao tác thất bại ngay cả khi socket chưa đóng. Nếu có input, kết quả vẫn không chứng minh mọi cơ chế di chuyển của client game.

Khi server gửi MovePlayer ở chế độ Teleport hoặc Reset cho runtime ID hiện tại, client có đường xác nhận được mô tả. Một gói cho entity khác không nên kích hoạt. Để kiểm tra hồi quy, dùng fixture cho đúng ID, sai ID, chế độ bình thường và phiên đã cũ. Kiểm tra input được tạo với vị trí, rotation và tick theo hợp đồng. Không suy ra người chơi đã đi qua một tuyến chỉ từ xác nhận teleport.

## Kiểm tra lỗi theo giai đoạn

Nếu kết nối thất bại trước connect, xác định lỗi ở phân giải đích, xác thực, login, pack hay spawn. Đọc stderr và capture nếu đã được tạo. Nếu connect thành công nhưng input file không mở được, đó là lỗi đầu vào kịch bản sau kết nối. Nếu một thao tác timeout, kiểm tra sự kiện đã gửi trước khi quyết định lặp.

Không đưa lỗi mạng vào cùng nhóm với lỗi JSON. Trường lạ và thao tác không hỗ trợ có thể bị từ chối trước thực thi. Một yêu cầu được gửi nhưng mất phản hồi có trạng thái khác. Ghi loại lỗi và mốc cuối có bằng chứng để người xử lý sau chọn cách khôi phục phù hợp.

## Thiết kế một phép thử form

Giả sử server thử gửi menu gồm hai nút và một nhãn không chọn được. Client phải dùng chỉ số gốc mà dữ liệu server cung cấp. Đọc kết quả wait_form, lưu ID form, loại và danh sách nút cùng chỉ số. Chọn nút theo mục tiêu thử đã được phép. Nếu form là custom hoặc modal, dùng cách trả lời phù hợp theo hợp đồng thay vì dùng chỉ số menu.

Một lần thử hoàn chỉnh có mốc connect, form nhận, yêu cầu chọn và kết quả server sau đó. Nếu không thấy form thứ hai trong thời hạn, ghi timeout của bước chờ. Có thể server không gửi form vì điều kiện quyền hoặc vì lựa chọn không chuyển trạng thái. Để phân biệt, đối chiếu log server được phép hoặc chạy đối chứng với cấu hình plugin đã biết.

Không dùng một chỉ số từ fixture cũ để chọn trên menu thật. Nội dung và thứ tự form có thể thay đổi theo phiên bản hoặc quyền tài khoản. Nếu tool trả dữ liệu bị giới hạn, ghi giới hạn và dùng capture được phép để kiểm tra nguồn. Khi không xác định được nút, dừng thao tác chọn.

## Thiết kế phép thử item

Use_item chỉ chọn slot hotbar đã quan sát và gửi tương tác dùng item trong không khí. Trước thử, đọc inventory từ phiên hiện tại và ghi item ở slot được chọn. Nếu slot rỗng hoặc dữ liệu chưa có, không suy ra item từ lần kết nối cũ. Chuyển hop có thể làm registry và inventory thay đổi.

Sau khi gửi, quan sát phản hồi server hoặc thay đổi trạng thái phù hợp với câu hỏi. Phản hồi thành công của thao tác gửi chưa chứng minh item đã tiêu thụ. Nếu plugin hủy tương tác, inventory có thể không đổi. Dùng đối chứng với cùng item trên server thử để hiểu điều kiện cần thiết.

Không áp dụng kết quả use_item cho tương tác entity hoặc block. Những hành động đó có hợp đồng khác và Network không tuyên bố mô phỏng đầy đủ. Nếu câu hỏi cần xử lý server cho một block, cân nhắc Golem phía server với quyền và môi trường phù hợp. Nếu cần hành vi client đồ họa, thu bằng chứng từ client đó.

## Kiểm tra giới hạn báo cáo

Report có bộ đếm packet, form, transfer và lỗi trong phạm vi dữ liệu được giữ. Khi một giới hạn làm dừng hoặc từ chối dữ liệu, không diễn giải số đếm là toàn bộ phiên. Ghi trạng thái lỗi và kiểm tra capture. Dữ liệu tóm tắt có thể không chứa byte cần để phân tích một trường cụ thể.

Để so hai lần chạy, giữ cùng phiên bản công cụ và cùng điều kiện thử. Nếu số packet khác, kiểm tra thời lượng, số hop và các sự kiện nền. Một phiên dài hơn thường có nhiều input đứng yên hơn. So tốc độ trên khoảng thời gian tương ứng khi hợp đồng cung cấp thời gian đo, và ghi giới hạn của phép so.

Nếu báo cáo có text hoặc form, xem xét quyền riêng tư trước khi chia sẻ. Dữ liệu server là đầu vào không tin cậy ngay cả khi công cụ đã đọc JSON thành công. Không sao chép nội dung vào lệnh shell. Một tác nhân có thể trích dữ liệu cần thiết vào báo cáo có escape và giữ nguồn dưới quyền truy cập phù hợp.

## Ma trận thử kết nối

Tách ba phép thử. Phép đầu chỉ mở phiên và quit. Điều kiện là connect thành công, capture đóng theo trạng thái ghi nhận và verify không báo lỗi. Nếu mục tiêu là release gate, kiểm tra thêm các bằng chứng bắt buộc của gate, gồm xác thực, pack và trao đổi hai chiều. Đừng tự thêm khoảng stability vào tiêu chí release nếu hợp đồng gate không yêu cầu.

Phép thứ hai kiểm tra menu trên server thử. Sau connect, chờ form, kiểm tra nút thực tế rồi chọn. Kết quả cần là form hoặc text tiếp theo theo hợp đồng plugin. Phép thứ ba kiểm tra heartbeat trong khoảng định trước. Ghi số input, thời lượng và trạng thái kết nối. Ba phép thử có tiêu chí khác nhau nên không gộp thành một cờ thành công chung.

Mỗi lần dùng capture và report mới. Không ghi đè bằng chứng cũ khi một lần thử thất bại. Trước khi chạy, xác nhận quyền truy cập endpoint và dung lượng đĩa. Nếu chạy theo file, kiểm tra file kịch bản có thể đọc và JSON hợp lệ bằng trình kiểm tra cục bộ. Việc kiểm tra cú pháp chưa xác nhận server sẽ gửi form mong đợi.

## Đọc bằng chứng sau khi đóng

Sau khi quit, chờ recorder đóng và chạy verify. Đọc analyze để kiểm tra mốc phiên, lỗi và giới hạn. Nếu capture được mở nhưng chưa đóng, không dùng bộ đếm cuối như kết quả cố định. Nếu report được tạo nhưng verify thất bại, giữ report để chẩn đoán và đánh dấu lần thử không hợp lệ.

Đối với nhiều hop, lập bảng từng hop với mốc connect, pack, spawn và kết thúc. Một hop thành công không chứng minh hop sau thành công. Nếu công cụ dừng ở giới hạn hop, ghi rõ giới hạn cấu hình và transfer cuối. Không tiếp tục tới endpoint ngoài phạm vi được phép chỉ để hoàn thành bảng.

Nếu cần so hai build, dùng cùng kịch bản và điều kiện server. Ghi revision thực thi, không chỉ tên file. So sự kiện đầu tiên khác nhau trước khi so tổng packet. Nếu server thay đổi menu hoặc thời gian phản hồi, đưa khác biệt đó vào kết luận thay vì quy toàn bộ thay đổi cho client.

## Báo cáo release

Validation-report cần capture, nhãn server và môi trường repository với executable có revision được đóng dấu. Công cụ gọi script báo cáo sau khi capture đóng. Kết quả mặc định incomplete. Một nhãn pass chỉ được chấp nhận khi các gate tự động và thủ công bắt buộc đều đạt. Không tự đánh dấu kiểm tra thủ công là đạt vì chỉ thấy lệnh kết nối thành công.

Ở phép thử release chỉ cần spawn, kịch bản có thể quit ngay sau connect. Việc chọn menu và chờ stability là phép điều tra khác. Giữ riêng bằng chứng theo mục tiêu để kết quả có thể được rà soát độc lập.

Khi rà báo cáo, giữ mã thoát của trình tạo báo cáo cùng trạng thái phiên. Nếu công cụ báo lỗi sau spawn, xác định bước nào thực sự thất bại trước khi mở kết nối mới.

Ghi revision của công cụ tạo báo cáo.
