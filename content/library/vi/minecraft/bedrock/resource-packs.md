---
path: /library/minecraft/bedrock/resource-packs/
kind: wiki
title: "Resource Pack trong Bedrock"
description: "Vòng đời thương lượng gói tài nguyên và ý nghĩa của từng loại bằng chứng."
category: technology
topics: [minecraft, bedrock, protocol]
translationKey: bedrock-resource-packs
order: 25
---

## Gói tài nguyên và phiên Bedrock

Resource pack cung cấp tài nguyên mà client có thể cần khi vào world. Trong phiên, server có thể gửi danh sách gói, thông tin tải và thứ tự stack. Việc lưu được một archive chỉ xác nhận một phần đường đi. Để biết phiên đã hoàn tất, cần quan sát phản hồi, stack và mốc khởi tạo tiếp theo.

Trang này theo hợp đồng BES tại revision đã ghim. [Tài liệu resource pack](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/resource-packs.md) phân biệt đường tải, lưu và chuyển tiếp. Với capture lịch sử, kiểm tra phiên bản trước khi áp dụng các trường mới.

## Offer và stack

ResourcePacksInfo mô tả lời mời ban đầu. ResourcePackStack mô tả stack ở giai đoạn sau. Chúng là hai packet riêng, có thể có cờ và metadata khác nhau theo hợp đồng. Không lấy cờ từ offer để tự điền mọi trường của stack.

Giữ định danh, phiên bản, kích thước và thứ tự của từng entry. Một tên hiển thị không đủ làm khóa. Nếu có entry lặp, giữ dấu lặp trên dây và kiểm tra cách implementation xử lý. Không tự khử trùng danh sách vì có thể thay đổi ý nghĩa quan sát.

## Đường chunk và URL

Một gói có thể được tải qua chunk của phiên hoặc có URL được quảng bá. BES có cache URL theo kết nối cho các offer phù hợp. Bộ đọc chỉ lấy URL từ offer hiện tại đã giải mã đầy đủ. Dữ liệu packet lỗi hoặc còn byte dư không được kích hoạt tải phụ.

Sau khi tải, kiểm tra archive khớp UUID, version và kích thước quảng bá theo hợp đồng. Giới hạn kích thước cục bộ và giới hạn body áp dụng cả khi Content-Length thiếu hoặc sai. Việc tải URL thất bại có thể dẫn đến đường chunk dự phòng theo thư viện. Ghi riêng lỗi URL và kết quả fallback.

## Ranh giới kích thước

Kích thước quảng bá là một dữ kiện từ phía gửi. Nó không tự chứng minh số byte đã nhận. Bộ đọc cần giới hạn trước khi ghi file tạm, theo dõi số byte thực và kiểm tra kết thúc stream. BES ghi giới hạn an toàn URL trong tài liệu ở mức 512 MiB, đồng thời giới hạn body theo kích thước được chấp nhận.

Nếu stream trả lỗi sau khi đã có ZIP hoàn chỉnh, không công bố thành công chỉ vì parser mở được. Kiểm tra lỗi copy và close trước khi parse. [Bản rà lỗi stream](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/capture-failure-review-2026-10-18.md) ghi fixture tái hiện và giới hạn kết luận về phiên lịch sử.

## Proxy phục vụ hai phía

Proxy nhận gói upstream rồi phục vụ client downstream. URL phía upstream không được chuyển nguyên thành endpoint tải của downstream trong đường BES mô tả. Proxy chuẩn bị bản archive-backed để phục vụ qua kết nối của mình. Metadata offer có thể được giữ, nhưng danh sách entry phải khớp gói có thể phục vụ.

Nếu cần giữ byte offer gốc, implementation kiểm tra payload đã chuẩn bị có tương đương theo hợp đồng hay không. Khi phải dựng lại, ghi rõ phần thay đổi. Không khẳng định hai offer giống byte chỉ vì danh sách tên giống nhau.

## Thứ tự hoàn tất

Trong phiên proxy bình thường, BES giữ stack upstream đã kiểm tra rồi chờ downstream hoàn tất trao đổi gói trước khi gửi phản hồi hoàn tất upstream. Sau đó mới tiếp tục khởi tạo world. Quyết định này tránh để upstream đã vào world trong lúc downstream còn tải gói.

Phiên OP SMP lịch sử giữ đủ bảy archive nhưng bị Disconnect trước downstream spawn. Audit sau ghi kiểm thử ở runtime cụ thể với thứ tự trì hoãn. Điều này không biến mọi lỗi tải gói thành cùng một race. [Quyết định thứ tự](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0014-defer-upstream-pack-completion.md) và [audit runtime](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/audits/AUDIT-0226-deferred-pack-live-validation.md) ghi phạm vi.

## Archive gốc và bản giải mã

Gói mã hóa có archive gốc và có thể có bản giải mã dẫn xuất nếu được bật và đủ thông tin. Giữ riêng hai hiện vật. Hash của bản giải mã không thay hash archive gốc. Khóa nội dung và contents manifest có thể nhạy cảm.

Không thể suy khóa từ archive chỉ vì file có mặt. Một capture cũ thiếu thông tin kết nối không tự trở thành giải mã được khi dùng công cụ mới. Ghi trạng thái thiếu khóa, định dạng chưa hỗ trợ hoặc lỗi giải mã theo bằng chứng.

## Capture và công cụ nhập

BedrockPackArchive đọc capture native đã đóng theo hợp đồng. Nó kiểm tra capture và tìm archive dẫn xuất cùng manifest qua quan hệ parent sequence. Capture failed có thể qua verify nhưng vẫn không đủ điều kiện nhập theo công cụ. Đường xuất portable phù hợp cho việc giữ phiên thất bại.

Bản nhập ngoại tuyến từ định dạng khác không tự có nguồn gốc archive và khóa tương đương. Không giả định byte cache opaque là gói hoàn chỉnh. Giữ nguồn không đổi và báo phần không ánh xạ. [README công cụ nhập](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/cmd/bedrock-pack-archive/README.md) mô tả lệnh và giới hạn.

## An toàn khi giải nén

Đường dẫn trong ZIP là input không tin cậy. Kiểm tra đường dẫn ra ngoài thư mục đích, symlink, entry trùng và manifest xung đột theo hợp đồng importer. Không giải nén vào thư mục có dữ liệu quan trọng. Dùng output root riêng, có quyền hạn chế và một writer theo hướng dẫn.

Tên và hash có thể cho phép dùng lại thư mục đã nhập. Việc dùng lại không tự kiểm tra mọi file đã tồn tại. Khi cần xác minh độc lập, dùng output mới và so index cùng archive nguồn. Không coi tên thư mục là bằng chứng toàn vẹn.

## Đọc index

Index lưu nguồn capture, sequence, hop, định danh pack, hash ZIP và đường dẫn. Hash có thể thuộc bản plaintext dẫn xuất được chọn để giải nén. Đọc trường nguồn để phân biệt với archive mã hóa. Một pack có thể xuất hiện ở nhiều phiên nhưng cần giữ provenance từng lần.

Nếu cùng tên nhưng hash khác, không gộp chỉ theo tên. Nếu hash giống, điều đó xác nhận nội dung được băm giống theo phép kiểm tra, chưa chứng minh cùng lần tải hay cùng server. Giữ các dòng index cần thiết cho lịch sử.

## Báo cáo mức hoàn tất

Một báo cáo có thể tách số gói được mời, số archive nhận, số gói giải mã và mốc spawn. Mẫu số cần theo đúng offer và hop. Không lấy số file trong thư mục làm số gói đã được áp dụng. Khi có lỗi, ghi mốc cuối và loại lỗi nguồn.

Với yêu cầu chỉ kiểm tra packs-only, phiên dừng trước spawn theo thiết kế. Khi yêu cầu release cần spawn và đóng sạch, packs-only chưa đủ. [Quy trình validation](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/validation.md) nêu các mốc cần cho phạm vi đó.

## Một ca thiếu archive

Giả sử offer có ba entry, archive lưu được hai. Kiểm tra entry còn thiếu đã có URL hay dùng chunk, có lỗi stream hay không và fallback có được chấp nhận không. Nếu phiên đóng trước khi hoàn tất, giữ trạng thái chưa hoàn tất. Không tự tạo archive rỗng để đủ số lượng.

Nếu cả ba archive có nhưng phiên vẫn đóng trước spawn, chuyển câu hỏi sang thứ tự hoàn tất và trạng thái kết nối. Không mặc định archive thứ ba hỏng. Một phép thử có kiểm soát thứ tự có thể phân biệt hai giả thuyết.

## Bàn giao

Ghi source revision, capture, hop, định danh gói, trạng thái archive và nguồn dẫn xuất. Giữ khóa, token và nội dung gói trong nơi được phép. Báo cáo công khai chỉ cần bằng chứng đã làm sạch và đường tham chiếu có kiểm soát.

Quyền truy cập kỹ thuật không cấp quyền phân phối tài sản. Kiểm tra quyền sử dụng trước khi tải, lưu hay chia sẻ. [Phạm vi sử dụng có trách nhiệm](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/legal-and-responsible-use.md) ghi các giới hạn của dự án.
## Đọc các cờ của offer và stack

ResourcePacksInfo có metadata cho việc trình bày offer, bao gồm cờ bắt buộc và các thuộc tính liên quan. ResourcePackStack là thông điệp sau với hợp đồng riêng, gồm thứ tự stack, phiên bản game cơ sở và các cờ của nó. So hai packet phải theo trường tương ứng. Một cờ khác giá trị không tự là lỗi nếu hợp đồng không yêu cầu chúng bằng nhau.

Bản ghi nghiên cứu về một phiên Hive cũ thiếu capture nguồn có thể kiểm tra độc lập. Vì vậy quan sát lịch sử về hai cờ trong ghi chú ấy chưa được xác minh. Khi cần quyết định thay code, dùng bằng chứng có nguồn truy được hoặc fixture có kiểm soát. [Ghi chú thương lượng](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/resource-pack-negotiation.md) ghi giới hạn này.

## Kiểm tra URL trước khi tải

Một URL được quảng bá không tự là quyền tải mọi địa chỉ. Đường cache được mô tả chỉ xử lý URL từ offer hiện tại, sau khi packet giải mã đầy đủ và không còn byte dư. Kiểm tra scheme HTTP hoặc HTTPS và host. Kết nối tải gắn với context phiên để việc hủy phiên cũng dừng yêu cầu đang chạy.

Giới hạn body phải thực thi khi đọc, vì Content-Length có thể thiếu hoặc không đúng. So kích thước thực, UUID và version của archive với entry. Nếu URL thất bại, giữ cảnh báo gốc và quan sát đường fallback; không thay URL bằng endpoint đoán được.

## Một ma trận trạng thái gói

Với mỗi entry, theo dõi đã được mời, có nguồn URL hay chunk, kết quả tải, archive được giữ, trạng thái giải mã và phản hồi hoàn tất. Một entry có thể có URL lỗi nhưng sau đó tải thành công qua chunk. Nếu chỉ giữ trạng thái cuối, mất thông tin cần để giải thích chi phí hoặc lỗi ban đầu.

Giả sử offer có A và B. A tải URL thành công, B tải URL lỗi rồi chunk thành công. Báo cáo có hai archive và một lỗi URL đã được khắc phục bằng fallback. Nếu B không hoàn tất, số archive là một. Cả hai trường hợp cần tách trạng thái khỏi mốc spawn.

## Bảo toàn thứ tự stack

Thứ tự gói có thể ảnh hưởng cách client áp dụng tài nguyên. Khi proxy dựng offer downstream, chỉ đưa những archive nó có thể phục vụ. Metadata URL upstream không được chuyển nguyên thành URL tải của client downstream trong đường được mô tả.

Stack sau đó là ranh giới khác. BES giữ các trường đã biết và có thể dùng byte raw khi payload chuẩn bị tương đương và protocol khớp. Nếu cần thay đổi, đường typed có thể serialize lại. Kiểm tra thứ tự, cờ và metadata riêng, đồng thời ghi lại trường nào đã được thay.

## Chẩn đoán thứ tự hoàn tất

Trong đường proxy bình thường, upstream đã có stack được kiểm tra nhưng phản hồi hoàn tất chưa gửi. Listener phục vụ downstream trước. Khi downstream hoàn tất trao đổi, đường upstream mới tiếp tục world startup. Việc chờ này giữ hai tiến trình theo thứ tự mong muốn mà không tự tạo phản hồi gameplay.

Nếu downstream đóng trong lúc tải, kiểm tra việc giải phóng trạng thái chờ và không gửi hoàn tất sai. Nếu upstream đóng trước, giữ lỗi đúng hop. Test cần điều khiển các mốc bằng tín hiệu, không dựa vào sleep. Audit lịch sử không đặt một timeout chung cho mọi server.

## Đọc index nhập archive

Một lệnh nhập dùng capture native đã đóng và output root riêng. Trước khi giải nén, công cụ kiểm tra capture và tìm artifact theo parent sequence. Với gói mã hóa, cần các hiện vật dẫn xuất thích hợp từ kết nối gốc. Công cụ không thể tự lấy lại khóa đã thiếu trong capture cũ.

Index append-only ghi nguồn, hop, sequence, pack, hash và đường dẫn. Hash của ZIP được chọn có thể là hash bản plaintext. Khi đối chiếu, lấy đúng loại hash. Một thư mục được dùng lại theo tên và hash chưa được xác minh từng file; dùng output mới nếu cần kiểm tra độc lập.

## Kiểm tra archive tổng hợp

Tạo ZIP nhỏ có manifest hợp lệ và một tệp nội dung tự tạo. Thêm fixture đường dẫn thoát thư mục, symlink và entry trùng. Importer cần từ chối theo hợp đồng mà không ghi ra ngoài output root. Kiểm tra cả file còn lại sau lỗi, không chỉ mã thoát.

Với hai manifest ở các vị trí khác nhau, đối chiếu quy tắc chọn và xung đột của importer. Không tự chọn manifest đầu tiên theo thứ tự hệ thống file. Giữ nguồn nguyên vẹn và dùng thư mục tạm riêng cho mỗi ca.

## Báo cáo thiếu dữ liệu

Nếu capture failed nhưng toàn vẹn, công cụ nhập vẫn có thể từ chối vì yêu cầu trạng thái closed. Đây là hai hợp đồng khác. Muốn lưu phiên lỗi, dùng đường xuất phù hợp và giữ status gốc. Không sửa manifest thành closed để qua bộ nhập.

Khi không có archive giải mã, phân biệt gói không mã hóa, chưa bật dẫn xuất, thiếu dữ liệu và lỗi giải mã. Không công khai khóa hoặc nội dung contents manifest. Một báo cáo công khai có thể dùng định danh đã làm sạch và hash được phép chia sẻ.

## Chế độ packs-only

Packs-only thực hiện đăng nhập upstream và trao đổi gói rồi đóng ở ranh giới đã định. Theo tài liệu, nó dừng sau khi stack được chấp nhận và phản hồi hoàn tất được flush. Nó không yêu cầu spawn. Vì vậy một báo cáo packs-only đạt phù hợp cho câu hỏi tải gói, chưa đủ cho kiểm thử khởi tạo world.

Các tùy chọn listener và theo transfer phía client không kết hợp với chế độ này theo hợp đồng CLI. Khi dùng, chọn đường capture riêng và bảo vệ dữ liệu xác thực. Nếu cần bản dẫn xuất giải mã, phải bật tùy chọn lúc phiên chạy. Đừng giả định một lần nhập offline sẽ tự có khóa còn thiếu.

## Bản sao tiện dụng và dữ liệu gốc

Thư mục artifacts có thể chứa bản sao ZIP theo hash. Bộ tạo thư mục sao chép byte đã có, không tự tải tài nguyên hoặc giải mã. Những bản sao là file độc lập, không phải hard link tới blob nguồn. Việc sửa bản tiện dụng không nên làm thay đổi capture gốc.

Trong phiên đang chạy, reader nền có thể chậm hơn luồng mạng. Chờ các giai đoạn đóng và hoàn tất artifacts trước khi coi index là cuối cùng. Một status còn open sau khi tiến trình bị ngắt không xác nhận các thư mục đã hoàn thành. [Hợp đồng thư mục phiên](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/session-artifacts.md) mô tả độ trễ và trạng thái.

## Hiện vật giải mã theo quan hệ cha

Với định dạng được hỗ trợ, sự kiện contents manifest và archive giải mã tham chiếu archive gốc qua parent sequence. Manifest đã giải có thể chứa khóa từng file, nên cần bảo vệ như dữ liệu nhạy cảm. Metadata công khai của event không cần chứa các khóa ấy.

Bản ZIP dẫn xuất có thể giữ nguyên một số metadata plaintext và giải các file được khai báo theo hợp đồng. Không lấy hash ZIP dẫn xuất để kiểm tra byte archive mã hóa. Khi công cụ báo decrypt_error, giữ archive gốc và giới hạn được ghi. Lỗi dẫn xuất không tự nghĩa là phiên mạng thất bại.

## Nhập một capture đã đóng

Lệnh minh họa dưới đây đọc một capture native đã đóng. Thay đường dẫn bằng thư mục riêng do bạn quản lý. Output nên mới và chỉ có một tiến trình ghi theo hướng dẫn importer.

~~~powershell
.\bin\bedrock-pack-archive.exe archive --capture .\captures\example --output .\private-output
~~~

Sau khi chạy, kiểm tra index và mã thoát. Một entry có thể trỏ tới thư mục được dùng lại. Nếu cần xác minh độc lập, nhập vào output mới rồi so file với archive được chọn. Không dùng tên thư mục thay cho hash và không đưa nội dung gói vào báo cáo công khai.

## Đường dẫn ZIP là dữ liệu đầu vào

Một entry ZIP có thể cố chỉ tới vị trí ngoài output hoặc trùng tên với entry khác. Importer cần kiểm tra đường dẫn, loại entry và xung đột trước khi ghi. Symlink và manifest mâu thuẫn cần được xử lý theo hợp đồng từ chối. Dùng fixture tổng hợp để thử mà không cần giải nén gói thật.

Sau lỗi, kiểm tra file tạm và index. Một lần nhập dở không nên được ghi như đã hoàn tất. Khi tái sử dụng output, không chạy nhiều writer đồng thời nếu hợp đồng không hỗ trợ. Đối với dữ liệu cần giữ, tạo bản xuất mới và so riêng.

## Một báo cáo ba gói

Giả sử một hop mời ba gói, hai archive được lưu, một archive mã hóa chưa có bản giải. Báo cáo nên ghi ba lời mời, hai archive, trạng thái giải mã của từng gói và mốc cuối phiên. Không lấy số ZIP plaintext làm tổng số gói được mời.

Nếu hop kế tiếp dùng cùng tên gói, giữ định danh và nguồn theo hop. Cùng UUID hoặc tên không tự chứng minh byte giống nhau ở hai lần tải. So hash đúng loại và version, rồi ghi những khác biệt. Không nhập một phần của hop này vào kết quả hop khác.

## Kiểm tra một bản ZIP dẫn xuất

Đối với định dạng được tài liệu hỗ trợ, kết quả giải mã là ZIP riêng. Một số metadata plaintext được giữ nguyên; contents manifest đã giải được lưu riêng vì có thể chứa khóa. Không giả định ZIP dẫn xuất chứa nguyên mọi entry giống archive mã hóa. Kiểm tra hợp đồng về file nào được giữ, file nào được giải và file nào bị bỏ khỏi bản dẫn xuất.

Một phép kiểm tra tổng hợp có thể tạo archive với manifest gốc, một file metadata và một file được khai báo cần xử lý. So byte metadata ở hai bản, kiểm tra file dẫn xuất theo fixture và xác nhận parent sequence trỏ về archive gốc. Nếu giải mã lỗi, giữ bản gốc và cảnh báo. Không ghi đè archive để làm đường đọc đơn giản hơn.

## Phân biệt lỗi tải và lỗi áp dụng

Nếu server đã gửi stack nhưng client chưa báo hoàn tất, xem mốc cuối theo từng hop. Có thể archive đã tải xong trong khi downstream vẫn đang xử lý. Nếu phản hồi hoàn tất đã được gửi, vẫn cần mốc khởi tạo sau để nói spawn thành công. Một ACK transport không thay xác nhận ở tầng gói.

Khi điều tra, lập bảng theo entry và mốc, rồi chọn khoảng đầu tiên thiếu xác nhận. Nếu URL lỗi nhưng fallback thành công, giữ cả hai. Nếu archive đủ nhưng phiên đóng, kiểm tra thứ tự trao đổi và lỗi kết nối. Không gán nguyên nhân cho gói cuối chỉ vì nó là file cuối trong thư mục.

Một index có nhiều dòng cho cùng tên gói cần được lọc theo capture và hop trước khi đếm. Nếu một bản sao tiện dụng đã tồn tại từ lần nhập trước, việc tái sử dụng nó không tạo bằng chứng tải mới. Ghi sequence nguồn và hash ZIP được chọn để phân biệt lần quan sát với lần xuất file.
