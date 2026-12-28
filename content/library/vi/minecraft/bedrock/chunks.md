---
path: /library/minecraft/bedrock/chunks/
kind: wiki
title: "Chunk và subchunk trong Bedrock"
description: "Cách đọc phần địa hình đã quan sát, palette và giới hạn của bản dựng thế giới."
category: technology
topics: [minecraft, bedrock, nbt]
translationKey: bedrock-chunks
order: 26
---

## Chunk, cột và section

Trong Bedrock, dữ liệu block được tổ chức theo vùng để client không cần nhận toàn bộ world. Một cột chunk trải trên mặt phẳng x và z, còn section chia chiều cao thành các khối nhỏ. Khi đọc packet, giữ riêng tọa độ cột, tọa độ section và dimension. Một vị trí block chỉ có nghĩa trong ngữ cảnh world tương ứng.

Trang này theo [nghiên cứu section](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-sections.md) của BES tại revision ghim. Các ví dụ tọa độ dùng dữ liệu tổng hợp. Chúng giải thích cách kiểm tra bộ dựng, không mô tả địa hình của một server cụ thể.

## Từ tọa độ block sang chunk

Với section 16 ô mỗi trục, dùng phép chia lấy sàn để tính chỉ số chunk. Tọa độ x bằng 15 nằm ở chunk 0, local 15. X bằng 16 nằm ở chunk 1, local 0. X bằng -1 nằm ở chunk -1, local 15. Nếu ngôn ngữ làm tròn phép chia về 0, cần điều chỉnh cho số âm.

Công thức local bằng x trừ 16 nhân chunk. Làm tương tự với z. Với chiều cao, cần biết mốc section và phạm vi dimension. Không lấy chỉ số section trong một mảng làm tọa độ y tuyệt đối khi packet dùng offset tương đối.

## Cột đầy đủ và subchunk

LevelChunk có thể mang dữ liệu cột hoặc tham chiếu cache theo hợp đồng. SubChunk có vị trí và kết quả riêng. Khi entry dùng offset có dấu từ tâm, cộng vào tâm đúng. Ví dụ tâm x 10, z -4 cộng offset x -1, z 2 cho cột 9, -2.

Một entry không thành công không cung cấp section hoàn chỉnh. Giữ mã kết quả và trạng thái thiếu. Nếu có cập nhật block rời rạc ở vùng đó, chỉ ô cập nhật trở thành đã biết. Các ô khác vẫn chưa biết.

## Palette và chỉ số

Section có thể dùng palette để lưu tập trạng thái block cùng các chỉ số packed. Mỗi ô trỏ tới một phần tử palette. Số bit mỗi chỉ số và quy tắc padding quyết định cách đọc word. Không nối tất cả bit thành một dòng liên tục nếu định dạng đặt padding ở cuối word.

Theo đối chiếu Dragonfly trong nghiên cứu, network palette dùng word 32 bit little-endian và thứ tự trục X, Z, Y theo trọng số giảm dần. Trường hợp không bit có thể chỉ có một giá trị palette và không có dãy chỉ số. Reader phải chọn đúng nhánh trước khi đọc tiếp.

## Chỉ số logic và word

Với tọa độ local trong 0 tới 15, chỉ số logic theo thứ tự đã nêu là x nhân 256 cộng z nhân 16 cộng y. Đây chưa phải offset byte. Để tìm word và vị trí bit, cần số bit mỗi chỉ số và số chỉ số chứa được trong word theo định dạng.

Ví dụ x 1, z 2, y 3 cho chỉ số logic 291. Nếu đổi y thành 4, chỉ số tăng một. Kiểm tra các ô quanh biên word để phát hiện việc đọc nhầm padding. Luôn kiểm tra giá trị chỉ số nhỏ hơn số phần tử palette trước khi truy cập.

## Hash cache và hash lưu trữ

Một hash cache do server khai báo là tham chiếu theo giao thức cache. Nó khác SHA-256 dùng cho blob của capture. Một blob toàn vẹn trên đĩa không chứng minh hash cache của server đã được xác thực. Giữ cả hai giá trị với tên và nguồn riêng.

Nếu có tham chiếu nhưng không có response chứa blob, section chưa giải được. Nếu một tham chiếu có nội dung mâu thuẫn trong cùng flow, báo xung đột. Không chọn bản cuối chỉ để hoàn thành bản đồ. Danh sách hash của cột còn có thể chứa biome sau các section.

## Biome và chiều cao dimension

Biome là dữ liệu riêng với block. Nghiên cứu ghi các dimension chuẩn với biên block tương ứng và cách đọc cột biome theo số section của dimension. Dữ liệu repeat trong network cần section trước hợp lệ. Không áp dụng repeat cho section đầu khi chưa có nguồn.

Với dimension tùy chỉnh, các nguồn được rà còn bất đồng về ý nghĩa trường phạm vi chiều cao. Giữ dữ liệu chưa đặt vị trí cho đến khi xác định hợp đồng. Tự dùng biên overworld có thể làm mọi biome bị lệch.

## Cập nhật block theo thời gian

Sau dữ liệu khởi tạo, các sự kiện cập nhật có thể thay đổi ô. Áp dụng theo thứ tự được ghi trong đúng dimension và layer. Một tọa độ có thể có nhiều layer. Không ghi đè layer thứ nhất bằng cập nhật cho layer thứ hai.

Giả sử một ô nhận ID 5 rồi ID 9. Ở cutoff giữa hai sự kiện, giá trị là 5. Sau sự kiện thứ hai, giá trị là 9 trong layer tương ứng. Báo nguồn của cập nhật cuối để người đọc biết giá trị đến từ đâu.

## Độ phủ và trạng thái chưa biết

Section chưa được gửi khác section đã quan sát là toàn air. Lưu mặt nạ độ phủ hoặc trạng thái unknown. Nếu chỉ có một cập nhật trong section chưa biết, đánh dấu ô ấy đã biết và giữ phần còn lại chưa biết.

Một tỷ lệ độ phủ cần vùng mẫu số được định nghĩa trước. Đếm section đã thấy rồi chia cho chính số đó không nói được mức phủ toàn world. Báo riêng section giải được, thiếu blob, lỗi đọc và section chỉ biết một phần.

## Block entity và dữ liệu đi kèm

Block entity có NBT và tọa độ riêng. Một block runtime ID đã giải không tự xác nhận NBT đi kèm. Giữ kiểu NBT, vị trí và nguồn sự kiện. Nếu phần đuôi payload chưa hiểu, giữ byte thay vì bỏ để parser trông hoàn tất.

Khi chuyển sang JSON để xem, một số khác biệt kiểu có thể mất. Để xuất save, cần dữ liệu có kiểu và hợp đồng disk phù hợp. [Nghiên cứu bản lưu](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/world-save.md) ghi các ranh giới network và disk.

## Xuất và đọc lại

Runtime ID cần palette đúng để ánh xạ sang block state lưu trữ. Không dùng bảng của một server khác nếu chưa xác nhận tương thích. Với block tùy chỉnh, danh sách tên không đủ xác định mọi tổ hợp thuộc tính.

Kiểm tra bản xuất bằng cách mở lại một vùng nhỏ, so key tọa độ, section, state và NBT. Chọn fixture có tọa độ âm, biên chunk và cập nhật sau khởi tạo. Một file mở được vẫn có thể chứa block sai.

## Ghép nguồn và giới hạn

Hai capture có thể quan sát cùng vùng ở thời điểm khác nhau. Muốn ghép, xác nhận ngữ cảnh world và registry, sau đó đặt quy tắc ưu tiên có thể kiểm tra. Giữ nguồn của từng giá trị và xung đột. Không suy lịch sử liên tục trong khoảng giữa hai phiên.

Khi giao cho agent, yêu cầu dimension, vùng, cutoff, decoder revision, palette và số section chưa giải. Capture chỉ mô tả phần client đã quan sát. Nó không tự chứa seed, vùng chưa tải hoặc toàn bộ trạng thái server.
## Tính word với độ rộng ba bit

Giả sử một section minh họa dùng ba bit cho mỗi chỉ số và word 32 bit. Mỗi word chứa tối đa 10 chỉ số, dùng 30 bit và còn hai bit đệm. Với chỉ số logic 291, word là 29 và vị trí trong word là 1, tính từ 0. Nếu thứ tự bit của định dạng đặt chỉ số đầu ở bit thấp, dịch ba bit rồi lấy mask 7 để đọc chỉ số thứ hai.

Đây là phép tính theo giả định bố trí đó, không thay cho việc kiểm tra codec. Với 4096 ô, cần làm tròn lên 410 word cho cách đóng gói này. Không đọc hai bit đệm thành phần tử. Kiểm tra index đọc được nhỏ hơn số phần tử palette. Nếu định dạng có quy tắc bit khác, dùng quy tắc của phiên bản tương ứng.

## Một ví dụ palette nhỏ

Giả sử palette tổng hợp có ba runtime ID 40, 71 và 93. Một ô có chỉ số packed bằng 2 trỏ tới ID 93. Chỉ số 2 không phải runtime ID. Nếu đọc được 3, nó nằm ngoài palette và cần báo lỗi thay vì tự chọn air.

Trong trường hợp một phần tử và độ rộng không bit, mọi ô dùng cùng giá trị theo hợp đồng. Không đọc 4096 chỉ số từ phần tiếp theo. Một fixture đặt trường kế tiếp ngay sau palette giúp phát hiện reader đọc thừa. Giữ giá trị thô của palette nếu chưa có tên block tương ứng.

## Biên chiều cao chuẩn

Nghiên cứu đối chiếu các biên block chuẩn cho dimension ID 0, 1 và 2 lần lượt là [-64, 320), [0, 128) và [0, 256). Với section cao 16, các khoảng này tương ứng 24, 8 và 16 section. Cận trên không nằm trong khoảng. Đây là biên của nguồn đã rà, cần đối chiếu khi dùng baseline khác.

Với y bằng -64 trong dimension 0, section bắt đầu tại -64. Với y bằng 319, section cuối bắt đầu tại 304. Y bằng 320 ở ngoài biên. Khi chuyển tọa độ, ghi rõ section Y tuyệt đối hay offset từ tâm packet. Không áp dụng biên chuẩn cho dimension tùy chỉnh chưa xác nhận.

## Đọc dữ liệu cache theo flow

Một danh sách hash có thể mô tả section và biome ở vị trí khác nhau. Ghi thứ tự và loại dữ liệu của từng tham chiếu. Response cache cung cấp nội dung theo hợp đồng, nhưng phải gắn với flow đúng. Dùng hash lưu trữ của capture để kiểm tra blob trên đĩa, không coi nó là cùng loại hash server khai báo.

Nếu một tham chiếu chưa được giải, giữ một mục chờ. Khi blob xuất hiện sau đó, áp dụng theo quy tắc thời gian của báo cáo. Một báo cáo cutoff trước response không được tự dùng dữ liệu chỉ xuất hiện về sau mà không ghi rõ đã hồi giải từ bằng chứng tương lai.

## Cập nhật ở section chưa biết

Giả sử section chưa có payload nhưng một UpdateBlock cho vị trí x 0, y 5, z 0. Bộ dựng có thể biết đúng ô đó ở layer được nêu. Nó không biết 4095 ô còn lại. Khi section đầy đủ đến sau, xử lý thứ tự sự kiện theo hợp đồng và lưu nguồn của trạng thái mới.

Thử một cập nhật ở layer khác cùng tọa độ. Hai layer phải độc lập. Một bộ dựng chỉ dùng khóa x, y, z sẽ làm mất một giá trị. Fixture nên kiểm tra cả giá trị, độ phủ và sequence nguồn để phát hiện lỗi này.

## Kiểm tra round trip bản lưu

Tạo vùng thử có x bằng -1 và x bằng 0, hai palette khác nhau và một block entity có NBT kiểu rõ ràng. Xuất bằng registry khớp rồi đọc lại các khóa tương ứng. So vị trí, tên, state có kiểu và dữ liệu entity. Kiểm tra vùng chưa biết bằng bản đồ độ phủ đi kèm.

Nếu file mở được nhưng state sai, kiểm tra ánh xạ runtime sang palette trước khi sửa bộ ghi LevelDB. Nếu vị trí sai, kiểm tra phép chia tọa độ và khóa chunk. Tách các assertion này giúp xác định lỗi nằm ở bước dựng hay bước xuất.

## Chỉ số logic khác offset trong byte

Section 16 nhân 16 nhân 16 có 4096 ô. Theo thứ tự trục trong nghiên cứu, chỉ số logic là 256x + 16z + y với x, y, z cục bộ. Tọa độ 1, 3, 2 theo thứ tự x, y, z cho 291. Đổi x thêm một làm chỉ số tăng 256, đổi z thêm một tăng 16, đổi y thêm một tăng 1.

Để tìm lại tọa độ từ chỉ số, chia lấy phần nguyên cho 256 để có x. Phần dư chia cho 16 cho z, phần dư cuối là y. Kiểm tra chỉ số trong khoảng 0 tới 4095 trước khi tính. Phép đảo này là một cách kiểm tra thứ tự trục độc lập với bộ đọc word.

## Từ chỉ số sang word

Với b bit mỗi chỉ số và word 32 bit, một cách đóng gói có padding chứa floor(32/b) chỉ số trong word. Gọi số ấy là k. Word của chỉ số i là floor(i/k), vị trí trong word là i modulo k. Nếu các chỉ số bắt đầu từ bit thấp, dịch vị trí nhân b rồi dùng mask 2 mũ b trừ 1.

Công thức chỉ áp dụng cho bố trí được nêu. Kiểm tra phiên bản, giá trị b hợp lệ và thứ tự bit của codec trước khi dùng. Trường hợp b bằng 0 có nhánh riêng, không chia cho 0. Một b không hỗ trợ phải dừng theo hợp đồng thay vì chọn gần đúng.

## Một phép tính qua biên word

Với b bằng 3, k bằng 10. Chỉ số logic 9 ở word 0, vị trí 9, bắt đầu bit 27. Chỉ số 10 ở word 1, vị trí 0. Nếu đọc như một dòng bit liên tục, bạn sẽ đưa hai bit padding của word 0 vào phần tử tiếp theo và làm lệch mọi chỉ số sau đó.

Tạo fixture với hai index khác nhau ở vị trí 9 và 10. Kiểm tra cả hai cùng một ô ở cuối section. Nếu word được đọc little-endian, bốn byte tạo số word theo thứ tự ấy trước khi dịch bit. Không đổi thứ tự byte lần nữa khi đã có số nguyên đúng.

## Mã kiểm tra tọa độ độc lập

Đoạn Python sau chỉ kiểm tra phép đổi tọa độ và chỉ số logic, không đọc file Bedrock. Phép chia sàn của Python phù hợp với ví dụ tọa độ âm. Có thể dùng nó để xác nhận fixture trước khi kiểm tra bộ giải mã packed.

~~~python
def chunk_local(block: int):
    chunk = block // 16
    return chunk, block - 16 * chunk

def logical_index(x: int, y: int, z: int):
    if not all(0 <= v < 16 for v in (x, y, z)):
        raise ValueError("local coordinate out of range")
    return 256 * x + 16 * z + y

assert chunk_local(-1) == (-1, 15)
assert chunk_local(-17) == (-2, 15)
assert logical_index(1, 3, 2) == 291
~~~

Các assertion này không xác nhận bố cục network palette. Chúng chỉ kiểm tra phép toán tọa độ theo thứ tự trục đã chọn. Bài thử codec vẫn cần fixture byte độc lập để xác nhận bit và kiểu số.

## Phân biệt palette index và runtime ID

Một index chỉ trỏ vị trí trong palette của storage. Hai storage có thể cùng index 0 nhưng giá trị palette khác. Không so index giữa hai section để kết luận block giống nhau. Sau khi đọc index, tra palette đúng storage rồi mới giữ runtime ID.

Runtime ID lại cần registry phù hợp để chuyển sang tên và state. Hai server có thể dùng ngữ cảnh registry khác nhau. Khi so, ghi nguồn registry và cách ánh xạ. Nếu không có registry, kết luận nên dừng ở ID trong phiên tương ứng.

## Trạng thái cột cache

Một tham chiếu được nhận trước khi blob tương ứng xuất hiện. Bộ phân tích có thể giữ danh sách chờ theo flow, nhưng cần giới hạn số mục và byte. Khi response đến, kiểm tra hash khai báo và ngữ cảnh theo hợp đồng, rồi giải các tham chiếu phù hợp.

Một báo cáo tại cutoff trước response phải phân biệt dữ liệu đã biết lúc ấy với kết quả hồi giải sau này. Nếu công cụ dùng dữ liệu tương lai để dựng lại trạng thái quá khứ, ghi rõ quy tắc. Điều này quan trọng khi câu hỏi là client thực sự có gì tại một thời điểm.

## Đọc lỗi từ một subchunk

SubChunk có thể trả trạng thái không thành công cho một entry. Không đọc body theo layout thành công nếu kết quả không cho phép. Kiểm tra offset tương đối có dấu, tâm và dimension trước khi đặt section. Một packet có nhiều entry cần giữ kết quả từng entry thay vì gán một trạng thái chung.

Khi một entry lỗi nhưng entry khác hợp lệ, báo phần dữ liệu đã giải và phần chưa giải. Không bỏ toàn packet nếu hợp đồng cho phép xử lý riêng, cũng không biến entry lỗi thành toàn air. Fixture nên trộn hai trạng thái để phát hiện lỗi xử lý hàng loạt.

## Kiểm tra một cột địa hình bằng dữ liệu giả

Giả sử bản ghi có hai section ở cùng một cột, một section đã giải mã đầy đủ và section kia mất blob. Chọn một ô sát ranh giới theo trục đứng, ghi lại tọa độ thế giới và tọa độ trong section. Sau đó áp dụng một cập nhật chỉ tác động đến ô thuộc section mất blob. Kết quả mong đợi là một ô đã biết trong section thứ hai và mọi ô khác vẫn chưa biết. Nếu bản xuất biến toàn bộ section thành không khí, phép thử phải thất bại.

Kiểm tra thêm hai lớp block ở cùng tọa độ. Đặt một giá trị ở lớp thứ nhất, rồi cập nhật lớp thứ hai. Đọc lại cả hai giá trị và nguồn sự kiện. Trường hợp này bắt được lỗi dùng riêng bộ ba tọa độ làm khóa, khiến cập nhật lớp sau xóa thông tin lớp trước.

Khi bàn giao, ghi rõ tọa độ gốc, cách tính chỉ số, thứ tự sự kiện và điều kiện dừng. Một hình ảnh trông hợp lý không đủ chứng minh dữ liệu đã được đặt đúng vị trí. Bảng đối chiếu vài ô có giá trị mong đợi cho phép người khác lặp lại phép kiểm tra mà không cần mở toàn bộ thế giới.
