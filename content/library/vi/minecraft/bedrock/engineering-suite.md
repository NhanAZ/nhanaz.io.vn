---
path: /library/minecraft/bedrock/engineering-suite/
kind: wiki
title: "Bedrock Engineering Suite"
description: "Tổng quan bộ công cụ nghiên cứu, ghi lại và kiểm tra phiên Bedrock."
category: technology
topics: [minecraft, bedrock, bes, open-source]
translationKey: bedrock-engineering-suite
order: 21
---

## Bắt đầu từ câu hỏi cần trả lời

Bedrock Engineering Suite (BES) là bộ công cụ quan sát và kiểm thử phiên Minecraft Bedrock. Một phiên có thể đi qua proxy, bộ ghi, trình xem và bộ phân tích. Golem cung cấp các cách chạy kịch bản trên server thử hoặc qua kết nối mạng. Chọn thành phần theo câu hỏi cần trả lời giúp tránh thu thập dữ liệu quá mức và tránh kết luận vượt khỏi điều công cụ thực sự thấy.

Trang này dùng [tham chiếu lệnh](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/cli.md), [hướng dẫn tài khoản](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/authentication.md) và [mô tả artifact](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/session-artifacts.md) tại revision đã ghim. Lệnh có thể thay đổi giữa các bản dựng. Hãy kiểm tra phiên bản và help của bản đang dùng trước khi chạy. Ví dụ chỉ dành cho server và tài khoản được phép kiểm thử.

## Bản đồ thành phần

| Thành phần | Bằng chứng phù hợp | Giới hạn |
| --- | --- | --- |
| Proxy | Trao đổi ở hai đầu kết nối | Không quan sát việc client đã hiển thị |
| Capture | Sự kiện và byte tại ranh giới ghi | Không chứa toàn bộ trạng thái server |
| Viewer và CLI | Truy vấn và kiểm tra dữ liệu đã ghi | View có thể bị giới hạn hoặc chưa hoàn tất |
| Golem phía server | Trạng thái và sự kiện trong server thử | Không đi qua kết nối client thật |
| Golem Network | Đăng nhập, spawn và tương tác qua giao thức | Không mô phỏng đầy đủ vật lý và đồ họa |

Proxy nhận một client ở đầu cục bộ và mở một phiên độc lập tới server. Hai đầu có thể thương lượng ở các thời điểm khác nhau. Bộ ghi lưu sự kiện theo thứ tự và tham chiếu byte gốc bằng hash. Viewer đọc bản ghi để hỗ trợ quan sát. CLI thực hiện các thao tác kiểm tra và phân tích có thể dùng trong quy trình tự động.

Golem phía server điều khiển người chơi mô phỏng trong server thử nghiệm. Golem network dùng client giao thức trực tiếp. MCP cung cấp công cụ cho host tác nhân theo chế độ đã cấu hình. Mỗi chế độ có quyền và nguồn bằng chứng khác nhau. Một kết quả do tác nhân gửi tới không tự chứng minh server đã áp dụng hành động.

Artifact là các thư mục tiện dụng được tạo từ bản ghi, chẳng hạn chỉ mục pack, ảnh skin và các nhóm sự kiện. Bản ghi chuẩn và artifact có vòng đời kiểm tra khác nhau. Một file ảnh tồn tại không chứng minh mọi sự kiện đã được xử lý. Ngược lại, lỗi tạo ảnh không nhất thiết làm mất byte trong capture chuẩn.

## Xác định bản dựng

Dùng version để ghi nhận bản dựng và giao thức. Dùng help để xem cú pháp hiện hành, nhất là khi chuyển giữa run, golem network và golem mcp. Đặt cờ trước tham số đường dẫn theo hướng dẫn CLI. Trích phiên bản vào báo cáo cùng lệnh đã chạy và loại môi trường.

~~~powershell
.inedrock-engineering-suite.exe version
.inedrock-engineering-suite.exe help run
.inedrock-engineering-suite.exe help golem network
.inedrock-engineering-suite.exe help golem mcp
~~~

Tên file thực thi và vị trí phụ thuộc bản cài. Nếu lệnh không tồn tại, kiểm tra đường dẫn và help của bản dựng thay vì suy đoán cờ. Các công cụ chạy từ terminal cần được phân biệt với giao diện desktop. Tự động hóa nên gọi executable và đọc mã thoát của tiến trình.

## Chọn đường thu thập

Khi cần theo dõi client thật, dùng proxy trên endpoint được phép. Chế độ run có thể ghi capture và mở viewer theo tùy chọn. Khi chỉ cần trao đổi pack, chế độ packs-only có thể dừng trước spawn. Khi cần một kịch bản qua client giao thức, xem Golem network. Khi câu hỏi liên quan xử lý trong server do mình quản lý, mô phỏng phía server có thể cung cấp quan sát gần logic xử lý hơn.

Không bật mọi tùy chọn theo thói quen. Ghi datagram bổ sung dữ liệu nhạy cảm và tăng dung lượng. Giải mã resource pack là tùy chọn riêng, liên quan quyền với nội dung. Đồng bộ đĩa từng sự kiện có thể làm chậm chuyển tiếp khi hàng đợi đầy. Ghi rõ tùy chọn và lý do chọn trong kế hoạch thử.

~~~powershell
.inedrock-engineering-suite.exe run --upstream "<UPSTREAM>" --auth device
~~~

Địa chỉ là chỗ thay thế bằng endpoint hợp lệ. Kiểm tra chính sách xác thực của từng phía và giữ mặc định kiểm tra cho server thực. Nếu chỉ đọc file đã có, không cần mở một phiên mới hay đăng nhập tài khoản.

## Theo dõi một phiên từ đầu đến cuối

Trước khi chạy, ghi câu hỏi cụ thể, chẳng hạn phiên dừng ở giai đoạn nào sau khi trao đổi tài nguyên. Xác định tín hiệu mong đợi và điều kiện dừng. Sau khi client kết nối, ghi mốc bắt đầu, vai trò hai phía và các sự kiện liên quan. Khi kết thúc, chờ recorder và trình tạo artifact hoàn tất.

Trên Windows, nhấn Ctrl+C một lần trong terminal đang chạy proxy và giữ cửa sổ mở trong lúc đóng. Thông báo dừng sạch chỉ mô tả quá trình đóng. Hãy đọc riêng trạng thái phiên và giới hạn. Một phiên chưa có client có thể tạo capture chưa hoàn chỉnh dù tiến trình đã dừng có trật tự.

~~~powershell
.inedrock-engineering-suite.exe verify "<CAPTURE_DIR>"
.inedrock-engineering-suite.exe analyze "<CAPTURE_DIR>"
~~~

Kiểm tra mã thoát và JSON đầu ra. Verify kiểm tra tính toàn vẹn của sự kiện và blob được tham chiếu. Analyze tóm tắt mốc, lưu lượng và giới hạn theo hợp đồng của nó. Hai lệnh trả lời hai câu hỏi khác nhau. Kết quả toàn vẹn không bảo đảm phiên đạt mục tiêu kiểm thử.

## Đọc cấu trúc lưu trữ

Capture có manifest, chuỗi sự kiện và các blob định địa chỉ bằng hash. Tham chiếu từ sự kiện cho phép quay lại byte nguồn. Các thư mục artifact được tạo khi có dữ liệu liên quan. Không có file cape có thể chỉ là phiên không quan sát được cape. Một trạng thái open sau khi tiến trình bị ngắt không chứng minh thư mục đã hoàn tất.

Artifact có status riêng và có thể chậm hơn luồng mạng. Trình đọc nền theo dõi sự kiện đã ghi, không làm mọi thao tác ảnh và ZIP trên đường chuyển tiếp. Khi đọc kết quả, so mốc sự kiện cuối với manifest đóng và kiểm tra errors nếu có. Bản xuất bdpcap tập trung vào dữ liệu chuẩn, không bao gồm mọi thư mục tiện dụng.

## Phân tích và bàn giao

Một báo cáo tốt chỉ rõ câu hỏi, nguồn, khoảng sự kiện và giới hạn. Để giải thích một lỗi, chọn một chuỗi sự kiện tối thiểu có thể phân biệt các giả thuyết. Nếu chỉ thấy client nhận ngắt kết nối, chưa thể khẳng định nguyên nhân trong plugin. Hãy đối chiếu nhật ký server được phép truy cập hoặc chạy thử phía server có kiểm soát.

Dữ liệu có thể chứa định danh, nội dung chat, thông tin tài khoản và tài nguyên bên thứ ba. Chỉ chia sẻ phần cần thiết theo quyền cho phép. Không đưa token, khóa hay pack đã giải mã vào commit. Khi tạo mẫu đã làm sạch, ghi lại rằng dữ liệu được sửa và kiểm tra xem mẫu còn tái hiện được lỗi không.

## Ví dụ lựa chọn công cụ

Giả sử mục tiêu là xác định phiên có tải xong pack trước khi ngắt. Dùng capture để xem thứ tự mốc trao đổi và lỗi. Nếu cần kiểm tra server có nhận hành động sau spawn, dùng nhật ký phía server hoặc kịch bản Golem phù hợp. Không dùng một ZIP đã lưu để suy ra toàn bộ thế giới đã được tải.

Nếu mục tiêu là kiểm tra một thuật toán trên bản ghi cũ, dùng công cụ đọc offline trước. Việc mở kết nối mới tạo thêm biến thời gian và quyền truy cập. Giữ nguyên bản gốc, làm việc trên bản sao khi cần sửa và ghi rõ phiên bản bộ phân tích. Một phép thử có thể lặp lại cần cả dữ liệu đầu vào lẫn điều kiện giải mã.

## Giới hạn nguồn

Tài liệu dự án mô tả hành vi tại revision đã ghim. Phiên bản khác có thể đổi tùy chọn, giới hạn hoặc định dạng. Khi trích dẫn một hành vi, ghi revision và đường dẫn tài liệu. Các nghiên cứu trong dự án phân biệt dữ liệu quan sát với quyết định thiết kế. Không suy rộng kết quả thử nghiệm một server thành cam kết tương thích mọi server.
## Hợp đồng giữa các bước

Hãy hình dung đường dữ liệu gồm nhận kết nối, thương lượng, chuyển tiếp, ghi sự kiện, tạo view và phân tích. Mỗi bước có đầu vào và kết quả riêng. Một lỗi tạo view không nhất thiết làm hỏng bản ghi chuẩn. Một lỗi trước thương lượng có thể để lại sự kiện kết nối mà không có dữ liệu thế giới. Khi đọc báo cáo, xác định bước cuối có bằng chứng trước khi đoán bước tiếp theo.

Ở proxy, sự kiện từ hai phía cần giữ vai trò và thứ tự. Một gói được quan sát ở một phía chưa chứng minh phía kia đã nhận nó. Nếu câu hỏi là dữ liệu đã được chuyển tiếp hay chưa, tìm sự kiện tương ứng ở cả hai phía và kiểm tra ý nghĩa của mốc ghi. Không ghép chỉ bằng thời gian gần nhau nếu có nhiều gói giống nhau.

Bản ghi có thể tham chiếu blob theo hash. Hash giúp kiểm tra nội dung được lưu có khớp tham chiếu. Nó không xác nhận nguồn từ một server cụ thể hoặc người ghi có quyền thu thập. Một bản ghi bị thiếu mốc nghiệp vụ vẫn có thể có mọi blob hợp lệ. Giữ câu hỏi về toàn vẹn và câu hỏi về độ đầy đủ thành hai phần riêng trong báo cáo.

## Tự động hóa kiểm tra bản ghi

Một script nên kiểm tra mã thoát trước khi đọc kết quả. Ví dụ sau giả sử executable và thư mục capture đã được người vận hành chọn. Nó lưu báo cáo vào thư mục làm việc riêng. Kiểm tra quyền đọc và không ghi đè một báo cáo đang cần giữ.

~~~powershell
$tool = ".inedrock-engineering-suite.exe"
$capture = "<CAPTURE_DIR>"
$report = & $tool verify $capture
if ($LASTEXITCODE -ne 0) {
    throw "Verification failed"
}
$result = $report | ConvertFrom-Json -ErrorAction Stop
$result
~~~

Đoạn này chỉ kiểm tra lệnh và cú pháp JSON. Để quyết định phiên đạt mục tiêu, đọc các trường theo hợp đồng phiên bản hiện hành và kiểm tra thêm mốc mong đợi. Không dựa vào việc có văn bản trên stdout. Công cụ có thể xuất JSON hợp lệ mô tả một phiên thất bại. Chẩn đoán trên stderr cần được thu riêng nếu quy trình cần lưu.

Nếu chạy nhiều capture, gắn mã định danh cho từng thư mục và ghi trạng thái kiểm tra độc lập. Một file thiếu không nên khiến kết quả các file trước bị gán thành công cho cả lô. Giới hạn quyền của báo cáo vì đường dẫn, tên endpoint hoặc metadata có thể nhạy cảm. Nếu lệnh bị ngắt, đánh dấu chưa hoàn tất và chạy lại trên bản ghi đã đóng.

## Ma trận chọn chế độ

Với lỗi chỉ xuất hiện ở client đồ họa, proxy có giá trị vì quan sát trao đổi của client đó. Với lỗi xử lý hành động trong plugin, nhật ký và kịch bản phía server giúp xác định hành động đã tới handler hay chưa. Với lỗi bộ giải mã, một capture cố định cho phép chạy nhiều phiên bản bộ phân tích trên cùng đầu vào.

Golem network phù hợp khi cần một client giao thức điều khiển theo kịch bản. Tuy nhiên hành vi của nó có thể khác client đồ họa về những gì được gửi hoặc nhận. Hãy ghi loại client trong kết quả. MCP là giao diện cho tác nhân gọi công cụ, còn quyền của công cụ phụ thuộc chế độ host khởi chạy. Đọc capture và điều khiển mô phỏng là hai quyền khác nhau.

Một phép thử có thể kết hợp nhiều nguồn. Ví dụ ghi một hành động hợp lệ ở client, kiểm tra sự kiện tới server và đối chiếu thay đổi trạng thái trong nhật ký server. Dùng mã lần thử do người vận hành quản lý nếu môi trường cho phép. Nếu thiếu cách liên kết, mô tả hai quan sát riêng và giữ kết luận ở mức chúng hỗ trợ.

## Một kế hoạch thử nghiệm nhỏ

Giả sử server thử nghiệm có một plugin ghi nhận khi người chơi tương tác với một đối tượng. Mục tiêu là xác định hành động có tới handler không. Trước hết ghi trạng thái ban đầu và cách đặt lại đối tượng. Chọn một hành động đơn giản có kết quả quan sát được. Ghi lần thử bằng client đã chọn, thu capture nếu cần và lưu nhật ký server theo quyền truy cập được cấp.

Sau đó so sánh ba mốc. Client phát hành động, phía server nhận dữ liệu tương ứng, handler ghi kết quả. Nếu chỉ có mốc đầu, chưa thể kết luận plugin bỏ qua hành động. Nếu handler nhận nhưng trạng thái không đổi, xem điều kiện của plugin và dữ liệu đầu vào. Nếu có trạng thái đổi, kiểm tra nó thuộc đúng lần thử và đối tượng.

Chạy một lượt đối chứng không có hành động để nhận diện sự kiện nền. Khi chạy lại, đặt lại trạng thái theo quy trình của server thử. Lưu phiên bản server, plugin, BES và cấu hình liên quan. Các yếu tố không kiểm soát được cần ghi vào báo cáo để người đọc đánh giá giới hạn.

## Đọc kết quả trong quy trình tác nhân

Một tác nhân nên nhận câu hỏi, nguồn được phép đọc và điều kiện dừng. Với nhiệm vụ phân tích offline, chỉ cấp đường dẫn tới bản ghi cần thiết. Với nhiệm vụ mô phỏng, nêu rõ server thử, hành động được phép và ngân sách lần thử. Quyền của công cụ cần khớp nhiệm vụ. Đừng đưa token vào lời nhắc để tiện tự động hóa.

Đầu ra nên có kết luận, mốc bằng chứng, phần chưa biết và bước tái hiện. Nếu công cụ trả lỗi, giữ loại lỗi và mã thoát. Nếu kết quả không có sự kiện mong đợi, phân biệt không quan sát được với quan sát xác nhận không xảy ra. Một lần thử thiếu dữ liệu không thể chứng minh hành vi không tồn tại.

## Khi nào nên mở phiên mới

Mở phiên mới khi cần kiểm tra hành vi phụ thuộc thời gian thực hoặc cấu hình server đã thay đổi. Giữ nguyên các điều kiện còn lại khi có thể. Với lỗi đọc dữ liệu, chạy lại bộ đọc trên cùng capture trước. Nếu đổi cả nguồn dữ liệu và phiên bản bộ đọc, khó xác định nguyên nhân khác biệt.

Đối với các bản xuất, ghi định dạng, phiên bản và giới hạn. Một bản xuất thế giới chỉ phản ánh vùng và trạng thái đã quan sát. Một view ảnh không thay thế byte nguồn. Lưu đường dẫn tham chiếu có kiểm soát để người rà soát có thể kiểm tra lại kết luận mà không cần thu thập lại toàn bộ phiên.

## Bàn giao và bảo trì

Khi chuyển kết quả cho người khác, cung cấp lệnh, phiên bản, mã định danh bản ghi và mô tả cách xác minh. Đưa dữ liệu nhạy cảm qua kênh được phép. Nếu chỉ chia sẻ bản đã làm sạch, ghi phần nào bị sửa và phép thử nào còn tái hiện được. Không đưa file cache tài khoản vào bộ bàn giao.

Khi nâng phiên bản, đọc thay đổi hợp đồng và chạy fixture cũ trước. So sánh mốc sự kiện, kiểu trường và trạng thái kiểm tra. Nếu kết quả khác, xác định thay đổi do dữ liệu, bộ giải mã hay quy tắc tổng hợp. Giữ cả kết quả cũ và mới cùng revision để có thể xem lại quyết định.

## Đọc một kết quả có giới hạn

Giả sử bản ghi toàn vẹn nhưng view báo lỗi khi tạo ảnh. Hãy kiểm tra lỗi có chỉ vào sự kiện nguồn nào, rồi đối chiếu blob và dữ liệu giải mã của sự kiện đó. Nếu blob còn nguyên, có thể điều tra bước tạo view mà không thu lại phiên. Nếu lỗi là nguồn bị cắt, cần xử lý tính toàn vẹn trước khi tin các kết quả dẫn xuất.

Một trường hợp khác là capture không có mốc spawn. Việc verify thành công chỉ cho biết dữ liệu đã ghi nhất quán. Kiểm tra trạng thái phiên, sự kiện kết nối và lý do kết thúc. Nếu người dùng dừng trước khi client vào, đó là kết quả hợp lệ của quá trình ghi nhưng chưa đạt mục tiêu thử spawn.

Khi lập tiêu chí chấp nhận, ghi điều kiện bắt buộc và điều kiện chưa quan sát. Ví dụ thử cập nhật block cần vị trí, lớp, trạng thái ban đầu và sự kiện cập nhật. Nếu thiếu trạng thái ban đầu, vẫn có thể mô tả cập nhật đã thấy nhưng chưa đủ để kết luận toàn bộ vùng thế giới.

## Giới hạn vận hành

Dự trù dung lượng cho byte gốc, sự kiện và bản sao artifact. Các file ZIP tiện dụng là bản sao độc lập nên có thể tốn thêm chỗ. Bản ghi dài cũng làm tăng chi phí đọc lại. Chọn thư mục trên ổ đủ dung lượng và có quyền truy cập phù hợp. Theo dõi cảnh báo lỗi ghi trong terminal.

Khi hệ thống dừng bất thường, giữ nguyên dữ liệu để điều tra. Kiểm tra manifest và trạng thái view, ghi nhận file còn mở hoặc chưa hoàn tất. Tạo bản sao trước khi thử sửa. Không đánh dấu thủ công một capture là hoàn tất chỉ vì thư mục có đủ tên file dự kiến.

## Phiếu kiểm tra trước khi chạy

Xác nhận quyền sử dụng endpoint, dung lượng đĩa và phiên bản công cụ. Viết câu hỏi, điều kiện dừng và dữ liệu tối thiểu cần ghi. Sau phiên, kiểm tra đóng recorder, trạng thái artifact và kết quả verify. Đọc lại bằng chứng cho từng kết luận. Nếu thiếu mốc bắt buộc, ghi rõ lần thử chưa kết luận được và lý do.
