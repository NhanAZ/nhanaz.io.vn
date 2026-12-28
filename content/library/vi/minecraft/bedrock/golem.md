---
path: /library/minecraft/bedrock/golem/
kind: wiki
title: "Golem"
description: "Kiểm thử hành vi trên server được kiểm soát bằng Golem."
category: technology
topics: [minecraft, bedrock, golem, testing]
translationKey: golem
order: 31
---

## Golem phía server làm được gì

Golem mô phỏng người chơi bên trong server thử nghiệm. Nó phù hợp khi câu hỏi liên quan tới luật chơi, quyền, lệnh, form hoặc giao dịch mà plugin xử lý. Người chơi mô phỏng gọi các đường xử lý của runtime, trong khi client giao thức thật còn phải đi qua đăng nhập và kết nối mạng. Hai kiểu thử cung cấp bằng chứng ở hai ranh giới khác nhau.

Trang này dựa trên [hướng dẫn Golem](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem.md) và [hợp đồng CLI](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/cli.md) tại revision đã ghim. Dùng server và thế giới có thể bỏ đi. Companion có thể thay đổi block, kho đồ, quyền và trạng thái plugin. Quyền ghi thư mục dữ liệu của nó có thể cho phép điều khiển người chơi mô phỏng.

## Cài đặt trên môi trường thử

Tài liệu dự án mô tả bản runtime Golem và adapter GolemAgent cho PocketMine-MP và Axolotl-PM. Script xây dựng kiểm tra revision, patch và hash nguồn runtime. Nó dừng khi checkout hiện có không sạch hoặc không đúng revision. Không sửa tay nguồn chỉ để vượt kiểm tra. Kiểm tra khả năng tương thích của plugin với bản server thực tế.

~~~powershell
./tools/build-golemagent.ps1
~~~

Sao chép hai PHAR được tạo vào thư mục plugin của server thử và khởi động. Khi companion khởi động thành công, thư mục dữ liệu có ready.json cùng requests, responses và scripts. Đường dẫn phụ thuộc cấu hình dữ liệu plugin của server. Chọn chính xác thư mục này cho cờ data và giữ quyền truy cập riêng.

~~~powershell
$data = "C:/dev-server/plugin_data/GolemAgent"
.inedrock-engineering-suite.exe golem --data $data --request '{"op":"capabilities"}'
~~~

Capabilities từ server đang chạy là danh mục thao tác và đối số thực tế. Nếu server chưa sẵn sàng, kiểm tra log và ready.json. Đừng giả định mọi action có trong bản tài liệu đều có trên mọi runtime.

## Hợp đồng yêu cầu và phản hồi

CLI nhận một đối tượng JSON qua request, một file JSON Lines qua input hoặc stdin. Hai cờ request và input loại trừ nhau. Mỗi dòng phải là một đối tượng yêu cầu hợp lệ. Dòng trống được bỏ qua trong kịch bản. Yêu cầu có op, id tùy chọn, player tùy chọn và args theo thao tác. Trường lạ hoặc kiểu sai bị từ chối.

~~~json
{"id":"spawn-a","op":"spawn","args":{"name":"Scout"}}
~~~

Phản hồi có schema, boot identity, UUID yêu cầu vận chuyển, id của người gọi, ok, tick và result hoặc error. Dùng id để đối chiếu với yêu cầu, giữ stdout cho JSON và stderr cho chẩn đoán. Mã thoát 0 nghĩa các yêu cầu đã gửi thành công theo hợp đồng công cụ. Mã 1 chỉ lỗi runtime, vận chuyển hoặc assertion. Mã 2 dành cho cú pháp CLI hoặc JSON không hợp lệ.

Một action trả ok có thể vẫn gặp sự kiện bị plugin hủy. Để kiểm tra luật chơi, đọc trạng thái hoặc sự kiện kết quả và dùng assert hay waitFor theo hợp đồng. Không dùng riêng mã thoát để kết luận hành vi game đúng.

## Phân biệt thiết lập và hành động

Spawn tạo người chơi thuộc companion. Tên không phân biệt hoa thường và có thể bị từ chối nếu trùng người chơi hiện có hoặc dữ liệu đã lưu. Người chơi tiếp tục tồn tại qua các lần gọi CLI. List cho biết trạng thái hiện tại. Reset ngắt người chơi thuộc companion và thu hồi quyền operator do factory cấp theo hợp đồng.

Give, setSlot, op, teleport và các setter sức khỏe là công cụ thiết lập qua API server. Chúng không mô phỏng việc người chơi sống sót thu thập đồ hoặc gửi yêu cầu từ client. ClickSlot đi qua giao dịch inventory server. Chat đi qua đường chat gồm xử lý lệnh có dấu gạch chéo, còn command trực tiếp dispatch lệnh. Chọn chat khi cần kiểm tra sự kiện xử lý văn bản người chơi gõ.

## Chạy một kịch bản có thứ tự

Một file JSON Lines có thể tạo người chơi, thực hiện hành động, kiểm tra trạng thái và dọn dẹp. Xác định trước trạng thái server và quyền được cấp. Dùng một kịch bản thay vì nhiều tiến trình CLI đồng thời nếu thứ tự quan trọng. Server chỉ chạy một yêu cầu tại một thời điểm và thứ tự giữa các tiến trình khác nhau không được bảo đảm.

~~~jsonl
{"id":"join","op":"spawn","args":{"name":"Scout"}}
{"id":"state","op":"state","player":"Scout"}
{"id":"say","op":"chat","player":"Scout","args":{"message":"hello"}}
{"id":"leave","op":"quit","player":"Scout"}
~~~

Đây là ví dụ vòng đời, chưa phải kiểm thử xác nhận chat được plugin chấp nhận. Bổ sung assertion phù hợp với capabilities của bản chạy. Kịch bản dừng ở phản hồi thất bại đầu tiên. Nếu quit nằm sau lỗi, người chơi có thể còn online. Người vận hành cần kiểm tra list và dọn trạng thái theo quy trình của server thử.

## Thời gian và chuyển động

Timeout mặc định 30 giây theo đồng hồ thực, phải dương và không quá 10 phút. Các thao tác chờ theo tick dùng scheduler server và không chặn main thread. Khi server chậm, cùng số tick có thể tốn thời gian thực khác nhau. Ghi cả tick và thời gian chờ khi phân tích lỗi.

Move bắt đầu di chuyển và trả về ngay. State cho biết trạng thái movement, có thể pending, arrived, failed, cancelled hoặc idle. Stop hủy chuyển động, move mới thay đích cũ. Walk và walkTo chờ đến khi hoàn thành, nên có thể giữ mailbox trong lúc chờ. Dùng move nếu cần quan sát hoặc can thiệp trong quá trình di chuyển.

Mô hình va chạm và trọng lực của walkTo đơn giản hơn client. Độ cao đích bị bỏ qua theo tài liệu, và mô hình chưa triển khai đầy đủ bơi, leo thang hay vật lý client. Chọn tọa độ từ trạng thái đã quan sát. Một đường đi thành công trong Golem chưa chứng minh client đồ họa đi giống hệt.

## Personality và autonomy

Personality có thể dùng profile, seed và traits theo khả năng runtime. Autonomy điều khiển hoạt động nền theo các tham số như ticks, radius và combatTarget. Khi kiểm thử quy tắc xác định, tắt tự chủ hoặc ghi rõ cấu hình của nó. Khi kiểm thử hành vi nhiều người chơi, giữ seed, điều kiện đầu và lịch tick cùng nhật ký.

Seed giúp kiểm soát nguồn ngẫu nhiên thuộc mô hình được cấu hình. Nó không bảo đảm toàn server, plugin và scheduler chạy tất định. Nếu hai lần chạy khác nhau, so chuỗi sự kiện đầu tiên lệch và trạng thái trước đó. Một kết quả đơn lẻ không đủ để đánh giá phân bố hành vi.

## Sự kiện và plugin

Subscribe và events hỗ trợ quan sát sự kiện server theo hợp đồng. Để kiểm tra plugin, chọn loại sự kiện và phạm vi thời gian cần thiết. Một hành động có thể được handler nhận rồi hủy. Ghi trạng thái hủy và kết quả cuối cùng, đồng thời đối chiếu nhật ký plugin khi cần.

Với form, đọc formData trước khi submit hoặc clickButton. Với inventory, quan sát window và slot trước khi click. Thứ tự sự kiện có thể phụ thuộc plugin mở giao diện. Dùng waitForWindow có giới hạn thay vì ngủ một khoảng cố định rồi giả định cửa sổ đã mở.

## Lỗi và bằng chứng

Mỗi yêu cầu được claim một lần và không tự thử lại. Timeout của yêu cầu đang chạy có thể hủy coroutine và reset người chơi mô phỏng. Thay đổi đã thực hiện trên thế giới hoặc plugin không được hoàn tác. Khi mất phản hồi, kiểm tra journal và trạng thái trước khi quyết định chạy lại.

Script PHP tin cậy có quyền của plugin và có thể chặn thread hoặc tạo tác động không đảo ngược. Deadline của nó mang tính hợp tác. Chỉ chạy script đã rà soát trên server bỏ được. Chế độ MCP không cung cấp thực thi PHP qua simulate.

## Nguồn và phạm vi

[Hướng dẫn Golem](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/golem.md) mô tả action, timeout và cơ chế nhật ký. [Hướng dẫn kiểm thử](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/validation.md) phân biệt mô phỏng và kiểm thử kết nối. Các ví dụ trên là thiết kế thử minh họa, chưa phải kết quả chạy trên server của người đọc.
## Kiểm thử menu có kết quả quan sát được

Giả sử plugin thử nghiệm đăng ký lệnh menu và nút Confirm. Tạo một người chơi mới, mở menu qua chat, đọc formData rồi chọn nút. Dùng waitFor tìm thông báo xác nhận trong messages. Ví dụ dưới đây cần điều chỉnh tên lệnh, nút và nội dung theo plugin thực tế.

~~~jsonl
{"id":"join","op":"spawn","args":{"name":"AgentOne"}}
{"id":"open","op":"chat","player":"AgentOne","args":{"message":"/menu"}}
{"id":"form","op":"formData","player":"AgentOne"}
{"id":"choose","op":"clickButton","player":"AgentOne","args":{"button":"Confirm"}}
{"id":"check","op":"waitFor","player":"AgentOne","args":{"path":"messages","contains":"Confirmed","ticks":100}}
{"id":"cleanup","op":"reset"}
~~~

Nếu plugin mở form trễ, kiểm tra capabilities và dùng cơ chế chờ phù hợp trước khi đọc. Nếu có thông báo Confirmed từ lần trước, assertion có thể đạt sai. Xóa inbox có chủ đích trước pha thử hoặc dùng thông báo gắn với lần thử. Khi lỗi xảy ra trước reset, kiểm tra journal rồi dọn người chơi trên server thử.

## Assertion và thời gian

Assert đọc state theo đường dẫn phân tách bằng dấu chấm, rồi so equals hoặc contains. Contains có thể là phần tử chính xác trong mảng hoặc chuỗi con. WaitFor lặp kiểm tra theo tick, mặc định 100 tick. Wait chỉ chờ thời gian tick, không tự xác nhận điều kiện. Chọn thời hạn từ đặc tính plugin và ghi nó trong báo cáo.

Nếu điều kiện đã đúng trước hành động, phép thử không chứng minh tác động của hành động. Ghi trạng thái ban đầu, thực hiện hành động rồi kiểm tra trạng thái mới. Với thông báo, xóa dữ liệu cũ hoặc ghi mốc trước đó. Với inventory, ghi số lượng và slot trước sau. Nếu plugin thay đổi trạng thái bất đồng bộ, chờ điều kiện thay vì dùng một sleep tùy ý.

## Quan sát sự kiện plugin

Đăng ký subscribe trước hành động cần kiểm tra. Ví dụ lớp BlockBreakEvent cho biết loại sự kiện được quan sát.

~~~jsonl
{"op":"subscribe","args":{"class":"pocketmine\\event\\block\\BlockBreakEvent"}}
{"op":"events","args":{"after":0}}
~~~

Events trả sequence tăng đơn điệu, lớp cụ thể, tick và trạng thái hủy cùng getter được hỗ trợ. After là cursor loại trừ, next dùng cho lần đọc sau. Đăng ký cả lớp cha và lớp con có thể quan sát một sự kiện nhiều lần. Dùng lớp cụ thể khi đếm. Một handler MONITOR chạy sau vẫn có thể thay đổi trạng thái, nên snapshot chỉ phản ánh vị trí observer trong thứ tự xử lý.

Nếu cần trường riêng của plugin, một listener trong script PHP được tin cậy có thể đọc đối tượng gốc. Script chạy với quyền plugin, không được sandbox. Hạn chế dữ liệu trả về, ghi hash nguồn script và kiểm tra đường dẫn theo thư mục cấu hình. Không đưa bí mật vào mã script hoặc tham số.

## Xử lý mất phản hồi

Giả sử CLI hết thời gian sau khi gửi thao tác đặt block. Không gửi lại ngay. Yêu cầu có thể đã được claim và tác động một phần trước khi timeout. Kiểm tra journal, trạng thái block và người chơi trước. Nếu không xác định được kết quả, đặt lại thế giới thử theo quy trình rồi chạy một lần mới với ID khác.

Một timeout đang hoạt động có thể reset người chơi do companion sở hữu. Điều này không hoàn tác thay đổi trong thế giới hoặc plugin. Để kiểm thử phục hồi, dùng thế giới dùng một lần và một thao tác có thể đối chiếu trạng thái. Ghi cả kết quả trước lỗi và sau khi dọn.

## Thiết kế phép thử quyền

Giả sử plugin chỉ cho phép người có quyền example.use mở một menu. Tạo hai trường hợp trên server thử. Trường hợp đầu dùng người chơi không có quyền theo cấu hình mặc định. Trường hợp sau cấp quyền bằng thao tác setup được hỗ trợ. Trước mỗi lần, ghi state và quyền hiệu lực theo cách plugin cho phép kiểm tra. Mở lệnh qua chat nếu mục tiêu bao gồm xử lý lệnh được người chơi gõ.

Kết quả mong đợi của trường hợp thiếu quyền có thể là thông báo từ chối và không có form. Trường hợp có quyền cần quan sát form hoặc kết quả mà hợp đồng plugin quy định. Không dùng riêng việc chat trả ok làm assertion. Một handler có thể hủy hoặc thay đổi hành động. Dùng messages, formData hoặc sự kiện phù hợp để kiểm tra hiệu ứng.

Để tránh kết quả giả, chạy đối chứng không gọi lệnh và kiểm tra form cũ đã đóng. Reset trạng thái giữa hai trường hợp theo cách server thử hỗ trợ. Nếu cấp quyền trực tiếp bằng API, ghi rõ đó là thiết lập thử, không chứng minh cơ chế cấp quyền của plugin đã hoạt động. Nếu plugin lưu quyền lâu dài, kiểm tra cả kho lưu và cách hoàn tác trong môi trường thử.

## Điều khiển tương tác từ tác nhân

Một tác nhân có thể giữ tiến trình CLI mở, gửi một dòng JSON kết thúc bằng newline và đọc một phản hồi trước khi quyết định bước kế. Nó nên kiểm tra id và ok, rồi đọc result theo capabilities. Nếu phản hồi lỗi, dừng chuỗi và lưu ngữ cảnh. Không tự gửi lại thao tác thay đổi trạng thái khi chưa biết nó đã thực hiện hay chưa.

Ví dụ khi quan sát một form, tác nhân đọc dữ liệu form trước, xác nhận nút phù hợp với mục tiêu thử rồi mới gửi clickButton. Nếu form đổi giữa hai lần, kiểm tra trạng thái mới. Không dùng chỉ số nút từ một form cũ mà không kiểm tra nội dung. Đặt giới hạn số lần thử và thời gian cho cả kịch bản.

Nếu CLI kết thúc do EOF, người chơi vẫn có thể online. Một tiến trình khác có thể đọc list và tiếp tục. Lưu tên người chơi thuộc lần thử cùng journal để tránh điều khiển nhầm. Khi nhiều tiến trình gửi yêu cầu, thứ tự giữa chúng không được bảo đảm. Dùng một bộ điều phối khi cần trình tự xác định.

## Đọc journal theo lần thử

Journal giúp đối chiếu thao tác, kết quả và thời điểm tick. Gắn id dễ hiểu cho yêu cầu để tìm lại trong báo cáo. Một yêu cầu thành công về mặt vận chuyển chỉ cho biết công cụ xử lý yêu cầu theo hợp đồng. Để khẳng định plugin thay đổi trạng thái, cần bằng chứng trạng thái hoặc sự kiện phù hợp.

Giả sử hai lần click cùng trả ok nhưng chỉ một lần có item mới. Đối chiếu inventory trước sau, loại cửa sổ và sự kiện hủy. Kiểm tra có tác nhân khác thay đổi slot không. Nếu thiếu snapshot trước, chưa thể kết luận lần click tạo item. Ghi phần chưa biết thay vì suy ra từ phản hồi CLI.

## Tự chủ và khả năng tái hiện

Với kịch bản xác định, tắt autonomy nếu nó có thể tạo hành động ngoài kịch bản. Với thử nghiệm hành vi, ghi profile, seed, traits, bán kính và khoảng tick theo cấu hình thực tế. Chạy nhiều lần trên trạng thái ban đầu tương đương. So sánh sự kiện đầu tiên khác nhau và các điều kiện server lúc đó.

Một seed chỉ kiểm soát phần ngẫu nhiên mà mô hình sử dụng. Plugin khác, lịch tick và thay đổi thế giới có thể làm kết quả khác. Báo cáo số lần chạy và loại sai khác, tránh gọi toàn bộ server là tất định. Khi quan sát nhiều người chơi, giữ định danh riêng và theo dõi thứ tự hành động của từng người.

## Dọn dẹp có kiểm soát

Reset tác động mọi người chơi do companion sở hữu, vì vậy chỉ dùng trong phiên thử chuyên biệt. Nếu nhiều người vận hành dùng chung companion, reset có thể ngắt người chơi của họ. Kiểm tra quyền sở hữu và phối hợp trước khi dọn. Thế giới hoặc dữ liệu plugin đã sửa cần quy trình phục hồi riêng. Tốt nhất dùng bản sao thế giới có thể bỏ đi sau thử.

## Phân tích một lần hủy sự kiện

Giả sử một plugin bảo vệ vùng hủy việc phá block. Đăng ký BlockBreakEvent trước thao tác và đọc cursor hiện tại. Chọn một block trong vùng thử, ghi trạng thái ban đầu rồi gửi breakBlock. Sau phản hồi, đọc các sự kiện sau cursor và kiểm tra trạng thái block. Một sự kiện bị hủy cùng block không đổi phù hợp với giả thuyết bảo vệ hoạt động, nhưng cần đối chiếu plugin và vị trí nếu có nhiều handler.

Chạy đối chứng ngoài vùng bảo vệ với cùng người chơi và công cụ. Nếu cả hai trường hợp đều bị hủy, kiểm tra quyền và điều kiện khác trước khi quy lỗi cho vùng. Nếu sự kiện xuất hiện hai lần do đăng ký lớp cha và con, dùng lớp cụ thể để tránh đếm trùng. Snapshot ở MONITOR có thể chưa là trạng thái cuối nếu handler sau vẫn sửa cờ.

Lưu vị trí, tick, sequence, trạng thái hủy và block trước sau. Khi không quan sát được sự kiện, kiểm tra đăng ký và phạm vi cursor. Một action trả ok mà không có event mong đợi có thể cần điều tra đường gọi runtime. Chưa có đủ bằng chứng để khẳng định plugin không được gọi.

## Bảng kết quả kịch bản

Với mỗi bước, giữ id, op, thời gian thực, tick và phản hồi. Gắn assertion với trạng thái trước và sau. Nếu bước đầu thất bại, không gán thành công cho các bước chưa gửi. Nếu tiến trình bị ngắt, đánh dấu trạng thái còn lại cần kiểm tra.

Khi chạy lại, chọn một tên thử mới hoặc xác nhận người chơi cũ đã được dọn. Kiểm tra thế giới và kho lưu plugin đã trở về trạng thái đầu. Nếu chỉ reset người chơi mà block vẫn đổi, lần thử tiếp theo không còn cùng điều kiện. Đưa quy trình phục hồi vào kế hoạch trước khi chạy.

Một báo cáo nên ghi điều kiện nào có thể bác bỏ kết luận. Nếu quyền thay đổi giữa chừng hoặc plugin tải lại, kết quả không còn cùng điều kiện. Ghi sự kiện đó và chạy lại trên môi trường đã đặt lại.
