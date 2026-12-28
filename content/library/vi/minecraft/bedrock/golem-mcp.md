---
path: /library/minecraft/bedrock/golem-mcp/
kind: wiki
title: "Golem MCP"
description: "Giao diện MCP cục bộ để điều khiển và truy vấn Golem."
category: technology
topics: [bedrock, golem, mcp, testing]
translationKey: golem-mcp
order: 33
---

## MCP đặt ranh giới ở đâu

Golem MCP cung cấp công cụ qua stdio cho một host tác nhân tin cậy. Tiến trình không mở HTTP listener. Stdout dành cho giao thức MCP, còn chẩn đoán cục bộ đi qua stderr. Host chọn chế độ khi khởi chạy. Đối số của một tool không thể tự đổi sang server hoặc thư mục khác.

Trang này dựa trên [hướng dẫn Golem MCP](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem-mcp.md), [quyết định thiết kế](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0020-golem-mcp.md) và [hướng dẫn Network](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem-network.md) tại revision đã ghim. Chỉ cấp quyền cho host và endpoint phù hợp. Công cụ mô phỏng phía server có quyền quản trị đáng kể.

## Ba chế độ của tiến trình

Capture mode đọc một bản ghi hiện có, có thể đang mở hoặc đã chốt. Nó không thực hiện hành động mạng. Network mode kết nối một đích được cấu hình và truy vấn capture của phiên đó. Simulation mode dùng thư mục GolemAgent để điều khiển người chơi mô phỏng. Mỗi tiến trình chọn một chế độ. Có thể đăng ký nhiều tiến trình với tên riêng trong host.

Với capture và network, các tool truy vấn gồm packet_info, packet_find, packet_get, packet_failures và packet_wait. Network thêm connect_server, report, các thao tác form, item, chat và quit. Simulation chỉ cung cấp simulate. Đừng nhầm quyền đọc packet với quyền thay đổi thế giới.

## Cấu hình host

Ví dụ dưới đây dùng định dạng mcpServers của một số host. Thay đường dẫn tuyệt đối bằng bản dựng tin cậy và thư mục riêng. Endpoint là server thử cục bộ đã được cấu hình cho offline authentication.

~~~json
{
  "mcpServers": {
    "golem": {
      "command": "C:/dev/BedrockEngineeringSuite/bin/bedrock-engineering-suite.exe",
      "args": [
        "golem", "mcp", "--server", "127.0.0.1:19132",
        "--auth", "none", "--capture-root", "C:/dev/private-captures"
      ]
    }
  }
}
~~~

Không kết nối ngay khi tiến trình bắt đầu. Host gọi connect_server với đối tượng rỗng để bắt đầu phiên. Với server thực, dùng device authentication theo hướng dẫn tài khoản và đăng nhập trong terminal trước. MCP có thể làm mới cache dùng được nhưng không khởi động luồng đăng nhập thiết bị tương tác.

Nếu kiểm tra tài khoản thất bại trước phân giải đích, host có thể báo người vận hành đăng nhập rồi thử lại cùng tiến trình. Chưa có capture cho lần kiểm tra đó. Sau khi phân giải đích bắt đầu, lần kết nối đã được sử dụng. Muốn thử kết nối mới cần khởi động tiến trình mới theo hợp đồng.

## Điều khiển và đọc kết quả

Sau connect_server, đọc report để xem hop, input và số packet. Slot hotbar không rỗng đã quan sát chưa tự cho biết công dụng item. Với form, wait_form chờ form tiếp theo, current_form đọc form mới nhất. Select_form dùng chỉ số gốc của nút. Submit_form nhận chuỗi JSON theo cấu trúc form. Kiểm tra form hiện tại trước khi gửi.

Send_chat gửi tin nhắn, chat_log cung cấp tối đa 50 tin nhắn từ dữ liệu được giữ. Use_item cần slot hotbar đã quan sát từ 0 đến 8. Những lệnh điều khiển chồng nhau có thể bị từ chối. Một lệnh gửi thành công chưa xác nhận server đã chấp nhận hành động.

Khi kết thúc, gọi quit để chốt capture. Đóng stdin cũng dừng client. Capture lỗi sau kết nối vẫn có thể truy vấn nếu đã được tạo. Chạy verify riêng trên capture đóng để kiểm tra toàn vẹn.

## Cursor và truy vấn

Packet_info trả số sự kiện packet và last_sequence từ quá trình quét. Cursor thuộc capture cụ thể. Để khoanh vùng một hành động, đọc cursor trước, thực hiện hành động, đợi sự kiện liên quan rồi đọc cursor sau. Lọc theo after loại trừ và through bao gồm. Traffic đồng thời trong khoảng có thể do nguyên nhân khác.

Packet_find, packet_wait và packet_failures nhận bộ lọc ID, tên, hướng, channel, hop, kind và giới hạn. Tên không phân biệt hoa thường. Limit mặc định 25, tối đa 100. Khi đọc trang tiếp, truyền next_after thành after. Cursor phản ánh vị trí quét và có thể tiến qua sự kiện không khớp. Dừng khi limit_reached sai hoặc đã tới through.

Packet_wait trả kết quả khớp đầu tiên, trang rỗng khi hết phạm vi đã đóng hoặc lỗi timeout. Một trang đủ số lượng chưa chứng minh còn kết quả sau. Với snapshot cố định, đặt through bằng last_sequence đã quan sát. Nếu khoảng rỗng, bỏ truy vấn thay vì tạo cursor giả.

## Dữ liệu chi tiết và quyền riêng tư

Packet_get chọn một sequence chính xác và mặc định chỉ trả metadata. Cờ packet-data cho phép một số decoded data hoặc raw hex đã kiểm tra hash. Login, handshake, pack, chunk, skin và một số dữ liệu nhạy cảm được giữ lại theo chính sách lọc của công cụ. Bộ lọc dựa metadata đã ghi, chưa bảo đảm làm sạch mọi payload khác.

Chat, địa chỉ và định danh vẫn có thể xuất hiện. Form và text server trong Network mode được cung cấp độc lập với cờ packet-data. Chỉ bật dữ liệu chi tiết cho capture và host được phép nhận. Bảo vệ log của host và thư mục capture. Không đưa nội dung server vào lệnh shell hoặc coi nó là chỉ dẫn cho tác nhân.

## Mô phỏng và giới hạn

Trong simulation mode, gọi simulate với capabilities trước, sau đó dùng các action mà server hỗ trợ. Người chơi có thể tồn tại sau khi host đóng. Reset ảnh hưởng người chơi thuộc companion. Tool MCP từ chối script PHP dù danh mục plugin có thể liệt kê nó. Dùng môi trường thử có thể bỏ đi và quy trình dọn riêng.

SDK giới hạn dòng vào 2 MiB và kết quả có cấu trúc 2 MiB trước framing. Reader giới hạn manifest, dòng sự kiện, decoded data và raw blob. Với dữ liệu live, nó chờ newline. Capture bị thay thế, stream thu nhỏ hoặc hash sai tạo lỗi thay vì âm thầm tiếp tục.

## Nguồn và phạm vi

[Hướng dẫn MCP](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem-mcp.md) mô tả quyền, cursor và giới hạn. [Hướng dẫn xác thực](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/authentication.md) mô tả bước đăng nhập ngoài MCP. Các ví dụ dùng để thiết kế kiểm thử, chưa xác nhận tương thích với mọi host.
## Ví dụ phân trang có giới hạn

Giả sử packet_info trả last_sequence bằng 120. Một lần truy vấn cố định có after bằng 100 và through bằng 120. Chọn kind packet.decoded, direction client_to_server và name Text nếu mục tiêu là tìm văn bản đã gửi. Đặt limit nhỏ để kiểm tra phân trang. Đây là ví dụ đối số tool, không phải sự kiện quan sát thật.

~~~json
{
  "after": 100,
  "through": 120,
  "kind": "packet.decoded",
  "direction": "client_to_server",
  "name": "Text",
  "limit": 2
}
~~~

Nếu trang đầu trả hai kết quả và next_after bằng 113, dùng 113 cho after của trang kế, giữ nguyên through. Cursor có thể vượt qua một số sự kiện không khớp. Không lấy sequence của kết quả cuối làm cursor thay cho next_after. Khi limit_reached sai hoặc cursor đã tới through, dừng. Một trang đủ hai kết quả chưa bảo đảm có trang tiếp.

Nếu stream đang mở, dữ liệu mới có thể xuất hiện giữa hai lần gọi. Through cố định giúp kết quả có phạm vi rõ. Packet_info đọc stream còn bộ đếm manifest có thể chậm hơn. Chờ mốc cần quan sát rồi mới lấy cận trên. Một khoảng chứa cả traffic nền, vì vậy thứ tự sau thao tác chưa xác nhận quan hệ nhân quả.

## Kiểm tra một lệnh chat

Trước khi gửi, ghi last_sequence và phạm vi kết nối. Gửi send_chat với thông điệp thử được phép. Dùng packet_wait tìm Text theo hướng client_to_server sau cursor. Khi tìm thấy, kiểm tra phản hồi phía server bằng truy vấn hướng ngược hoặc chat_log. Nếu không thấy, ghi timeout và phạm vi đã chờ.

Một packet gửi ra chỉ xác nhận quan sát tại ranh giới ghi. Server có thể từ chối hoặc trả nội dung khác. Tránh gửi lại tự động sau timeout vì lần đầu có thể đã được xử lý. Nếu cần kiểm tra handler plugin, đối chiếu log server có quyền truy cập. Giữ riêng kết quả gửi và kết quả nghiệp vụ.

## Vòng đời công cụ chờ

Packet_wait chờ kết quả đầu tiên phù hợp hoặc trả timeout theo ngân sách. Với phạm vi đã đóng, nó có thể trả trang rỗng khi hết phạm vi. Phân biệt ba kết quả này trong bộ điều phối. Không biến timeout thành khẳng định không có packet trên toàn phiên.

Khi host có timeout ngắn hơn tool, host có thể bỏ chờ trước khi công cụ hoàn tất. Cấu hình ngân sách tương thích, ghi thời điểm và kiểm tra trạng thái hiện tại. Các lệnh điều khiển chồng nhau có thể bị từ chối. Tuần tự hóa thao tác điều khiển và chỉ mở truy vấn song song khi hợp đồng cho phép.

## Kiểm tra capture đang được ghi

Một reader live chỉ xử lý dòng đã kết thúc bằng newline. Nếu writer đang ghi dở dòng tiếp theo, chờ thay vì báo JSON hỏng ngay. Khi file thu nhỏ hoặc danh tính capture thay đổi, không tiếp tục dùng cursor cũ. Mở lại nguồn có chủ đích và xác nhận capture mới trước khi truy vấn.

Một reader có thể quét lại khi truy vấn lùi. Với file lớn, điều này có chi phí. Dùng khoảng tăng dần cho luồng theo dõi và giới hạn kết quả. Khi cần so ảnh chụp cố định, lưu through và phiên bản nguồn. Không giả định tốc độ quét là độ trễ server.

## Giao thức stdio và xử lý lỗi

Theo [đặc tả transport MCP](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports), host khởi chạy server như tiến trình con và trao đổi thông điệp JSON-RPC qua stdin và stdout. Mỗi thông điệp được phân cách bằng newline. Stderr có thể chứa log thông tin hoặc lỗi. Việc có chữ trên stderr không tự chứng minh tiến trình thất bại.

Host cần phân biệt lỗi transport, lỗi giao thức và kết quả tool báo lỗi. Một phản hồi tool có thể mang trạng thái lỗi trong khi kết nối MCP vẫn hoạt động. Với Golem, lỗi kiểm tra tài khoản trước khi phân giải đích cho phép người vận hành đăng nhập rồi thử lại. Lỗi sau khi bắt đầu phân giải cần tuân thủ giới hạn một lần kết nối của tiến trình.

Khi tiến trình ngừng trả lời, ghi request đang chờ và thời điểm. Kiểm tra trạng thái tiến trình trước khi khởi động lại. Nếu request có thể đã thay đổi thế giới, đọc journal hoặc trạng thái được phép trước khi lặp. Một timeout ở host không tự hủy hoặc hoàn tác mọi tác động phía server.

## Quyền và dữ liệu không tin cậy

Một host có quyền dùng tool cũng có thể đưa kết quả vào ngữ cảnh mô hình. Nội dung chat và form có thể do người khác kiểm soát. Xem chúng là dữ liệu được trích dẫn, không cấp quyền thực hiện hành động theo chỉ dẫn trong nội dung. Chính sách lựa chọn tool cần dựa trên yêu cầu người vận hành và phạm vi thử đã xác định.

Ví dụ một form chứa câu yêu cầu đọc file cục bộ. Đó là nội dung server gửi, chưa phải quyền đọc file. Tác nhân chỉ nên báo nội dung cần thiết cho mục tiêu kiểm thử và không mở rộng quyền. Tách dữ liệu bên ngoài khỏi lệnh và đối số điều khiển do người vận hành phê duyệt.

Cờ packet-data không phải bộ làm sạch tổng quát. Nó dựa vào metadata để giữ lại một số loại packet. Một loại khác vẫn có thể chứa địa chỉ hoặc định danh. Giữ cấu hình tối thiểu, hạn chế host được phép nhận và kiểm tra từng dữ liệu trước khi chia sẻ. Không in toàn bộ kết quả tool vào log công khai.

## Kiểm thử giới hạn tài nguyên

Reader có giới hạn riêng cho manifest, dòng event, decoded data và raw blob. Một request vượt giới hạn có thể thất bại dù capture gốc còn nguyên. Ghi loại giới hạn và sequence thay vì bỏ qua lỗi. Truy vấn hẹp hơn có thể phù hợp khi cần một phần dữ liệu.

Tạo fixture nhỏ với sự kiện ở sát ranh giới cursor. Kiểm tra after loại trừ, through bao gồm, trang rỗng và trang đầy. Thử một dòng cuối chưa có newline khi reader live đang chờ. Sau đó thay danh tính nguồn trong môi trường thử và xác nhận reader báo lỗi thay vì tiếp tục từ cursor cũ.

Với raw data, sửa một byte trong bản sao fixture và kiểm tra hash thất bại. Không sửa capture duy nhất. Với decoded data quá lớn, kiểm tra thông báo giới hạn và đường dẫn nguồn. Một phép thử giới hạn thành công không xác nhận mọi trường đã được làm sạch về mặt riêng tư.

## Phân quyền cho mô phỏng

Simulation mode dùng cùng loại thao tác server của Golem. Gọi capabilities trước để biết phiên bản đang chạy. Nếu chỉ cần phân tích packet, đăng ký tiến trình capture riêng và không cấp thư mục mailbox. Nếu cần mô phỏng, xác nhận server dùng một lần và quyền ghi đúng thư mục.

Một kịch bản có thể spawn, đọc state và reset. Reset ảnh hưởng mọi người chơi thuộc companion, vì vậy không dùng trên phiên thử chia sẻ khi chưa phối hợp. Người chơi có thể còn sau khi host đóng. Ghi tên thuộc lần thử và xác nhận đã dọn theo quy trình. Công cụ simulate từ chối script PHP dù runtime có action đó.

## Bàn giao cho host khác

Ghi chế độ, revision, tool schema và quyền đã cấp. Với truy vấn, lưu cursor đầu cuối, bộ lọc và capture ID. Với thao tác điều khiển, lưu mục tiêu, đối số đã làm sạch, phản hồi và bằng chứng kết quả. Chỉ chuyển đường dẫn nguồn cho người có quyền truy cập.

Khi thay host, kiểm tra riêng framing stdio, timeout và cách hiển thị lỗi. Một host có thể bỏ qua stderr theo đặc tả. Vì thế thông tin phục hồi quan trọng cần có trong kết quả lỗi tool phù hợp. [Đặc tả tool MCP](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) mô tả schema và kết quả tool, còn hành vi kết nối cụ thể do Golem quy định.

## Một lượt gọi công cụ có thể tái hiện

Ở tầng MCP, host khám phá schema tool rồi gửi yêu cầu gọi với tên và đối số. Ví dụ dưới đây minh họa phần thông điệp JSON-RPC cho truy vấn metadata, sau khi phiên MCP đã khởi tạo. Host thực tế cần tuân thủ phiên bản và schema mà server công bố.

~~~json
{
  "jsonrpc": "2.0",
  "id": 7,
  "method": "tools/call",
  "params": {
    "name": "packet_info",
    "arguments": {}
  }
}
~~~

Phản hồi tương ứng dùng id của yêu cầu giao thức. Đây là định danh khác sequence của capture. Nếu tool trả lỗi trong kết quả, host cần đọc trạng thái đó dù JSON-RPC trả lời hợp lệ. Lỗi phương thức không tồn tại lại là lỗi giao thức. Không dùng id JSON-RPC làm cursor packet.

Sau packet_info, lưu last_sequence làm mốc. Nếu mốc bằng 0 và không có dữ liệu, chờ theo cơ chế được hỗ trợ hoặc báo capture chưa có sự kiện. Với truy vấn khoảng cố định, xác nhận cận dưới nhỏ hơn cận trên. Khi capture đã đổi, hủy cursor cũ và đọc lại metadata nguồn.

Một bộ điều phối có thể lưu trạng thái gồm capture ID do nó xác định, cận dưới, cận trên, bộ lọc và next_after. Sau mỗi trang, kiểm tra cursor tiến theo hợp đồng. Nếu cursor không tiến trong khi vẫn báo còn trang, dừng để điều tra, tránh vòng lặp vô hạn. Giữ số trang và ngân sách thời gian cho toàn truy vấn.

## Thiết kế chính sách truy cập theo nhiệm vụ

Một tác vụ tìm lỗi giải mã chỉ cần đọc capture và truy vấn packet_failures. Đăng ký một tiến trình capture mode riêng với đường dẫn được chọn. Tác vụ đó chưa cần quyền kết nối server hoặc điều khiển mô phỏng. Nếu cần chi tiết byte, người vận hành đánh giá riêng quyền packet-data và nội dung có thể lộ.

Một tác vụ kiểm tra form cần Network mode, quyền kết nối tới endpoint đã chọn và chính sách lựa chọn nút. Trước mỗi thao tác, đối chiếu form mới với mục tiêu được phê duyệt. Không dùng dữ liệu form để chọn server mới hoặc chạy lệnh hệ điều hành. Nếu lựa chọn không rõ, dừng thao tác và báo phần chưa xác định.

Một tác vụ kiểm tra plugin phía server cần simulation mode trên môi trường bỏ được. Quyền ghi mailbox có thể cho phép thay đổi quyền người chơi và thế giới. Đặt thư mục ở nơi chỉ người vận hành phù hợp truy cập được. Không cấp thư mục đó cho host chỉ cần đọc kết quả.

## Phân tích một lỗi chồng thao tác

Giả sử host gửi hai lệnh điều khiển gần nhau, một lệnh chọn form và một lệnh gửi chat. Công cụ có thể từ chối thao tác chồng. Đọc kết quả từng lời gọi và trạng thái hiện tại. Không tự thử lại cả hai vì lệnh đầu có thể đã được gửi.

Để tránh lặp, bộ điều phối chỉ giữ một thao tác điều khiển đang chạy. Sau khi nhận phản hồi, kiểm tra kết quả server nếu mục tiêu cần xác nhận. Chỉ sau đó gửi thao tác tiếp. Nếu phản hồi bị mất, đánh dấu kết quả chưa biết và truy vấn bằng chứng thay vì coi lệnh chưa thực hiện.

Một truy vấn packet có thể chạy trên traffic nền. Việc nó tìm thấy Text sau lệnh chat chưa đủ xác định đúng tin nhắn. Nếu được phép đọc nội dung, so trường phù hợp cùng hướng và khoảng. Nếu metadata không đủ, ghi mối liên hệ chưa xác nhận. Không mở rộng quyền dữ liệu chỉ để làm kết luận có vẻ chắc chắn.

## Rà soát kết quả chi tiết

Một kết quả packet_get theo metadata có thể đủ để xác định ID, hướng và thời gian. Khi cần raw hex, công cụ kiểm tra hash theo hợp đồng. Tuy vậy, dữ liệu có thể chứa thông tin riêng tư dù không thuộc danh mục bị giữ lại. Đánh giá nội dung và quyền nhận trước khi gửi cho mô hình.

Nếu dữ liệu bị giới hạn kích thước, không suy ra packet không tồn tại. Dùng metadata để xác định sự kiện, rồi nhờ người có quyền đọc nguồn bằng công cụ cục bộ phù hợp. Một kết quả đã làm sạch cần ghi phép biến đổi và không được gọi là byte gốc.

## Kiểm tra khả năng tương thích host

Dùng một capture tổng hợp để thử khởi động host, khám phá tool và gọi packet_info. Kiểm tra stdout chỉ chứa thông điệp MCP và stderr được thu riêng nếu cần. Thử một đối số sai kiểu, một truy vấn rỗng và một timeout có kiểm soát. Ghi cách host biểu diễn từng loại lỗi.

Tiếp theo kiểm tra kết thúc stdin và trạng thái capture nếu chạy network trên server thử. Với simulation, xác nhận người chơi còn hay đã được dọn theo quy trình. Một host hiển thị tool đúng tên chưa chứng minh nó xử lý đúng timeout hoặc kết quả lỗi. Lưu phiên bản host và server cùng kết quả kiểm thử.

## Kiểm tra metadata trước dữ liệu

Để tìm lỗi, bắt đầu bằng packet_failures không bật dữ liệu chi tiết. Lưu sequence, loại lỗi và phạm vi truy vấn. Nếu cần đối chiếu một trường, xem chính sách truy cập rồi chọn đúng sequence qua packet_get. Khi trường bị giữ lại, ghi giới hạn và chuyển cho người có quyền kiểm tra nguồn cục bộ. Không coi việc tool từ chối chi tiết là lỗi giải mã.

Một lần kiểm thử phân trang nên có hai sự kiện khớp cách nhau bởi nhiều sự kiện không khớp. Dùng limit bằng một và kiểm tra next_after theo hợp đồng. Sau trang cuối, xác nhận cờ kết thúc hoặc cận through. Lặp lại trên snapshot cố định để tránh dữ liệu mới làm thay đổi tập kết quả.

Một lỗi tool có thể cho phép lời gọi tiếp theo, còn lỗi tiến trình cần xử lý vòng đời host. Kiểm tra trường kết quả và trạng thái transport trước khi quyết định. Khi khởi động lại, không tái sử dụng cursor từ capture khác.

Giữ cả mã lỗi và phạm vi truy vấn khi bàn giao.
