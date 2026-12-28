---
kind: blog
title: "Từ một lỗi Bedrock đến bộ kiểm thử có thể lặp lại"
description: "Cách đọc lịch sử sửa lỗi qua bằng chứng, điều kiện tái hiện và kiểm thử hồi quy."
category: technology
topics: [minecraft, bedrock, testing, capture]
translationKey: failure-to-test
path: /posts/tu-loi-bedrock-den-bo-kiem-thu-lap-lai/
date: "2026-12-27"
order: 28
---

## Một ZIP hợp lệ vẫn có thể đến từ stream lỗi

Một lỗi khó chịu trong đường tải gói là parser chỉ nhìn phần byte đã có. Nếu reader trả lỗi nhưng phần byte trước đó tình cờ chứa ZIP hoàn chỉnh, parser có thể mở được file. Chỉ kiểm tra ZIP sẽ biến một lần truyền chưa kết thúc đúng hợp đồng thành thành công.

Bản rà BES ngày 18.10.2026 ghi một trường hợp code bỏ qua cả hai giá trị trả về của io.Copy. Ba fixture reader tổng hợp phân biệt lỗi trước dữ liệu, giữa dữ liệu và sau một ZIP hoàn chỉnh. Trường hợp cuối có thể bị nhận là thành công trước sửa. [Bản rà lỗi](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/capture-failure-review-2026-10-18.md) ghi kết quả và giới hạn liên hệ với phiên thật.

## Bắt đầu từ quan sát có thật

Một phiên Hub báo ZIP không hợp lệ ở cache URL rồi fallback theo chunk bị ngắt. Quan sát này dẫn tới việc xem đường đọc stream. Tuy nhiên capture không giữ đủ body HTTP để chứng minh lỗi code là nguyên nhân trực tiếp của response ấy. Có thể body gốc thực sự sai.

Điều tra nên giữ hai claim. Claim thứ nhất là phiên đã ghi lỗi gì. Claim thứ hai là code có thể xử lý sai một reader như thế nào. Chỉ claim thứ hai được chứng minh bằng fixture tổng hợp. Viết hai claim riêng giúp bản sửa có giá trị mà không gán nguyên nhân chưa xác định cho server.

## Hợp đồng của một reader

Trong Go, một lần đọc có thể trả cả số byte và lỗi. io.Copy trả tổng byte đã sao chép cùng lỗi nếu có. Caller phải xử lý cả kết quả lỗi và trạng thái đóng file. Một ZIP parse được không thay thế kiểm tra hoàn tất stream.

Nếu copy lỗi, giữ nguyên nguyên nhân qua wrapping để caller phân loại. File tạm chưa được coi là artifact thành công. Khi đóng file cũng lỗi, báo lỗi phù hợp và dọn tài nguyên theo hợp đồng. Chỉ bắt đầu parse khi đường ghi đã hoàn tất theo điều kiện yêu cầu.

## Thiết kế fixture ba điểm lỗi

Fixture thứ nhất trả lỗi trước khi có byte. Fixture thứ hai trả một phần ZIP rồi lỗi. Fixture thứ ba trả toàn bộ byte ZIP hợp lệ rồi lỗi. Cả ba phải đi qua đường copy đang kiểm tra. Với fixture cuối, parser có thể mở archive, nên nó phân biệt được kiểm tra stream với kiểm tra định dạng.

Mỗi fixture cần kiểm tra lỗi được trả ra, trạng thái file tạm và việc không công bố archive thành công. Một test chỉ xác nhận có lỗi ở mẫu ZIP dở sẽ qua cả implementation cũ nếu parser tự báo lỗi. Khi đó test chưa bảo vệ được bản sửa.

## Ví dụ reader cho bài thử độc lập

Đây là một reader tổng hợp dùng để minh họa hợp đồng Go. Nó phát dữ liệu trước rồi trả lỗi đã định. Dùng dữ liệu ZIP tự tạo trong test, không cần gói thật hay tài khoản mạng.

~~~go
type failingReader struct {
    data []byte
    err  error
}

func (r *failingReader) Read(p []byte) (int, error) {
    if len(r.data) == 0 {
        return 0, r.err
    }
    n := copy(p, r.data)
    r.data = r.data[n:]
    return n, nil
}
~~~

Khi đưa reader này vào io.Copy, lần đọc sau byte cuối sẽ trả lỗi. Kiểm tra số byte đã copy có thể bằng kích thước ZIP, nhưng lỗi vẫn phải được giữ. Reader khác có thể trả n lớn hơn 0 cùng lỗi trong một lần đọc, nên thêm fixture cho hợp đồng ấy nếu code tự triển khai vòng lặp đọc.

## Kiểm tra ở biên HTTP

Một test tích hợp cục bộ có thể gửi ZIP tổng hợp qua HTTP chunked nhưng bỏ phần kết thúc chunk cuối. Client có thể nhận đủ byte ZIP trong khi stream HTTP chưa kết thúc hợp lệ. Bản rà BES ghi một regression kiểu này và mong cache trả unexpected EOF, không giữ archive thành công.

Fixture HTTP kiểm tra thêm đường đi từ thư viện mạng tới cache. Nó không cần kết nối server game. Nếu test chỉ gọi parser bằng một byte slice, nó sẽ bỏ qua lỗi stream. Nếu test chỉ kiểm tra lỗi mạng mà không kiểm tra file còn lại, nó có thể bỏ qua artifact thành công bị lưu nhầm.

## Xác định test thực sự đỏ

Chạy fixture trên revision trước sửa và ghi assertion đầu tiên thất bại. Với ZIP đầy đủ rồi lỗi, kết quả cũ có thể không trả lỗi. Đây là tín hiệu trực tiếp hơn việc chỉ thấy thông báo invalid ZIP khác đi. Sau sửa, kiểm tra cùng fixture và cùng điều kiện.

Đừng thay fixture giữa hai lần để làm nó qua. Nếu phải đổi do hợp đồng test sai, ghi rõ lý do và chạy lại cả hai revision. Giữ seed và byte đầu vào ổn định để người khác có thể tái hiện. Một test xanh ở cả hai phiên bản chưa chứng minh đã sửa lỗi.

## Bảo vệ đường tiêu thụ

Bản sửa lỗi stream không nên tự đổi định dạng capture hoặc nội dung archive thành công. Bản rà ghi adapter tiêu thụ được kiểm tra với fixture có manifest ở root và nested, giữ thứ tự và metadata. Một version gate riêng cũng cần được xem khi producer phát hành mốc mới.

Tách lỗi producer khỏi lỗi consumer. Nếu archive đúng nhưng consumer từ chối version, sửa version gate theo phạm vi đã xác nhận. Đừng nới mọi version chỉ để test qua. Một test producer và consumer ghép cùng revision có thể phát hiện lệch hợp đồng mà unit test riêng không thấy.

## Khi lỗi chỉ xuất hiện ở phiên live

Một phiên OP SMP giữ đủ bảy gói rồi nhận Disconnect trước downstream spawn. Bản rà ban đầu chưa xác định nguyên nhân backend. Một audit sau ghi sửa thứ tự hoàn tất gói upstream và các phiên được phép đạt spawn ở runtime cụ thể. Giữ cả hai mốc lịch sử.

Nếu fixture local qua mà live vẫn dừng, tìm mốc khác đầu tiên. Kiểm tra vòng đời kết nối, thứ tự pack và thời điểm đóng. Không tự thêm sleep để che race. Một fixture có thể điều khiển thứ tự hoàn tất và đóng kết nối sẽ hữu ích hơn một lần chờ dài hơn.

## Bàn giao một hồi quy

Ghi revision trước và sau, cách tạo fixture, lệnh chạy và kết quả thực tế. Nêu rõ claim được kiểm tra và claim còn mở. Nếu có phiên live, ghi binary, route, mốc dừng và giới hạn. Không đưa token, archive hay địa chỉ riêng vào báo cáo công khai.

Một test tốt phải chỉ ra lỗi ở đâu. Nếu nó chỉ nói phiên thất bại, người sửa phải đọc lại toàn bộ timeline. Nếu nó chỉ ra copy đã đọc đủ byte nhưng bỏ lỗi stream, người sửa có thể kiểm tra đúng nhánh. Giữ bằng chứng thất bại trước sửa cùng kết quả sau sửa.

## Khi nào kết thúc điều tra

Một bản sửa có thể giải quyết lỗi code đã tái hiện mà chưa giải thích hết sự cố lịch sử. Ghi trạng thái ấy rõ ràng. Nếu cần xác định nguyên nhân phiên thật, cần bằng chứng bổ sung có quyền truy cập. Không suy từ việc test qua rằng mọi ZIP lỗi trong quá khứ cùng một nguyên nhân.

Giữ test nhỏ cho hợp đồng reader, test tích hợp cho HTTP và kiểm tra consumer cho format. Mỗi test có một lý do riêng để thất bại. Khi một regression xuất hiện, người đọc có thể xác định lớp nào thay đổi trước khi mở một phiên mạng khác.
## Phân biệt ba loại kết quả

Một hàm tải có ít nhất ba kết quả cần kiểm tra. Stream có hoàn tất không, container có hợp lệ không và artifact có được công bố không. ZIP hợp lệ có thể nằm trong stream lỗi. Stream hoàn tất cũng có thể chứa ZIP hỏng. Nếu một test chỉ kiểm tra file mở được, nó chưa kiểm tra hai điều còn lại.

Tạo bảng với ba fixture chính và một trường hợp thành công. Với stream lỗi, yêu cầu lỗi được truyền và không có artifact thành công. Với stream sạch nhưng ZIP hỏng, yêu cầu lỗi parse. Với ZIP hợp lệ và stream sạch, kiểm tra byte đầu ra giống nguồn. Bảng này phân biệt lỗi đúng loại với việc mọi trường hợp đều bị từ chối.

## Lỗi sau byte cuối

Reader trong ví dụ trả lỗi ở lần gọi tiếp theo sau khi phát hết dữ liệu. Điều này giống một nguồn chỉ phát hiện kết thúc bất thường sau khi đã chuyển body. Có reader khác trả một số byte dương và lỗi trong cùng lần đọc. Vòng lặp đúng phải xử lý byte đã nhận theo hợp đồng io.Reader rồi vẫn giữ lỗi phù hợp.

Nếu tự viết vòng lặp, đừng bỏ byte chỉ vì lỗi khác nil. Cũng đừng bỏ lỗi chỉ vì số byte dương. io.EOF có ý nghĩa kết thúc bình thường theo hợp đồng, còn lỗi khác phải được xử lý. Fixture nên kiểm tra cả hai dạng trả về để tránh sửa một nhánh và bỏ nhánh kia.

## Kiểm tra dọn tài nguyên

Một test có thể thấy lỗi đúng nhưng file tạm vẫn còn. Dùng thư mục tạm riêng, kiểm tra nội dung sau khi hàm trả về và xác nhận không có file được đánh dấu thành công. Với lỗi đóng file, cần điểm tiêm lỗi hoặc lớp writer kiểm soát được. Không dựa vào việc cố làm đầy đĩa thật.

Nếu đường thành công đổi tên file tạm, kiểm tra đổi tên chỉ diễn ra sau khi copy và close hoàn tất. Khi có lỗi, giữ nguyên nguyên nhân để caller biết có thể thử lại hay cần dừng. Không tự retry trong test nếu hợp đồng chưa cho phép.

## Tách test đơn vị và tích hợp

Test reader tổng hợp kiểm tra hợp đồng lỗi ở mức hàm. Test HTTP cục bộ kiểm tra thư viện mạng có chuyển lỗi kết thúc stream qua cache hay không. Hai test phát hiện lỗi khác nhau. Một test HTTP chỉ gửi body hợp lệ không đi qua nhánh lỗi; một test reader không chứng minh HTTP client báo đúng loại lỗi.

Trong fixture HTTP chunked, kết thúc chunk cuối là một phần của giao thức HTTP. Bỏ nó có chủ đích sau body tổng hợp để client phát hiện stream chưa hoàn tất. Giữ timeout hữu hạn và đóng server thử sau test. Không dùng endpoint ngoài vì nó làm phép thử phụ thuộc mạng và không kiểm soát được thứ tự.

## Kiểm tra thứ tự hoàn tất gói

Audit sau của BES ghi runtime thử cụ thể và các phiên cold-cache đạt spawn sau thay đổi trì hoãn hoàn tất gói upstream. Kết quả ấy khác test io.Copy. Một lỗi thứ tự có thể xảy ra dù mọi archive đều hợp lệ. Đừng gộp hai lỗi vào cùng một nguyên nhân chỉ vì cả hai liên quan resource pack.

Một fixture kiểm tra thứ tự cần kiểm soát mốc upstream hoàn tất, lúc downstream sẵn sàng và lúc kết nối đóng. Tạo các thứ tự hợp lệ và trường hợp đóng sớm. Kiểm tra không gửi bước hoàn tất trước điều kiện cần. [Quyết định trì hoãn](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0014-defer-upstream-pack-completion.md) và [audit xác nhận](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/audits/AUDIT-0226-deferred-pack-live-validation.md) ghi phạm vi thay đổi.

## Đọc kết quả trước và sau

Bảng kết quả nên có cột revision, fixture, lỗi mong đợi, lỗi thực tế và artifact còn lại. Nếu trước sửa chỉ có lỗi parse còn sau sửa có lỗi stream, ghi cả loại lỗi và nguyên nhân được wrap. Nếu fixture ZIP hoàn chỉnh trước sửa trả thành công, đó là bằng chứng trực tiếp của lỗ hổng hợp đồng.

Với phiên live, ghi thêm route và mốc cuối. Audit xác nhận tại một runtime cụ thể có các phiên đạt spawn và khoảng quan sát được quy định lúc đó. Không áp dụng kết quả lịch sử như bảo đảm cho mọi server hoặc runtime mới. Khi chính sách release đổi, giữ phạm vi cũ cùng revision của nó.

## Một test Go nhỏ cho hợp đồng lỗi

Một test độc lập có thể dùng bytes.Reader ghép với reader trả lỗi sau dữ liệu. Sau đó kiểm tra errors.Is với lỗi đã chọn và số byte. Đây là test cho io.Copy và fixture, chưa phải test đường cache của BES. Khi đưa vào repository thật, thay đích bằng hàm đang kiểm tra và thêm assertion về file tạm.

~~~go
package streamtest

import (
    "bytes"
    "errors"
    "io"
    "testing"
)

type errorReader struct{ err error }

func (r errorReader) Read(p []byte) (int, error) {
    return 0, r.err
}

func TestCompleteBodyStillReportsStreamError(t *testing.T) {
    body := []byte("synthetic body")
    sentinel := errors.New("stream interrupted")
    src := io.MultiReader(bytes.NewReader(body), errorReader{sentinel})
    var dst bytes.Buffer
    n, err := io.Copy(&dst, src)
    if n != int64(len(body)) || !bytes.Equal(dst.Bytes(), body) {
        t.Fatalf("unexpected copied body: %d bytes", n)
    }
    if !errors.Is(err, sentinel) {
        t.Fatalf("expected stream error, got %v", err)
    }
}
~~~

Test này cho thấy số byte đủ và lỗi stream có thể cùng tồn tại. Để kiểm tra archive, thay body bằng ZIP tổng hợp có thể mở được. Quan trọng hơn là gọi đúng hàm đọc archive và kiểm tra nó trả lỗi. Nếu chỉ kiểm tra io.Copy, một caller bỏ qua lỗi vẫn không bị phát hiện.

## Kiểm tra lỗi được wrap

Caller có thể cần phân biệt lỗi tạm thời và lỗi định dạng. Khi wrap bằng định dạng phù hợp của Go, errors.Is có thể kiểm tra nguyên nhân. Test nên xác nhận đường lỗi giữ nguyên sentinel thay vì chỉ tìm một chuỗi trong thông báo. Thông báo có thể đổi mà hợp đồng vẫn đúng.

Nếu có nhiều lỗi trong copy và close, xác định chính sách ưu tiên của hàm. Ghi rõ lỗi nào được trả và lỗi nào được ghi bổ sung. Dọn file không được âm thầm biến thất bại thành thành công. Một test cho lỗi close có thể cần writer giả trả lỗi khi đóng.

## Một fixture thứ tự có kiểm soát

Đối với lỗi race, tạo các tín hiệu cho biết upstream đã hoàn tất dữ liệu và downstream đã sẵn sàng nhận bước cuối. Điều phối fixture để lần lượt cho từng tín hiệu xuất hiện trước. Kiểm tra bước hoàn tất chỉ được gửi sau khi điều kiện hợp lệ đã thỏa. Thêm trường hợp downstream đóng trước để kiểm tra dừng và dọn.

Dùng tín hiệu đồng bộ thay cho sleep cố định. Sleep không đảm bảo thứ tự khi máy chạy chậm hoặc scheduler thay đổi. Đặt deadline hữu hạn để test không treo. Nếu deadline hết, báo mốc nào chưa xuất hiện và giữ timeline của fixture.

## Kiểm tra đối chứng cho bản sửa

Một regression tốt có thể giải thích vì sao nó thất bại ở revision cũ. Chạy cùng fixture và cùng điều kiện trước sửa, ghi assertion đầu tiên không đạt. Sau đó chạy trên revision sửa. Nếu cả hai đều qua, fixture chưa đi qua nhánh lỗi hoặc assertion chưa đủ chặt.

Giữ thêm đường thành công để tránh bản sửa chỉ từ chối mọi input. Với stream, ZIP hợp lệ và kết thúc sạch phải còn đọc được. Với thứ tự, một phiên có đủ điều kiện phải hoàn tất. Kiểm tra cả output và trạng thái tài nguyên sau mỗi trường hợp.

## Chuyển bằng chứng thành nhiệm vụ nhỏ

Một agent có thể nhận nhiệm vụ sửa đường copy với giới hạn file cụ thể. Cung cấp fixture thất bại, hợp đồng lỗi và tiêu chí dọn. Yêu cầu báo lệnh đã chạy và kết quả thực tế. Không yêu cầu nó suy đoán nguyên nhân server từ một lỗi parser.

Sau đó giao một lượt rà độc lập bằng chính quy trình kiểm tra của người bảo trì. So diff với phạm vi claim. Nếu sửa đổi làm thay đổi byte archive thành công, schema hoặc version gate, cần kiểm tra hợp đồng tương ứng. Một bản sửa nhỏ vẫn có thể ảnh hưởng consumer.

## Mẫu báo cáo khi chưa xác định nguyên nhân

Có thể viết “fixture tái hiện việc bỏ lỗi stream sau ZIP hoàn chỉnh; bản sửa trả lỗi và không giữ artifact. Phiên Hub lịch sử báo ZIP lỗi nhưng không có body HTTP đầy đủ để xác định cùng nguyên nhân”. Câu này cho biết điều đã sửa và điều chưa biết.

Khi có thêm bằng chứng được phép, cập nhật claim lịch sử riêng. Không đổi mọi lỗi ZIP trước đó thành cùng một loại. Nếu không có nguồn bổ sung, dừng ở kết quả tái hiện. Người đọc sau vẫn có test hữu ích và không bị dẫn theo một giải thích chưa chứng minh.

## Một lỗi thường bị sửa sai chỗ

Nếu thông báo cuối là invalid ZIP, người sửa có thể thêm retry vào parser. Nhưng parser chỉ thấy byte đã có. Trước khi sửa, kiểm tra reader có báo lỗi kết thúc không và caller có giữ lỗi không. Nếu lỗi bị mất ở tầng copy, retry parse cùng byte không thể khôi phục phần stream chưa hoàn tất.

Ngược lại, khi stream đã kết thúc sạch mà ZIP thực sự sai, sửa truyền lỗi copy không làm archive hợp lệ. Giữ fixture riêng cho hai trường hợp. Một thay đổi đúng ở tầng này vẫn có thể không giải quyết được vấn đề ở tầng kia.

## Kiểm tra ranh giới producer và consumer

Producer có thể tạo archive hợp lệ trong khi consumer từ chối version. Kiểm tra metadata version cùng byte archive bằng fixture ghép. Nếu chỉ thay version gate, xác nhận phiên bản được hỗ trợ mới và các phiên bản chưa rà vẫn bị từ chối theo hợp đồng.

Khi báo lỗi, ghi producer đã tạo gì, consumer đọc tới đâu và điều kiện từ chối. Không đưa khóa hay nội dung gói thật vào fixture công khai. Một archive tổng hợp đủ nhỏ giúp người khác xem cấu trúc và chạy lại. Nếu thay đổi làm mất metadata, test cần chỉ ra chính xác trường nào bị mất.

Một bước rà cuối là kiểm tra test có thể phân biệt lỗi cũ với lỗi mới. Nếu test chỉ nhìn mã lỗi, cả parser cũ lẫn đường copy mới có thể trả lỗi. Hãy kiểm tra loại lỗi hoặc sentinel và artifact còn lại. Nếu hai implementation vẫn cho cùng kết quả ở fixture, thêm trường hợp ZIP hoàn chỉnh rồi stream lỗi.

Giữ cả fixture thành công để xác nhận bản sửa vẫn chấp nhận stream sạch. Một test chỉ toàn đầu vào lỗi có thể qua khi implementation từ chối mọi archive.
